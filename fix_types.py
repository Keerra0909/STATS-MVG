import urllib.request
import json

base_url = "https://powerline-mvg-default-rtdb.firebaseio.com"

# Fix the two entries with wrong type
to_fix = ["-OvMe0g50b5Z74BZLwXn", "-OvMe0nXnf5FmT9MWhcU"]

for key in to_fix:
    patch_data = json.dumps({"type": "D\u00edas de descanso"}).encode()
    req = urllib.request.Request(
        base_url + "/vacaciones/" + key + ".json",
        data=patch_data, method='PATCH',
        headers={'Content-Type': 'application/json'}
    )
    urllib.request.urlopen(req)
    print(f"Fixed: {key}")

# Verify
with urllib.request.urlopen(base_url + "/vacaciones.json") as r:
    vacs = json.loads(r.read().decode())

print("\nUpdated entries:")
for key in to_fix:
    v = vacs.get(key, {})
    print(f"  {key}: name={v.get('name')} | type='{v.get('type')}' | status={v.get('status')}")