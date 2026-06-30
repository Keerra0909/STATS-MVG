import os
import re

with open('app.js', 'r', encoding='utf-8') as f:
    text = f.read()

lines = text.split('\n')
for i, line in enumerate(lines):
    if '' in line:
        print(f'{i+1}: {line.strip()}')
