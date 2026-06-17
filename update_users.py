import urllib.request
import json

url1 = "https://powerline-mvg-default-rtdb.firebaseio.com/users/117852.json"
data1 = json.dumps({"fullName": "NANCY ZAKHER MARCOTTE"}).encode('utf-8')
req1 = urllib.request.Request(url1, data=data1, method='PATCH', headers={'Content-Type': 'application/json'})
urllib.request.urlopen(req1)

url2 = "https://powerline-mvg-default-rtdb.firebaseio.com/users/120669.json"
data2 = json.dumps({"fullName": "ANTONIO DE JESUS GARCIA CUEVAS"}).encode('utf-8')
req2 = urllib.request.Request(url2, data=data2, method='PATCH', headers={'Content-Type': 'application/json'})
urllib.request.urlopen(req2)

url_get = "https://powerline-mvg-default-rtdb.firebaseio.com/users.json"
req_get = urllib.request.Request(url_get)
with urllib.request.urlopen(req_get) as response:
    data = json.loads(response.read().decode('utf-8'))
    print(json.dumps(data, indent=2))