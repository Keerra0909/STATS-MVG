import re
with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Fix the broken return statements
text = text.replace('return ${formatDt(ISOweekStart)} - ;', 'return `${formatDt(ISOweekStart)} - ${formatDt(end)}`;')
text = text.replace('return ${formatDt(start)} - ;', 'return `${formatDt(start)} - ${formatDt(end)}`;')

with open('historico.js', 'w', encoding='utf-8') as f:
    f.write(text)
print('Fixed broken returns')
