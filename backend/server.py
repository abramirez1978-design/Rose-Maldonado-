from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import random
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone, timedelta


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()
api_router = APIRouter(prefix="/api")


# ---------- Models ----------
class User(BaseModel):
    id: str
    email: str
    name: str
    avatar_initials: str
    balance_cents: int
    created_at: datetime


class LoginRequest(BaseModel):
    email: EmailStr
    name: Optional[str] = None


class AddFundsRequest(BaseModel):
    amount_cents: int


class Contact(BaseModel):
    id: str
    name: str
    handle: str
    initials: str


class Transaction(BaseModel):
    id: str
    user_id: str
    counterparty_name: str
    counterparty_handle: str
    counterparty_initials: str
    amount_cents: int  # positive value
    direction: Literal["sent", "received"]
    category: str  # e.g., Friends, Groceries, Coffee, Rent, Subscription
    note: Optional[str] = ""
    created_at: datetime
    status: Literal["completed", "pending"] = "completed"


class CreateTransactionRequest(BaseModel):
    user_id: str
    counterparty_name: str
    counterparty_handle: Optional[str] = None
    counterparty_initials: Optional[str] = None
    amount_cents: int
    direction: Literal["sent", "received"]
    category: Optional[str] = "Friends"
    note: Optional[str] = ""


# ---------- Helpers ----------
def initials_from_name(name: str) -> str:
    parts = [p for p in name.strip().split() if p]
    if not parts:
        return "??"
    if len(parts) == 1:
        return parts[0][:2].upper()
    return (parts[0][0] + parts[-1][0]).upper()


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


SEED_CONTACTS = [
    {"name": "Sarah Chen", "handle": "@sarahc", "initials": "SC"},
    {"name": "John Rivera", "handle": "@johnr", "initials": "JR"},
    {"name": "Maya Patel", "handle": "@mayap", "initials": "MP"},
    {"name": "Liam Foster", "handle": "@liamf", "initials": "LF"},
    {"name": "Ava Nguyen", "handle": "@avan", "initials": "AN"},
    {"name": "Noah Kim", "handle": "@noahk", "initials": "NK"},
]

SEED_MERCHANTS = [
    {"name": "Blue Bottle Coffee", "handle": "@bluebottle", "initials": "BB", "category": "Coffee"},
    {"name": "Whole Foods", "handle": "@wholefoods", "initials": "WF", "category": "Groceries"},
    {"name": "Netflix", "handle": "@netflix", "initials": "NF", "category": "Subscription"},
    {"name": "Uber", "handle": "@uber", "initials": "UB", "category": "Transport"},
    {"name": "Spotify", "handle": "@spotify", "initials": "SP", "category": "Subscription"},
]


async def seed_transactions_for_user(user_id: str):
    """Seed 10 demo transactions across last 20 days."""
    txns = []
    for i in range(10):
        if random.random() < 0.6:
            c = random.choice(SEED_CONTACTS)
            direction = random.choice(["sent", "received"])
            category = "Friends"
            note = random.choice(["Dinner split", "Concert tix", "Coffee", "Thanks!", "Uber back"])
            amount = random.randint(500, 9500)
        else:
            c = random.choice(SEED_MERCHANTS)
            direction = "sent"
            category = c.get("category", "Shopping")
            note = ""
            amount = random.randint(400, 4200)
        created = now_utc() - timedelta(days=random.randint(0, 20), hours=random.randint(0, 23), minutes=random.randint(0, 59))
        txn = Transaction(
            id=str(uuid.uuid4()),
            user_id=user_id,
            counterparty_name=c["name"],
            counterparty_handle=c["handle"],
            counterparty_initials=c["initials"],
            amount_cents=amount,
            direction=direction,
            category=category,
            note=note,
            created_at=created,
            status="completed",
        )
        txns.append(txn.dict())
    if txns:
        await db.transactions.insert_many(txns)


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"message": "Aura Demo API"}


