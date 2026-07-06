import os, glob, re

for f in glob.glob('*.html') + glob.glob('*.js'):
    with open(f, 'r', encoding='utf-8', errors='ignore') as file:
        content = file.read()
    
    new_content = re.sub(r'<th>ARP.*?N</th>', '<th>ARPÓN</th>', content)
    new_content = re.sub(r'<th>ARP\.?</th>', '<th>ARP.</th>', new_content)
    
    if new_content != content:
        with open(f, 'w', encoding='utf-8') as file:
            file.write(new_content)
        print(f'Fixed {f}')
