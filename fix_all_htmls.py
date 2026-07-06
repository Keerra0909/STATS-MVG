import os
import glob
import re

replacements = [
    (b'hist\?rico', b'hist\xc3\xb3rico'),
    (b'Hist\?rico', b'Hist\xc3\xb3rico'),
    (b'Gesti\?n', b'Gesti\xc3\xb3n'),
    (b'Petici\?n', b'Petici\xc3\xb3n'),
    (b'buscar\?', b'buscar\xc3\xa1'),
    (b'encontrar\?', b'encontrar\xc3\xa1'),
    (b'asignar\?', b'asignar\xc3\xa1'),
    (b'autom\?ticamente', b'autom\xc3\xa1ticamente'),
    (b'cambi\?\)', b'cambi\xc3\xb3)'),
    (b'Supervisi\?n', b'Supervisi\xc3\xb3n'),
    (b'Jerarqu\?a', b'Jerarqu\xc3\xada'),
    (b'Pol\?tica', b'Pol\xc3\xadtica'),
    (b'D\?a ', b'D\xc3\xada '),
    (b'D\?as', b'D\xc3\xadas'),
    (b' d\?a ', b' d\xc3\xada '),
    (b' d\?as', b' d\xc3\xadas'),
    (b'Pr\?ximamente', b'Pr\xc3\xb3ximamente'),
    (b'ARP\?N', b'ARP\xc3\x93N'),
    (b'm\?nimo', b'm\xc3\xadnimo'),
    (b'asignaci\?n', b'asignaci\xc3\xb3n'),
    (b'Descripci\?n', b'Descripci\xc3\xb3n'),
    (b'Informaci\?n', b'Informaci\xc3\xb3n'),
    (b'Configuraci\?n', b'Configuraci\xc3\xb3n'),
    (b'Ocupaci\?n', b'Ocupaci\xc3\xb3n'),
    (b'cancelaci\?n', b'cancelaci\xc3\xb3n'),
    (b'Termin\?', b'Termin\xc3\xb3'),
    (b' Inici\?', b' Inici\xc3\xb3'),
    (b' n\?mero', b' n\xc3\xbamero'),
    (b'M\?todo', b'M\xc3\xa9todo'),
    (b'C\?mo', b'C\xc3\xb3mo'),
    (b' c\?mo', b' c\xc3\xb3mo'),
    (b' s\?lo ', b' s\xc3\xb3lo '),
    (b' a\?o', b' a\xc3\xb1o'),
    (b' A\?o', b' A\xc3\xb1o'),
    (b'ACu\?ntos', b'\xc2\xbfCu\xc3\xa1ntos'),
    (b'AQu\?', b'\xc2\xbfQu\xc3\xa9'),
    (b'AEst\?s', b'\xc2\xbfEst\xc3\xa1s'),
    (b'AEs ', b'\xc2\xbfEs '),
    (b'AEste ', b'\xc2\xbfEste '),
    
    # Generic fixes just in case
    (b'Antig\?edad', b'Antig\xc3\xbcedad'),
    (b'AntigA\xc3\xbc', b'Antig\xc3\xbc'),
    (b'AntigA.edad', b'Antig\xc3\xbcedad'),
]

import time
timestamp = str(int(time.time())).encode()

for ext in ('*.html', '*.js'):
    for filepath in glob.glob(ext):
        with open(filepath, 'rb') as f:
            content = f.read()
        
        original = content
        
        # Apply word fixes
        for k, v in replacements:
            content = re.sub(k, v, content)
            
        # Fix Antiguedad label
        content = re.sub(b'Antig\w*edad \(Meses\)', b'Antig\xc3\xbcedad (Meses)', content)
        
        if filepath.endswith('.html'):
            # Remove Antiguedad th
            content = re.sub(b'(?si)<th[^>]*>Antig\w*edad</th>', b'', content)
            # Update cache busters for all js and css
            content = re.sub(b'(\.js|\.css)\?v=\d+', b'\\1?v=' + timestamp, content)
            
        if content != original:
            with open(filepath, 'wb') as f:
                f.write(content)
            print(f"Fixed {filepath}")
