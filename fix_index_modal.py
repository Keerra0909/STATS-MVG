import os

replacements = {
    # HTML fixes
    "ðŸ“‚ Selecciona un Panel": "&#128194; Selecciona un Panel",
    "ðŸ“Š Panel de Supervisores": "&#128202; Panel de Supervisores",
    "ðŸ§‘â€ ðŸ’¼ Panel de Vendedores": "&#129489;&#8205;&#128188; Panel de Vendedores",
    
    # JS textContent fixes (HTML entities don't work in textContent)
    "'&#128190;'": "'\\uD83D\\uDCBE'",  # floppy disk
    "'&#128274;'": "'\\uD83D\\uDD12'",  # lock
    "textContent = '&#128190;'": "textContent = '\\uD83D\\uDCBE'",
    
    # Fix broken âž• ➕
    "âž•": "&#10133;"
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
                    print(f"Fixed {path}")
            except Exception as e:
                pass
