import os

count = 0
for root, dirs, files in os.walk('.'):
    if 'node_modules' in root or '.git' in root or '.gemini' in root:
        continue
    for file in files:
        if file.endswith('.html') or file.endswith('.js') or file.endswith('.ts'):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf8', errors='ignore') as f:
                content = f.read()
            if '¿' in content:
                content = content.replace('¿', 'A')
                with open(filepath, 'w', encoding='utf8') as f:
                    f.write(content)
                count += 1
                print("Restored A in:", file)
print("Total restored:", count)
