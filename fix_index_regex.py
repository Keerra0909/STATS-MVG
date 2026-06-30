import os
import re

with open('index.html', 'r', encoding='utf-8', errors='replace') as f:
    html = f.read()

# Replace the disabled dashed option
html = re.sub(r'<option disabled>.*?</option>', '<option disabled>----------</option>', html)

# Replace corrupted EARLIES DE MAÑANA
html = re.sub(r'EARLIES DE MA.*?ANA', 'EARLIES DE MAÑANA', html)

# Replace corrupted Agregar Diamante
html = re.sub(r'A.*Agregar Diamante', '&#x1F48E; Agregar Diamante', html)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print('Fixed with regex')
