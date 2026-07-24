import re

def patch9():
    with open('generator.js', 'r', encoding='utf-8') as f:
        code = f.read()

    target = r"let pool7am = peopleToday\.filter\(p => generatedSchedule\[p\.name\]\[d\]\.role === '7am'\);"
    replacement = r"let pool7am = peopleToday.filter(p => generatedSchedule[p.name][d].role === '7am' && (stats[p.name].roles['Cierre'] || 0) < maxL);"
    
    code = re.sub(target, replacement, code)

    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(code)

patch9()
