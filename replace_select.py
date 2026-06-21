with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

target = 'wonWeekContainer.innerHTML = \'<select id="estWonWeek" style="width: 100%; padding: 0.5rem; background: var(--bg-card); border: 1px solid var(--border); color: var(--text-main); border-radius: 4px;" required>\' + optionsHtml + \'</select>\';'

replacement = '''
wonWeekContainer.innerHTML = '<div id="estCostLabel" style="font-weight: bold; color: #10b981; margin-bottom: 0.5rem;">Costo Total: Calculando...</div>' + 
'<div id="estCostStatusLabel" style="font-weight: bold; color: #ef4444; margin-bottom: 0.5rem;">0 / X premios seleccionados</div>' +
'<div id="estWonWeek" style="max-height: 150px; overflow-y: auto; background: var(--bg-card); border: 1px solid var(--border); border-radius: 4px; padding: 0.5rem;">' + optionsHtml + '</div>';
setTimeout(window.updateEstanciaCost, 100);
'''

# Also, we need to change how optionsHtml is built!
# It was building <option value="...

text = text.replace(target, replacement)
text = text.replace('optionsHtml += \'<option value="\' + pid + \'">Premio ganado: \' + earnedDateStr + extraLabel + \'</option>\';', 'optionsHtml += \'<div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.5rem;"><input type="checkbox" name="estWonWeekCheckbox" value="\' + pid + \'" data-label="\' + earnedDateStr + extraLabel + \'" onchange="window.updateCheckboxStatus()"> <label style="color: var(--text-main); font-size: 0.9rem;">Premio ganado: \' + earnedDateStr + extraLabel + \'</label></div>\';')
text = text.replace('optionsHtml += <option value="20716">Premio ganado: </option>;', 'optionsHtml += <div style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.5rem;"><input type="checkbox" name="estWonWeekCheckbox" value="20716" data-label="" onchange="window.updateCheckboxStatus()"> <label style="color: var(--text-main); font-size: 0.9rem;">Premio ganado: </label></div>;')

# Reset optionsHtml init
text = text.replace('let optionsHtml = \'<option value="">Selecciona un premio disponible...</option>\';', 'let optionsHtml = \'\';')

with open('historico.js', 'w', encoding='utf-8') as f:
    f.write(text)
