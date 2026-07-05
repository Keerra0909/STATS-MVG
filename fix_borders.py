import os

def fix_borders(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            html = f.read()
            
        html = html.replace('rgba(255,255,255,0.05)', 'var(--border-color)')
        html = html.replace('rgba(255, 255, 255, 0.05)', 'var(--border-color)')
        
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(html)
    except:
        pass

for root, dirs, files in os.walk('.'):
    if 'node_modules' in root or '.git' in root or 'dist' in root:
        continue
    for file in files:
        if file.endswith(('.html', '.js', '.ts', '.css')):
            fix_borders(os.path.join(root, file))

print("Fixed border colors globally")
