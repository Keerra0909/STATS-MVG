import sys
import re

def patch_file():
    try:
        with open('generator.js', 'r', encoding='utf-8') as f:
            code = f.read()
    except UnicodeDecodeError:
        with open('generator.js', 'r', encoding='latin-1') as f:
            code = f.read()
            
    # Normalize latin-1 mangled chars if they exist
    code = code.replace('\xe1', 'á').replace('\xe9', 'é').replace('\xed', 'í').replace('\xf3', 'ó').replace('\xfa', 'ú').replace('\xf1', 'ñ').replace('\xc1', 'Á').replace('\xc9', 'É').replace('\xcd', 'Í').replace('\xd3', 'Ó').replace('\xda', 'Ú').replace('\xd1', 'Ñ')
    
    # If it's already patched, abort!
    if 'onlyRoles = false' in code:
        print("ALREADY PATCHED!")
        return
        
    # 1. Parameter signature
    code = code.replace('window.generateHorarioSemanal = async function() {', 'window.generateHorarioSemanal = async function(onlyRoles = false) {')
    
    # 2. Init
    init_pattern = r'generatedSchedule = \{\};\s*let stats = \{\};\s*sellers\.forEach\(s => \{\s*generatedSchedule\[s\.name\] = \{\};\s*weekDates\.forEach\(d => \{\s*generatedSchedule\[s\.name\]\[d\] = \{ lobby: null, role: \'Normal\', isOff: false, isException: false \};\s*\}\);\s*let finalTierForOffs = s\.tier;'
    
    new_init = '''let stats = {};

        if (!onlyRoles) {
            generatedSchedule = {};
            sellers.forEach(s => {
                generatedSchedule[s.name] = {};
                weekDates.forEach(d => {
                    generatedSchedule[s.name][d] = { lobby: null, role: 'Normal', isOff: false, isException: false };
                });
            });
        } else {
            generatedSchedule = JSON.parse(JSON.stringify(window.vendorSchedule || {}));
            sellers.forEach(s => {
                if (!generatedSchedule[s.name]) generatedSchedule[s.name] = {};
            });
        }

        sellers.forEach(s => {
            let finalTierForOffs = s.tier;'''
    
    if not re.search(init_pattern, code):
        print("INIT BLOCK NOT FOUND")
        return
    code = re.sub(init_pattern, new_init, code)

    # 3. Stats block
    stats_pattern = r'stats\[s\.name\] = \{\s*daysOffNeeded: needed,\s*hasFixedDaysOff: false,\s*daysOffAssigned: 0,\s*daysWorked: 0,\s*roles: \{ \'6am\': 0, \'7am\': 0, \'Cierre\': 0, \'E\': 0, \'EA\': 0 \},\s*lobbies: \{ \'NIZUC\': 0, \'SUNRISE\': 0, \'THE GRAND\': 0 \}\s*\};\s*\}\);'
    
    new_stats = '''stats[s.name] = {
                daysOffNeeded: needed,
                hasFixedDaysOff: false,
                daysOffAssigned: 0,
                daysWorked: 0,
                roles: { '6am': 0, '7am': 0, 'Cierre': 0, 'E': 0, 'EA': 0, 'EA_Cierre': 0 },
                lobbies: { 'NIZUC': 0, 'SUNRISE': 0, 'THE GRAND': 0 }
            };

            if (onlyRoles) {
                weekDates.forEach(d => {
                    let cell = generatedSchedule[s.name][d];
                    if (!cell) return;
                    if (cell.isOff) {
                        stats[s.name].daysOffAssigned++;
                    } else {
                        if (cell.lobby) {
                            stats[s.name].lobbies[cell.lobby] = (stats[s.name].lobbies[cell.lobby] || 0) + 1;
                        }
                        if (!cell.isException && cell.role !== 'Normal' && cell.role !== 'Descanso') {
                            cell.role = 'Normal'; 
                        }
                        if (cell.role !== 'Normal' && cell.role !== 'Descanso') {
                            stats[s.name].roles[cell.role] = (stats[s.name].roles[cell.role] || 0) + 1;
                        }
                    }
                });
            }
        });'''
    
    if not re.search(stats_pattern, code):
        print("STATS BLOCK NOT FOUND")
        return
    code = re.sub(stats_pattern, new_stats, code)

    # 4. Wrap Phase 1 to Phase 4 properly (leave vendorRules outside!)
    fase1_target = r'(// FASE 1: Procesar Excepciones \(Reglas Globales\)\s*let vendorRules = \{\};\s*)(Object\.values\(excepciones\)\.forEach\(exc => \{)'
    fase1_replace = r'\1if (!onlyRoles) {\n        \2'
    if not re.search(fase1_target, code):
        print("FASE 1 TARGET NOT FOUND")
        return
    code = re.sub(fase1_target, fase1_replace, code)
    
    code = re.sub(r'(// FASE 5: Turnos Especiales)', r'} // FIN DE if (!onlyRoles)\n        \n        \1', code, count=1)
    
    # 5. Show button
    code = code.replace("['btnGuardarBorrador','btnPublicarHorario','btnDescargarHorario'].forEach(id => {", "['btnGuardarBorrador','btnPublicarHorario','btnDescargarHorario','btnAutoFill'].forEach(id => {")

    # 6. Append function
    autoFillFunc = '''
window.autoFillRoles = async function() {
    if (!window.vendorSchedule) return alert('Primero debes generar o cargar un horario.');
    if (!confirm('Esto borrará todos los encargados, earlys y cierres actuales y los volverá a repartir equitativamente basados en los descansos y lobbys que tienes configurados.\\n\\n¿Deseas continuar?')) return;
    
    const _ov2 = document.getElementById('loadingOverlay');
    if (_ov2) _ov2.style.display = 'flex';
    
    setTimeout(async () => {
        await window.generateHorarioSemanal(true);
    }, 100);
};
'''
    if 'window.autoFillRoles =' not in code:
        code += autoFillFunc

    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(code)
    print('SUCCESS')

patch_file()
