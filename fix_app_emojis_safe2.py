with open('app.js', 'r', encoding='utf-8', newline='') as f:
    text = f.read()

# Replace specific words only!
text = text.replace('dYOT', '&#x1F319;')
text = text.replace('dY" FATAL SYNC ERROR', '🚨 FATAL SYNC ERROR')
text = text.replace('ARecordatorio!', '¡Recordatorio!')
text = text.replace('dY\'Z El diamante', '💎 El diamante')
text = text.replace('HabitaciA3n', 'Habitación')
text = text.replace('dY  Vendedor', '👤 Vendedor')
text = text.replace('dY"\' ACCESO', '⛔ ACCESO')
text = text.replace('cA3digo', 'código')
text = text.replace('dY"? LOBBY', '🏢 LOBBY')
text = text.replace('envAale', 'envíale')
# Fix MAÑANA etc which contain U+FFFD ()
text = text.replace('EARLIES DE MAANA', 'EARLIES DE MAÑANA')
text = text.replace('SALIDA DE MAANA', 'SALIDA DE MAÑANA')
text = text.replace('dgitos', 'dígitos')
text = text.replace('Edicin', 'Edición')
text = text.replace('Autorizar', '¿Autorizar')
text = text.replace('Rechazar', '¿Rechazar')
text = text.replace('Eliminar', '¿Eliminar')
text = text.replace('Conexin', 'Conexión')
text = text.replace('seguir', 'seguirá')
text = text.replace('Dinmico', 'Dinámico')
text = text.replace('dinmicamente', 'dinámicamente')
text = text.replace('AEliminar este reporte?', '¿Eliminar este reporte?')
text = text.replace('dA-gitos', 'dígitos')

with open('app.js', 'w', encoding='utf-8', newline='') as f:
    f.write(text)

print('app.js restored and safely fixed')
