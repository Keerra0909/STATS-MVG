import os
import re

with open('historico_v2.html', 'rb') as f:
    content = f.read()

# Remove the th for Antigedad
content = re.sub(b'(?s)<th[^>]*>Antigedad</th>', b'', content)

# Fix the label in the edit modal
content = content.replace(b'Antigedad (Meses)', b'Antig\xc3\xbcedad (Meses)')

with open('historico_v2.html', 'wb') as f:
    f.write(content)
print("Fixed historico_v2.html")
