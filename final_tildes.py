import os

count = 0
for root, dirs, files in os.walk('.'):
    if 'node_modules' in root or '.git' in root or '.gemini' in root:
        continue
    for file in files:
        if file.endswith('.html') or file.endswith('.js') or file.endswith('.ts'):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf8', errors='ignore') as f:
                content = f.read()
            
            orig = content
            
            # Fix the questions that got turned to AEstás etc.
            content = content.replace('AEstás ', '¿Estás ')
            content = content.replace('AEstás', '¿Estás')
            content = content.replace('AEstAs', '¿Estás')
            content = content.replace('AAprobar', '¿Aprobar')
            content = content.replace('ARevertir', '¿Revertir')
            content = content.replace('ARechazar', '¿Rechazar')
            content = content.replace('ACambiar', '¿Cambiar')
            content = content.replace('AArchivar', '¿Archivar')
            content = content.replace('AAgregar', '¿Agregar')
            
            # Ensure "GestiAn" isn't left if A3n failed
            content = content.replace('GestiAn ', 'Gestión ')
            content = content.replace('peticiAn', 'petición')
            content = content.replace('PeticiAn', 'Petición')
            
            # Common HTML entities that might have been missed
            content = content.replace('&oacute;', 'ó')
            content = content.replace('&aacute;', 'á')
            content = content.replace('&eacute;', 'é')
            content = content.replace('&iacute;', 'í')
            content = content.replace('&uacute;', 'ú')
            content = content.replace('&ntilde;', 'ñ')
            
            if content != orig:
                with open(filepath, 'w', encoding='utf8') as f:
                    f.write(content)
                count += 1
                print("Fixed remaining tildes in:", file)
print("Total files fixed for tildes:", count)
