import os
import re

with open('generator.js', 'r', encoding='utf-8') as f:
    js = f.read()

# Add isRequest: true to the petition logic
js = re.sub(
    r'isOff:\s*true,\s*isException:\s*true',
    'isOff: true, \n                                isException: true,\n                                isRequest: true',
    js
)

# Change offMatrix push to use isRequest
js = js.replace(
    'offMatrix[d].push({ name: s.name, isRequest: cell.isException, role: cell.role });',
    'offMatrix[d].push({ name: s.name, isRequest: cell.isRequest || false, role: cell.role });'
)

# Change warningDiv logic to use isRequest instead of isException for OFFs
js = js.replace(
    "warningDiv.style.display = (cell.isOff && cell.isException) ? 'flex' : 'none';",
    "warningDiv.style.display = (cell.isOff && cell.isRequest) ? 'flex' : 'none';"
)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(js)
print('Fixed blue off highlight issue')
