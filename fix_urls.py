import os
import glob

for filepath in glob.glob('*.html') + glob.glob('*.js'):
    with open(filepath, 'rb') as f:
        content = f.read()
    
    original = content
    
    # Fix any occurrences of hist\xc3\xb3rico in URLs or file names
    content = content.replace(b'hist\xc3\xb3rico.html', b'historico.html')
    content = content.replace(b'hist\xc3\xb3rico_v2.html', b'historico_v2.html')
    content = content.replace(b'hist\xc3\xb3rico_v2.js', b'historico_v2.js')
    content = content.replace(b'live_hist\xc3\xb3rico.html', b'live_historico.html')
    content = content.replace(b'old_hist\xc3\xb3rico.html', b'old_historico.html')
    
    # And there was Dashboard in index.html line 749?
    # <button onclick="window.location.href='histrico_v2.html?v=...'"> Volver al Dashboard</button>
    content = content.replace(b'D\xc3\xadasboard', b'Dashboard')
    content = content.replace(b'D\xc3\xada sboard', b'Dashboard')
    content = content.replace(b'D\xc3\xada s', b'D\xc3\xadas') # In case
    
    if content != original:
        with open(filepath, 'wb') as f:
            f.write(content)
        print(f"Fixed {filepath}")
