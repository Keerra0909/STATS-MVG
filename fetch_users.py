import urllib.request
import json

url = "https://powerline-mvg-default-rtdb.firebaseio.com/users.json"
try:
    req = urllib.request.Request(url)
    with urllib.request.urlopen(req) as response:
        data = json.loads(response.read().decode('utf-8'))
        print(json.dumps(data, indent=2))
except Exception as e:
    print(f"Error fetching data: {e}")