"""
Authentication routes — register, login, Google OAuth, current user.
"""
from __future__ import annotations

import os
from datetime import timedelta
from typing import Optional

import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from auth.deps import determine_role_for_email, get_current_user
from auth.jwt import create_access_token
from auth.password import hash_password, verify_password
from database.session import get_db
from database.user import User

auth_router = APIRouter(prefix="/auth", tags=["Authentication"])

ACCESS_TOKEN_EXPIRY = timedelta(hours=24)


# ── Request / Response schemas ────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class GoogleLoginRequest(BaseModel):
    id_token: str


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str
    avatar_url: Optional[str] = None

    class Config:
        from_attributes = True


class AuthResponse(BaseModel):
    user: UserResponse
    token: str


# ── Routes ────────────────────────────────────────────────────────────────────

@auth_router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.email == data.email.lower()))
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    role = determine_role_for_email(data.email)
    user = User(
        email=data.email.lower().strip(),
        name=data.name.strip(),
        password_hash=hash_password(data.password),
        role=role,
    )
    db.add(user)
    await db.flush()
    await db.refresh(user)

    token = create_access_token(
        {"sub": str(user.id), "email": user.email, "role": user.role},
        os.getenv("SECRET_KEY", "changeme"),
        ACCESS_TOKEN_EXPIRY,
    )

    return AuthResponse(
        user=UserResponse(
            id=str(user.id),
            email=user.email,
            name=user.name,
            role=user.role,
            avatar_url=user.avatar_url,
        ),
        token=token,
    )


@auth_router.post("/login", response_model=AuthResponse)
async def login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == data.email.lower()))
    user = result.scalar_one_or_none()

    if user is None or not user.password_hash:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated",
        )

    token = create_access_token(
        {"sub": str(user.id), "email": user.email, "role": user.role},
        os.getenv("SECRET_KEY", "changeme"),
        ACCESS_TOKEN_EXPIRY,
    )

    return AuthResponse(
        user=UserResponse(
            id=str(user.id),
            email=user.email,
            name=user.name,
            role=user.role,
            avatar_url=user.avatar_url,
        ),
        token=token,
    )


@auth_router.post("/google", response_model=AuthResponse)
async def google_login(data: GoogleLoginRequest, db: AsyncSession = Depends(get_db)):
    """Verify a Google ID token and create/login the user."""
    google_client_id = os.getenv("GOOGLE_CLIENT_ID", "")
    if not google_client_id:
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="Google sign-in is not configured on this server",
        )

    # Verify the token with Google's tokeninfo endpoint
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://oauth2.googleapis.com/tokeninfo",
            params={"id_token": data.id_token},
            timeout=10.0,
        )

    if resp.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google token",
        )

    claims = resp.json()
    google_aud = claims.get("aud", "")
    if google_aud != google_client_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google token audience mismatch",
        )

    google_id = claims.get("sub")
    email = claims.get("email", "").lower()
    name = claims.get("name", email.split("@")[0])
    avatar = claims.get("picture")

    if not email or not google_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incomplete Google token data",
        )

    # Find existing user by google_id or email
    result = await db.execute(
        select(User).where((User.google_id == google_id) | (User.email == email))
    )
    user = result.scalar_one_or_none()

    if user:
        # Update google_id and avatar if missing
        if not user.google_id:
            user.google_id = google_id
        if avatar and not user.avatar_url:
            user.avatar_url = avatar
    else:
        role = determine_role_for_email(email)
        user = User(
            email=email,
            name=name,
            google_id=google_id,
            avatar_url=avatar,
            role=role,
        )
        db.add(user)

    await db.flush()
    await db.refresh(user)

    token = create_access_token(
        {"sub": str(user.id), "email": user.email, "role": user.role},
        os.getenv("SECRET_KEY", "changeme"),
        ACCESS_TOKEN_EXPIRY,
    )

    return AuthResponse(
        user=UserResponse(
            id=str(user.id),
            email=user.email,
            name=user.name,
            role=user.role,
            avatar_url=user.avatar_url,
        ),
        token=token,
    )


@auth_router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse(
        id=str(current_user.id),
        email=current_user.email,
        name=current_user.name,
        role=current_user.role,
        avatar_url=current_user.avatar_url,
    )
