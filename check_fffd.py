import codecs

with codecs.open('app.js', 'r', encoding='utf-8', errors='replace') as f:
    content = f.read()

count = content.count('\uFFFD')
print(f'U+FFFD count: {count}')
