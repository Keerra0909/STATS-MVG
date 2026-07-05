import os

for root, dirs, files in os.walk('.'):
    if 'node_modules' in root or '.git' in root or '.gemini' in root:
        continue
    for file in files:
        if file.endswith('.js') or file.endswith('.ts'):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf8', errors='ignore') as f:
                content = f.read()

            if 'let currentTheme' in content:
                content = content.replace('let currentTheme =', 'var currentTheme =')
                with open(filepath, 'w', encoding='utf8') as f:
                    f.write(content)
                print("Fixed currentTheme in:", filepath)
