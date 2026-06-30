import glob
import os

replacements = {
    "S?b": "Sáb",
    "Gesti?n": "Gestión",
    "alg?n": "algún",
    "Contrase?a": "Contraseña",
    "d?as": "días",
    "S?lo": "Sólo",
    "D?a": "Día",
    "Raz?n": "Razón",
    "A?ade": "Añade",
    "desempe?o": "desempeño",
    "Compensaci?n": "Compensación",
    "D?as": "Días",
    "Petici?n": "Petición",
    "cronol?gicamente": "cronológicamente",
    "r?pida": "rápida",
    "Selecci?n": "Selección",
    "Acci?n": "Acción",
    "DeS?bloquear": "Desbloquear",
    "D?ash": "Dash",
    "Pr?ximamente": "Próximamente"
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
