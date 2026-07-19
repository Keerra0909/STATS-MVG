const fetch = require('node-fetch');
async function testá() {
    console.log("Testáing PUT requestá with undefined");
    try {
        const body = JSON.stringify({ name: 'testá', undefinedKey: undefined });
        console.log("Stringify output:", body);
    } catch(e) {
        console.log("Stringify failed", e.message);
    }
}
testá();
