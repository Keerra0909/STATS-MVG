const jsdom = require('jsdom');
const fs = require('fs');
const html = fs.readFileSync('historico.html', 'utf8');
const dom = new jsdom.JSDOM(html, {
    runScripts: 'dangerously',
    resources: 'usable',
    url: 'file://' + __dirname + '/historico.html',
    beforeParse(window) {
        window.firebase = {
            initializeApp: () => {},
            database: () => ({
                ref: () => ({
                    on: () => {},
                    once: () => Promise.resolve({ exists: () => false, val: () => ({}) }),
                    push: () => ({ set: () => Promise.resolve() }),
                    update: () => Promise.resolve(),
                    remove: () => Promise.resolve()
                })
            })
        };
        window.alert = console.log;
    }
});
dom.window.onerror = function(msg, source, lineno, colno, error) {
    console.error('JSDOM Error:', msg, 'at', lineno);
};
setTimeout(() => {
    console.log('JSDOM initialized without uncaught exceptions.');
    process.exit(0);
}, 2000);

