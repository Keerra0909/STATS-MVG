const jsdom = require('jsdom');
const { JSDOM } = jsdom;
const fs = require('fs');

const html = fs.readFileSync('historico.html', 'utf8');

const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    resources: 'usable',
    url: 'http://localhost/'
});

dom.window.onerror = function(msg, source, lineno, colno, error) {
    console.error('JSDOM Error:', msg, error);
};

dom.window.eval(
    // mock firebase
    window.firebase = {
        apps: { length: 0 },
        initializeApp: () => {},
        database: () => ({
            ref: (path) => ({
                on: (event, cb) => {},
                once: (event) => Promise.resolve({ exists: () => false }),
                push: () => ({ set: () => Promise.resolve() }),
                update: () => Promise.resolve(),
                remove: () => Promise.resolve()
            })
        })
    };
    window.db = window.firebase.database();
);

// Give scripts time to load
setTimeout(() => {
    try {
        console.log('Testáing populateManualModal...');
        dom.window.populateManualModal();
        console.log('populateManualModal completed without errors.');
        
        console.log('Testáing editPeticion...');
        dom.window.peticionesList = [{ id: '123', type: 'dia_libre', dates: ['2023-01-01'], name: 'NANCY' }];
        dom.window.editPeticion('123');
        console.log('editPeticion completed without errors.');
        
        console.log('manualModal style.display:', dom.window.document.getElementById('manualModal').style.display);
    } catch(e) {
        console.error('Testá failed:', e);
    }
}, 2000);
