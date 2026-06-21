import re

with open('historico.js', 'r', encoding='utf-8') as f:
    text = f.read()

target_pattern = r"(wonWeekStr = req\.wonWeekLabel \|\| '';\n\s*if \(!wonWeekStr\) \{\n\s*if \(req\.wonWeek && !req\.wonWeek\.startsWith\('-'\) && !req\.wonWeek\.startsWith\('sem_'\) && !req\.wonWeek\.startsWith\('manual_'\)\) \{\n\s*wonWeekStr = req\.wonWeek\.split\('-'\)\.reverse\(\)\.join\('/'\);\n\s*\} else \{\n\s*wonWeekStr = req\.wonWeek \|\| req\.weeks \|\| '';\n\s*\}\n\s*\}\n\s*)(let parts = wonWeekStr\.split\(' - '\);\n\s*if \(parts\.length > 2\) \{\n\s*wonWeekStr = parts\[0\] \+ ' - ' \+ parts\[1\];\n\s*\})"

replacement = r"\1if (wonWeekStr.includes(', ')) {\n                wonWeekStr = wonWeekStr.split(', ').map(part => {\n                    let p = part.split(' - ');\n                    return (p.length > 2) ? p[0] + ' - ' + p[1] : part;\n                }).join(', ');\n            } else {\n                let parts = wonWeekStr.split(' - ');\n                if (parts.length > 2) wonWeekStr = parts[0] + ' - ' + parts[1];\n            }"

new_text = re.sub(target_pattern, replacement, text)

if new_text != text:
    with open('historico.js', 'w', encoding='utf-8') as f:
        f.write(new_text)
    print('Fixed else block')
else:
    print('Failed to fix else block')
