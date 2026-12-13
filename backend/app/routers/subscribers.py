from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import no_cache, require_editor
from app.models.base import utc_now
from app.models.subscriber import Subscriber
from app.schemas.subscriber import SubscribeRequest, SubscribeResponse, SubscriberOut

router = APIRouter(prefix="/subscribers", tags=["Subscribers"], dependencies=[Depends(no_cache)])


@router.post("", response_model=SubscribeResponse, status_code=status.HTTP_201_CREATED)
def subscribe(payload: SubscribeRequest, db: Session = Depends(get_db)):
    normalized_email = str(payload.email).strip().lower()
    existing = db.query(Subscriber).filter(Subscriber.email == normalized_email).first()
    if existing:
        if not existing.active:
            existing.active = True
            existing.consent_given = True
            existing.consent_at = utc_now()
            db.commit()
            return SubscribeResponse(
                status="resubscribed",
                message="Welcome back! You're subscribed to receive new GideonWrites tracts.",
                email=normalized_email,
            )
        return SubscribeResponse(
            status="already_subscribed",
            message="You're already on the list — we'll send new tracts your way.",
            email=normalized_email,
        )

    subscriber = Subscriber(
        email=normalized_email,
        consent_given=True,
        consent_at=utc_now(),
        active=True,
    )
    db.add(subscriber)
    db.commit()
    return SubscribeResponse(
        status="subscribed",
        message="Thank you for subscribing. New tracts will be sent to your inbox.",
        email=normalized_email,
    )


@router.get("/admin", response_model=list[SubscriberOut], dependencies=[Depends(require_editor)])
def list_subscribers(db: Session = Depends(get_db)):
    return db.query(Subscriber).order_by(Subscriber.created_at.desc()).all()
