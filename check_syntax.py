import esprima
import traceback

with open('app.js', 'r', encoding='utf-8') as f:
    js = f.read()

try:
    esprima.parseScript(js)
    print("app.js syntax is VALID")
except Exception as e:
    print("SyntaxError in app.js:")
    traceback.print_exc()

with open('historico.js', 'r', encoding='utf-8') as f:
    js2 = f.read()

try:
    esprima.parseScript(js2)
    print("historico.js syntax is VALID")
except Exception as e:
    print("SyntaxError in historico.js:")
    traceback.print_exc()
