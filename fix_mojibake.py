import glob

replacements = {
    "Ã¡": "á",
    "Ã©": "é",
    "Ã­": "í",
    "Ã³": "ó",
    "Ãº": "ú",
    "Ã±": "ñ",
    "Ã\x81": "Á",
    "Ã\x89": "É",
    "Ã\x8d": "Í",
    "Ã\x93": "Ó",
    "Ã\x9a": "Ú",
    "Ã\x91": "Ñ",
    "DÃAs": "Días",
    "DÃA": "Día",
    "DÃa": "Día",
    "dÃa": "día",
    "rÃ¡pida": "rápida",
    "PeticiÃ³n": "Petición",
    "GestiÃ³n": "Gestión",
    "algÃºn": "algún",
    "AÃ±ade": "Añade",
    "RazÃ³n": "Razón",
    "desempeÃ±o": "desempeño",
    "SÃ³lo": "Sólo",
    "ContraseÃ±a": "Contraseña",
    "AcciÃ³n": "Acción",
    "SelecciÃ³n": "Selección",
    "MÃ¡s": "Más",
    "OcupaciÃ³n": "Ocupación"
}

files = glob.glob("*.html") + glob.glob("*.js")
for file in files:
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
