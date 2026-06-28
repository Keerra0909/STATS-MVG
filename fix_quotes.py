import sys

with open('app.js', 'r', encoding='utf-8') as f:
    code = f.read()

code = code.replace('.input-exp-radio[value="yes"]', '\'.input-exp-radio[value="yes"]\'')
code = code.replace('.input-exp-radio[value="no"]', '\'.input-exp-radio[value="no"]\'')
code = code.replace('input[name="exp_"]', '\'input[name="exp_\' + idx + \'"]\'')

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(code)

print("Fixed quotes")
