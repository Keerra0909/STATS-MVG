import os

def fix_h2(filepath):
    with open(filepath, 'r', encoding='utf8') as f:
        content = f.read()

    orig = content
    
    # For Estancias title
    content = content.replace('id="estanciasTitle">&#x1F3E8; Estancias</h2>', 'id="estanciasTitle" class="neon-title">&#x1F3E8; Estancias</h2>')
    
    # For Mis Peticiones title in vendedores.html
    content = content.replace('id="peticionesTitle">&#x1F4CB; Mis Peticiones</h2>', 'id="peticionesTitle" class="neon-title">&#x1F4CB; Mis Peticiones</h2>')

    if content != orig:
        with open(filepath, 'w', encoding='utf8') as f:
            f.write(content)
        print("Fixed h2 in:", filepath)

fix_h2("historico.html")
fix_h2("vendedores.html")
