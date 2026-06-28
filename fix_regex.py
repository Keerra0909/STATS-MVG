import os
import re

for root, _, files in os.walk("."):
    if ".git" in root: continue
    for f in files:
        if f.endswith(".html") or f.endswith(".js"):
            path = os.path.join(root, f)
            try:
                with open(path, "r", encoding="utf-8") as file:
                    content = file.read()
                
                original = content
                
                content = re.sub(r'Cargando hist.*?rico completo', 'Cargando histórico completo', content)
                content = re.sub(r'Raz.*?n \(Opcional\)', 'Razón (Opcional)', content)
                content = re.sub(r'A.*?ade alg.*?n detalle', 'Añade algún detalle', content)
                content = re.sub(r'Ocultar/Mostrar.*?Men.*?>', 'Ocultar/Mostrar Menú">', content)
                
                if original != content:
                    with open(path, "w", encoding="utf-8", newline='\n') as file:
                        file.write(content)
                    print(f"Fixed regex patterns in {path}")
            except Exception as e:
                pass
