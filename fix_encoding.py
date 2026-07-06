import os, glob

files = glob.glob('*.html') + glob.glob('*.js')
for f in files:
    with open(f, 'r', encoding='utf-8', errors='ignore') as file:
        content = file.read()
    
    # We will just replace instances of ARPÃ“N and other variations.
    # To avoid encoding issues in script itself, we can use hex or raw bytes if needed,
    # but since this file is written as UTF-8, it should be fine.
    new_content = content.replace('ARPÃ“N', 'ARPÓN')
    new_content = new_content.replace('ARPA?oN', 'ARPÓN')
    new_content = new_content.replace('ARPA"N', 'ARPÓN')
    
    if new_content != content:
        with open(f, 'w', encoding='utf-8') as file:
            file.write(new_content)
        print(f'Fixed {f}')
