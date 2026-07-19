const firebase = require('firebase-admin');
// We don't have firebase admin credentials, so I'll just write a script to simulate handleLogin
const users = {
  "065693": {
    "firstName": "ISA",
    "fullName": "ANA ISABELLA MIER CANDELAS",
    "name": "ISA"
  }
};
const val = "ISA";
let found = false;
let currentUserData = null;

for (let id in users) {
    const u = users[id];
    if (id === val || (u.firstName && u.firstName.toUpperCase() === val) || (u.name && u.name.toUpperCase() === val) || (u.fullName && u.fullName.toUpperCase() === val)) {
        found = true;
        currentUserData = {
            firstName: u.firstName || u.name,
            role: u.role,
            employeeId: id
        };
        break;
    }
}
console.log("Logged in:", currentUserData);
