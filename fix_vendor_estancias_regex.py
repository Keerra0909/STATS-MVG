import os
import re
import codecs

with codecs.open('vendors_main.html', 'r', encoding='latin-1') as f:
    html = f.read()

# Replace the hidden div
html = re.sub(
    r'<div id="viewEstancias"\s*class="hidden">\s*<div style="display:none;">',
    '<div id="viewEstancias" class="hidden">\n                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">',
    html
)

with codecs.open('vendors_main.html', 'w', encoding='latin-1') as f:
    f.write(html)
print('Fixed Estancias using regex')
