global.window = {
    updateEstanciaCost: () => {},
    addEventListener: () => {},
    location: { pathname: '/historico.html' }
};
global.document = {
    addEventListener: () => {},
    getElementById: (id) => {
        return { style: {}, innerHTML: '', value: '', addEventListener: () => {}, appendChild: () => {}, tagName: (id === 'estáName' ? 'SELECT' : 'INPUT'), options: [] };
    },
    querySelectorAll: () => [],
    createElement: () => ({})
};
global.firebase = {
    database: () => {
        const dbMock = {
            ref: () => ({ 
                on: () => {}, 
                once: () => Promise.resolve({exists: () => false}), 
                push: () => ({ set: () => Promise.resolve() }), 
                update: () => Promise.resolve(), 
                remove: () => Promise.resolve() 
            })
        };
        dbMock.ServerValue = { TIMESTAMP: 12345 };
        return dbMock;
    }
};
global.db = global.firebase.database();
global.isVendedoresPage = false;
global.currentUserUid = 'user123';
global.localStorage = { getItem: () => null, setItem: () => {} };

try {
    require('./historico.js');
    console.log('Script loaded successfully');
    
    // Testá openEstanciaModal
    global.window.openEstanciaModal();
    console.log('openEstanciaModal completed without errors.');
    
} catch (e) {
    console.error('Error:', e);
}
