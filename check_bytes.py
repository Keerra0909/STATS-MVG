import urllib.request
import json

base_url = "https://powerline-mvg-default-rtdb.firebaseio.com"
with urllib.request.urlopen(base_url + "/vacaciones/-OvMe0g50b5Z74BZLwXn.json") as r:
    raw = r.read().decode('utf-8')
    data = json.loads(raw)
    t = data.get('type', '')
    print("Type:", t)
    print("Bytes:", [hex(b) for b in t.encode('utf-8')])