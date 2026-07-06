import os, glob

meta_tags = """
    <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
    <meta http-equiv="Pragma" content="no-cache">
    <meta http-equiv="Expires" content="0">
"""

for f in glob.glob('*.html'):
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    if 'must-revalidate' not in content:
        # insert after <head>
        head_idx = content.find('<head>')
        if head_idx != -1:
            new_content = content[:head_idx+6] + meta_tags + content[head_idx+6:]
            with open(f, 'w', encoding='utf-8') as file:
                file.write(new_content)
            print(f'Added meta tags to {f}')
