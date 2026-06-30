import os

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Fix dashes
html = html.replace('A??,A??,A??,A??,A??,A??,A??,A??,A??,A??,', '----------')
# Another corrupted dash line
html = html.replace('A??,', '-')

# Fix MAÑANA
html = html.replace('MAAANA', 'MAÑANA')
html = html.replace('MAA~ANA', 'MAÑANA')
html = html.replace('MAANA', 'MAÑANA')

# Fix Agregar Diamante emoji
html = html.replace('A,?T Agregar', '&#x1F48E; Agregar')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print('Fixed select dashes and MANANA in index.html')
