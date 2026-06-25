import random

workers = [{'name': f'W{i}', 'lobbies': {'THE GRAND': 0, 'SUNRISE': 0, 'NIZUC': 0}} for i in range(30)]

for d in range(7):
    needs = {'THE GRAND': 15, 'SUNRISE': 5, 'NIZUC': 5}
    avail = list(workers)
    
    def findBestWorker(l):
        best = float('inf')
        sIdx = -1
        for j, w in enumerate(avail):
            c = w['lobbies'][l]
            score = c * 1000 + random.random()
            if score < best:
                best = score
                sIdx = j
        return sIdx

    for l in ['THE GRAND', 'SUNRISE', 'NIZUC']:
        for m in range(2):
            idx = findBestWorker(l)
            w = avail.pop(idx)
            w['lobbies'][l] += 1
            needs[l] -= 1

    while avail and (needs['THE GRAND'] > 0 or needs['SUNRISE'] > 0 or needs['NIZUC'] > 0):
        maxL = 'NIZUC'
        maxN = -1
        for l in ['THE GRAND', 'SUNRISE', 'NIZUC']:
            if needs[l] > maxN:
                maxN = needs[l]
                maxL = l
                
        idx = findBestWorker(maxL)
        if idx != -1:
            w = avail.pop(idx)
            w['lobbies'][maxL] += 1
            needs[maxL] -= 1
        else:
            break

for w in workers:
    print(f"{w['name']} -> G: {w['lobbies']['THE GRAND']}, S: {w['lobbies']['SUNRISE']}, N: {w['lobbies']['NIZUC']}")
