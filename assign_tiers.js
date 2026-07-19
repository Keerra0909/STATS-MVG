// assign_tiers.js — One-time script to bulk-assign Tiers in Firebase
// Run with: node assign_tiers.js

const https = require('https');

const DB_URL = 'https://powerline-mvg-default-rtdb.firebaseio.com';

// Tier assignments by display name (firstName or name in Firebase)
// Keys are UPPERCASE to match stored values
const TIER_MAP = {
  // A
  'ISA': 'A',
  'TONY': 'A',
  'BONJO': 'A',
  'RICKY M': 'A',
  'RICKY': 'A',
  'ALEX': 'A',
  'JJ': 'A',
  // B
  'MICHELLE': 'B',
  'NONO': 'B',
  'ADRIAN': 'B',
  'ADRIÁN': 'B',
  'NANCY': 'B',
  'ANA M': 'B',
  'ANA': 'B',
  'MIKE': 'B',
  // C
  'JOSEFINA': 'C',
  'ERICK': 'C',
  'ERIC': 'C',
  'RICARDO': 'C',
  'ANDERSON': 'C',
  'SERGIO': 'C',
  'GALA': 'C',
  'ANDRES A': 'C',
  'ANDRÉS A': 'C',
  'ANDRES': 'C',
  'MONTSE': 'C',
  // D
  'CHRIS': 'D',
  'JP': 'D',
  'BRUNO': 'D',
  'TONO': 'D',
  'TOÑO': 'D',
  'GALAOR': 'D',
  'GONZALO': 'D',
};

function httpsGet(url) {
  return new Promise((res, rej) => {
    https.get(url, (r) => {
      let data = '';
      r.on('data', c => data += c);
      r.on('end', () => {
        try { res(JSON.parse(data)); } catch(e) { rej(e); }
      });
    }).on('error', rej);
  });
}

function httpsPatch(url, body) {
  return new Promise((res, rej) => {
    const data = JSON.stringify(body);
    const u = new URL(url);
    const opts = {
      hostname: u.hostname,
      path: u.pathname + u.search,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
    };
    const req = https.requestá(opts, (r) => {
      let d = '';
      r.on('data', c => d += c);
      r.on('end', () => res(d));
    });
    req.on('error', rej);
    req.write(data);
    req.end();
  });
}

async function main() {
  console.log('Fetching users from Firebase...');
  const users = await httpsGet(`${DB_URL}/users.json`);
  if (!users) { console.log('No users found!'); return; }

  let matched = 0;
  let skipped = 0;
  let updates = [];

  for (const [uid, u] of Object.entries(users)) {
    // Try to match by firstName, name, fullName
    const candidates = [
      (u.firstName || '').toUpperCase().trim(),
      (u.name || '').toUpperCase().trim(),
    ];

    let tier = null;
    let matchedName = null;

    for (const cand of candidates) {
      if (cand && TIER_MAP[cand] !== undefined) {
        tier = TIER_MAP[cand];
        matchedName = cand;
        break;
      }
      // Also try partial match for "ANDRES A" etc.
      for (const [key, val] of Object.entries(TIER_MAP)) {
        if (cand.startsWith(key) || key.startsWith(cand)) {
          if (cand.length > 2) { // avoid short false-positives
            tier = val;
            matchedName = key;
            break;
          }
        }
      }
      if (tier) break;
    }

    if (tier) {
      const fullName = u.fullName || u.firstName || u.name || uid;
      console.log(`  [${tier}] ${fullName} (key: ${uid}, matched: "${matchedName}")`);
      updates.push({ uid, tier, fullName });
      matched++;
    } else {
      const fullName = u.fullName || u.firstName || u.name || uid;
      // Only skip vendedores/admins/mods — gerentes & supervisors don't need tiers
      const role = (u.role || 'user').toLowerCase();
      if (role === 'user' || role === 'mod' || role === 'admin' || role === 'nuevo_ingreso') {
        console.log(`  [?] ${fullName} (uid: ${uid}) — NO MATCH`);
        skipped++;
      }
    }
  }

  console.log(`\nMatched: ${matched}, Unmatched vendors: ${skipped}`);
  console.log('\nWriting tiers to Firebase...');

  for (const { uid, tier, fullName } of updates) {
    await httpsPatch(`${DB_URL}/users/${uid}.json`, { tier });
    console.log(`  ✓ ${fullName} → Tier ${tier}`);
  }

  console.log('\nDone! All tiers have been assigned.');
}

main().catch(console.error);
