import os

files_to_check = ['index.html', 'vendedores.html', 'vendors_main.html', 'historico.html']

for filename in files_to_check:
    if not os.path.exists(filename):
        continue
    
    with open(filename, 'r', encoding='utf8') as f:
        content = f.read()

    orig = content
    
    # Check if exactly "app.js" or "app.js?" is included
    if '"app.js' not in content and "'app.js" not in content:
        if '</body>' in content:
            content = content.replace('</body>', '<script src="auth.js"></script>\n<script src="app.js"></script>\n</body>')
        else:
            content += '\n<script src="auth.js"></script>\n<script src="app.js"></script>\n</body>\n</html>'
    
    if content != orig:
        with open(filename, 'w', encoding='utf8') as f:
            f.write(content)
        print(f"Fixed scripts in {filename}")
