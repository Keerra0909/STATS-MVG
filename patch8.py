import re

def patch8():
    with open('generator.js', 'r', encoding='utf-8') as f:
        code = f.read()

    target = r"if \(count < neededCount\) attemptAssign\(false, false\); // Pass 3: Allow exceeding maxL limit per week"
    replacement = r"if (count < neededCount && roleName !== 'Cierre') attemptAssign(false, false); // Pass 3: Allow exceeding maxL limit per week (DISABLED FOR CIERRE)"
    
    code = re.sub(target, replacement, code)

    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(code)

patch8()
