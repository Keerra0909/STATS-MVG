import os

replacements = {
    "ðŸ”’": "&#128274;",
    "âž•": "&#10133;",
    "histAA3rico": "histórico",
    "MenAA": "Menú",
    "RazAA3n": "Razón",
    "hist+-rico": "histórico",
    "Men+-": "Menú",
    "Raz+-n": "Razón",
    "ARPA?oN": "ARP&Oacute;N",
    "ARP+GN": "ARP&Oacute;N",
    "histAA3rico": "histórico",
    "MenAA": "Menú",
    "RazAA3n": "Razón"
}

for root, _, files in os.walk("."):
    if ".git" in root: continue
    for f in files:
        if f.endswith(".html") or f.endswith(".js"):
            path = os.path.join(root, f)
            try:
                with open(path, "r", encoding="utf-8") as file:
                    content = file.read()
                
                original = content
                
                for k, v in replacements.items():
                    content = content.replace(k, v)
                
                if original != content:
                    with open(path, "w", encoding="utf-8", newline='\n') as file:
                        file.write(content)
                    print(f"Fixed extra corrupted strings in {path}")
            except Exception as e:
                pass
