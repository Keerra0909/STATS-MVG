with open('app.js', 'r', encoding='utf-8', newline='') as f:
    text = f.read()

# Replace all these weird strings correctly
text = text.replace('dYOT', '&#x1F319;')
text = text.replace('dY\"', '🚨')
text = text.replace('dY\'Z', '💎')
text = text.replace('dY ', '👤')
text = text.replace('dY\"\'', '⛔')
text = text.replace('dY\"?', '🏢')
text = text.replace('A', '¡')
text = text.replace('A3', 'ó')
text = text.replace('Aale', 'íale')
# Only replace actual instances of the corruption:
text = text.replace('MAANA', 'MAÑANA')
text = text.replace('dgitos', 'dígitos')
text = text.replace('Edicin', 'Edición')
text = text.replace('Autorizar', '¿Autorizar')
text = text.replace('Rechazar', '¿Rechazar')
text = text.replace('Eliminar', '¿Eliminar')
text = text.replace('Conexin', 'Conexión')
text = text.replace('seguir', 'seguirá')

with open('app.js', 'w', encoding='utf-8', newline='') as f:
    f.write(text)

print('app.js restored and safely fixed')
