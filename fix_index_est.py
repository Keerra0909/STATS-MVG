import os

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

html = html.replace('estA', 'est&aacute;')
html = html.replace('estA¡', 'est&aacute;')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print('Fixed está in index.html')
