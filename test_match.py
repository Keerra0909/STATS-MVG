import sys
import re

with open('historico_v2.js', 'r', encoding='utf-8') as f:
    code = f.read()

match = re.search(r'const btnExportExcel = document.getElementById\(\'btnExportExcel\'\);\nif \(btnExportExcel\) \{[\s\S]+?\}\);[\s\S]+?\}', code)
if match:
    print('Found block!')
else:
    print('Not found')
