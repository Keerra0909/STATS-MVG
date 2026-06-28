import os

with open('vendedores.html', 'rb') as f:
    content = f.read().decode('utf-8', errors='replace')

# 1. Restore font
content = content.replace(
    '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">',
    '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">'
)
content = content.replace(
    "font-family: 'Outfit', 'Inter', sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;",
    "font-family: 'Plus Jakarta Sans', sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;"
)

# 2. Fix the header block (EXACT MULTI-LINE STRING MATCH)
old_header = '''<div class="pet-header">
                            <div>
                                <h1>Mis Peticiones</h1>
                                <p>Gestiona tus solicitudes de D\ufffdas Libres y Vacaciones de manera r\ufffdpida.</p>
                            </div>
                                            <div style="max-width: 600px; margin: 0 auto 2rem auto;">'''

new_header = '''<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                            <div>
                                <h2 style="font-size: 1.8rem; margin: 0; display: flex; align-items: center; gap: 0.5rem;" id="peticionesTitle">&#x1F4CB; Mis Peticiones</h2>
                                <p style="color: #9ca3af; margin: 0.3rem 0 0 0;">Gestiona tus solicitudes de D\u00EDas Libres y Vacaciones de manera r\u00E1pida.</p>
                            </div>
                        </div>
                        <div style="max-width: 600px; margin: 0 auto 2rem auto;">'''

content = content.replace(old_header, new_header)

# 3. Fix encoding typos in form labels
content = content.replace('Tipo de Petici\ufffdn', 'Tipo de Petici\u00f3n')
content = content.replace('D\ufffda Libre', 'D\u00eda Libre')
content = content.replace('Nueva Petici\u00f3n', 'Nueva Petici\u00f3n') # Just to be sure

with open('vendedores.html', 'wb') as f:
    f.write(content.encode('utf-8'))

with open('peticiones_v3.js', 'rb') as f:
    js_content = f.read().decode('utf-8', errors='replace')
js_content = js_content.replace('D\ufffda Libre', 'D\u00eda Libre')
js_content = js_content.replace('Petici\ufffdn', 'Petici\u00f3n')
with open('peticiones_v3.js', 'wb') as f:
    f.write(js_content.encode('utf-8'))

print("Done python script exactly")
