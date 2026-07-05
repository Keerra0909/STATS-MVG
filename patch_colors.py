import os

replacements = {
    '#0f172a': '#0A0A0A',
    '#0F172A': '#0A0A0A',
    '#1e293b': '#141418',
    '#1E293B': '#141418',
    '#334155': '#252525',
    '#111827': '#0D0D12',
    '#1f2937': '#1a1a24',
    '#1F2937': '#1a1a24',
    '#374151': '#2D2D2D',
}

def process_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except UnicodeDecodeError:
        try:
            with open(filepath, 'r', encoding='utf-16') as f:
                content = f.read()
        except:
            return

    new_content = content
    for old, new in replacements.items():
        new_content = new_content.replace(old, new)
        
    if new_content != content:
        try:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Updated {filepath}")
        except:
            pass

for root, dirs, files in os.walk('.'):
    if 'node_modules' in root or '.git' in root or '.gemini' in root or 'dist' in root:
        continue
    for file in files:
        if file.endswith(('.html', '.css', '.js', '.ts')):
            process_file(os.path.join(root, file))
