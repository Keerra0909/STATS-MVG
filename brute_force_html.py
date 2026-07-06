import os
import glob
import re

for filepath in glob.glob('*.html'):
    with open(filepath, 'rb') as f:
        content = f.read()
    
    original = content
    
    # Remove ANY <th> containing Antig
    content = re.sub(b'(?si)<th[^>]*>Antig[^<]*</th>', b'', content)
    
    # Fix Antig??edad or Antig?edad
    content = re.sub(b'Antig[^<]*edad \(Meses\)', b'Antig\xc3\xbcedad (Meses)', content)
    
    # Fix Gestin or Gesti?n
    content = re.sub(b'Gesti[^<]*n de Usuarios', b'Gesti\xc3\xb3n de Usuarios', content)
    content = re.sub(b'Gesti[^<]*n de Premios', b'Gesti\xc3\xb3n de Premios', content)
    content = re.sub(b'Gesti[^<]*n de Noches', b'Gesti\xc3\xb3n de Noches', content)
    
    # Fix Hist?rico
    content = re.sub(b'hist[^<]rico', b'hist\xc3\xb3rico', content)
    content = re.sub(b'Hist[^<]rico', b'Hist\xc3\xb3rico', content)
    
    if content != original:
        with open(filepath, 'wb') as f:
            f.write(content)
        print(f"Fixed {filepath}")
