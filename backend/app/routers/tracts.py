import math
import uuid
from pathlib import Path
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.dependencies import no_cache, require_editor
from app.models.tract import Tract
from app.schemas.tract import TractInput, normalize_tag

router = APIRouter(prefix="/tracts", tags=["Tracts"], dependencies=[Depends(no_cache)])

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/avif": ".avif",
}
MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB


def compute_reading_minutes(blocks: list[dict]) -> int:
    total_words = sum(len(str(block.get("text", "")).split()) for block in (blocks or []))
    return max(1, math.ceil(total_words / 200))


def serialize_tract(row: Tract, include_blocks: bool = True) -> dict:
    data = {
        "id": row.id,
        "slug": row.slug,
        "title": row.title,
        "author": row.author,
        "date": row.date,
        "excerpt": row.excerpt,
        "tags": list(row.tags or []),
        "closing_note": row.closing_note,
        "cover_image": row.cover_image,
        "cover_image_alt": row.cover_image_alt,
        "status": row.status,
        "featured": row.featured,
        "views": row.views,
        "reading_minutes": compute_reading_minutes(row.blocks),
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }
    if include_blocks:
        data["blocks"] = list(row.blocks or [])
    return data


def matches_query(row: Tract, query: str) -> bool:
    needle = query.strip().lower()
    if not needle:
        return True
    if needle.startswith("#"):
        tag_needle = normalize_tag(needle)
        return any(tag_needle in t for t in (row.tags or []))

    haystack_parts = [
        row.title,
        row.excerpt,
        row.author,
        " ".join(row.tags or []),
        " ".join(f"#{t}" for t in (row.tags or [])),
        " ".join(str(b.get("text", "")) for b in (row.blocks or [])),
    ]
    haystack = " ".join(haystack_parts).lower()
    return needle in haystack


def find_suggested_tracts(db: Session, current: Tract, limit: int = 3) -> list[dict]:
    candidates = (
        db.query(Tract)
        .filter(Tract.status == "published", Tract.id != current.id)
        .order_by(Tract.featured.desc(), Tract.date.desc(), Tract.id.desc())
        .all()
    )
    current_tags = set(current.tags or [])

    def score(candidate: Tract) -> tuple[int, int, str, int]:
        overlap = len(current_tags.intersection(candidate.tags or []))
        return (overlap, 1 if candidate.featured else 0, candidate.date, candidate.id)

    ranked = sorted(candidates, key=score, reverse=True)[:limit]
    return [serialize_tract(item, include_blocks=False) for item in ranked]


@router.get("")
def list_public_tracts(
    q: str | None = Query(None, description="Search title, excerpt, body, or #tag"),
    tag: str | None = Query(None, description="Filter by tag"),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Tract)
        .filter(Tract.status == "published")
        .order_by(Tract.featured.desc(), Tract.date.desc(), Tract.id.desc())
        .all()
    )
    if tag:
        clean_tag = normalize_tag(tag)
        rows = [row for row in rows if clean_tag in (row.tags or [])]
    if q:
        rows = [row for row in rows if matches_query(row, q)]
    return [serialize_tract(row, include_blocks=False) for row in rows]


@router.get("/tags")
def list_public_tags(db: Session = Depends(get_db)):
    rows = db.query(Tract).filter(Tract.status == "published").all()
    counts: dict[str, int] = {}
    for row in rows:
        for tag in row.tags or []:
            counts[tag] = counts.get(tag, 0) + 1
    ordered = sorted(counts.items(), key=lambda item: (-item[1], item[0]))
    return [{"tag": name, "count": count} for name, count in ordered]


@router.get("/admin", dependencies=[Depends(require_editor)])
def admin_list_tracts(db: Session = Depends(get_db)):
    rows = db.query(Tract).order_by(Tract.updated_at.desc(), Tract.id.desc()).all()
    return [serialize_tract(row, include_blocks=True) for row in rows]


@router.post("/admin", status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_editor)])
def admin_create_tract(payload: TractInput, db: Session = Depends(get_db)):
    row = Tract(**payload.model_dump())
    db.add(row)
    return _commit_and_serialize(db, row)


@router.put("/admin/{tract_id}", dependencies=[Depends(require_editor)])
def admin_update_tract(tract_id: int, payload: TractInput, db: Session = Depends(get_db)):
    row = db.get(Tract, tract_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tract not found")
    if row.slug != payload.slug:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="The URL slug is permanent after the first save",
        )
    for key, value in payload.model_dump().items():
        setattr(row, key, value)
    return _commit_and_serialize(db, row)


@router.delete("/admin/{tract_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_editor)])
def admin_delete_tract(tract_id: int, db: Session = Depends(get_db)):
    row = db.get(Tract, tract_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tract not found")
    db.delete(row)
    db.commit()


@router.post("/admin/upload-image", dependencies=[Depends(require_editor)])
async def admin_upload_image(file: UploadFile = File(...)):
    ext = ALLOWED_IMAGE_TYPES.get(file.content_type or "")
    if not ext:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a JPG, PNG, WebP, or AVIF image.",
        )
    contents = await file.read()
    if len(contents) > MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Image must be 5 MB or smaller.",
        )
    upload_dir = Path(get_settings().upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid.uuid4().hex}{ext}"
    (upload_dir / filename).write_bytes(contents)
    return {"url": f"/uploads/{filename}"}


@router.get("/{slug}")
def get_public_tract(slug: str, db: Session = Depends(get_db)):
    row = db.query(Tract).filter(Tract.slug == slug, Tract.status == "published").first()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tract not found")
    payload = serialize_tract(row, include_blocks=True)
    payload["suggested"] = find_suggested_tracts(db, row, limit=3)
    return payload


@router.post("/{slug}/view")
def record_tract_view(slug: str, db: Session = Depends(get_db)):
    row = db.query(Tract).filter(Tract.slug == slug, Tract.status == "published").first()
    if not row:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Tract not found")
    db.execute(update(Tract).where(Tract.id == row.id).values(views=Tract.views + 1))
    db.commit()
    db.refresh(row)
    return {"slug": row.slug, "views": row.views}


def _commit_and_serialize(db: Session, row: Tract) -> dict:
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A tract already uses this slug",
        )
    db.refresh(row)
    return serialize_tract(row, include_blocks=True)
