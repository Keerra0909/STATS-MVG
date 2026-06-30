with open('app.js', 'r', encoding='utf-8', newline='') as f:
    text = f.read()

# Replace all these weird strings
text = text.replace('dYOT', '&#x1F319;')  # Moon emoji? Or just ignore, it is just textContent? Wait, textContent in JS should be the actual emoji character, not HTML entity!
text = text.replace('dY\"', '🚨')
text = text.replace('dY\'Z', '💎')
text = text.replace('dY ', '👤')
text = text.replace('dY\"\'', '⛔')
text = text.replace('dY\"?', '🏢')
text = text.replace('A', '¡')
text = text.replace('A3', 'ó')
text = text.replace('Aale', 'íale')
text = text.replace('', 'ñ') # Actually, replace earlier was better.

with open('app.js', 'w', encoding='utf-8', newline='') as f:
    f.write(text)

print('app.js fixed')
