import sys
import re

with open('generator.js', 'r', encoding='utf-8') as f:
    code = f.read()

code = code.replace('<th class="th-lobby" rowspan="5">', '<th class="th-lobby" rowspan="6">')

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(code)

print("Fixed rowspan")
