import os

import requests
from dotenv import load_dotenv
from fastmcp import FastMCP

from cache import cached
from tools.vpic import decode_vin

SAFETY_URL = "https://api.nhtsa.gov"

load_dotenv()
DATA_GOV_API_TOKEN = os.environ["DATA_GOV_API_TOKEN"]


def register_safety_tools(mcp: FastMCP):
  def _get(endpoint: str, **params) -> list[dict]:
    """Shared helper — injects api_key into every call."""
    params["api_key"] = DATA_GOV_API_TOKEN
    r = requests.get(f"{SAFETY_URL}/{endpoint}", params=params, timeout=20)
    r.raise_for_status()
    return r.json().get("results", [])

  @cached(ttl=3600)
  @mcp.tool
  def get_recalls(make: str, model: str, model_year: str) -> list[dict]:
    return _get(
      "recalls/recallsByVehicle", make=make, model=model, modelYear=model_year
    )

  @cached(ttl=3600)
  @mcp.tool
  def get_complaints(make: str, model: str, model_year: str) -> list[dict]:
    return _get(
      "complaints/complaintsByVehicle",
      make=make,
      model=model,
      modelYear=model_year,
    )

  @cached(ttl=86400)
  @mcp.tool
  def get_5star_rating(make: str, model: str, model_year: str) -> list[dict]:
    return _get("cars/vehicle", make=make, model=model, modelYear=model_year)

  @cached(ttl=86400)
  @mcp.tool
  def list_model_years(issue_type: str = "r") -> list[dict]:
    """r=recalls, c=complaints, b=both"""
    return _get("products/vehicle/modelYears", issueType=issue_type)

  @cached(ttl=86400)
  @mcp.tool
  def list_makes(model_year: str, issue_type: str = "r") -> list[dict]:
    return _get("products/vehicle/makes", modelYear=model_year, issueType=issue_type)

  @cached(ttl=86400)
  @mcp.tool
  def list_models(make: str, model_year: str, issue_type: str = "r") -> list[dict]:
    return _get(
      "products/vehicle/models",
      make=make,
      modelYear=model_year,
      issueType=issue_type,
    )

  @cached(ttl=3600)
  # --- Full pipeline: VIN → decode → recalls + complaints ---
  @mcp.tool
  def full_report(vin: str) -> dict:
    # Step 1: decode via vPIC (no key)
    v = decode_vin(vin)
    make, model, year = v["Make"], v["Model"], v["ModelYear"]

    # Step 2: look up safety data (uses api.data.gov key)
    recalls = get_recalls(make, model, year)
    complaints = get_complaints(make, model, year)

    return {
      "vin": vin,
      "vehicle": {
        "make": make,
        "model": model,
        "year": year,
        "trim": v.get("Trim"),
      },
      "recalls": [
        {
          "campaign": r["NHTSACampaignNumber"],
          "summary": r["Component"],
          "date": r["ReportReceivedDate"],
        }
        for r in recalls
      ],
      "complaint_count": len(complaints),
    }
