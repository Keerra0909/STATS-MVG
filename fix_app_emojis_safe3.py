with open('app.js', 'r', encoding='utf-8', newline='') as f:
    text = f.read()

text = text.replace('ðŸŒ™', '&#x1F319;')
text = text.replace('ðŸš¨', '🚨')
text = text.replace('ðŸ’Ž', '💎')
text = text.replace('ðŸ‘¤', '👤')
text = text.replace('ðŸš«', '⛔')
text = text.replace('ðŸ ¢', '🏢')
text = text.replace('HabitaciA3n', 'Habitación')
text = text.replace('cA3digo', 'código')
text = text.replace('envAale', 'envíale')
text = text.replace('A¡Recordatorio', '¡Recordatorio')
text = text.replace('A¡FATAL', '🚨 FATAL')

with open('app.js', 'w', encoding='utf-8', newline='') as f:
    f.write(text)

print('app.js emojis fixed correctly')
