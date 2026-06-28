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
                
                # Replace ARPON variants
                content = re.sub(r'ARP.{0,5}N', 'ARP&Oacute;N', content)
                # Replace broken floppy disks and emojis
                content = content.replace('ðŸ’¾', '&#128190;')
                content = content.replace('ðY”', '&#128190;')
                content = content.replace('💾', '&#128190;')
                
                if original != content:
                    with open(path, "w", encoding="utf-8", newline='\n') as file:
                        file.write(content)
                    print(f"Fixed emojis/ARPON in {path}")
            except Exception as e:
                pass
