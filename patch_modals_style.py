import re

with open('style-crm.css', 'r', encoding='utf-8') as f:
    css = f.read()

# Make the modal background pure black #0A0A0A and inputs slightly offset
css = css.replace('--modal-bg: #1A1A1A;', '--modal-bg: #0A0A0A;')
css = css.replace('--modal-input: #121212;', '--modal-input: #141414;')
css = css.replace('--modal-input-border: #2D2D2D;', '--modal-input-border: #333333;')

with open('style-crm.css', 'w', encoding='utf-8') as f:
    f.write(css)


with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Fix 'Guardar ??' typo
html = html.replace('Guardar ??</button>', 'Guardar</button>')

# Improve title colors
html = html.replace('<h3 style="color:var(--primary); margin-top:0;"> Agregar Venta Link</h3>', '<h3 style="color:#f8fafc; font-weight:700; margin-top:0;"> Agregar Venta Link</h3>')
html = html.replace('<h3 style="color:#ef4444; margin-top:0;">&#x1F6A9; Reportar Habitación</h3>', '<h3 style="color:#f87171; font-weight:700; margin-top:0;">&#x1F6A9; Reportar Habitación</h3>')
html = html.replace('color: #a855f7;', 'color: #c084fc; font-weight: 700;')

# Also fix the weird emoji in Reportar modal
html = html.replace('&#x1F6A9; Reportar Habitacin', '&#x1F6A9; Reportar Habitación')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
