with open('vendors_main.html', 'r', encoding='utf-16') as f:
    text = f.read()

viewPeticionesStart = text.find('<div id="viewPeticiones"')
viewEstanciasStart = text.find('<div id="viewEstancias"')

chunk = text[viewPeticionesStart:viewEstanciasStart]
opens = chunk.count('<div')
closes = chunk.count('</div')
print(f"Original opens: {opens}, Original closes: {closes}")
