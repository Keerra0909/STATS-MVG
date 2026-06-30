with open('app.js', 'r', encoding='utf-8', newline='') as f:
    text = f.read()

# Replace all occurrences of U+FFFD with Ñ where it was MAÑANA
text = text.replace('EARLIES DE MAANA', 'EARLIES DE MAÑANA')
text = text.replace('SALIDA DE MAANA', 'SALIDA DE MAÑANA')
text = text.replace('dgitos', 'dígitos')
text = text.replace('Edicin', 'Edición')
text = text.replace('Autorizar', '¿Autorizar')
text = text.replace('Rechazar', '¿Rechazar')
text = text.replace('Eliminar', '¿Eliminar')
text = text.replace('Conexin', 'Conexión')

with open('app.js', 'w', encoding='utf-8', newline='') as f:
    f.write(text)

print('app.js fixed with ')
