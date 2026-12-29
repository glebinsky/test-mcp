import requests

from cache import cached

VPIC_URL = "https://vpic.nhtsa.dot.gov/api/vehicles"


@cached(ttl=86400)
def decode_vin(vin: str, model_year: str | None = None) -> dict:
  """Flat decode — returns a single dict of values."""
  url = f"{VPIC_URL}/DecodeVinValues/{vin}"
  params = {"format": "json"}
  if model_year:
    params["modelyear"] = model_year
  r = requests.get(url, params=params, timeout=20)
  r.raise_for_status()
  return r.json()["Results"][0]


@cached(ttl=86400)
def decode_vin_batch(vins: list[str]) -> list[dict]:
  """Batch decode up to 50 VINs in one call."""
  if len(vins) > 50:
    raise ValueError(f"vPIC batch limit is 50, got {len(vins)}")
  url = f"{VPIC_URL}/DecodeVinValuesBatch"
  data = {"format": "json", "data": ";".join(vins)}
  r = requests.post(url, data=data, timeout=30)
  r.raise_for_status()
  return r.json()["Results"]


@cached(ttl=86400)
def get_models(make: str) -> list[dict]:
  """Get all models for a make."""
  url = f"{VPIC_URL}/GetModelsForMake/{make}"
  r = requests.get(url, params={"format": "json"}, timeout=20)
  r.raise_for_status()
  return r.json()["Results"]
