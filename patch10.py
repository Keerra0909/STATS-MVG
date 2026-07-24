import re

def patch10():
    with open('generator.js', 'r', encoding='utf-8') as f:
        code = f.read()

    # 1. Downgrade roles instead of wiping them all to 'Normal'
    target1 = r"""            // Just wipe the roles back to 'Normal'
            sellers\.forEach\(s => \{
                if \(generatedSchedule\[s\.name\]\) \{
                    Object\.keys\(generatedSchedule\[s\.name\]\)\.forEach\(d => \{
                        generatedSchedule\[s\.name\]\[d\]\.role = 'Normal';
                    \}\);
                \}
            \}\);"""
            
    replacement1 = """            // Just downgrade roles to their base entry time
            sellers.forEach(s => {
                if (generatedSchedule[s.name]) {
                    Object.keys(generatedSchedule[s.name]).forEach(d => {
                        let r = generatedSchedule[s.name][d].role;
                        if (r === 'E') generatedSchedule[s.name][d].role = '6am';
                        else if (r === 'EA' || r === 'EA_Cierre') generatedSchedule[s.name][d].role = '7am';
                        else if (r === 'Cierre') generatedSchedule[s.name][d].role = 'Normal';
                    });
                }
            });"""
    code = re.sub(target1, replacement1, code)

    # 2. Fix FASE 2 stats wiping
    target2 = r"""                        if \(\!cell\.isException && cell\.role \!== 'Normal' && cell\.role \!== 'Descanso'\) \{
                            cell\.role = 'Normal'; 
                        \}"""
    replacement2 = """                        // Do not wipe role here for onlyRoles, we already downgraded it in FASE 1!"""
    code = re.sub(target2, replacement2, code)

    # 3. peopleToday without 'Normal' filter
    target3 = r"let peopleToday = sellers\.filter\(s => generatedSchedule\[s\.name\]\[d\]\.lobby === lobby && \!generatedSchedule\[s\.name\]\[d\]\.isOff && generatedSchedule\[s\.name\]\[d\]\.role === 'Normal'\);"
    replacement3 = r"let peopleToday = sellers.filter(s => generatedSchedule[s.name][d].lobby === lobby && !generatedSchedule[s.name][d].isOff);"
    code = re.sub(target3, replacement3, code)

    # 4. assignRole targetBase logic
    target4 = r"""                    const attemptAssign = \(skipTop, enforceMaxL\) => \{

                        let pool = peopleToday\.filter\(p => generatedSchedule\[p\.name\]\[d\]\.role === 'Normal'\);"""
    
    replacement4 = """                    const attemptAssign = (skipTop, enforceMaxL) => {

                        let targetBase = 'Normal';
                        if (onlyRoles) {
                            if (roleName === 'E') targetBase = '6am';
                            else if (roleName === 'EA' || roleName === 'EA_Cierre') targetBase = '7am';
                        }

                        let pool = peopleToday.filter(p => generatedSchedule[p.name][d].role === targetBase);"""
    code = re.sub(target4, replacement4, code)

    # 5. Skip 6am and 7am calls in onlyRoles
    target5 = r"""                assignRole\('Cierre', neededCierre, 'maxCierre'\);

                assignRole\('6am', needed6am, 'max6am'\);

                assignRole\('7am', needed7am, 'max7am'\);"""
    
    replacement5 = """                assignRole('Cierre', neededCierre, 'maxCierre');
                
                if (!onlyRoles) {
                    assignRole('6am', needed6am, 'max6am');
                    assignRole('7am', needed7am, 'max7am');
                }"""
    code = re.sub(target5, replacement5, code)

    # 6. Wrap FASE 5.5 and 5.6 in !onlyRoles
    target6 = r"""        // "?"?"? FASE 5\.5: Distribuci[^\n]+de 6am"""
    replacement6 = """        if (!onlyRoles) {
        // FASE 5.5: Distribucion equitativa de 6am"""
    code = re.sub(target6, replacement6, code)

    target7 = r"""        // FASE 6: Renderizar UI"""
    replacement7 = """        } // FIN DE if (!onlyRoles) para FASE 5.5 y 5.6
        
        // FASE 6: Renderizar UI"""
    code = re.sub(target7, replacement7, code)

    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(code)

patch10()
