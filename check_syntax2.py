import esprima
import traceback

with open('app.js', 'r', encoding='utf-8') as f:
    js = f.read()

# Replace ?? so esprima doesn't choke on it
js = js.replace('??', '||')

try:
    esprima.parseScript(js)
    print("app.js syntax is VALID")
except Exception as e:
    print("SyntaxError in app.js:")
    traceback.print_exc()
