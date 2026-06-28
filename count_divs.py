with open('vendedores.html', 'r', encoding='utf-8') as f:
    text = f.read()

viewPeticionesStart = text.find('<div id="viewPeticiones"')
viewEstanciasStart = text.find('<div id="viewEstancias"')

chunk = text[viewPeticionesStart:viewEstanciasStart]
opens = chunk.count('<div')
closes = chunk.count('</div')
print(f"opens: {opens}, closes: {closes}")
