import urllib.request
import json

base_url = "https://powerline-mvg-default-rtdb.firebaseio.com"

with urllib.request.urlopen(base_url + "/vacaciones.json") as r:
    vacs = json.loads(r.read().decode())

print("All vacaciones entries:")
for key, v in vacs.items():
    print(f"  {key}: name={v.get('name')} | type='{v.get('type')}' | status={v.get('status')} | {v.get('start')} to {v.get('end')}")