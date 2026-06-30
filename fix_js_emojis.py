with open('app.js', 'r', encoding='utf-8', newline='') as f:
    text = f.read()

text = text.replace('&#x1F319;', '🌙')
text = text.replace('&#x1F4F8;', '📸')
text = text.replace('&#x1F4E5;', '📥')
text = text.replace('&#x1F6A9;', '🚩')

with open('app.js', 'w', encoding='utf-8', newline='') as f:
    f.write(text)

print('Replaced HTML entities with emojis in app.js')
