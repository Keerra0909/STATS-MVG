import sys
import re

with open('generator.js', 'r', encoding='utf-8') as f:
    code = f.read()

# Define the helper function
helper_func = '''        // FASE 2: Balanceo de Descansos (Day Offs) - "LA OPERACI\u00d3N MANDA"
        const canTakeDayOff = (sName, dateStr) => {
            let cell = generatedSchedule[sName][dateStr];
            if (cell.isException || cell.isOff) return false;
            let todayStr = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][new Date(dateStr + 'T12:00:00').getDay()];
            for (let r of vendorRules[sName] || []) {
                if (r.rule === 'FORZAR_TRABAJO' && r.days && r.days.includes(todayStr)) return false;
            }
            return true;
        };

        if (limites.policyDaysOffEnabled !== false) {'''

code = code.replace(
    '''        // FASE 2: Balanceo de Descansos (Day Offs) - "LA OPERACI\u00d3N MANDA"
        if (limites.policyDaysOffEnabled !== false) {''',
    helper_func
)

# Replace all occurrences in PASO A, B.1, B.2
code = code.replace(
    "!generatedSchedule[s.name][c].isException && !generatedSchedule[s.name][c].isOff",
    "canTakeDayOff(s.name, c)"
)

# In PASO C, there's a filter:
# if (generatedSchedule[s.name][d].isException || generatedSchedule[s.name][d].isOff) return false;
code = code.replace(
    "if (generatedSchedule[s.name][d].isException || generatedSchedule[s.name][d].isOff) return false;",
    "if (!canTakeDayOff(s.name, d)) return false;"
)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(code)

print("generator.js patched")
