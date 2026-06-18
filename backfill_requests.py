import urllib.request
import json
import time

base_url = "https://powerline-mvg-default-rtdb.firebaseio.com"

with urllib.request.urlopen(base_url + "/estancias.json") as r:
    estancias = json.loads(r.read().decode())

created = []
for key, est in estancias.items():
    if est.get('status') == 'APROBADA' and not est.get('autoRequestGenerated'):
        is_day_pass = est.get('type') == 'Day Pass'
        nights = 1
        if not is_day_pass and est.get('dateStart') and est.get('dateEnd'):
            from datetime import date
            d1 = date.fromisoformat(est['dateStart'])
            d2 = date.fromisoformat(est['dateEnd'])
            nights = max(1, (d2 - d1).days)
        
        req_type = 'Dias de descanso' if nights < 3 else 'Vacaciones'
        
        payload = {
            "name": est.get('name', ''),
            "start": est.get('dateStart') or est.get('date', ''),
            "end": est.get('dateEnd') or est.get('dateStart') or est.get('date', ''),
            "reason": "Auto-generado: aprobacion de " + est.get('type','') + " en " + est.get('hotel',''),
            "type": req_type,
            "status": "PENDIENTE",
            "timestamp": int(time.time() * 1000),
            "fromEstanciaId": key
        }
        
        # Push to vacaciones
        data = json.dumps(payload).encode()
        req = urllib.request.Request(base_url + "/vacaciones.json", data=data, method='POST',
                                     headers={'Content-Type': 'application/json'})
        urllib.request.urlopen(req)
        
        # Mark as generated
        patch_data = json.dumps({"autoRequestGenerated": True}).encode()
        patch_req = urllib.request.Request(base_url + "/estancias/" + key + ".json",
                                            data=patch_data, method='PATCH',
                                            headers={'Content-Type': 'application/json'})
        urllib.request.urlopen(patch_req)
        
        created.append(f"  Created '{req_type}' request for {est.get('name')} ({est.get('type')}) - {nights} nights")

print("Done! Created:")
for c in created:
    print(c)