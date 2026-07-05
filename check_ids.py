import re

with open('app.js', 'r', encoding='utf8') as f:
    app_js = f.read()

with open('index.html', 'r', encoding='utf8') as f:
    index_html = f.read()

ids = re.findall(r"document\.getElementById\(['\"]([^'\"]+)['\"]\)", app_js)
missing = []
for id in set(ids):
    if f'id="{id}"' not in index_html and f"id='{id}'" not in index_html:
        missing.append(id)

print(f"IDs used in app.js but MISSING in index.html: {missing}")
