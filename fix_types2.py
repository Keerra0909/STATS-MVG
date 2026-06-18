import urllib.request
import json

base_url = "https://powerline-mvg-default-rtdb.firebaseio.com"
to_fix = ["-OvMe0g50b5Z74BZLwXn", "-OvMe0nXnf5FmT9MWhcU"]

# Also fix the backfill script's auto-generation code to use proper type string
# First, let's patch the type using raw bytes to ensure correct UTF-8
for key in to_fix:
    # Build the JSON manually with the correct unicode character
    body = '{"type":"D\u00edas de descanso"}'.encode('utf-8')
    req = urllib.request.Request(
        base_url + "/vacaciones/" + key + ".json",
        data=body, method='PATCH',
        headers={'Content-Type': 'application/json; charset=utf-8'}
    )
    urllib.request.urlopen(req)
    print(f"Patched: {key}")

# Read back raw to verify
with urllib.request.urlopen(base_url + "/vacaciones/" + to_fix[0] + ".json") as r:
    raw = r.read().decode('utf-8')
    print("Raw from Firebase:", raw[:200])