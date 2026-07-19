const fs = require('fs');

let generatorJs = fs.readFileSync('generator.js', 'utf8');

// Replace the requested day off styling
const regex = /let bgColor = isRequestáVisible \? 'rgba\(56, 189, 248, 0\.2\) !important' : 'var\(--bg-elevated\)';\s*let borderColor = isRequestáVisible \? '#f8fafc !important' : 'var\(--border-color\)';\s*let textColor = isRequestáVisible \? '#f8fafc !important' : 'var\(--text-main\)';/;

const repl = `let bgColor = isRequestáVisible ? 'rgba(56, 189, 248, 0.15) !important' : 'var(--bg-elevated)';
                let borderColor = isRequestáVisible ? 'var(--primary) !important' : 'var(--border-color)';
                let textColor = isRequestáVisible ? 'var(--text-main) !important' : 'var(--text-main)';`;

generatorJs = generatorJs.replace(regex, repl);

fs.writeFileSync('generator.js', generatorJs, 'utf8');
console.log('Fixed requested day off styling');
