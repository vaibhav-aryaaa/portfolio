import pytest
from main import limiter

@pytest.fixture(autouse=True)
def reset_rate_limiter():
    """Reset the slowapi rate limiter memory storage before and after each test to prevent cross-test rate limit hits."""
    if hasattr(limiter, "_storage") and hasattr(limiter._storage, "reset"):
        limiter._storage.reset()
    yield
    if hasattr(limiter, "_storage") and hasattr(limiter._storage, "reset"):
        limiter._storage.reset()
