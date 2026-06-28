import sys
import re

with open('historico_v2.js', 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Add to dropdown
code = re.sub(
    r'(<option value="BLOQUEAR_TURNO">[^<]+</option>)',
    r'\1\n                                  <option value="FORZAR_TRABAJO">Forzar Día de Trabajo</option>',
    code
)

# 2. Add to lbl rendering
code = code.replace(
    "} else if (exc.rule === 'FORZAR_RANGO') {",
    "} else if (exc.rule === 'FORZAR_TRABAJO') {\n                  const dias = exc.days ? exc.days.map(d => d.substring(0,2)).join(', ') : '';\n                  lbl = Forzar asistencia los días: <strong style=\"color: #10b981;\"></strong>;\n              } else if (exc.rule === 'FORZAR_RANGO') {"
)

# 3. Add to ruleText rendering
code = code.replace(
    "} else if (exc.rule === 'FORZAR_RANGO') {\n                  ruleText = Rango Forzado",
    "} else if (exc.rule === 'FORZAR_TRABAJO') {\n                  const dias = exc.days ? exc.days.map(d => d.substring(0,2)).join(', ') : '';\n                  ruleText = Forzar asistencia los días: <span style=\"color: #10b981;\"></span>;\n              } else if (exc.rule === 'FORZAR_RANGO') {\n                  ruleText = Rango Forzado"
)

# 4. Modify onExcRuleChange
old_onchange = '''      if (rule === 'SEPARAR') {
          if (targetEl) targetEl.style.display = 'block';
      } else if (rule === 'BLOQUEAR_TURNO') {
          if (shiftOpts) shiftOpts.style.display = 'flex';
      } else if (rule === 'CANTIDAD_DESCANSOS') {'''

new_onchange = '''      if (document.getElementById('excShift')) document.getElementById('excShift').style.display = 'block';
      
      if (rule === 'SEPARAR') {
          if (targetEl) targetEl.style.display = 'block';
      } else if (rule === 'BLOQUEAR_TURNO') {
          if (shiftOpts) shiftOpts.style.display = 'flex';
      } else if (rule === 'FORZAR_TRABAJO') {
          if (shiftOpts) {
              shiftOpts.style.display = 'flex';
              if (document.getElementById('excShift')) document.getElementById('excShift').style.display = 'none';
          }
      } else if (rule === 'CANTIDAD_DESCANSOS') {'''
code = code.replace(old_onchange, new_onchange)


# 5. Modify addExcepcion alerts and save
code = code.replace(
    "if (rule === 'BLOQUEAR_TURNO' && selectedDays.length === 0)",
    "if ((rule === 'BLOQUEAR_TURNO' || rule === 'FORZAR_TRABAJO') && selectedDays.length === 0)"
)
code = code.replace(
    "days: rule === 'BLOQUEAR_TURNO' ? selectedDays : [],",
    "days: (rule === 'BLOQUEAR_TURNO' || rule === 'FORZAR_TRABAJO') ? selectedDays : [],"
)

with open('historico_v2.js', 'w', encoding='utf-8') as f:
    f.write(code)

print("historico_v2.js patched")
