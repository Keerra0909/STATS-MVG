function desanitizeFromFirebase(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    const original = {};
    for (const safeKey in obj) {
        const key = safeKey.replace(/_DOT_/g, '.').replace(/_HASH_/g, '#').replace(/_DOLLAR_/g, '$').replace(/_LBRACK_/g, '[').replace(/_RBRACK_/g, ']').replace(/_SLASH_/g, '/');
        original[key] = obj[safeKey];
    }
    return original;
}

const obj = { "RICKY M_DOT_": { "role": "Normal" } };
const safe = desanitizeFromFirebase(obj);
console.log(JSON.stringify(safe));
