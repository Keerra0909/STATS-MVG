import os
import glob

# The corrupted characters as they appear when read as UTF-8
replacements = {
    "Gesti\xc3\xb3n": "Gestión",
    "Petici\xc3\xb3n": "Petición",
    "Petici\xc3\xb3nes": "Peticiones",
    "D\xc3\xada": "Día",
    "D\xc3\xadas": "Días",
    "A\xc3\xb1ade": "Añade",
    "alg\xc3\xban": "algún",
    "r\xc3\xa1pida": "rápida",
    "ARP\xc3\x93N": "ARPÓN",
    "hist\xc3\xb3rico": "histórico",
    "autom\xc3\xa1ticamente": "automáticamente",
    "Men\xc3\xba": "Menú",
    "P\xc3\xa9rez": "Pérez",
    "Mar\xc3\xada": "María",
    "Ram\xc3\xadrez": "Ramírez",
    "Sof\xc3\xada": "Sofía",
    "ESTAD\xc3\x8dSTICAS": "ESTADÍSTICAS",
    "\xf0\x9f\x92\xbe": "💾", # if it is the literal bytes of the emoji that got messed up?
    "\xc3\xb0\xc5\xb8\xe2\x80\x99\xc2\xbe": "💾", # "ðŸ’¾"
    "ARP\xc3\x82\xc2\x93N": "ARPÓN",
    "ARP\xc3\x82\xc2\xa8N": "ARPÓN",
    "ARP\xc3\x83\xe2\x80\x9cN": "ARPÓN",
    "ARP\xc3\x82\xc2\xb4N": "ARPÓN",
    "ARPA\"N": "ARPÓN",
    "ARPA\?oN": "ARPÓN",
    
    # Generic fallbacks
    "\xc3\xb3": "ó",
    "\xc3\xa1": "á",
    "\xc3\xa9": "é",
    "\xc3\xad": "í",
    "\xc3\xba": "ú",
    "\xc3\xb1": "ñ",
    "\xc3\x91": "Ñ",
    "\xc3\x93": "Ó",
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
                for bad, good in replacements.items():
                    content = content.replace(bad, good)
                
                # Also replace the literal strings in case they were typed out as raw characters
                # but we just want to replace the string 'Ã³'
                content = content.replace('Ã³', 'ó')
                content = content.replace('Ã¡', 'á')
                content = content.replace('Ã©', 'é')
                content = content.replace('Ã­', 'í')
                content = content.replace('Ãº', 'ú')
                content = content.replace('Ã±', 'ñ')
                content = content.replace('Ã‘', 'Ñ')
                content = content.replace('Ã“', 'Ó')
                content = content.replace('ðŸ’¾', '💾')
                
                if original != content:
                    with open(path, "w", encoding="utf-8", newline='\n') as file:
                        file.write(content)
                    print(f"Fixed {path}")
            except Exception as e:
                pass
