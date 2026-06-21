import re

with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

target = '''
        const hotel = document.getElementById('estHotel').value.trim();
        const dateStart = document.getElementById('estDateStart').value;
        const dateEnd = document.getElementById('estDateEnd').value;
        const wonWeekEl = document.getElementById('estWonWeek');
        const wonWeek = wonWeekEl.value;
        let wonWeekLabel = wonWeek;
        if (wonWeekEl && wonWeekEl.tagName === 'SELECT' && wonWeekEl.selectedIndex >= 0 && wonWeek) {
            wonWeekLabel = wonWeekEl.options[wonWeekEl.selectedIndex].text.replace('Premio ganado: ', '');
        }

        const pax = document.getElementById('estPax').value;
        const occupancy = document.getElementById('estOccupancy').value;

        if (!name || !hotel || !dateStart || (!isDayPass && !dateEnd)) {
            alert('Por favor completa Nombre, Hotel y Fechas.');
            return;
        }

        if (paymentMethod === 'Premio' && !wonWeek) {
            alert('Por favor selecciona un premio disponible, o cambia el Método de Pago a Tarifa de Colaborador.');
            return;
        }

        const lobby = localStorage.getItem('powerline_current_lobby') || '';

        const payload = {
            type, name, hotel, dateStart, dateEnd, wonWeek, wonWeekLabel, pax, occupancy, lobby, paymentMethod,
            status: 'PENDIENTE',
'''

replacement = '''
        const hotel = document.getElementById('estHotel').value.trim();
        const dateStart = document.getElementById('estDateStart').value;
        const dateEnd = document.getElementById('estDateEnd').value;
        
        let wonWeeks = [];
        let wonWeekLabels = [];
        const checkboxes = document.querySelectorAll('input[name="estWonWeekCheckbox"]:checked');
        if (checkboxes.length > 0) {
            checkboxes.forEach(cb => {
                wonWeeks.push(cb.value);
                wonWeekLabels.push(cb.dataset.label || cb.value);
            });
        } else {
            // Support for legacy input when supervisor types manually
            const wonWeekEl = document.getElementById('estWonWeek');
            if (wonWeekEl && wonWeekEl.tagName === 'INPUT' && wonWeekEl.value) {
                wonWeeks.push(wonWeekEl.value);
                wonWeekLabels.push(wonWeekEl.value);
            }
        }
        
        const wonWeek = wonWeeks.length > 0 ? wonWeeks[0] : '';
        const wonWeekLabel = wonWeekLabels.length > 0 ? wonWeekLabels[0] : '';

        const pax = document.getElementById('estPax').value;
        const occupancy = document.getElementById('estOccupancy').value;

        if (!name || !hotel || !dateStart || (!isDayPass && !dateEnd)) {
            alert('Por favor completa Nombre, Hotel y Fechas.');
            return;
        }

        if (paymentMethod === 'Premio') {
            const req = window.currentEstanciaRequiredCost || 1;
            if (wonWeeks.length !== req && (checkboxes.length > 0 || !wonWeek)) {
                alert('Debes seleccionar exactamente ' + req + ' premios para esta solicitud.');
                return;
            }
        }

        const lobby = localStorage.getItem('powerline_current_lobby') || '';

        const payload = {
            type, name, hotel, dateStart, dateEnd, wonWeek, wonWeekLabel, wonWeeks, wonWeekLabels, pax, occupancy, lobby, paymentMethod,
            status: 'PENDIENTE',
'''

# The target has a literal Método, let's just use regex or robust replace
# Actually, let's use a robust regex
target_re = r"const hotel = document\.getElementById\('estHotel'\)\.value\.trim\(\);.*?const payload = \{\n.*?status: 'PENDIENTE',"
text = re.sub(target_re, replacement.strip(), text, flags=re.DOTALL)

with open('historico.js', 'w', encoding='utf-8') as f:
    f.write(text)
