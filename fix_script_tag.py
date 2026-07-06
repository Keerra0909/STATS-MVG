import os
import glob
import re

for filepath in glob.glob('*.html'):
    with open(filepath, 'rb') as f:
        content = f.read()
    
    original = content
    
    # Fix hist\xc3\xb3rico_v2.js back to historico_v2.js
    content = content.replace(b'hist\xc3\xb3rico_v2.js', b'historico_v2.js')
    
    if content != original:
        with open(filepath, 'wb') as f:
            f.write(content)
        print(f"Fixed {filepath}")
