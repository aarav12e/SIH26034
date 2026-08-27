"""
In-Memory High-Performance TTL & LRU Cache Engine for NirikshanAI
Provides ultra-fast microsecond responses for dashboard analytics,
statutory rules catalogs, and product barcode lookups.
"""
import time
import functools
import re
from typing import Any, Callable, Dict, Optional, Tuple
from threading import Lock

class TTLCache:
    def __init__(self, default_ttl: int = 60, max_size: int = 1024):
        self.default_ttl = default_ttl
        self.max_size = max_size
        self._cache: Dict[str, Tuple[Any, float]] = {}
        self._lock = Lock()

    def get(self, key: str) -> Optional[Any]:
        with self._lock:
            if key in self._cache:
                value, expiry = self._cache[key]
                if time.time() < expiry:
                    return value
                else:
                    del self._cache[key]
            return None

    def set(self, key: str, value: Any, ttl: Optional[int] = None) -> None:
        with self._lock:
            if len(self._cache) >= self.max_size:
                # Evict oldest 20%
                now = time.time()
                keys_to_remove = [k for k, (_, exp) in self._cache.items() if now >= exp]
                if not keys_to_remove:
                    keys_to_remove = list(self._cache.keys())[: max(1, self.max_size // 5)]
                for k in keys_to_remove:
                    self._cache.pop(k, None)

            expiry = time.time() + (ttl if ttl is not None else self.default_ttl)
            self._cache[key] = (value, expiry)

    def invalidate(self, pattern: Optional[str] = None) -> int:
        with self._lock:
            if not pattern:
                count = len(self._cache)
                self._cache.clear()
                return count
            regex = re.compile(pattern)
            keys_to_remove = [k for k in self._cache.keys() if regex.search(k)]
            for k in keys_to_remove:
                self._cache.pop(k, None)
            return len(keys_to_remove)

# Global singleton cache instance
cache_engine = TTLCache(default_ttl=120)

def cached(ttl_seconds: int = 120, key_prefix: str = ""):
    """Decorator to cache function results by arguments for high-throughput endpoints."""
    def decorator(func: Callable):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            # Generate deterministic cache key
            key_parts = [key_prefix or func.__name__]
            for a in args:
                if hasattr(a, "id"):
                    key_parts.append(str(a.id))
                elif isinstance(a, (str, int, float, bool)):
                    key_parts.append(str(a))
            for k, v in sorted(kwargs.items()):
                if hasattr(v, "id"):
                    key_parts.append(f"{k}:{v.id}")
                elif isinstance(v, (str, int, float, bool)):
                    key_parts.append(f"{k}:{v}")

            cache_key = ":".join(key_parts)
            cached_val = cache_engine.get(cache_key)
            if cached_val is not None:
                return cached_val

            result = func(*args, **kwargs)
            cache_engine.set(cache_key, result, ttl=ttl_seconds)
            return result
        return wrapper
    return decorator
