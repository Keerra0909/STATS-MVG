const fetch = require('node-fetch');
async function test() {
    console.log("Testing PUT request with undefined");
    try {
        const body = JSON.stringify({ name: 'test', undefinedKey: undefined });
        console.log("Stringify output:", body);
    } catch(e) {
        console.log("Stringify failed", e.message);
    }
}
test();
