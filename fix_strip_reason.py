import re

with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

target_pattern = r"(let wonWeekStr = '';\n\s*if \(req\.wonWeekLabels && Array\.isArray\(req\.wonWeekLabels\)\) \{\n\s*wonWeekStr = req\.wonWeekLabels\.join\(', '\);\n\s*\} else \{\n\s*wonWeekStr = req\.wonWeekLabel \|\| '';\n\s*if \(!wonWeekStr\) \{\n\s*if \(req\.wonWeek && !req\.wonWeek\.startsWith\('-'\) && !req\.wonWeek\.startsWith\('sem_'\) && !req\.wonWeek\.startsWith\('manual_'\)\) \{\n\s*wonWeekStr = req\.wonWeek\.split\('-'\)\.reverse\(\)\.join\('/'\);\n\s*\} else \{\n\s*wonWeekStr = req\.wonWeek \|\| req\.weeks \|\| '';\n\s*\}\n\s*\}\n\s*\})"

replacement = '''let wonWeekStr = '';
        if (req.wonWeekLabels && Array.isArray(req.wonWeekLabels)) {
            wonWeekStr = req.wonWeekLabels.map(label => {
                let parts = label.split(' - ');
                if (parts.length > 2) {
                    return parts[0] + ' - ' + parts[1];
                }
                return label;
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
        }'''

# This replaces the mapping logic.
text = re.sub(target_pattern, replacement, text, flags=re.DOTALL)

# Next, we must REMOVE the OLD string split logic that broke it, which occurs right AFTER the target block in downloadEstanciaFormat.
# The old logic is:
#        if (wonWeekStr.includes(' - ')) {
#            const parts = wonWeekStr.split(' - ');
#            if (parts.length > 1) {
#                parts.pop(); // remove the reason (the last part)
#                wonWeekStr = parts.join(' - ');
#            } else {
#                wonWeekStr = parts[0];
#            }
#        }

old_logic_pattern = r"if \(wonWeekStr\.includes\(' - '\)\) \{\n\s*const parts = wonWeekStr\.split\(' - '\);\n\s*if \(parts\.length > 1\) \{\n\s*parts\.pop\(\); // remove the reason \(the last part\)\n\s*wonWeekStr = parts\.join\(' - '\);\n\s*\} else \{\n\s*wonWeekStr = parts\[0\];\n\s*\}\n\s*\}"

text = re.sub(old_logic_pattern, '', text, flags=re.DOTALL)

with open('historico.js', 'w', encoding='utf-8') as f:
    f.write(text)

