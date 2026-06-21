with open('index.html', 'rb') as f:
    text = f.read()
import re
match = re.search(b'LATE CHECKOUT.*?(SALIDA.*?)<option disabled', text, re.DOTALL)
if match:
    print(match.group(1))
