import sys
import re

with open('historico_v2.js', 'r', encoding='utf-8') as f:
    code = f.read()

match = re.search(r'const btnExportExcel = document.getElementById\(\'btnExportExcel\'\);[\s\S]*?\}window\.showEstancia', code)
if match:
    print(match.group(0))
else:
    print('Not found')
