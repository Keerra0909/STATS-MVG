import codecs

with codecs.open('app.js', 'r', encoding='utf-8') as f:
    text = f.read()

count1 = text.count('ðŸ')
count2 = text.count('dY')
print(f'count1: {count1}, count2: {count2}')
