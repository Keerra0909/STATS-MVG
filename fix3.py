import os

with open('vendedores.html', 'rb') as f:
    text = f.read().decode('utf-8', errors='replace')

# 1. Restore font
text = text.replace(
    '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">',
    '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">'
)
text = text.replace(
    "font-family: 'Outfit', 'Inter', sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;",
    "font-family: 'Plus Jakarta Sans', sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;"
)

# 2. Fix the header block specifically
text = text.replace(
    '<div class="pet-header">',
    '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">'
)
text = text.replace(
    '<h1>Mis Peticiones</h1>',
    '<h2 style="font-size: 1.8rem; margin: 0; display: flex; align-items: center; gap: 0.5rem;" id="peticionesTitle">&#x1F4CB; Mis Peticiones</h2>'
)
text = text.replace(
    '<p>Gestiona tus solicitudes de D\ufffdas Libres y Vacaciones de manera r\ufffdpida.</p>',
    '<p style="color: #9ca3af; margin: 0.3rem 0 0 0;">Gestiona tus solicitudes de D\u00EDas Libres y Vacaciones de manera r\u00E1pida.</p>'
)

# 3. Fix encoding typos in form labels
text = text.replace('Tipo de Petici\ufffdn', 'Tipo de Petici\u00f3n')
text = text.replace('D\ufffda Libre', 'D\u00eda Libre')

with open('vendedores.html', 'wb') as f:
    f.write(text.encode('utf-8'))

with open('peticiones_v3.js', 'rb') as f:
    js_text = f.read().decode('utf-8', errors='replace')
js_text = js_text.replace('D\ufffda Libre', 'D\u00eda Libre')
js_text = js_text.replace('Petici\ufffdn', 'Petici\u00f3n')
with open('peticiones_v3.js', 'wb') as f:
    f.write(js_text.encode('utf-8'))

print("All done smoothly")
