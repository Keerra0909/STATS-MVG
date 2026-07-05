import os
import re

files = ['auth.js', 'app.js', 'peticiones_v3.js', 'historico_v2.js', 'generator.js']

for filepath in files:
    if not os.path.exists(filepath): continue
    with open(filepath, 'r', encoding='utf8') as f:
        content = f.read()
    
    orig = content
    
    # Replace ^const and ^let with var to avoid collisions
    content = re.sub(r'^const ', 'var ', content, flags=re.MULTILINE)
    content = re.sub(r'^let ', 'var ', content, flags=re.MULTILINE)
    
    # Also catch ones with leading spaces (e.g. at the top level, but maybe inside an if)
    # Actually, replacing all `let db =` and `const db =` globally is safer.
    content = content.replace('const db =', 'var db =')
    content = content.replace('let db =', 'var db =')
    content = content.replace('const auth =', 'var auth =')
    content = content.replace('let auth =', 'var auth =')
    
    if content != orig:
        with open(filepath, 'w', encoding='utf8') as f:
            f.write(content)
        print(f"Fixed let/const in {filepath}")
