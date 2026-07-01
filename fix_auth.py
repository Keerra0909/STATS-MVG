import codecs
with codecs.open('auth.js', 'r', encoding='utf-8') as f:
    content = f.read()
override = """
                        if (u.firstName && (u.firstName.toUpperCase() === 'NANCY' || u.firstName.toUpperCase() === 'KARIM' || u.firstName.toUpperCase() === 'ALEX')) {
                            u.role = 'supervisor';
                        }
"""
if "u.role = 'supervisor'" not in content:
    content = content.replace("u.employeeId = matchedUid; // ensure it's saved", "u.employeeId = matchedUid; // ensure it's saved" + override)
    with codecs.open('auth.js', 'w', encoding='utf-8') as f:
        f.write(content)
