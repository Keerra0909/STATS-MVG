import sys
import re

with open('generator.js', 'r', encoding='utf-8') as f:
    code = f.read()

code = re.sub(r'dY"', '(A)', code)
code = re.sub(r'ArpA3n.*<', 'Arpón (A)<', code)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(code)

print("Cleaned up corruption")
