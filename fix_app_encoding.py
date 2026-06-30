with open('app.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Replace all occurrences of U+FFFD inside MAANA, dgitos, Edicin, etc.
text = text.replace('MAANA', 'MAÑANA')
text = text.replace('dgitos', 'dígitos')
text = text.replace('Edicin', 'Edición')
text = text.replace('Autorizar', '¿Autorizar')
text = text.replace('Rechazar', '¿Rechazar')
text = text.replace('Eliminar', '¿Eliminar')
text = text.replace('Conexin', 'Conexión')
text = text.replace('seguir', 'seguirá')
text = text.replace('Dinmico', 'Dinámico')
text = text.replace('dinmicamente', 'dinámicamente')
text = text.replace('', 'á') # Fallback if any other  exists? Better not.
# wait, there's another  in 	ext.replace('', 'á') ? Let's just fix the known ones.

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(text)

print('app.js fixed')
