import os, uuid, requests, pytest

BASE = os.environ.get("EXPO_PUBLIC_BACKEND_URL", "https://optimistic-varahamihira-6.preview.emergentagent.com").rstrip("/")

@pytest.fixture(scope="module")
def user():
    email = f"TEST_{uuid.uuid4().hex[:8]}@aura.app"
    r = requests.post(f"{BASE}/api/auth/login", json={"email": email, "name": "Test User"})
    assert r.status_code == 200, r.text
    u = r.json()
    assert u["balance_cents"] == 250000
    assert "_id" not in u
    return u

def test_root():
    r = requests.get(f"{BASE}/api/")
    assert r.status_code == 200

def test_login_seeds_txns(user):
    r = requests.get(f"{BASE}/api/users/{user['id']}/transactions")
    assert r.status_code == 200
    txns = r.json()
    assert len(txns) >= 8
    for t in txns: assert "_id" not in t

def test_get_user(user):
    r = requests.get(f"{BASE}/api/users/{user['id']}")
    assert r.status_code == 200
    assert r.json()["email"] == user["email"]

def test_get_user_404():
    r = requests.get(f"{BASE}/api/users/nonexistent-{uuid.uuid4()}")
    assert r.status_code == 404

def test_contacts():
    r = requests.get(f"{BASE}/api/contacts")
    assert r.status_code == 200
    cs = r.json()
    assert len(cs) == 6
    for c in cs:
        assert "id" in c and "handle" in c and "_id" not in c

def test_add_funds(user):
    r = requests.post(f"{BASE}/api/users/{user['id']}/add-funds", json={"amount_cents": 10000})
    assert r.status_code == 200
    new_bal = r.json()["balance_cents"]
    r2 = requests.get(f"{BASE}/api/users/{user['id']}")
    assert r2.json()["balance_cents"] == new_bal

def test_add_funds_invalid(user):
    r = requests.post(f"{BASE}/api/users/{user['id']}/add-funds", json={"amount_cents": 0})
    assert r.status_code == 400

def test_create_txn_sent_and_filter(user):
    before = requests.get(f"{BASE}/api/users/{user['id']}").json()["balance_cents"]
    r = requests.post(f"{BASE}/api/transactions", json={
        "user_id": user["id"], "counterparty_name": "Sarah Chen",
        "counterparty_handle": "@sarahc", "counterparty_initials": "SC",
        "amount_cents": 5000, "direction": "sent", "category": "Friends", "note": "TEST"})
    assert r.status_code == 200
    txn = r.json()
    assert requests.get(f"{BASE}/api/users/{user['id']}").json()["balance_cents"] == before - 5000
    # get single
    r2 = requests.get(f"{BASE}/api/transactions/{txn['id']}")
    assert r2.status_code == 200 and r2.json()["id"] == txn["id"]
    # filter sent
    r3 = requests.get(f"{BASE}/api/users/{user['id']}/transactions", params={"direction": "sent"})
    assert all(t["direction"] == "sent" for t in r3.json())

def test_insufficient_balance(user):
    r = requests.post(f"{BASE}/api/transactions", json={
        "user_id": user["id"], "counterparty_name": "X",
        "amount_cents": 99999999, "direction": "sent"})
    assert r.status_code == 400

def test_txn_404():
    r = requests.get(f"{BASE}/api/transactions/{uuid.uuid4()}")
    assert r.status_code == 404
