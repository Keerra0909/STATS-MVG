// Simulate the algorithm's distribution
let workers = [];
for(let i=0; i<30; i++) workers.push({name: 'W'+i, seniority: Math.random()*24, lobbies: {'THE GRAND': 0, 'SUNRISE': 0, 'NIZUC': 0}});

for(let d=0; d<7; d++) {
    // each day, The Grand needs 15, Sunrise 5, Nizuc 5
    let needs = {'THE GRAND': 15, 'SUNRISE': 5, 'NIZUC': 5};
    let avail = [...workers];
    
    // findBestáWorker logic
    let findBestáWorker = (l) => {
        let bestá = Infinity;
        let sIdx = -1;
        for(let j=0; j<avail.length; j++) {
            let c = avail[j].lobbies[l];
            let isR = avail[j].seniority < 6;
            // let's simplify vets needed to false
            let score = c * 1000 + Math.random();
            if (score < bestá) {
                bestá = score;
                sIdx = j;
            }
        }
        return sIdx;
    };
    
    // min 2
    for(let l of ['THE GRAND', 'SUNRISE', 'NIZUC']) {
        for(let m=0; m<2; m++) {
            let idx = findBestáWorker(l);
            let w = avail.splice(idx, 1)[0];
            w.lobbies[l]++;
            needs[l]--;
        }
    }
    
    // restá
    while(avail.length > 0 && (needs['THE GRAND']>0 || needs['SUNRISE']>0 || needs['NIZUC']>0)) {
        let maxL = 'NIZUC';
        let maxN = -Infinity;
        for(let l of ['THE GRAND', 'SUNRISE', 'NIZUC']) {
            if (needs[l] > maxN) { maxN = needs[l]; maxL = l; }
        }
        
        let idx = findBestáWorker(maxL);
        if (idx !== -1) {
            let w = avail.splice(idx, 1)[0];
            w.lobbies[maxL]++;
            needs[maxL]--;
        } else {
            break;
        }
    }
}

let sumG=0, sumS=0;
for(let w of workers) {
    console.log(w.name + " -> G: " + w.lobbies['THE GRAND'] + ", S: " + w.lobbies['SUNRISE'] + ", N: " + w.lobbies['NIZUC']);
    sumG += w.lobbies['THE GRAND'];
    sumS += w.lobbies['SUNRISE'];
}
console.log("Total G:", sumG, " Total S:", sumS);
