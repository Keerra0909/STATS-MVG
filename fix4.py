import os

with open('vendedores.html', 'rb') as f:
    text = f.read().decode('utf-8', errors='replace')

text = text.replace('Tipo de Petici\ufffdn', 'Tipo de Petici\u00f3n')
text = text.replace('D\ufffda Libre', 'D\u00eda Libre')
text = text.replace('D\ufffdas Libres', 'D\u00edas Libres')
text = text.replace('r\ufffdpida', 'r\u00e1pida')
text = text.replace('Tipo de PeticiA3n', 'Tipo de Petici\u00f3n')
text = text.replace('DA-a Libre', 'D\u00eda Libre')
text = text.replace('DA-as Libres', 'D\u00edas Libres')
text = text.replace('rA\ufffdpida', 'r\u00e1pida')

with open('vendedores.html', 'wb') as f:
    f.write(text.encode('utf-8'))

print("Encoding fully fixed")
