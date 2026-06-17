import urllib.request
import json

url_get = "https://powerline-mvg-default-rtdb.firebaseio.com/users.json"
req_get = urllib.request.Request(url_get)
with urllib.request.urlopen(req_get) as response:
    users = json.loads(response.read().decode('utf-8'))

for emp_id, user_data in users.items():
    if 'coworkers' in user_data:
        # Delete the coworkers node using DELETE method
        del_url = f"https://powerline-mvg-default-rtdb.firebaseio.com/users/{emp_id}/coworkers.json"
        req_del = urllib.request.Request(del_url, method='DELETE')
        urllib.request.urlopen(req_del)

# Print updated db
with urllib.request.urlopen(req_get) as response:
    users_updated = json.loads(response.read().decode('utf-8'))
    print(json.dumps(users_updated, indent=2))