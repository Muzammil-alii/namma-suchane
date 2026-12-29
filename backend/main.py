import os

import httpx
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

URL = os.environ["SUPABASE_URL"]
KEY = os.environ["SUPABASE_ANON_KEY"]

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=os.getenv("ORIGINS", "*").split(","),
                   allow_methods=["*"], allow_headers=["*"])


class Suggestion(BaseModel):
    category_id: int
    title: str = Field(min_length=5, max_length=100)
    description: str = Field(min_length=10, max_length=1000)
    district: str
    town: str = Field(min_length=2, max_length=80)
    ward: int = Field(ge=1, le=999)
    address: str = Field(min_length=5, max_length=300)
    pincode: str = Field(pattern=r"^5[6-9]\d{4}$")
    latitude: float | None = Field(default=None, ge=11.5, le=18.5)
    longitude: float | None = Field(default=None, ge=74.0, le=78.6)


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/pincode/{pin}")
def pincode(pin: str):
    if not (pin.isdigit() and len(pin) == 6):
        raise HTTPException(400, "PIN must be 6 digits")
    data = httpx.get(f"https://api.postalpincode.in/pincode/{pin}", timeout=10).json()[0]
    offices = data.get("PostOffice") or []
    if not offices or offices[0]["State"] != "Karnataka":
        raise HTTPException(404, "Not a Karnataka PIN code")
    return {"areas": [o["Name"] for o in offices]}


@app.post("/suggestions")
def create(item: Suggestion, authorization: str = Header()):
    headers = {"apikey": KEY, "Authorization": authorization}
    user = httpx.get(f"{URL}/auth/v1/user", headers=headers)
    if user.status_code != 200:
        raise HTTPException(401, "Please log in again")
    row = item.model_dump() | {"user_id": user.json()["id"]}
    res = httpx.post(f"{URL}/rest/v1/suggestions", headers=headers, json=row)
    if res.status_code != 201:
        raise HTTPException(400, "Database rejected the data")
    return {"ok": True}
