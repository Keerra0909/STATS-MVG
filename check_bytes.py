import codecs

with codecs.open('app.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if 'EARLIES DE' in line:
        print(repr(line.strip()))
