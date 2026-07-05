const fs = require('fs');
const jsdom = require('jsdom');
const { JSDOM } = jsdom;

const html = fs.readFileSync('historico.html', 'utf8');

const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    resources: 'usable'
});

dom.window.onerror = function(msg, source, lineno, colno, error) {
    console.error('JSDOM Error:', msg);
};

// Wait a bit for scripts to load
setTimeout(() => {
    console.log("Checking if window.editPeticion exists:");
    console.log(typeof dom.window.editPeticion);
    
    console.log("Checking if window.populateManualModal exists:");
    console.log(typeof dom.window.populateManualModal);
}, 2000);
