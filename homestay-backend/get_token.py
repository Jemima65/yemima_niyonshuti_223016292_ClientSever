import requests

URL = "https://tuuzhiooyoxnkhiyeejq.supabase.co/auth/v1/token?grant_type=password"
KEY = "sb_publishable_perC-NZm9U0qZFA14enjzw_AbQiw676"
r = requests.post(URL,
     headers={"apikey": KEY},
     json={"email": "niyojemima700@gmail.com", "password": "jemima20"})
print(r.status_code)
print(r.json())