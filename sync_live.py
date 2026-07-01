import urllib.request

files = [
    "historico.html",
    "historico_v2.html",
    "live_historico.html",
    "old_historico.html",
    "index.html",
    "vendedores.html",
    "vendors_main.html",
    "app.js",
    "generator.js",
    "style-crm.css"
]

base_url = "https://powerline-mvg.web.app/"

for f in files:
    req = urllib.request.Request(base_url + f)
    req.add_header('Cache-Control', 'no-cache, no-store, must-revalidate')
    req.add_header('Pragma', 'no-cache')
    req.add_header('Expires', '0')
    
    try:
        with urllib.request.urlopen(req) as response:
            content = response.read()
            with open(f, 'wb') as out_file:
                out_file.write(content)
        print(f"Downloaded {f}")
    except Exception as e:
        print(f"Error downloading {f}: {e}")
