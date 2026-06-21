import re

for filename in ['vendedores.html', 'historico.html']:
    with open(filename, 'r', encoding='utf-8') as f:
        text = f.read()
    
    text = re.sub(r'<select id="estType" class="modal-input"(?![^>]*onchange)', '<select id="estType" class="modal-input" onchange="window.updateEstanciaCost()">', text)
    text = re.sub(r'<select id="estHotel" class="modal-input"(?![^>]*onchange)', '<select id="estHotel" class="modal-input" onchange="window.updateEstanciaCost()">', text)
    text = re.sub(r'<input type="date" id="estDateStart" class="modal-input"(?![^>]*onchange)', '<input type="date" id="estDateStart" class="modal-input" onchange="window.updateEstanciaCost()">', text)
    text = re.sub(r'<input type="date" id="estDateEnd" class="modal-input"(?![^>]*onchange)', '<input type="date" id="estDateEnd" class="modal-input" onchange="window.updateEstanciaCost()">', text)
    
    with open(filename, 'w', encoding='utf-8') as f:
        f.write(text)
