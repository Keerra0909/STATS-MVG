import codecs

def patch11():
    with codecs.open('generator.js', 'r', 'utf-8') as f:
        code = f.read()

    # Find the line containing FASE 5.5 and insert the if statement before it
    idx = code.find("FASE 5.5: Distribuci")
    if idx != -1:
        # Find the start of the line
        line_start = code.rfind('\n', 0, idx)
        code = code[:line_start+1] + "        if (!onlyRoles) {\n" + code[line_start+1:]

    with codecs.open('generator.js', 'w', 'utf-8') as f:
        f.write(code)

patch11()
