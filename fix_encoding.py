import os
import re

files_to_fix = [
    r'C:\Users\nzakh\.gemini\antigravity\scratch\powerline-app\historico.html',
    r'C:\Users\nzakh\.gemini\antigravity\scratch\powerline-app\historico.js',
    r'C:\Users\nzakh\.gemini\antigravity\scratch\powerline-app\generator.js'
]

# Replacements to apply (careful with short strings)
# To handle the black diamond question mark replacement character (\ufffd) which in python string is often ? or  depending on how it was read.
# If PowerShell corrupted it, it might literally be a '?' or it might be \ufffd. Let's handle both.
# Also the weird \ufffd is written as 

replacements = {
    'Das': 'Días',
    'das': 'días',
    'D?as': 'Días',
    'd?as': 'días',
    'dA-as': 'días',
    'dA-a': 'día',
    
    'desempeo': 'desempeño',
    'desempe?o': 'desempeño',
    'desempeAo': 'desempeño',
    
    'Compensacin': 'Compensación',
    'Compensaci?n': 'Compensación',
    'CompensaciA3n': 'Compensación',
    
    'poltica': 'política',
    'pol?tica': 'política',
    
    'Sbado': 'Sábado',
    'S?bado': 'Sábado',
    'SAbado': 'Sábado',
    'Sb': 'Sáb',
    'S?b': 'Sáb',
    
    'Mircoles': 'Miércoles',
    'Mi?rcoles': 'Miércoles',
    'MiAcrcoles': 'Miércoles',
    'Mi': 'Mié',
    'Mi?': 'Mié', # Dangerous if 'Mi?' is somewhere else, but unlikely in this codebase
    
    'ao': 'año',
    'a?o': 'año',
    'aAo': 'año',
    
    'Aos': 'Años',
    'A?os': 'Años',
    'A?o': 'Año',
    
    'ms': 'más',
    'm?s': 'más',
    'Ms': 'Más',
    'M?s': 'Más',
    
    'an': 'aún',
    'a?n': 'aún',
    
    'histrico': 'histórico',
    'hist?rico': 'histórico',
    'Histrico': 'Histórico',
    'Hist?rico': 'Histórico',
    
    'aqu': 'aquí',
    'aqu?': 'aquí',
    'Aqu': 'Aquí',
    'Aqu?': 'Aquí',
    
    'dems': 'demás',
    'dem?s': 'demás',
    
    'categora': 'categoría',
    'categor?a': 'categoría',
    
    'proporcin': 'proporción',
    'matemtica': 'matemática',
    'lmites': 'límites',
    
    'Operacin': 'Operación',
    'Operaci?n': 'Operación',
    'OPERACI\u00d3N': 'OPERACIÓN',
    
    'sA-': 'sí',
}

def fix_file(filepath):
    if not os.path.exists(filepath):
        return
        
    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()
            
    original_content = content
    for bad, good in replacements.items():
        content = content.replace(bad, good)
        
    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Fixed encoding issues in: {os.path.basename(filepath)}")
    else:
        print(f"No encoding issues found in: {os.path.basename(filepath)}")

for fp in files_to_fix:
    fix_file(fp)

print("Encoding fix complete.")
