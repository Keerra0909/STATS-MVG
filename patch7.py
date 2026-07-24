import re

def patch7():
    with open('generator.js', 'r', encoding='utf-8') as f:
        code = f.read()

    target = r"""        \} // FIN DE if \(\!onlyRoles\)
        \} // FIN DE if \(\!onlyRoles\) for FASE 1\.5 - FASE 4
        
        // FASE 5: Turnos Especiales"""

    replacement = """        } // FIN DE if (!onlyRoles) for FASE 1.5 - FASE 4
        
        // FASE 5: Turnos Especiales"""
    
    code = re.sub(target, replacement, code)

    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(code)

patch7()
