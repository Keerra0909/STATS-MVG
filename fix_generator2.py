import re

filepath = 'generator.js'

with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

def replacer(match):
    msg = match.group(1)
    return f"""Swal.fire({{
        title: {msg},
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, Publicar',
        cancelButtonText: 'Cancelar',
        background: 'var(--modal-bg)',
        color: 'var(--text-main)',
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#6B7280'
    }}).then((result) => {{
        if (result.isConfirmed) {{"""

pattern = re.compile(r"if\s*\(\s*confirm\s*\(\s*(['\"`].*?['\"`])\s*\)\s*\)\s*\{")

content = pattern.sub(replacer, content)

# now add the closing brace logic:
# `alert('Error al preparar publicación: ' + syncErr.message); } }`
# replace with `alert('Error al preparar publicación: ' + syncErr.message); } } });`
content = re.sub(r"(alert\('Error al preparar publicaci[^']*': \+ syncErr\.message\);\s*\}\s*)\}", r"\1} });", content)

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

print("Regex patched generator.js")
