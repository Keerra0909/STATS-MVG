const fs = require('fs');
const jsdom = require("jsdom");
const { JSDOM } = jsdom;

const html = fs.readFileSync('index.html', 'utf8');
const appJs = fs.readFileSync('app.js', 'utf8');

const dom = new JSDOM(html, { runScripts: "outside-only", url: "http://localhost" });
const window = dom.window;
const document = window.document;

global.window = window;
global.document = document;
global.localStorage = {
    getItem: () => null,
    setItem: () => {}
};
global.navigator = { userAgent: "node" };

try {
    window.eval(appJs);
    console.log("No top-level error in app.js");
} catch (e) {
    console.error("Top-level error caught:");
    console.error(e);
}
