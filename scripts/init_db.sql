-- OnionGuard-X PostgreSQL initialization script
-- Runs once when Docker volume is first created.
-- Extensions and basic config.

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";

-- Ensure timezone is set to UTC
SET timezone = 'UTC';
