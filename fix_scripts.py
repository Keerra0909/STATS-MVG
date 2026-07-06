import os, glob, re

for f in glob.glob('*.html'):
    with open(f, 'r', encoding='utf-8', errors='ignore') as file:
        content = file.read()
    
    # Remove app.ts since it doesn't exist
    new_content = re.sub(r'<script type="module" src="/app\.ts\?v=\d+"></script>\s*\n?', '', content)
    
    # Remove duplicated auth.js in index.html line 786
    if f == 'index.html':
        new_content = re.sub(r'<script src="auth\.js\?v=\d+"></script>\s*\n?', '', new_content)
    
    # Add ?v=0 to unversioned scripts so deploy.ps1 caches them
    new_content = new_content.replace('<script src="app.js"></script>', '<script src="app.js?v=0"></script>')
    new_content = new_content.replace('<script src="auth.js"></script>', '<script src="auth.js?v=0"></script>')
    new_content = new_content.replace('<script src="combined_test.js"></script>', '<script src="combined_test.js?v=0"></script>')
    
    if new_content != content:
        with open(f, 'w', encoding='utf-8') as file:
            file.write(new_content)
        print(f'Fixed {f}')
