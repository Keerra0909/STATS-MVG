import re

with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

target_pattern = r"(let wonWeekStr = '';\n\s*if \(req\.wonWeekLabels && Array\.isArray\(req\.wonWeekLabels\)\) \{.*?)ws\.getCell\('N10'\)\.value = formatWeekRange\(wonWeekStr\);"
match = re.search(target_pattern, text, flags=re.DOTALL)
if match:
    target_str = match.group(0)
    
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
    
    new_text = text.replace(target_str, replacement)
    
    with open('historico.js', 'w', encoding='utf-8') as f:
        f.write(new_text)
    print('Successfully updated formatWeekRange logic.')
else:
    print('Regex match failed.')
