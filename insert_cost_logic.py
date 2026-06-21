with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

cost_logic = '''
window.updateEstanciaCost = function() {
    const typeEl = document.getElementById('estType');
    const hotelEl = document.getElementById('estHotel');
    const dateStartEl = document.getElementById('estDateStart');
    const dateEndEl = document.getElementById('estDateEnd');
    const costLabel = document.getElementById('estCostLabel');
    const paymentMethodEl = document.getElementById('estPaymentMethod');
    
    if (!typeEl || !hotelEl || !dateStartEl || !dateEndEl) return;
    
    const isDayPass = typeEl.value === 'Day Pass';
    const hotel = hotelEl.value || '';
    const dateStart = dateStartEl.value;
    const dateEnd = dateEndEl.value;
    const isPremium = hotel === 'THE GRAND' || hotel === 'LEBLANC';

    let baseCost = 1;
    if (isPremium) {
        baseCost = isDayPass ? 2 : 8;
    } else {
        baseCost = isDayPass ? 1 : 4;
    }

    let multiplier = 1;
    if (!isDayPass && dateStart && dateEnd) {
        const d1 = new Date(dateStart);
        const d2 = new Date(dateEnd);
        const diffTime = d2 - d1;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays > 0) {
            multiplier = diffDays;
        }
    }
    
    const totalCost = baseCost * multiplier;
    window.currentEstanciaRequiredCost = totalCost; // Global variable to use later
    
    // Update labels and checkboxes
    if (costLabel) {
        costLabel.innerText = 'Costo Total: ' + totalCost + (totalCost === 1 ? ' premio' : ' premios');
    }
    
    updateCheckboxStatus();
};

window.updateCheckboxStatus = function() {
    const checkboxes = document.querySelectorAll('input[name="estWonWeekCheckbox"]');
    let checkedCount = 0;
    checkboxes.forEach(cb => {
        if (cb.checked) checkedCount++;
    });
    
    const req = window.currentEstanciaRequiredCost || 1;
    
    const statusLabel = document.getElementById('estCostStatusLabel');
    if (statusLabel) {
        statusLabel.innerText = checkedCount + ' / ' + req + ' premios seleccionados';
        if (checkedCount === req) {
            statusLabel.style.color = '#10b981'; // Green
        } else {
            statusLabel.style.color = '#ef4444'; // Red
        }
    }
    
    // Disable unchecked boxes if max reached
    checkboxes.forEach(cb => {
        if (!cb.checked && checkedCount >= req) {
            cb.disabled = true;
        } else {
            cb.disabled = false;
        }
    });
};

'''

if 'window.updateEstanciaCost =' not in text:
    idx = text.find('window.togglePaymentMethod = function() {')
    if idx != -1:
        text = text[:idx] + cost_logic + text[idx:]
        with open('historico.js', 'w', encoding='utf-8') as f:
            f.write(text)
        print('Logic injected successfully.')
    else:
        print('togglePaymentMethod not found.')
else:
    print('Logic already exists.')
