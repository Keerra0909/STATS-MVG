import urllib.request, json

base_url = "https://powerline-mvg-default-rtdb.firebaseio.com"

# Get all vacaciones
with urllib.request.urlopen(base_url + "/vacaciones.json") as r:
    vacs = json.loads(r.read().decode('utf-8'))

# Find the ones with fromEstanciaId and wrong type encoding
for key, v in vacs.items():
    t = v.get('type', '')
    print(f"{key}: type bytes = {[hex(b) for b in t.encode('utf-8')[:6]]} | value = {repr(t)}")