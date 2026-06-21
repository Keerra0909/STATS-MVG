import re

with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

# We need to extract the formatWeekRange function and place it above wonWeekStr generation in downloadEstanciaFormat.
# And map it to each label!

target_func_start = text.find('const formatWeekRange = (str) => {')
if target_func_start != -1:
    target_func_end = text.find('};\n        \n        ws.getCell(\'N10\').value = formatWeekRange(wonWeekStr);', target_func_start)
    if target_func_end != -1:
        # found it!
        format_func_code = text[target_func_start:target_func_end+2]
        
        # Now we replace the whole block starting from let wonWeekStr = ''; to ws.getCell('N10').value = formatWeekRange(wonWeekStr);
        
        block_pattern = r"(let wonWeekStr = '';\n\s*if \(req\.wonWeekLabels && Array\.isArray\(req\.wonWeekLabels\)\) \{.*?)\s*wonWeekStr = wonWeekStr\.trim\(\);\n\s*const formatWeekRange = \(str\) => \{.*?\};\n\s*ws\.getCell\('N10'\)\.value = formatWeekRange\(wonWeekStr\);"
        
        replacement = '''const formatWeekRange = (str) => {
            if (!str) return str;
            if (str.match(/^\d{2}\/\d{2}\/\d{4}\s*-\s*\d{2}\/\d{2}\/\d{4}$/)) return str;
            
            const formatDt = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth()+1).padStart(2, '0') + '/' + d.getFullYear();
            
            const semMatch = str.match(/Semana\s+(\d+)\s*\((\d{4})\)/i);
            if (semMatch) {
                const w = parseInt(semMatch[1]);
                const y = parseInt(semMatch[2]);
                const simple = new Date(y, 0, 1 + (w - 1) * 7);
                const dow = simple.getDay();
                const ISOweekStart = new Date(simple);
                if (dow <= 4) ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
                else ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
                
                const end = new Date(ISOweekStart);
                end.setDate(end.getDate() + 6);
                return ${formatDt(ISOweekStart)} - ;
            }
            
            const dateMatch = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
            if (dateMatch) {
                const d = new Date(dateMatch[3], dateMatch[2]-1, dateMatch[1]);
                const day = d.getDay() || 7;
                const start = new Date(d);
                start.setDate(d.getDate() - day + 1);
                const end = new Date(start);
                end.setDate(start.getDate() + 6);
                return ${formatDt(start)} - ;
            }
            return str;
        };

        let wonWeekStr = '';
        if (req.wonWeekLabels && Array.isArray(req.wonWeekLabels)) {
            wonWeekStr = req.wonWeekLabels.map(label => {
                let parts = label.split(' - ');
                if (parts.length > 2) {
                    label = parts[0] + ' - ' + parts[1];
                }
                return formatWeekRange(label.trim());
            }).join(', ');
        } else {
            wonWeekStr = req.wonWeekLabel || '';
            if (!wonWeekStr) {
                if (req.wonWeek && !req.wonWeek.startsWith('-') && !req.wonWeek.startsWith('sem_') && !req.wonWeek.startsWith('manual_')) {
                    wonWeekStr = req.wonWeek.split('-').reverse().join('/');
                } else {
                    wonWeekStr = req.wonWeek || req.weeks || '';
                }
            }
            let parts = wonWeekStr.split(' - ');
            if (parts.length > 2) {
                wonWeekStr = parts[0] + ' - ' + parts[1];
            }
            wonWeekStr = formatWeekRange(wonWeekStr.trim());
        }
        
        ws.getCell('N10').value = wonWeekStr;'''
        
        new_text = re.sub(block_pattern, replacement, text, flags=re.DOTALL)
        
        if new_text != text:
            with open('historico.js', 'w', encoding='utf-8') as f:
                f.write(new_text)
            print('Successfully updated formatWeekRange logic.')
        else:
            print('Regex match failed.')
            
