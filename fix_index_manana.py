import os
import re

with open('index.html', 'r', encoding='utf-8', errors='replace') as f:
    html = f.read()

html = re.sub(r'<option value="EARLIES DE MA.*?ANA">EARLIES DE MA.*?ANA</option>', '<option value="EARLIES DE MAÑANA">EARLIES DE MAÑANA</option>', html)
html = re.sub(r'<option value="SALIDA DE MA.*?ANA">SALIDA DE MA.*?ANA</option>', '<option value="SALIDA DE MAÑANA">SALIDA DE MAÑANA</option>', html)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print('Fixed MANANA lines completely')
