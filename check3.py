with open("vendors_main.html", "r", encoding="utf-8", errors="ignore") as f:
    for line in f:
        if "Petici" in line:
            print(repr(line.strip()))
