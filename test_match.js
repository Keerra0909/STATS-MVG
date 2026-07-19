const fullHistoryData = require('./historico_dump.json');
const currentPremiosUsers = require('./users_dump.json');

const sellers = new Set();
for (let lobby in fullHistoryData) {
    for (let date in fullHistoryData[lobby]) {
        fullHistoryData[lobby][date].forEach(row => {
            if (row && row.name && row.name.trim() !== '') {
                sellers.add(row.name.trim().toUpperCase());
            }
        });
    }
}

sellers.forEach(seller => {
    let matchedUid = Object.keys(currentPremiosUsers).find(uid => {
        const u = currentPremiosUsers[uid];
        const n = (u.fullName || '').toUpperCase();
        const f = (u.firstName || '').toUpperCase();
        const justN = (u.name || '').toUpperCase();
        return (n === seller || f === seller || justN === seller);
    });
    if (!matchedUid) {
        console.log('Unmatched seller:', seller);
    }
});
