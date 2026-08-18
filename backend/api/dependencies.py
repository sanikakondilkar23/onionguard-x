"""
OnionGuard-X FastAPI Dependencies
Reusable dependency injections used across routes.
"""
from __future__ import annotations

from collections.abc import AsyncGenerator

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from database.session import get_db


# Re-export get_db for cleaner imports from routes
async def get_database() -> AsyncGenerator[AsyncSession, None]:
    async for session in get_db():
        yield session
