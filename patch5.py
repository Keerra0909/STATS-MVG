import re

def patch5():
    with open('generator.js', 'r', encoding='utf-8') as f:
        code = f.read()

    # Bypass draft check popup if onlyRoles is true
    code = code.replace("if (snapDraft.exists() && snapDraft.val().grid) {", "if (snapDraft.exists() && snapDraft.val().grid && !onlyRoles) {")

    # Fix the wiping of generatedSchedule!
    target = r"""if \(!onlyRoles\) \{
            generatedSchedule = \{\};
            sellers\.forEach\(s => \{
                generatedSchedule\[s\.name\] = \{\};
                weekDates\.forEach\(d => \{
                    generatedSchedule\[s\.name\]\[d\] = \{ lobby: null, role: 'Normal', isOff: false, isException: false \};
                \}\);
            \}\);
        \} else \{
            generatedSchedule = JSON\.parse\(JSON\.stringify\(window\.vendorSchedule \|\| \{\}\)\);
            sellers\.forEach\(s => \{
                if \(!generatedSchedule\[s\.name\]\) generatedSchedule\[s\.name\] = \{\};
            \}\);
        \}"""

    replacement = """if (!onlyRoles) {
            generatedSchedule = {};
            sellers.forEach(s => {
                generatedSchedule[s.name] = {};
                weekDates.forEach(d => {
                    generatedSchedule[s.name][d] = { lobby: null, role: 'Normal', isOff: false, isException: false };
                });
            });
        } else {
            // generatedSchedule already holds the schedule! Do NOT wipe it!
            // Just wipe the roles back to 'Normal'
            sellers.forEach(s => {
                if (generatedSchedule[s.name]) {
                    Object.keys(generatedSchedule[s.name]).forEach(d => {
                        generatedSchedule[s.name][d].role = 'Normal';
                    });
                }
            });
        }"""
    
    code = re.sub(target, replacement, code, flags=re.MULTILINE)

    with open('generator.js', 'w', encoding='utf-8') as f:
        f.write(code)
    print("Patched draft bypass and role wiping")

patch5()
