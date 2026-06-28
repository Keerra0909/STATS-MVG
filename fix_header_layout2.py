import os

with open('vendedores.html', 'rb') as f:
    text = f.read().decode('utf-8', errors='replace')

old = '''                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                            <div>
                                <h2 style="font-size: 1.8rem; margin: 0; display: flex; align-items: center; gap: 0.5rem;" id="peticionesTitle">&#x1F4CB; Mis Peticiones</h2>
                                <p style="color: #9ca3af; margin: 0.3rem 0 0 0;">Gestiona tus solicitudes de D\u00EDas Libres y Vacaciones de manera r\u00E1pida.</p>
                            </div>
                        </div>
                        <div style="max-width: 600px; margin: 0 auto 2rem auto;">'''

new_str = '''                        <div style="max-width: 600px; margin: 0 auto 2rem auto;">
                            <div style="margin-bottom: 1.5rem; text-align: left;">
                                <h2 style="font-size: 1.8rem; margin: 0; display: flex; align-items: center; gap: 0.5rem;" id="peticionesTitle">&#x1F4CB; Mis Peticiones</h2>
                                <p style="color: #9ca3af; margin: 0.3rem 0 0 0;">Gestiona tus solicitudes de D\u00EDas Libres y Vacaciones de manera r\u00E1pida.</p>
                            </div>'''

text = text.replace(old, new_str)

with open('vendedores.html', 'wb') as f:
    f.write(text.encode('utf-8'))

print("Done")
