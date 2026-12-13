import re
from datetime import date as Date
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator


class Block(BaseModel):
    type: Literal["paragraph", "heading", "quote", "list-item"]
    text: str = Field(min_length=1, max_length=20000)

    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")


def normalize_tag(raw: str) -> str:
    cleaned = raw.strip().lstrip("#").lower()
    cleaned = re.sub(r"[^a-z0-9-]+", "-", cleaned).strip("-")
    return cleaned


class TractInput(BaseModel):
    title: str = Field(min_length=1, max_length=300)
    slug: str = Field(pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$", max_length=200)
    author: str = Field(default="Pastor Gideon", min_length=1, max_length=150)
    date: str
    excerpt: str = Field(min_length=1, max_length=2000)
    tags: list[str] = Field(default_factory=list, max_length=12)
    blocks: list[Block] = Field(min_length=1, max_length=500)
    closing_note: str | None = Field(default=None, max_length=600)
    cover_image: str | None = Field(default=None, max_length=1000)
    cover_image_alt: str | None = Field(default=None, max_length=300)
    status: Literal["draft", "published"] = "draft"
    featured: bool = False

    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    @field_validator("date")
    @classmethod
    def validate_date(cls, value: str) -> str:
        return Date.fromisoformat(value).isoformat()

    @field_validator("tags")
    @classmethod
    def validate_tags(cls, value: list[str]) -> list[str]:
        normalized: list[str] = []
        seen: set[str] = set()
        for item in value:
            tag = normalize_tag(item)
            if not tag:
                continue
            if len(tag) > 40:
                raise ValueError("Tags must be at most 40 characters")
            if tag not in seen:
                seen.add(tag)
                normalized.append(tag)
        return normalized

    @field_validator("closing_note", "cover_image", "cover_image_alt")
    @classmethod
    def empty_to_none(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        return stripped or None
