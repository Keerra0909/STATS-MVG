import codecs

with codecs.open('app.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if '----' in line or '====' in line or '\u2500' in line:
        print(f'{i+1}: ' + repr(line.strip()))
