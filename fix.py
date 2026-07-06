import glob
import re
import time

for file in glob.glob('*.js'):
    try:
        with open(file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        orig = content
        
        # 1. Remove FORZAR_RANGO options
        content = re.sub(r'<option value="FORZAR_RANGO">Forzar Rango de Antig[^<]+</option>\s*', '', content)
        content = re.sub(r'\'FORZAR_RANGO\': \{[^\}]+\},\s*', '', content)
        
        # 2. Filter inactive supervisors
        content = content.replace(
            "if (u.role === 'supervisor' || u.role === 'gerente' || u.role === 'admin') {",
            "if ((u.role === 'supervisor' || u.role === 'gerente' || u.role === 'admin') && u.isActive !== false) {"
        )
        
        # 3. Fix light mode visual: replace #cbd5e1 with var(--text-muted) in checkboxes
        content = content.replace("color: #cbd5e1", "color: var(--text-muted)")
        
        if orig != content:
            with open(file, 'w', encoding='utf-8') as f:
                f.write(content)
            print('Updated', file)
    except Exception as e:
        print(e)

for file in glob.glob('*.html'):
    try:
        with open(file, 'r', encoding='utf-8') as f:
            content = f.read()
        orig = content
        content = re.sub(r'(\.js\?v=)\d+', rf'\g<1>{int(time.time())}', content)
        if orig != content:
            with open(file, 'w', encoding='utf-8') as f:
                f.write(content)
            print('Updated cache version in', file)
    except:
        pass
