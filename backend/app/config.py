from functools import lru_cache
from pathlib import Path
import re
from urllib.parse import quote_plus
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent
SCHEMA_NAME_RE = re.compile(r"^[a-zA-Z_][a-zA-Z0-9_]*$")


class Settings(BaseSettings):
    database_url: str = f"sqlite:///{(BACKEND_DIR / 'gideonwrites.db').as_posix()}"
    database_password: str | None = None
    db_schema: str = "gideonwrites"
    api_key: str = "gideon-admin-dev-key"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    upload_dir: str = str(BACKEND_DIR / "uploads")

    model_config = SettingsConfigDict(
        env_file=str(BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def effective_database_url(self) -> str:
        url = self.database_url.strip()
        if self.database_password:
            encoded_pw = quote_plus(self.database_password.strip())
            for placeholder in ("[YOUR-PASSWORD]", "{YOUR-PASSWORD}", "{password}", "<password>"):
                if placeholder in url:
                    url = url.replace(placeholder, encoded_pw)
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql+psycopg2://", 1)
        elif url.startswith("postgresql://"):
            url = url.replace("postgresql://", "postgresql+psycopg2://", 1)
        return url

    @property
    def is_postgres(self) -> bool:
        return self.effective_database_url.startswith("postgresql+")

    @property
    def safe_db_schema(self) -> str | None:
        if not self.is_postgres:
            return None
        schema = self.db_schema.strip()
        if not schema:
            return None
        if not SCHEMA_NAME_RE.match(schema):
            raise ValueError(f"Invalid DB_SCHEMA name: {schema!r}")
        return schema

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache()
def get_settings() -> Settings:
    return Settings()
