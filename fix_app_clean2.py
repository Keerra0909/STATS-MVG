with open('app.js', 'r', encoding='utf-8', newline='') as f:
    text = f.read()

# Replace all occurrences of U+FFFD with Ñ where it was MAÑANA
text = text.replace('EARLIES DE MA\ufffdANA', 'EARLIES DE MAÑANA')
text = text.replace('SALIDA DE MA\ufffdANA', 'SALIDA DE MAÑANA')
text = text.replace('d\ufffdditos', 'dígitos')
text = text.replace('Edic\ufffdn', 'Edición')
text = text.replace('\ufffdAutorizar', '¿Autorizar')
text = text.replace('\ufffdRechazar', '¿Rechazar')
text = text.replace('\ufffdEliminar', '¿Eliminar')
text = text.replace('Conexi\ufffdn', 'Conexión')

with open('app.js', 'w', encoding='utf-8', newline='') as f:
    f.write(text)

print('app.js fixed with ufffd')
