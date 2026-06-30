import os

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

html = html.replace('ðŸ“¸ Â¡Tu', '&#x1F4F8; &iexcl;Tu')
html = html.replace('ðŸ“¸', '&#x1F4F8;')
html = html.replace('Â¡', '&iexcl;')
html = html.replace('ðŸ“¥', '&#x1F4E5;')
html = html.replace('ðŸš©', '&#x1F6A9;')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print('Fixed index.html emojis')
