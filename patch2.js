const fs = require("fs");
let js = fs.readFileSync("peticiones_v2.js", "utf8");
js = js.split("req.dates.join(\
\)").join("formatDates(req.dates)");
fs.writeFileSync("peticiones_v2.js", js, "utf8");

