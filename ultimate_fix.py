import os
import glob
import re

replacements = {
    b'Supervisi\xc3\x83\xc2\xb3n': b'Supervisi\xc3\xb3n',
    b'a\xc3\x83\xc2\xban': b'a\xc3\xban', # aún
    b'a\xc3\x83\xc2\xb1o': b'a\xc3\xb1o', # año
    b'A\xc3\x83\xc2\xb1o': b'A\xc3\xb1o', # Año
    b'\xc3\x83\xc2\xb3': b'\xc3\xb3', # ó generic
    b'\xc3\x83\xc2\xad': b'\xc3\xad', # í generic
    b'\xc3\x83\xc2\xa1': b'\xc3\xa1', # á generic
    b'\xc3\x83\xc2\xa9': b'\xc3\xa9', # é generic
    b'\xc3\x83\xc2\xb1': b'\xc3\xb1', # ñ generic
    b'\xc3\x83\xc2\xba': b'\xc3\xba', # ú generic
    b'\xc3\x83\xc2\x91': b'\xc3\x91', # Ñ generic
    b'\xc3\x83\xc2\x81': b'\xc3\x81', # Á generic
    b'\xc3\x83\xc2\x89': b'\xc3\x89', # É generic
    b'\xc3\x83\xc2\x8d': b'\xc3\x8d', # Í generic
    b'\xc3\x83\xc2\x93': b'\xc3\x93', # Ó generic
    b'\xc3\x83\xc2\x9a': b'\xc3\x9a', # Ú generic
    b'Antig&uuml;edad': b'Antig\xc3\xbcedad', # Antigüedad
    b'&uuml;': b'\xc3\xbc',
}

for ext in ('*.html', '*.js', '*.css'):
    for filepath in glob.glob(ext):
        with open(filepath, 'rb') as f:
            content = f.read()
        
        original = content
        for k, v in replacements.items():
            content = content.replace(k, v)
            
        # Also remove Antiguedad header in historico_v2.html
        if 'historico_v2.html' in filepath:
            content = re.sub(b'(?s)<th[^>]*>Antig\xc3\xbcedad</th>', b'', content)
            
        # Remove Antiguedad cell and add spacer in historico_v2.js
        if 'historico_v2.js' in filepath:
            content = re.sub(b'(?s)<td[^>]*class="td-antiguedad"[^>]*>\\$\\{antiguedadText\\}</td>', b'', content)
            content = content.replace(b'<tr class="js-group-header-row"', b'<tr style="height: 1.5rem;"><td colspan="7"></td></tr><tr class="js-group-header-row"')
        
        if content != original:
            with open(filepath, 'wb') as f:
                f.write(content)
            print(f"Fixed {filepath}")
