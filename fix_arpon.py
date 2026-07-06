import os

filepath = 'historico_v2.js'
with open(filepath, 'rb') as f:
    content = f.read()

# Fix ARPÃ“N -> ARPÓN
content = content.replace(b'ARP\xc3\x83\xe2\x80\x9cN', b'ARP\xc3\x93N')

with open(filepath, 'wb') as f:
    f.write(content)
print("Fixed ARPÓN")
