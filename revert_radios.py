import os
import re

with open('app.js', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Replace the radio group HTML in the renderTable loop
old_radio_html = r'''<div class="radio-group" style="display:flex; flex-direction:column; gap:4px; align-items:flex-start; padding-left:2px;">
                    <label style="font-size:0.75rem; color:#cbd5e1; cursor:pointer;"><input type="radio" class="input-exp-radio" name="exp_\$\{i\}" value="yes" data-index="\$\{i\}" \$\{mainData\[i\]\.exp === true \? 'checked' : ''\}> S&iacute;</label>
                    <label style="font-size:0.75rem; color:#cbd5e1; cursor:pointer;"><input type="radio" class="input-exp-radio" name="exp_\$\{i\}" value="no" data-index="\$\{i\}" \$\{mainData\[i\]\.exp === false \? 'checked' : ''\}> No</label>
                </div>'''

new_checkbox_html = r'<input type="checkbox" class="input-exp" data-index="${i}" ${mainData[i].exp ? \'checked\' : \'\'}>'

content = re.sub(old_radio_html, new_checkbox_html, content)

# 2. Revert the sync inputs logic inside syncInputs function
old_sync_logic = r'''const radioYes = tr\.querySelector\('\.input-exp-radio\[value="yes"\]'\);
        const radioNo = tr\.querySelector\('\.input-exp-radio\[value="no"\]'\);
        if \(radioYes && radioNo\) \{
            if \(row\.exp === true\) \{
                radioYes\.checked = true;
                radioNo\.checked = false;
            \} else if \(row\.exp === false\) \{
                radioYes\.checked = false;
                radioNo\.checked = true;
            \} else \{
                radioYes\.checked = false;
                radioNo\.checked = false;
            \}
        \}'''

new_sync_logic = r'''const chkExp = tr.querySelector('.input-exp');
        if (chkExp) chkExp.checked = !!row.exp;'''

content = re.sub(old_sync_logic, new_sync_logic, content)

# 3. Change input-exp-radio listener to input-exp listener inside renderTable
old_listener = r'''document\.querySelectorAll\('\.input-exp-radio'\)\.forEach\(radio => \{
        radio\.addEventListener\('change', \(e\) => \{
            if \(!canEdit\(\)\) \{ e\.preventDefault\(\); return; \}
            const idx = e\.target\.getAttribute\('data-index'\);
            mainData\[idx\]\.exp = \(e\.target\.value === 'yes'\);
            checkRowDataComplete\(idx\);
            calculateAll\(\);
            saveToFirebase\(\);
        \}\);
    \}\);'''

new_listener = r'''document.querySelectorAll('.input-exp').forEach(chk => {
        chk.addEventListener('change', (e) => {
            if (!canEdit()) { e.preventDefault(); e.target.checked = !e.target.checked; return; }
            const idx = e.target.getAttribute('data-index');
            mainData[idx].exp = e.target.checked;
            checkRowDataComplete(idx);
            calculateAll();
            saveToFirebase();
        });
    });'''

content = re.sub(old_listener, new_listener, content)

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(content)
print("Done reverting radio to checkboxes.")
