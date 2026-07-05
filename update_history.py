import re

with open("app.ts", "r", encoding="utf-8") as f:
    content = f.read()

pattern = re.compile(r'(const historyPayload = \{\s*date: todayStr,\s*timestamp: timestamp,\s*lobby: currentLobby,\s*rows: historyRows,\s*bottomStats: \{\s*parejasAfectasManual: finalAfectas\s*\})', re.DOTALL)

replacement = r"""\1,
                                reports: typeof reportsData !== 'undefined' ? reportsData : [],
                                links: typeof linksData !== 'undefined' ? linksData : [],
                                diamantes: typeof diamantesData !== 'undefined' ? diamantesData : [],
                                peticiones: typeof peticionesData !== 'undefined' ? peticionesData : []"""

if pattern.search(content):
    content = pattern.sub(replacement, content)
    with open("app.ts", "w", encoding="utf-8") as f:
        f.write(content)
    print("historyPayload updated successfully")
else:
    print("Could not find historyPayload")
