"""
Phase 1 — Foundation Tests
Tests that the API layer works correctly before any domain logic is added.
"""
import pytest
from httpx import AsyncClient, ASGITransport

# Import the FastAPI app
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))

from main import app


@pytest.fixture
def anyio_backend():
    return 'asyncio'


@pytest.mark.anyio
async def test_root_endpoint():
    """Root endpoint returns app name and version."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["app"] == "OnionGuard-X"
    assert "version" in data
    assert "health" in data


@pytest.mark.anyio
async def test_health_endpoint():
    """Health endpoint returns status and uptime."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "uptime_seconds" in data
    assert "timestamp" in data
    assert data["app"] == "OnionGuard-X"


@pytest.mark.anyio
async def test_system_endpoint():
    """System endpoint returns capability flags."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/v1/system")
    assert response.status_code == 200
    data = response.json()
    assert "capabilities" in data
    assert "data_sources" in data
    assert 1 in data["phases_complete"]


@pytest.mark.anyio
async def test_docs_available():
    """OpenAPI docs are served."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/docs")
    assert response.status_code == 200


@pytest.mark.anyio
async def test_unknown_route_returns_404():
    """Unknown routes return 404."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get("/api/v1/does_not_exist")
    assert response.status_code == 404


@pytest.mark.anyio
async def test_cors_headers_present():
    """CORS headers are present for allowed origins."""
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as client:
        response = await client.get(
            "/api/v1/health",
            headers={"Origin": "http://localhost:3000"}
        )
    assert response.status_code == 200
    # CORS header should be present
    assert "access-control-allow-origin" in response.headers
