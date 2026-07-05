const fs = require('fs');
let html = fs.readFileSync('vendors_main.html', 'utf8');
let start = html.indexOf('<script>');
let end = html.lastIndexOf('</script>');
fs.writeFileSync('temp_vendors_script.js', html.substring(start + 8, end), 'utf8');
