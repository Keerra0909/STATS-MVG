const fs = require('fs');
let content = fs.readFileSync('peticiones_v3.js', 'utf8');

content = content.replace(/window\.aproveReq\(cb\.value, true\);.*\} \}\);\);/g, "window.aproveReq(cb.value, true);\n        });\n    } });");

// Also check rejectSelectedRequestás
content = content.replace(/window\.rejectReq\(cb\.value, true\);.*\} \}\);\);/g, "window.rejectReq(cb.value, true);\n        });\n    } });");

fs.writeFileSync('peticiones_v3.js', content, 'utf8');
console.log('Fixed syntax in peticiones_v3.js');
