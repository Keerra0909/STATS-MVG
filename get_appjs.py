import codecs

with codecs.open('app.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

print(''.join(lines[930:1000]))
