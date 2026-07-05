const DB_URL = 'https://powerline-mvg-default-rtdb.firebaseio.com';
async function check() {
    const res = await fetch(DB_URL + '/peticiones.json');
    const pet = await res.json();
    console.log(pet);
}
check();
