import os
import re

for root, _, files in os.walk("."):
    if ".git" in root: continue
    for f in files:
        if f.endswith(".html"):
            path = os.path.join(root, f)
            try:
                with open(path, "r", encoding="utf-8", errors="ignore") as file:
                    content = file.read()
                
                # We can use regex to replace anything before NO CONTABLES inside the h3 tag
                content = re.sub(r'<h3[^>]*>.*?\bNO CONTABLES</h3>', '<h3 style="color: var(--primary); text-align: center; margin-bottom: 1rem;">&#128203; NO CONTABLES</h3>', content)
                content = re.sub(r'<h3[^>]*>.*?\bREPORTADAS</h3>', '<h3 style="color: var(--primary); text-align: center; margin-bottom: 1rem;">&#128221; REPORTADAS</h3>', content)
                content = re.sub(r'<h3[^>]*>.*?\bDIAMANTES</h3>', '<h3 style="color: #9333ea; text-align: center; margin-bottom: 1rem;">&#128142; DIAMANTES</h3>', content)
                
                # Fix ACCIÓN header
                content = content.replace('<th>ACCIA"N</th>', '<th>ACCI&Oacute;N</th>')
                content = content.replace('<th>ACCIÃ“N</th>', '<th>ACCI&Oacute;N</th>')
                content = content.replace('<th>ACCIÃ"N</th>', '<th>ACCI&Oacute;N</th>')
                
                with open(path, "w", encoding="utf-8") as file:
                    file.write(content)
            except Exception as e:
                print(f"Error on {path}: {e}")
