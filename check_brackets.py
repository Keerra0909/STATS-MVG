import sys

with open('app.js', 'r', encoding='utf-8') as f:
    text = f.read()

opens = text.count('{')
closes = text.count('}')
print(f"Open: {opens}, Close: {closes}")

parens_open = text.count('(')
parens_close = text.count(')')
print(f"Parens Open: {parens_open}, Parens Close: {parens_close}")
