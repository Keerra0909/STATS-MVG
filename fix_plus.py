import glob

replacements = {
    "r+pida": "rápida",
    "Petici+n": "Petición",
    "D+as": "Días",
    "D+a ": "Día ",
    "desempe+o": "desempeño",
    "M+todo": "Método",
    "Ocupaci+n": "Ocupación",
    "Contrase+a": "Contraseña",
    "Gesti+n": "Gestión",
    "GESTI+N": "GESTIÓN",
    "N+mero": "Número",
    "S+lo": "Sólo",
    "Compensaci+n": "Compensación",
    "Raz+n": "Razón",
    "A+ade": "Añade",
    "alg+n": "algún"
}

html_files = glob.glob("*.html")
for file in html_files:
    with open(file, "r", encoding="utf-8", errors="ignore") as f:
        content = f.read()
    
    modified = False
    for old, new in replacements.items():
        if old in content:
            content = content.replace(old, new)
            modified = True
            
    if modified:
        with open(file, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Fixed {file}")
