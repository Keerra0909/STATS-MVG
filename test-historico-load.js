const fs = require('fs');
const jsdom = require('jsdom');
const { JSDOM } = jsdom;
const html = fs.readFileSync('historico.html', 'utf8');
const dom = new JSDOM(html);
global.window = dom.window;
global.document = dom.window.document;
global.localStorage = { getItem: ()=>null, setItem: ()=>{} };
global.navigator = { userAgent: 'node.js' };
const code = fs.readFileSync('historico.js', 'utf8');
try {
    // We execute the code
    eval(code);
    console.log('historico.js EXECUTED SUCCESSFULLY');
} catch (e) {
    console.log('historico.js CRASHED:', e);
}
