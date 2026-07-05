function sanitizeForFirebase(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    const clean = {};
    for (const key in obj) {
        const safeKey = key.replace(/\./g, '_DOT_').replace(/\#/g, '_HASH_').replace(/\$/g, '_DOLLAR_').replace(/\[/g, '_LBRACK_').replace(/\]/g, '_RBRACK_').replace(/\//g, '_SLASH_');
        clean[safeKey] = obj[key];
    }
    return JSON.parse(JSON.stringify(clean));
}

const obj = { "RICKY M.": { "role": "Normal" }, "JOSE[#]": { "isOff": true } };
const safe = sanitizeForFirebase(obj);
console.log(JSON.stringify(safe));
