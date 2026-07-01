import codecs

with codecs.open('live_historico.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Add localStorage save to showView
content = content.replace("function showView(viewId) {", "function showView(viewId) {\n    localStorage.setItem('powerline_last_view_live', viewId);")

# Replace initialization logic
init_logic = """// Initialization
datePicker.value = currentDate;
let savedView = localStorage.getItem('powerline_last_view_live') || 'resultados';
if (savedView === 'usuarios') {
    if(typeof showUsuarios === 'function') showUsuarios(document.getElementById('navUsuariosMain'));
} else if (savedView === 'premios') {
    if(typeof showPremios === 'function') showPremios(document.getElementById('navPremiosMain'));
} else if (savedView === 'horario') {
    if(typeof showHorario === 'function') showHorario('normal', document.querySelector('#horarioSubMenu .crm-nav-sublink'));
} else {
    showView(savedView);
}"""

content = content.replace("// Initialization\ndatePicker.value = currentDate;\nshowView('resultados'); // Default view", init_logic)

with codecs.open('live_historico.js', 'w', encoding='utf-8') as f:
    f.write(content)

