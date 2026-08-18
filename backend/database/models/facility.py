"""
OnionGuard-X Facility ORM Model
Represents an onion storage facility.
"""

from __future__ import annotations

import uuid
from typing import TYPE_CHECKING

from sqlalchemy import String, Float, Integer
from sqlalchemy.orm import Mapped, mapped_column

from database.base import Base

if TYPE_CHECKING:
    pass


class Facility(Base):
    """Storage facility where onions are monitored."""

    __tablename__ = "facilities"

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    location: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    capacity_tons: Mapped[float] = mapped_column(
        Float,
        nullable=False,
    )

    zone_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1,
    )

    is_active: Mapped[bool] = mapped_column(
        default=True,
        nullable=False,
    )