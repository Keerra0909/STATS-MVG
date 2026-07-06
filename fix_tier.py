import glob
import re
import time

for file in glob.glob('*.js'):
    try:
        with open(file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        orig = content
        
        content = content.replace("'B': '#f8fafc'", "'B': '#3b82f6'")
        content = content.replace("if(w.tier === 'B') tc = '#f8fafc';", "if(w.tier === 'B') tc = '#3b82f6';")
        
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
