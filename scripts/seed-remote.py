#!/usr/bin/env python3
"""
Fill the remote Qupi backend with realistic test data via the public API.

Usage:
  QUPI_PLAYER_EMAIL=you@example.com QUPI_PLAYER_PASSWORD=... python3 scripts/seed-remote.py

Optional (unlocks venue approval → public visibility → bookings/requests):
  QUPI_ADMIN_IDENTIFIER=+994500000001 QUPI_ADMIN_PASSWORD=QupiDev123!

Created venue ids persist in scripts/.seed-state.json so re-runs don't duplicate.

What it creates (idempotent-ish — skips venues that already exist by name):
  - a venue-owner account (qupi.owner.seed@qupitest.dev / QupiDev123!) with 5 venues + courts
  - phone-verifies both accounts using the dev master OTP (111111)
  - bookings for the player (active / reschedule-requested / cancelled)
  - player requests on active bookings, joined by a second seeded player
  - saved venues, favorite sports, a support ticket

NOT possible via the public API (needs `npx prisma db seed` or DB access):
  tournaments, community posts, conversations (no create endpoints).
"""
import json
import os
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

BASE = os.environ.get("QUPI_API", "https://qupi-backend-production.up.railway.app/v1")
MASTER_OTP = "111111"
SSL_CTX = ssl._create_unverified_context()
STATE_FILE = os.path.join(os.path.dirname(__file__), ".seed-state.json")


def load_state():
    try:
        with open(STATE_FILE) as f:
            return json.load(f)
    except Exception:
        return {"venues": {}}


def save_state(state):
    with open(STATE_FILE, "w") as f:
        json.dump(state, f, indent=1)

OWNER = {"email": "qupi.owner.seed@qupitest.dev", "phone": "+994512000001",
         "password": "QupiDev123!", "fullName": "Qupi Seed Owner"}
PLAYER2 = {"email": "qupi.player2.seed@qupitest.dev", "phone": "+994512000002",
           "password": "QupiDev123!", "fullName": "Kamran Huseynov"}

VENUES = [
    {"name": "Elite Arena Baku", "sports": ["FOOTBALL"], "amenities": ["PARKING", "SHOWERS"],
     "address": "Heydar Aliyev Ave. 103", "lat": 40.4093, "lng": 49.8671,
     "desc": "Premium indoor football arena with pro turf and night lighting.",
     "courts": [{"name": "Main Pitch", "sport": "FOOTBALL", "capacity": 10, "pricePerHour": 50},
                {"name": "Side Pitch", "sport": "FOOTBALL", "capacity": 10, "pricePerHour": 40}]},
    {"name": "Urban Arena", "sports": ["FOOTBALL", "BASKETBALL"], "amenities": ["PARKING"],
     "address": "Nizami St. 55", "lat": 40.3772, "lng": 49.8532,
     "desc": "Downtown multisport arena — 5-a-side football and streetball courts.",
     "courts": [{"name": "Football Court", "sport": "FOOTBALL", "capacity": 10, "pricePerHour": 35},
                {"name": "Basketball Court", "sport": "BASKETBALL", "capacity": 10, "pricePerHour": 30}]},
    {"name": "Skyline Court", "sports": ["BASKETBALL"], "amenities": ["SHOWERS"],
     "address": "28 May St. 4", "lat": 40.3791, "lng": 49.8468,
     "desc": "Rooftop basketball court with a city view.",
     "courts": [{"name": "Center Court", "sport": "BASKETBALL", "capacity": 10, "pricePerHour": 30}]},
    {"name": "Riverside Tennis Club", "sports": ["TENNIS"], "amenities": ["PARKING", "SHOWERS"],
     "address": "Baku Boulevard 12", "lat": 40.3689, "lng": 49.8412,
     "desc": "Four clay courts by the boulevard, rackets available on site.",
     "courts": [{"name": "Clay 1", "sport": "TENNIS", "capacity": 4, "pricePerHour": 25},
                {"name": "Clay 2", "sport": "TENNIS", "capacity": 4, "pricePerHour": 25}]},
    {"name": "Padel House Baku", "sports": ["PADEL"], "amenities": ["SHOWERS"],
     "address": "Ganjlik Ave. 8", "lat": 40.4009, "lng": 49.8511,
     "desc": "Baku's first dedicated padel club — panoramic glass courts.",
     "courts": [{"name": "Panorama 1", "sport": "PADEL", "capacity": 4, "pricePerHour": 40},
                {"name": "Panorama 2", "sport": "PADEL", "capacity": 4, "pricePerHour": 40}]},
]


def req(method, path, body=None, params=None, token=None):
    url = BASE + path
    if params:
        qs = urllib.parse.urlencode({k: v for k, v in params.items() if v is not None})
        if qs:
            url += "?" + qs
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r, timeout=25, context=SSL_CTX) as resp:
            return resp.status, json.loads(resp.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read().decode())
        except Exception:
            return e.code, {}


