import re

def patch13():
    with open('generator.js', 'r', encoding='utf-8') as f:
        code = f.read()

    # Find the exact string in the file and replace it
    target = r"                assignRole\('6am', needed6am, 'max6am'\);[\s\n]*assignRole\('7am', needed7am, 'max7am'\);"
    
    replacement = """                if (!onlyRoles) {
                    assignRole('6am', needed6am, 'max6am');
                    assignRole('7am', needed7am, 'max7am');
                }"""
                
    code = re.sub(target, replacement, code)

    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(code)

patch13()
