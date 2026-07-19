const fs = require('fs');
let js = fs.readFileSync('historico_v2.js', 'utf8');

js = js.replace(/optionsHtml \+= (?:<|\\x3C)option value="\\$\{pid\}">(?:Premio ganado: )?\\$\{earnedDateStr\}(?:<|\\x3C)\/option>;/g, 
"optionsHtml += '<div style=\"display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.5rem;\"><input type=\"checkbox\" id=\"cb_' + pid + '\" name=\"estáWonWeekCheckbox\" value=\"' + pid + '\" data-label=\"' + earnedDateStr + '\" onchange=\"window.updateCheckboxStatus()\"> <label for=\"cb_' + pid + '\" style=\"color: var(--text-main); font-size: 0.9rem; cursor: pointer;\">Premio ganado: ' + earnedDateStr + '</label></div>';");

fs.writeFileSync('historico_v2.js', js, 'utf8');
