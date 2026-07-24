import re

def patch6():
    with open('generator.js', 'r', encoding='utf-8') as f:
        code = f.read()

    # 1. Fix vendorRules initialization
    # It currently is wrapped in `if (!onlyRoles) {`
    # We want to remove the if (!onlyRoles) wrapper around vendorRules population
    target1 = r"""        let vendorRules = \{\};

        if \(!onlyRoles\) \{
        Object\.values\(excepciones\)\.forEach\(exc => \{"""

    replacement1 = """        let vendorRules = {};
        
        Object.values(excepciones).forEach(exc => {"""
    
    code = re.sub(target1, replacement1, code)

    target2 = r"""            // \(La regla FORZAR_RANGO ya fue aplicada en la FASE 0, pero se guarda en vendorRules\)

        \}\);

        // FASE 1\.5: Procesar Peticiones"""

    replacement2 = """            // (La regla FORZAR_RANGO ya fue aplicada en la FASE 0, pero se guarda en vendorRules)

        });

        // FASE 1.5: Procesar Peticiones (Skip if onlyRoles)
        if (!onlyRoles) {"""

    code = re.sub(target2, replacement2, code)

    target3 = r"""        \} // FIN DE if \(\!onlyRoles\)
        
        // FASE 5: Turnos Especiales"""

    replacement3 = """        } // FIN DE if (!onlyRoles)
        } // FIN DE if (!onlyRoles) for FASE 1.5 - FASE 4
        
        // FASE 5: Turnos Especiales"""

    code = re.sub(target3, replacement3, code)

    # 2. Disable Pass 3 for Cierre
    target4 = r"""                    attemptAssign\(true, true\);   // Pass 1: Strict
                    if \(count < neededCount\) attemptAssign\(false, true\);  // Pass 2: Allow top sellers
                    if \(count < neededCount\) attemptAssign\(false, false\); // Pass 3: Allow exceeding maxL limit per week"""

    replacement4 = """                    attemptAssign(true, true);   // Pass 1: Strict
                    if (count < neededCount) attemptAssign(false, true);  // Pass 2: Allow top sellers
                    if (count < neededCount && roleName !== 'Cierre') attemptAssign(false, false); // Pass 3: Allow exceeding maxL limit per week (DISABLED FOR CIERRE)"""
    
    code = re.sub(target4, replacement4, code)

    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(code)

patch6()
