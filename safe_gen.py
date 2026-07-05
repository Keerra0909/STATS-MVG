import os

filepath = 'generator.js'
with open(filepath, 'r', encoding='utf8', errors='ignore') as f:
    content = f.read()
    
orig = content

content = content.replace('GestiAn ', 'Gestión ')
content = content.replace('peticiAn', 'petición')
content = content.replace('PeticiAn', 'Petición')
content = content.replace('&oacute;', 'ó')
content = content.replace('&aacute;', 'á')
content = content.replace('&eacute;', 'é')
content = content.replace('&iacute;', 'í')
content = content.replace('&uacute;', 'ú')
content = content.replace('&ntilde;', 'ñ')

if content != orig:
    with open(filepath, 'w', encoding='utf8') as f:
        f.write(content)
    print("Fixed remaining tildes in generator.js")
