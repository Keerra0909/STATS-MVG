import codecs

with codecs.open('app.js', 'r', encoding='utf-8', errors='replace') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if 'â' in line or '€' in line:
        pass
    if 'CONTABLES' in line:
        pass
        # let's find where NO CONTABLES is
    
    if '----' in line or '====' in line or '\u2500' in line or 'â' in line:
        try:
            print(f'{i+1}: ' + repr(line.strip()))
        except:
            pass
