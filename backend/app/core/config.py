from functools import lru_cache
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "NeuroPath API"
    app_version: str = "1.0.0"
    environment: str = Field(default="development", alias="ENVIRONMENT")
    api_prefix: str = "/api"
    frontend_origin: str = "http://localhost:3000"
    production_origin: str = "https://neuropath.render.com"

    mongo_uri: str = Field(default="mongodb://localhost:27017/neuropath", alias="MONGO_URI")
    database_name: str = Field(default="neuropath", alias="DATABASE_NAME")

    jwt_secret: str = Field(default="change-me-in-production", alias="JWT_SECRET")
    jwt_expires_hours: int = Field(default=24, alias="JWT_EXPIRES_HOURS")

    gemini_api_key: str | None = Field(default=None, alias="GEMINI_API_KEY")
    gemini_model: str = Field(default="gemini-2.5-flash", alias="GEMINI_MODEL")
    youtube_api_key: str | None = Field(default=None, alias="YOUTUBE_API_KEY")

    # Alternative AI providers
    hf_api_key: str | None = Field(default=None, alias="HF_API_KEY")
    hf_model: str = Field(default="openai/gpt-oss-20b", alias="HF_MODEL")
    groq_api_key: str | None = Field(default=None, alias="GROQ_API_KEY")
    groq_model: str = Field(default="llama-3.1-8b-instant", alias="GROQ_MODEL")

    cookie_secure: bool = Field(default=False, alias="COOKIE_SECURE")
    rate_limit_window_seconds: int = Field(default=60, alias="RATE_LIMIT_WINDOW_SECONDS")
    rate_limit_max_requests: int = Field(default=100, alias="RATE_LIMIT_MAX_REQUESTS")

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def allowed_origins(self) -> list[str]:
        origins = {self.frontend_origin}
        if self.production_origin:
            origins.add(self.production_origin)
        return sorted(origins)


@lru_cache
def get_settings() -> Settings:
    return Settings()