def unwrap(b):
    return b.get("data", b) if isinstance(b, dict) else b


def err(b):
    return (b.get("error") or {}).get("message", str(b)[:200]) if isinstance(b, dict) else str(b)[:200]


def login(identifier, password):
    st, b = req("POST", "/auth/login", {"identifier": identifier, "password": password})
    if st != 200:
        return None, None
    d = unwrap(b)
    return d["tokens"]["accessToken"], d["user"]


def ensure_account(acc, user_type):
    tok, user = login(acc["email"], acc["password"])
    if not tok:
        st, b = req("POST", "/auth/register", {
            "fullName": acc["fullName"], "phone": acc["phone"], "email": acc["email"],
            "password": acc["password"], "userType": user_type, "acceptedTerms": True})
        if st not in (200, 201):
            print(f"  !! register {acc['email']}: {st} {err(b)}")
            return None, None
        d = unwrap(b)
        tok, user = d["tokens"]["accessToken"], d["user"]
    if user and not user.get("phoneVerified"):
        req("POST", "/auth/phone-verifications", {"phone": acc["phone"]}, token=tok)
        st, b = req("POST", "/auth/phone-verifications/confirm",
                    {"phone": acc["phone"], "code": MASTER_OTP}, token=tok)
        print(f"  phone verify {acc['email']}: {st}")
    return tok, user


