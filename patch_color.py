import sys
import re

with open('generator.js', 'r', encoding='utf-8') as f:
    code = f.read()

# Replace the red #f43f5e with orange #f97316
code = code.replace(
    ".matrix-table .shift-Arpon .name-badge { border-left: 3px solid #f43f5e; padding-left: 0.6rem; background: rgba(244, 63, 94, 0.05); color: #f43f5e !important; font-weight: bold; }",
    ".matrix-table .shift-Arpon .name-badge { border-left: 3px solid #f97316; padding-left: 0.6rem; background: rgba(249, 115, 22, 0.05); color: #f97316 !important; font-weight: bold; }"
)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(code)

print("Changed color to orange")
