import sys
import re

with open('generator.js', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Add Arpon to matrix
code = code.replace(
    "'THE GRAND': { '6am': {}, '7am': {}, '8am': {} },",
    "'THE GRAND': { '6am': {}, '7am': {}, '8am': {}, 'Arpon': {} },"
)
code = code.replace(
    "'SUNRISE': { '6am': {}, '7am': {}, '8am': {} },",
    "'SUNRISE': { '6am': {}, '7am': {}, '8am': {}, 'Arpon': {} },"
)
code = code.replace(
    "'NIZUC': { '6am': {}, '7am': {}, '8am': {} }",
    "'NIZUC': { '6am': {}, '7am': {}, '8am': {}, 'Arpon': {} }"
)

# 2. Add Arpon to weekDates matrix init
code = code.replace(
    "matrix[l]['8am'][d] = [];\n          });",
    "matrix[l]['8am'][d] = [];\n              matrix[l]['Arpon'][d] = [];\n          });"
)

# 3. Add rowKey logic for Arpon
code = code.replace(
    "if (cell.role === '7am' || cell.role === 'EA' || cell.role === 'EA_Cierre') rowKey = '7am';",
    "if (cell.role === '7am' || cell.role === 'EA' || cell.role === 'EA_Cierre') rowKey = '7am';\n                if (cell.role === 'Arpon') rowKey = 'Arpon';"
)

# 4. Add to shifts array
code = code.replace(
    "{ key: '8am', label: '8:00 a.m.' }\n      ];",
    "{ key: '8am', label: '8:00 a.m.' },\n          { key: 'Arpon', label: 'Arpón 🔱' }\n      ];"
)

# 5. Add to CSS styles
code = code.replace(
    ".matrix-table .shift-8am .name-badge { border-left: 3px solid #0ea5e9; padding-left: 0.6rem; background: rgba(14, 165, 233, 0.05); }",
    ".matrix-table .shift-8am .name-badge { border-left: 3px solid #0ea5e9; padding-left: 0.6rem; background: rgba(14, 165, 233, 0.05); }\n          .matrix-table .shift-Arpon .name-badge { border-left: 3px solid #f43f5e; padding-left: 0.6rem; background: rgba(244, 63, 94, 0.05); color: #f43f5e !important; font-weight: bold; }"
)

# 6. Add to dropdown
code = code.replace(
    '<option value="Normal">8:00 a.m. (Normal)</option>',
    '<option value="Normal">8:00 a.m. (Normal)</option>\n                              <option value="Arpon">Arpón 🔱</option>'
)

# 7. Add suffix logic
code = code.replace(
    "if (w.role === 'EA_Cierre') suffix = \" <span style='font-weight:900; color:#8b5cf6'>EA</span> <span style='font-weight:900; color:#eab308'>*</span>\";",
    "if (w.role === 'EA_Cierre') suffix = \" <span style='font-weight:900; color:#8b5cf6'>EA</span> <span style='font-weight:900; color:#eab308'>*</span>\";\n                        if (w.role === 'Arpon') suffix = \" <span style='font-size:1.1rem; margin-left: 4px;'>🔱</span>\";"
)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(code)

print("Success")
