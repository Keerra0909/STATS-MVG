import os

with open('vendedores.html', 'rb') as f:
    text = f.read().decode('utf-8', errors='replace')

old_layout = '''<div id="peticionesVendedorView" style="display: none;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                            <div>
                                <h2 style="font-size: 1.8rem; margin: 0; display: flex; align-items: center; gap: 0.5rem;" id="peticionesTitle">&#x1F4CB; Mis Peticiones</h2>
                                <p style="color: #9ca3af; margin: 0.3rem 0 0 0;">Gestiona tus solicitudes de D\u00EDas Libres y Vacaciones de manera r\u00E1pida.</p>
                            </div>
                        </div>
                        <div style="max-width: 600px; margin: 0 auto 2rem auto;">'''

new_layout = '''<div id="peticionesVendedorView" style="display: none;">
                        <div style="max-width: 600px; margin: 0 auto 2rem auto;">
                            <div style="margin-bottom: 1.5rem; text-align: left;">
                                <h2 style="font-size: 1.8rem; margin: 0; display: flex; align-items: center; gap: 0.5rem;" id="peticionesTitle">&#x1F4CB; Mis Peticiones</h2>
                                <p style="color: #9ca3af; margin: 0.3rem 0 0 0;">Gestiona tus solicitudes de D\u00EDas Libres y Vacaciones de manera r\u00E1pida.</p>
                            </div>'''

# We also handle the possibility of weird line endings or slight variations using simpler string match
old_header_part = '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">'
start_idx = text.find('<div id="peticionesVendedorView" style="display: none;">')

if start_idx != -1:
    header_end = text.find('</div>', text.find(old_header_part)) + 6
    if header_end > start_idx:
        # Extract the inner part
        inner = text[text.find('<div>', text.find(old_header_part)):header_end]
        # Replace the whole layout block
        text = text.replace(old_layout, new_layout)
        # If it didn't replace because of exact string mismatches, do it manually:
        if old_layout not in text:
            import re
            text = re.sub(
                r'<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">.*?</div>\s*</div>\s*<div style="max-width: 600px; margin: 0 auto 2rem auto;">',
                r'<div style="max-width: 600px; margin: 0 auto 2rem auto;">\n<div style="margin-bottom: 1.5rem;">\n<h2 style="font-size: 1.8rem; margin: 0; display: flex; align-items: center; gap: 0.5rem;" id="peticionesTitle">&#x1F4CB; Mis Peticiones</h2>\n<p style="color: #9ca3af; margin: 0.3rem 0 0 0;">Gestiona tus solicitudes de D\u00EDas Libres y Vacaciones de manera r\u00E1pida.</p>\n</div>',
                text, flags=re.DOTALL
            )

with open('vendedores.html', 'wb') as f:
    f.write(text.encode('utf-8'))

print("Done")
