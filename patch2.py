import re

def patch2():
    with open('generator.js', 'r', encoding='utf-8') as f:
        code = f.read()
    
    target = r"if \(_btnDraft\) _btnDraft\.style\.display = 'block';"
    replace = r"if (_btnDraft) _btnDraft.style.display = 'block';\n        if (document.getElementById('btnAutoFill')) document.getElementById('btnAutoFill').style.display = 'block';"
    
    new_code = re.sub(target, replace, code, count=1)
    
    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(new_code)
    print("Patched FASE 6")

patch2()
