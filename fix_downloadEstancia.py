import re

with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

target_pattern = r"(let wonWeekStr = req\.wonWeekLabel \|\| '';\n\s*if \(!wonWeekStr\) \{\n\s*if \(req\.wonWeek && !req\.wonWeek\.startsWith\('-'\) && !req\.wonWeek\.startsWith\('sem_'\) && !req\.wonWeek\.startsWith\('manual_'\)\) \{\n\s*wonWeekStr = req\.wonWeek\.split\('-'\)\.reverse\(\)\.join\('/'\);\n\s*\} else \{\n\s*wonWeekStr = req\.wonWeek \|\| req\.weeks \|\| '';\n\s*\}\n\s*\})"

replacement = '''let wonWeekStr = '';
        if (req.wonWeekLabels && Array.isArray(req.wonWeekLabels)) {
            wonWeekStr = req.wonWeekLabels.join(', ');
        } else {
            wonWeekStr = req.wonWeekLabel || '';
            if (!wonWeekStr) {
                if (req.wonWeek && !req.wonWeek.startsWith('-') && !req.wonWeek.startsWith('sem_') && !req.wonWeek.startsWith('manual_')) {
                    wonWeekStr = req.wonWeek.split('-').reverse().join('/');
                } else {
                    wonWeekStr = req.wonWeek || req.weeks || '';
                }
            }
        }'''

# This will replace it in the entire file if it appears again
text_new = re.sub(target_pattern, replacement, text, flags=re.DOTALL)

with open('historico.js', 'w', encoding='utf-8') as f:
    f.write(text_new)

if text_new == text:
    print('Failed to replace.')
else:
    print('Successfully updated wonWeekStr logic.')
