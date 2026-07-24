import re

def patch3():
    with open('generator.js', 'r', encoding='utf-8') as f:
        code = f.read()
    
    code = code.replace('if (!window.vendorSchedule)', 'if (typeof generatedSchedule === "undefined" || !generatedSchedule || Object.keys(generatedSchedule).length === 0)')
    
    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(code)
    print("Patched window.vendorSchedule -> generatedSchedule")

patch3()
