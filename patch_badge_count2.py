with open('index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# We need to replace the counting logic. We can do string replace.
old_left = "if(bNoContablesMain) bNoContablesMain.textContent = rTableLeft ? rTableLeft.children.length : 0;"
new_left = "if(bNoContablesMain) bNoContablesMain.textContent = rTableLeft ? Array.from(rTableLeft.children).filter(tr => !tr.querySelector('td[colspan]')).length : 0;"

old_right = "if(bReportadasMain) bReportadasMain.textContent = rTableRight ? rTableRight.children.length : 0;"
new_right = "if(bReportadasMain) bReportadasMain.textContent = rTableRight ? Array.from(rTableRight.children).filter(tr => !tr.querySelector('td[colspan]')).length : 0;"

old_diamantes = "if(bDiamantesMain) bDiamantesMain.textContent = diamantes ? diamantes.children.length : 0;"
new_diamantes = "if(bDiamantesMain) bDiamantesMain.textContent = diamantes ? Array.from(diamantes.children).filter(tr => !tr.querySelector('td[colspan]')).length : 0;"

html = html.replace(old_left, new_left)
html = html.replace(old_right, new_right)
html = html.replace(old_diamantes, new_diamantes)

# Also replace for the export badges just in case
old_export_no = "if (elNoContables) elNoContables.textContent = nocontables ? nocontables.children.length : 0;"
new_export_no = "if (elNoContables) elNoContables.textContent = nocontables ? Array.from(nocontables.children).filter(tr => !tr.querySelector('td[colspan]')).length : 0;"

old_export_rep = "if (elReportadas) elReportadas.textContent = reportadas ? reportadas.children.length : 0;"
new_export_rep = "if (elReportadas) elReportadas.textContent = reportadas ? Array.from(reportadas.children).filter(tr => !tr.querySelector('td[colspan]')).length : 0;"

old_export_dia = "if (elDiamantes) elDiamantes.textContent = diamantes ? diamantes.children.length : 0;"
new_export_dia = "if (elDiamantes) elDiamantes.textContent = diamantes ? Array.from(diamantes.children).filter(tr => !tr.querySelector('td[colspan]')).length : 0;"

html = html.replace(old_export_no, new_export_no)
html = html.replace(old_export_rep, new_export_rep)
html = html.replace(old_export_dia, new_export_dia)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(html)
