import os
import codecs

def fix_specific_mojibake(directory):
    for root, dirs, files in os.walk(directory):
        if '.git' in root or '.agents' in root or 'node_modules' in root:
            continue
        for file in files:
            if file.endswith('.html'):
                filepath = os.path.join(root, file)
                
                try:
                    with codecs.open(filepath, 'r', encoding='utf-8') as f:
                        content = f.read()
                except UnicodeDecodeError:
                    try:
                        with codecs.open(filepath, 'r', encoding='mbcs') as f:
                            content = f.read()
                    except:
                        continue
                
                original_content = content
                content = content.replace("DÃas", "Días").replace("D?as", "Días").replace("Das", "Días").replace("r?pida", "rápida").replace("rpida", "rápida").replace("D+as", "Días").replace("r+pida", "rápida").replace("AAA_A,A? ", "¡").replace("ESTAA?S", "ESTÁS").replace("DAA?A", "DÍA").replace("DAa", "Día").replace("AAA_A,A? MODO LECTURA: ESTAA?S VISUALIZANDO LA HOJA DIARIA DEL DAA?A:", "MODO LECTURA: ESTÁS VISUALIZANDO LA HOJA DIARIA DEL DÍA:")
                
                if content != original_content:
                    with codecs.open(filepath, 'w', encoding='utf-8') as f:
                        f.write(content)
                    print(f"Fixed {filepath}")

fix_specific_mojibake('.')
