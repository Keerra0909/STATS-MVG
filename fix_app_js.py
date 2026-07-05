import os
import re
import shutil

# 1. Rename app.ts to app.js
if os.path.exists('app.ts'):
    shutil.move('app.ts', 'app.js')
    print("Renamed app.ts back to app.js")

# 2. Check and inject app.js and auth.js in all main html files
files_to_check = ['index.html', 'vendedores.html', 'vendors_main.html', 'historico.html']

for filename in files_to_check:
    if not os.path.exists(filename):
        continue
    
    with open(filename, 'r', encoding='utf8') as f:
        content = f.read()

    orig = content
    
    # Check if app.js is included
    if 'app.js' not in content:
        # If it was app.ts, replace it
        if 'app.ts' in content:
            content = content.replace('app.ts', 'app.js')
            # Also remove type="module" just in case it breaks normal loading if they don't want CORS
            content = content.replace('<script type="module" src="/app.js', '<script src="app.js')
        else:
            # Inject at the very end of the file if body exists
            if '</body>' in content:
                content = content.replace('</body>', '<script src="auth.js"></script>\n<script src="app.js"></script>\n</body>')
            else:
                # Some files might have had their closing tags stripped
                content += '\n<script src="auth.js"></script>\n<script src="app.js"></script>\n</body>\n</html>'
    
    if content != orig:
        with open(filename, 'w', encoding='utf8') as f:
            f.write(content)
        print(f"Fixed scripts in {filename}")

