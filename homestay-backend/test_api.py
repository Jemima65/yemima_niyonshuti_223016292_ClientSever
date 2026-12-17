import sys
import requests

SUPABASE = "https://tuuzhiooyoxnkhiyeejq.supabase.co"
KEY = "sb_publishable_perC-NZm9U0qZFA14enjzw_AbQiw676"
API = "http://127.0.0.1:8000"

email, password = sys.argv[1], sys.argv[2]
r = requests.post(f"{SUPABASE}/auth/v1/token?grant_type=password",
                  headers={"apikey": KEY},
                  json={"email": email, "password": password})
if r.status_code != 200:
    print("Login failed:", r.status_code, r.json().get("msg"))
    sys.exit()
h = {"Authorization": f"Bearer {r.json()['access_token']}"}

def show(label, resp):
    print(f"{label}: {resp.status_code} {resp.text[:150]}")

show("whoami", requests.get(f"{API}/whoami/", headers=h))
show("review listing 4 (never stayed)", requests.post(f"{API}/reviews/", headers=h, json={"listing": 4, "rating": 5}))
show("review listing 1 (past stay)", requests.post(f"{API}/reviews/", headers=h, json={"listing": 1, "rating": 5}))
show("review bad rating", requests.post(f"{API}/reviews/", headers=h, json={"listing": 1, "rating": 9}))
show("review missing listing", requests.post(f"{API}/reviews/", headers=h, json={"listing": 999, "rating": 5}))
show("create listing", requests.post(f"{API}/listings/", headers=h, json={"title": "Test", "price": 20, "image_url": "x"}))