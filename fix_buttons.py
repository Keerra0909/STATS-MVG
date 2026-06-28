import os
import re

for root, _, files in os.walk("."):
    if ".git" in root: continue
    for f in files:
        if f.endswith(".html"):
            path = os.path.join(root, f)
            try:
                with open(path, "r", encoding="utf-8") as file:
                    content = file.read()
                
                original = content
                
                # Use regex to match any sequence of corrupted characters before "Panel de Vendedores" inside the button tag
                content = re.sub(r'>(?:[^\w<]+)Panel de Vendedores</button>', '>&#129489;&#8205;&#128188; Panel de Vendedores</button>', content)
                content = re.sub(r'>(?:[^\w<]+)Panel de Supervisores</button>', '>&#128202; Panel de Supervisores</button>', content)
                
                if original != content:
                    with open(path, "w", encoding="utf-8", newline='\n') as file:
                        file.write(content)
                    print(f"Fixed button text in {path}")
            except Exception as e:
                pass
