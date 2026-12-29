import functools
import hashlib
import json
import os

import redis


def _get_redis():
  global _r
  if _r is None:
    _r = redis.Redis(
      host=os.environ["REDIS_HOST"],
      port=int(os.environ["REDIS_PORT"]),
      password=os.environ["REDIS_PASSWORD"],
      decode_responses=True,
    )
  return _r


_r = None


def cached(ttl: int = 3600):
  def decorator(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
      key = f"nhtsa:{func.__name__}:{hashlib.md5(json.dumps(kwargs, sort_keys=True).encode()).hexdigest()}"
      r = _get_redis()
      hit = r.get(key)
      if hit:
        return json.loads(hit)
      result = func(*args, **kwargs)
      r.setex(key, ttl, json.dumps(result))
      return result

    wrapper.__name__ = func.__name__
    wrapper.__doc__ = func.__doc__
    return wrapper

  return decorator
