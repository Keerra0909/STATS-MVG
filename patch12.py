import re

def patch12():
    with open('generator.js', 'r', encoding='utf-8') as f:
        code = f.read()

    target = r"const attemptAssign = \(skipTop, enforceMaxL\) => \{[\s\n]*let pool = peopleToday\.filter\(p => generatedSchedule\[p\.name\]\[d\]\.role === 'Normal'\);"
    
    replacement = """const attemptAssign = (skipTop, enforceMaxL) => {
                        let targetBase = 'Normal';
                        if (onlyRoles) {
                            if (roleName === 'E') targetBase = '6am';
                            else if (roleName === 'EA' || roleName === 'EA_Cierre') targetBase = '7am';
                        }
                        let pool = peopleToday.filter(p => generatedSchedule[p.name][d].role === targetBase);"""
    
    code = re.sub(target, replacement, code)

    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(code)

patch12()
