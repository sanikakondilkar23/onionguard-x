"""
OnionGuard-X Stock ORM Model
Represents incoming onion stock.
"""
from __future__ import annotations

from sqlalchemy import Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from database.base import Base


class Stock(Base):
    """Incoming onion stock record."""

    __tablename__ = "stocks"

    lot_id: Mapped[str] = mapped_column(
        String(50),
        nullable=True,
        index=True,
    )

    source: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    bags: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    weight_per_bag_kg: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    total_kg: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    total_tons: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    status: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="Active",
    )