def main():
    player_email = os.environ.get("QUPI_PLAYER_EMAIL")
    player_password = os.environ.get("QUPI_PLAYER_PASSWORD")
    if not player_email or not player_password:
        sys.exit("Set QUPI_PLAYER_EMAIL and QUPI_PLAYER_PASSWORD env vars.")

    report = {"created": [], "skipped": [], "failed": []}

    print("== 1. Accounts")
    ptok, puser = login(player_email, player_password)
    if not ptok:
        sys.exit("Player login failed — check credentials.")
    print(f"  player: {puser['fullName']} ({', '.join(puser['roles'])})")
    if not puser.get("phoneVerified") and puser.get("phone"):
        req("POST", "/auth/phone-verifications", {"phone": puser["phone"]}, token=ptok)
        st, _ = req("POST", "/auth/phone-verifications/confirm",
                    {"phone": puser["phone"], "code": MASTER_OTP}, token=ptok)
        print(f"  player phone verified: {st == 200}")

    otok, _ = ensure_account(OWNER, "venue_owner")
    p2tok, _ = ensure_account(PLAYER2, "player")
    if not otok:
        sys.exit("Owner account could not be created.")

    print("== 2. Venues")
    state = load_state()
    st, b = req("GET", "/venues", params={"city": "Baku", "limit": 50}, token=ptok)
    existing = {v["name"] for v in (unwrap(b).get("items") or [])}
    existing |= set(state["venues"].keys())
    venue_ids = {}
    for i, v in enumerate(VENUES):
        if v["name"] in existing:
            report["skipped"].append(f"venue '{v['name']}' (already exists)")
            continue
        payload = {
            "name": v["name"], "type": "MULTISPORT", "contactNumber": OWNER["phone"],
            "description": v["desc"], "address": v["address"], "city": "Baku",
            "countryCode": "AZ", "timezone": "Asia/Baku", "lat": v["lat"], "lng": v["lng"],
            "workingHours": {"default": "08:00-23:00"},
            "photos": [f"https://picsum.photos/seed/qupi-{i}-{n}/800/600" for n in range(3)],
            "amenities": v["amenities"], "sports": v["sports"], "courts": v["courts"],
        }
        st, b = req("POST", "/owner/venues", payload, token=otok)
        if st in (200, 201):
            d = unwrap(b)
            vid = d.get("venueId") or d.get("id")
            venue_ids[v["name"]] = vid
            state["venues"][v["name"]] = vid
            save_state(state)
            report["created"].append(f"venue '{v['name']}'")
            print(f"  + {v['name']} → {vid} (status: {d.get('status')})")
        else:
            report["failed"].append(f"venue '{v['name']}': {st} {err(b)}")
            print(f"  !! {v['name']}: {st} {err(b)}")

    # Admin approval (optional — requires admin credentials)
    admin_id = os.environ.get("QUPI_ADMIN_IDENTIFIER")
    admin_pw = os.environ.get("QUPI_ADMIN_PASSWORD")
    if admin_id and admin_pw:
        print("== 2b. Admin approval")
        atok, _ = login(admin_id, admin_pw)
        if not atok:
            print("  !! admin login failed")
            report["failed"].append("admin login failed")
        else:
            for name, vid in state["venues"].items():
                if not vid:
                    print(f"  ?? '{name}' id unknown — approve manually or via /admin venue list")
                    continue
                st, b = req("POST", f"/admin/venues/{vid}/verification",
                            {"decision": "APPROVE", "note": "Approved by seed script"}, token=atok)
                print(f"  approve '{name}': {st}{'' if st in (200, 201) else ' ' + err(b)}")

    print("== 3. Public visibility check")
    st, b = req("GET", "/venues", params={"city": "Baku", "limit": 50}, token=ptok)
    visible = {v["name"]: v for v in (unwrap(b).get("items") or [])}
    print(f"  publicly visible venues: {len(visible)} → {sorted(visible)}")
    if not visible:
        print("  !! Venues need ADMIN approval to be listed (POST /admin/venues/:id/verification).")
        report["failed"].append("venues not publicly visible — admin approval required")

    # Book on any visible venue with courts
    print("== 4. Bookings (player)")
    bookings = []
    tomorrow = (datetime.now(timezone.utc) + timedelta(days=1)).strftime("%Y-%m-%d")
    day_after = (datetime.now(timezone.utc) + timedelta(days=2)).strftime("%Y-%m-%d")
    target_names = [n for n in visible if visible[n].get("id")][:3]
    for idx, name in enumerate(target_names):
        vid = visible[name]["id"]
        st, b = req("GET", f"/venues/{vid}", token=ptok)
        courts = unwrap(b).get("courts") or []
        if not courts:
            continue
        cid = courts[0]["id"]
        date = tomorrow if idx % 2 == 0 else day_after
        st, b = req("GET", f"/venues/{vid}/availability",
                    params={"date": date, "durationMinutes": 60}, token=ptok)
        av = unwrap(b)
        slots = av.get("slots") or av.get("items") or []
        free = [s for s in slots if s.get("available", True)]
        if not free:
            report["skipped"].append(f"booking at '{name}' — no free slots")
            continue
        starts = free[min(idx * 2, len(free) - 1)].get("startsAt") or free[0].get("startTime")
        sel = {"venueId": vid, "courtId": cid, "startsAt": starts, "durationMinutes": 60, "players": 8}
        req("POST", "/bookings/quote", sel, token=ptok)
        st, b = req("POST", "/bookings", {**sel, "notes": "Seed booking"}, token=ptok)
        if st in (200, 201):
            bid = unwrap(b).get("id")
            bookings.append(bid)
            report["created"].append(f"booking at '{name}' ({starts})")
            print(f"  + booking {bid} @ {name} {starts}")
        else:
            report["failed"].append(f"booking at '{name}': {st} {err(b)}")
            print(f"  !! booking @ {name}: {st} {err(b)}")

    # Vary statuses: 2nd → reschedule-requested, 3rd → cancelled
    if len(bookings) > 1:
        st, _ = req("POST", f"/bookings/{bookings[1]}/reschedule-requests",
                    {"startsAt": (datetime.now(timezone.utc) + timedelta(days=3, hours=18)).strftime("%Y-%m-%dT%H:00:00Z"),
                     "durationMinutes": 60}, token=ptok)
        print(f"  reschedule request on booking 2: {st}")
    if len(bookings) > 2:
        st, _ = req("POST", f"/bookings/{bookings[2]}/cancellations", {"reason": "Plans changed"}, token=ptok)
        print(f"  cancel booking 3: {st}")

    print("== 5. Player requests")
    pr_id = None
    if bookings:
        st, b = req("POST", "/player-requests", {
            "bookingId": bookings[0], "playersNeeded": 3, "skillLevel": "INTERMEDIATE",
            "position": "Goalkeeper", "pricePerPerson": 6,
            "description": "Friendly but competitive game — need a keeper and two outfielders.",
            "contactMethod": "IN_APP"}, token=ptok)
        if st in (200, 201):
            pr_id = unwrap(b).get("id")
            report["created"].append("player request (goalkeeper +3)")
            print(f"  + player request {pr_id}")
            if p2tok and pr_id:
                st, b = req("POST", f"/player-requests/{pr_id}/join", token=p2tok)
                print(f"  player2 joined: {st}")
        else:
            report["failed"].append(f"player request: {st} {err(b)}")
            print(f"  !! player request: {st} {err(b)}")

    print("== 6. Extras")
    for name in list(visible)[:2]:
        st, _ = req("POST", f"/users/me/saved-venues/{visible[name]['id']}", token=ptok)
        print(f"  saved venue '{name}': {st}")
    st, _ = req("PATCH", "/users/me/preferences/sports", {"sports": ["FOOTBALL", "BASKETBALL", "PADEL"]}, token=ptok)
    print(f"  favorite sports: {st}")
    st, _ = req("PATCH", "/users/me/skill-level", {"skillLevel": "INTERMEDIATE"}, token=ptok)
    print(f"  skill level: {st}")
    st, b = req("POST", "/support/tickets", {
        "category": "BOOKING", "subject": "Test ticket (seed)",
        "description": "Generated by scripts/seed-remote.py — safe to close."}, token=ptok)
    print(f"  support ticket: {st}")

    print("\n== Report")
    for k in ("created", "skipped", "failed"):
        for line in report[k]:
            print(f"  [{k}] {line}")
    print("\nNOT creatable via public API (need prisma db seed / admin):"
          "\n  tournaments, community posts, conversations, notifications")


if __name__ == "__main__":
    main()
