const fs = require('fs');
const js = fs.readFileSync('historico.js', 'utf8');

global.window = {
    location: { pathname: '/historico.html' }
};
global.document = {
    documentElement: { setAttribute: () => {}, removeAttribute: () => {} },
    body: { classList: { add: () => {}, remove: () => {} } },
    getElementById: (id) => {
        return {
            tagName: 'DIV',
            style: {},
            classList: { add: () => {}, remove: () => {} },
            addEventListener: () => {},
            querySelector: () => ({ textContent: '' })
        };
    },
    querySelectorAll: () => [],
    addEventListener: () => {}
};
global.localStorage = {
    getItem: () => null,
    setItem: () => {}
};
global.firebase = {
    apps: [1],
    database: () => ({})
};
global.Date = Date;

try {
    eval(js);
    console.log("SUCCESS: historico.js executed without throwing an error!");
} catch (e) {
    console.error("ERROR in historico.js:", e.message);
    console.error(e.stack);
}
