import time
from collections import defaultdict, deque
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from app.core.config import get_settings


class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app):
        super().__init__(app)
        settings = get_settings()
        self.window = settings.rate_limit_window_seconds
        self.max_requests = settings.rate_limit_max_requests
        self.bucket: dict[str, deque[float]] = defaultdict(deque)

    async def dispatch(self, request: Request, call_next):
        now = time.time()
        ip = request.client.host if request.client else "unknown"
        timestamps = self.bucket[ip]

        while timestamps and now - timestamps[0] > self.window:
            timestamps.popleft()

        if len(timestamps) >= self.max_requests:
            return JSONResponse(
                status_code=429,
                content={"message": "Too many requests, please try again later."},
            )

        timestamps.append(now)
        return await call_next(request)
