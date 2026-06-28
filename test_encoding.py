with open("vendedores.html", "r", encoding="utf-8") as f:
    text = f.read()

import re
matches = re.finditer(r'Gesti.{1,4}n', text)
for match in matches:
    corrupted = match.group(0)
    print("Found:", ascii(corrupted))
    try:
        fixed = corrupted.encode('latin1').decode('utf-8')
        print("Fixed:", fixed)
    except Exception as e:
        pass
