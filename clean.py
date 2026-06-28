import os

with open('vendedores.html', 'rb') as f:
    text = f.read().decode('utf-8')

junk = '''<div style="display:none;">
                            <div>
                                <h2 style="font-size: 1.8rem; margin: 0; display: flex; align-items: center; gap: 0.5rem;" id="peticionesTitle">&#x1F4CB; Mis Peticiones</h2>
                                <p>Gestiona tus solicitudes de D\u00EDas Libres y Vacaciones de manera r\u00E1pida.</p>
                            </div>'''

text = text.replace(junk, '')

with open('vendedores.html', 'wb') as f:
    f.write(text.encode('utf-8'))

print("Done")
