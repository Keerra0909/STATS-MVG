import re

with open('generator.js', 'r', encoding='utf-8') as f:
    content = f.read()

helpers = '''
function sanitizeForFirebase(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    const clean = {};
    for (const key in obj) {
        const safeKey = key.replace(/\\./g, '_DOT_').replace(/\\#/g, '_HASH_').replace(/\\$/g, '_DOLLAR_').replace(/\\[/g, '_LBRACK_').replace(/\\]/g, '_RBRACK_').replace(/\\//g, '_SLASH_');
        clean[safeKey] = obj[key];
    }
    return JSON.parse(JSON.stringify(clean));
}

function desanitizeFromFirebase(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    const original = {};
    for (const safeKey in obj) {
        const key = safeKey.replace(/_DOT_/g, '.').replace(/_HASH_/g, '#').replace(/_DOLLAR_/g, '$').replace(/_LBRACK_/g, '[').replace(/_RBRACK_/g, ']').replace(/_SLASH_/g, '/');
        original[key] = obj[safeKey];
    }
    return original;
}
'''

# Insert helpers at the top
content = content.replace("let currentGeneratorWeekStr = null;\n", "let currentGeneratorWeekStr = null;\n" + helpers)

# Fix save operations
content = content.replace(
    "grid: JSON.parse(JSON.stringify(generatedSchedule))", 
    "grid: sanitizeForFirebase(generatedSchedule)"
)

# Fix load operations
content = content.replace(
    "generatedSchedule = snapVal.grid;",
    "generatedSchedule = desanitizeFromFirebase(snapVal.grid);"
)
content = content.replace(
    "generatedSchedule = data.grid;",
    "generatedSchedule = desanitizeFromFirebase(data.grid);"
)

with open('generator.js', 'w', encoding='utf-8') as f:
    f.write(content)
