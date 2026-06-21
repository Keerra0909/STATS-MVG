import re

with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

# We want to find btnSaveEstancia listener:
# It starts around:
#        const hotel = document.getElementById('estHotel').value.trim();
#        const dateStart = document.getElementById('estDateStart').value;
# ...
#        const payload = {
#            type, name, hotel, dateStart, dateEnd, wonWeek, wonWeekLabel, pax, occupancy, lobby, paymentMethod,
#            status: 'PENDIENTE',

# Let's use regex to find this block exactly and replace it safely.

pattern = r"(const hotel = document\.getElementById\('estHotel'\)\.value\.trim\(\);\s*const dateStart = document\.getElementById\('estDateStart'\)\.value;\s*const dateEnd = document\.getElementById\('estDateEnd'\)\.value;)(.*?)(const pax = document\.getElementById\('estPax'\)\.value;.*?if \(!name \|\| !hotel \|\| !dateStart \|\| \(\!isDayPass && !dateEnd\)\) \{\s*alert\('Por favor completa Nombre, Hotel y Fechas\.'\);\s*return;\s*\}.*?if \(paymentMethod === 'Premio'.*?\{.*?alert\(.*?\);\s*return;\s*\}.*?const lobby = localStorage\.getItem\('powerline_current_lobby'\) \|\| '';\s*const payload = \{\s*)(type, name, hotel, dateStart, dateEnd, wonWeek, wonWeekLabel, pax, occupancy, lobby, paymentMethod,)(\s*status: 'PENDIENTE',)"

def replacer(match):
    part1 = match.group(1) # const hotel... const dateStart... const dateEnd...
    
    new_middle = '''
        let wonWeeks = [];
        let wonWeekLabels = [];
        const checkboxes = document.querySelectorAll('input[name="estWonWeekCheckbox"]:checked');
        if (checkboxes.length > 0) {
            checkboxes.forEach(cb => {
                wonWeeks.push(cb.value);
                wonWeekLabels.push(cb.dataset.label || cb.value);
            });
        } else {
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
    return part1 + new_middle

text_new = re.sub(pattern, replacer, text, flags=re.DOTALL)
if text_new == text:
    print('Failed to match!')
else:
    with open('historico.js', 'w', encoding='utf-8') as f:
        f.write(text_new)
    print('Successfully updated btnSaveEstancia')
