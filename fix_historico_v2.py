import codecs

with codecs.open('historico_v2.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix restoreLastView in historico_v2.js
fix_logic = """    } else {
        if (savedView === 'usuarios' && typeof window.showUsuarios === 'function') {
            window.showUsuarios(document.getElementById('navUsuariosMain'));
        } else if (savedView === 'premios' && typeof window.showPremios === 'function') {
            window.showPremios(document.getElementById('navPremiosMain'));
        } else if (savedView === 'horario' && typeof window.showHorario === 'function') {
            window.showHorario('normal', document.querySelector('#horarioSubMenu .crm-nav-sublink'));
        } else if(window.showView) {
            window.showView(savedView);
        }
    }"""

content = content.replace("    } else {\n        if(window.showView) window.showView(savedView);\n    }", fix_logic)

with codecs.open('historico_v2.js', 'w', encoding='utf-8') as f:
    f.write(content)

