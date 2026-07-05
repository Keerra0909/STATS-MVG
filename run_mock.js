const fs = require("fs");
const appJs = fs.readFileSync("app.js", "utf8");

const mockEl = {
    addEventListener: () => {},
    style: {},
    classList: { add: () => {}, remove: () => {} }
};

global.window = {
    addEventListener: () => {}
};
global.document = {
    getElementById: (id) => {
        // Return null for some things? No, let's just return mockEl for all.
        // Wait, if we return mockEl for all, it won't crash on null!
        // We want to know if it crashes because it's null in the ACTUAL index.html!
        return mockEl;
    },
    querySelectorAll: () => [],
    createElement: () => mockEl,
    documentElement: { setAttribute: () => {}, removeAttribute: () => {} }
};
global.localStorage = { getItem: () => null, setItem: () => {} };

try {
    eval(appJs);
    console.log("No top-level error");
} catch (e) {
    console.error("Error:", e);
}
