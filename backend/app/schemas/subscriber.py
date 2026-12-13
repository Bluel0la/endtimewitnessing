from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, field_validator


class SubscribeRequest(BaseModel):
    email: EmailStr
    consent: bool

    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    @field_validator("consent")
    @classmethod
    def require_consent(cls, value: bool) -> bool:
        if not value:
            raise ValueError("Consent is required to receive writeups by email.")
        return value


class SubscribeResponse(BaseModel):
    status: str
    message: str
    email: str


class SubscriberOut(BaseModel):
    id: int
    email: str
    consent_given: bool
    consent_at: datetime
    active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
