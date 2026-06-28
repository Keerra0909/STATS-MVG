with open('vendors_main.html', 'r', encoding='utf-16') as f:
    text = f.read()

viewPeticionesStart = text.find('<div id="viewPeticiones"')
viewEstanciasStart = text.find('<div id="viewEstancias"')

chunk = text[viewPeticionesStart:viewEstanciasStart]
lines = chunk.split('\n')
for i, line in enumerate(lines):
    if line.strip():
        print(f"{i}: {line.encode('ascii', 'ignore').decode('ascii')}")
