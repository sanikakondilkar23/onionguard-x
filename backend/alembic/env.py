"""
Alembic environment configuration.

Uses synchronous psycopg2 driver for migrations.
(asyncpg cannot be used here — Alembic is synchronous.)
"""

from __future__ import annotations
from database.base import Base

import os
from logging.config import fileConfig

from alembic import context
from dotenv import load_dotenv
from sqlalchemy import engine_from_config, pool

# Load .env
load_dotenv(
    dotenv_path=os.path.join(
        os.path.dirname(__file__),
        "..",
        ".env",
    )
)

# Alembic configuration
config = context.config

# Use synchronous database URL for Alembic
sync_db_url = os.environ.get("SYNC_DATABASE_URL")

if sync_db_url:
    config.set_main_option(
        "sqlalchemy.url",
        sync_db_url,
    )

# Configure Alembic logging
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Import all SQLAlchemy models
from database.base import Base
from database.facility import Facility
from database.stock import Stock

# Metadata used by Alembic autogenerate
target_metadata = Base.metadata


def run_migrations_offline() -> None:
    """Run migrations in offline mode."""

    url = config.get_main_option("sqlalchemy.url")

    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
        compare_server_default=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations using a live database connection."""

    connectable = engine_from_config(
        config.get_section(
            config.config_ini_section,
            {},
        ),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
            compare_server_default=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()