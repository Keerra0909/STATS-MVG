import sys

with open('generator.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
for i, line in enumerate(lines):
    if "if (!confirm('Esto borrarA" in line or "if (!confirm('Esto borrar" in line:
        # It's split across lines
        pass
    new_lines.append(line)

# Let's just fix it properly with simple string replace on the whole file
with open('generator.js', 'r', encoding='utf-8') as f:
    content = f.read()

fixed = content.replace("que tienes configurados.\n\n\u00bfDeseas", "que tienes configurados.\\n\\n\\u00bfDeseas")
fixed = fixed.replace("que tienes configurados.\n\nADeseas", "que tienes configurados.\\n\\n\\u00bfDeseas")

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(fixed)

print("Fixed newlines")