@api_router.post("/auth/login", response_model=User)
async def login(payload: LoginRequest):
    email = payload.email.lower()
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        return User(**existing)
    name = payload.name or email.split("@")[0].replace(".", " ").title()
    user = User(
        id=str(uuid.uuid4()),
        email=email,
        name=name,
        avatar_initials=initials_from_name(name),
        balance_cents=2750000,  # $27,500.00 starting demo balance
        created_at=now_utc(),
    )
    await db.users.insert_one(user.dict())
    await seed_transactions_for_user(user.id)
    return user


@api_router.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str):
    doc = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="User not found")
    return User(**doc)


@api_router.post("/users/{user_id}/add-funds", response_model=User)
async def add_funds(user_id: str, payload: AddFundsRequest):
    if payload.amount_cents <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")
    doc = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="User not found")
    new_balance = doc["balance_cents"] + payload.amount_cents
    await db.users.update_one({"id": user_id}, {"$set": {"balance_cents": new_balance}})
    # Record a "received" transaction from "Demo Top-Up"
    txn = Transaction(
        id=str(uuid.uuid4()),
        user_id=user_id,
        counterparty_name="Demo Top-Up",
        counterparty_handle="@demo",
        counterparty_initials="DT",
        amount_cents=payload.amount_cents,
        direction="received",
        category="Top-Up",
        note="Demo funds added",
        created_at=now_utc(),
        status="completed",
    )
    await db.transactions.insert_one(txn.dict())
    doc["balance_cents"] = new_balance
    return User(**doc)


@api_router.get("/contacts", response_model=List[Contact])
async def get_contacts():
    contacts = []
    for c in SEED_CONTACTS:
        contacts.append(Contact(
            id=str(uuid.uuid5(uuid.NAMESPACE_DNS, c["handle"])),
            name=c["name"],
            handle=c["handle"],
            initials=c["initials"],
        ))
    return contacts


@api_router.post("/transactions", response_model=Transaction)
async def create_transaction(payload: CreateTransactionRequest):
    doc = await db.users.find_one({"id": payload.user_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="User not found")
    if payload.amount_cents <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")

    initials = payload.counterparty_initials or initials_from_name(payload.counterparty_name)
    handle = payload.counterparty_handle or "@" + payload.counterparty_name.lower().replace(" ", "")

    # Update balance
    if payload.direction == "sent":
        if doc["balance_cents"] < payload.amount_cents:
            raise HTTPException(status_code=400, detail="Insufficient demo balance")
        new_balance = doc["balance_cents"] - payload.amount_cents
    else:
        new_balance = doc["balance_cents"] + payload.amount_cents
    await db.users.update_one({"id": payload.user_id}, {"$set": {"balance_cents": new_balance}})

    txn = Transaction(
        id=str(uuid.uuid4()),
        user_id=payload.user_id,
        counterparty_name=payload.counterparty_name,
        counterparty_handle=handle,
        counterparty_initials=initials,
        amount_cents=payload.amount_cents,
        direction=payload.direction,
        category=payload.category or "Friends",
        note=payload.note or "",
        created_at=now_utc(),
        status="completed",
    )
    await db.transactions.insert_one(txn.dict())
    return txn


@api_router.get("/users/{user_id}/transactions", response_model=List[Transaction])
async def list_transactions(user_id: str, direction: Optional[str] = None, limit: int = 100):
    query = {"user_id": user_id}
    if direction in ("sent", "received"):
        query["direction"] = direction
    cursor = db.transactions.find(query, {"_id": 0}).sort("created_at", -1).limit(limit)
    docs = await cursor.to_list(length=limit)
    return [Transaction(**d) for d in docs]


@api_router.get("/transactions/{txn_id}", response_model=Transaction)
async def get_transaction(txn_id: str):
    doc = await db.transactions.find_one({"id": txn_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return Transaction(**doc)


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def bump_demo_balances():
    # Portfolio-demo balance was bumped to $27,500. Bring every existing
    # demo user up to at least that amount so the change is visible without
    # needing to re-register.
    await db.users.update_many(
        {"balance_cents": {"$lt": 2750000}},
        {"$set": {"balance_cents": 2750000}},
    )


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
