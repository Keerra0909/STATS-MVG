import os, glob, re

for f in glob.glob('*.html') + glob.glob('*.js'):
    with open(f, 'r', encoding='utf-8', errors='ignore') as file:
        content = file.read()
    
    new_content = re.sub(r'ARP[^\w\s\.<]{1,6}N', 'ARPÓN', content)
    new_content = re.sub(r'ARPA"N', 'ARPÓN', new_content)
    new_content = re.sub(r'ARP. /th>', 'ARP.</th>', new_content)
    
    if new_content != content:
        with open(f, 'w', encoding='utf-8') as file:
            file.write(new_content)
        print(f'Fixed {f}')
