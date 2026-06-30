import os
import re

with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace corrupted characters with HTML entities or safe characters
html = html.replace('ðŸš©', '&#x1F6A9;')
html = html.replace('A,Ac', '&#x1F6A9;')
html = html.replace('HabitaciA3n', 'Habitaci&oacute;n')
html = html.replace('HabitaciÃ³n', 'Habitaci&oacute;n')
html = html.replace('Habitación', 'Habitaci&oacute;n')
html = html.replace('dÃ­gitos', 'd&iacute;gitos')
html = html.replace('dígitos', 'd&iacute;gitos')
html = html.replace('HABITACIA\"N', 'HABITACI&Oacute;N')
html = html.replace('HABITACIÃ“N', 'HABITACI&Oacute;N')
html = html.replace('HABITACIÓN', 'HABITACI&Oacute;N')
html = html.replace('mAxima', 'm&aacute;xima')
html = html.replace('mAxima', 'm&aacute;xima')
html = html.replace('â”€â”€â”€â”€â”€â”€â”€â”€', '--------')
html = html.replace('â”€', '-')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
print('Fixed index.html encoding')
