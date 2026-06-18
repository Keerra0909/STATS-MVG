import urllib.request
import json
import time

base_url = "https://powerline-mvg-default-rtdb.firebaseio.com"

# Fetch all estancias
with urllib.request.urlopen(base_url + "/estancias.json") as r:
    estancias = json.loads(r.read().decode())

print("All estancias:")
if estancias:
    for key, est in estancias.items():
        print(f"  {key}: {est.get('name')} | {est.get('type')} | status={est.get('status')} | autoReq={est.get('autoRequestGenerated')}")
else:
    print("  None found")