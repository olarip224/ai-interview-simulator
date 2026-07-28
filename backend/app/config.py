import json
import logging

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger(__name__)

REQUIRED_CORS_ORIGIN = "https://ai-interview-simulator-nu-five.vercel.app"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_NAME: str = "AI Interview Simulator"
    DEBUG: bool = False
    API_PREFIX: str = "/api/v1"

    DATABASE_URL: str

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def fix_database_url(cls, v: str) -> str:
        # Railway and some providers supply postgres:// or postgresql:// — asyncpg needs postgresql+asyncpg://
        if v.startswith("postgres://"):
            return "postgresql+asyncpg://" + v[len("postgres://"):]
        if v.startswith("postgresql://"):
            return "postgresql+asyncpg://" + v[len("postgresql://"):]
        return v
    DATABASE_ECHO: bool = False

    REDIS_URL: str = "redis://localhost:6379/0"

    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    CORS_ORIGINS: list[str] = ["http://localhost:3000"]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v: object) -> list[str]:
        raw = v
        logger.info("CORS_ORIGINS raw env value: %r", raw)

        origins: list[str] = []

        if raw is None or raw == "":
            origins = []
        elif isinstance(raw, list):
            origins = [str(item).strip() for item in raw if str(item).strip()]
        elif isinstance(raw, str):
            stripped = raw.strip()
            if stripped.startswith("[") and stripped.endswith("]"):
                # Looks like a JSON array — try to parse it as one.
                try:
                    parsed = json.loads(stripped)
                    if isinstance(parsed, list):
                        origins = [str(item).strip() for item in parsed if str(item).strip()]
                    else:
                        logger.warning(
                            "CORS_ORIGINS parsed as JSON but was not a list: %r", parsed
                        )
                        origins = [stripped]
                except (json.JSONDecodeError, TypeError) as exc:
                    logger.warning(
                        "Failed to parse CORS_ORIGINS as JSON (%s); "
                        "falling back to comma-separated parsing",
                        exc,
                    )
                    origins = [
                        item.strip().strip('"').strip("'")
                        for item in stripped.strip("[]").split(",")
                        if item.strip().strip('"').strip("'")
                    ]
            else:
                # Comma-separated format, e.g. "url1,url2"
                origins = [item.strip() for item in stripped.split(",") if item.strip()]
        else:
            logger.warning(
                "CORS_ORIGINS had an unexpected type %s; ignoring value", type(raw)
            )
            origins = []

        if REQUIRED_CORS_ORIGIN not in origins:
            logger.info(
                "Adding required CORS origin %s to parsed CORS_ORIGINS list",
                REQUIRED_CORS_ORIGIN,
            )
            origins.append(REQUIRED_CORS_ORIGIN)

        logger.info("CORS_ORIGINS parsed result: %r", origins)
        return origins

    # AI
    ANTHROPIC_API_KEY: str

    # File uploads
    UPLOAD_DIR: str = "./uploads"
    MAX_UPLOAD_SIZE_MB: int = 10

    RATE_LIMIT_ENABLED: bool = True


settings = Settings()
