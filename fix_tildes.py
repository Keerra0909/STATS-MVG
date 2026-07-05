import os
import re

def fix_file(filepath):
    with open(filepath, 'r', encoding='utf8', errors='ignore') as f:
        content = f.read()

    orig_content = content
    
    # Common HTML Entities
    content = content.replace('&oacute;', 'ó')
    content = content.replace('&aacute;', 'á')
    content = content.replace('&eacute;', 'é')
    content = content.replace('&iacute;', 'í')
    content = content.replace('&uacute;', 'ú')
    content = content.replace('&ntilde;', 'ñ')
    content = content.replace('&Oacute;', 'Ó')
    content = content.replace('&Aacute;', 'Á')
    content = content.replace('&Eacute;', 'É')
    content = content.replace('&Iacute;', 'Í')
    content = content.replace('&Uacute;', 'Ú')
    content = content.replace('&Ntilde;', 'Ñ')
    
    # The A-based corruptions
    content = content.replace('GestiA3n', 'Gestión')
    content = content.replace('Gesti?n', 'Gestión')
    content = content.replace('peticiA3n', 'petición')
    content = content.replace('PeticiA3n', 'Petición')
    content = content.replace('DA-a', 'Día')
    content = content.replace('DA-as', 'Días')
    content = content.replace('rA-pida', 'rápida')
    content = content.replace('SA-', 'Sí')
    content = content.replace('A?Aprobar', '¿Aprobar')
    content = content.replace('A?Rechazar', '¿Rechazar')
    content = content.replace('A?Revertir', '¿Revertir')
    content = content.replace('A?Archivar', '¿Archivar')
    content = content.replace('A?Desarchivar', '¿Desarchivar')
    
    # Specific A corruptions based on context found earlier
    content = content.replace('AEstAs', '¿Estás')
    content = content.replace('AEstás', '¿Estás')
    content = content.replace('ACambiar', '¿Cambiar')
    content = content.replace('AArchivar', '¿Archivar')
    content = content.replace('AAprobar', '¿Aprobar')
    content = content.replace('ARevertir', '¿Revertir')
    content = content.replace('ARechazar', '¿Rechazar')
    
    # Escaped unicode
    content = content.replace('\u00bf', '¿')
    content = content.replace('\u00e1', 'á')
    content = content.replace('\u00e9', 'é')
    content = content.replace('\u00ed', 'í')
    content = content.replace('\u00f3', 'ó')
    content = content.replace('\u00fa', 'ú')
    content = content.replace('\u00f1', 'ñ')
    
    # Also A could just be ¿ if at the start of a sentence
    content = content.replace('A', '¿')

    if content != orig_content:
        with open(filepath, 'w', encoding='utf8') as f:
            f.write(content)
        return True
    return False

count = 0
for root, dirs, files in os.walk('.'):
    if 'node_modules' in root or '.git' in root or '.gemini' in root:
        continue
    for file in files:
        if file.endswith('.html') or file.endswith('.js') or file.endswith('.ts'):
            if fix_file(os.path.join(root, file)):
                count += 1
                print("Fixed:", file)
print("Total fixed:", count)
