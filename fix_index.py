with open('index.html', 'rb') as f:
    text = f.read()

s = b'                    <option value="LATE CHECKOUT">LATE CHECKOUT</option>\r\n                    <option value="SALIDA DE MA\xd1ANA">SALIDA DE MA\xd1ANA</option>\r\n'
r = b'                    <option value="LATE CHECKOUT">LATE CHECKOUT</option>\r\n'

if s in text:
    print('Found')
    text = text.replace(s, r)
    with open('index.html', 'wb') as f:
        f.write(text)
else:
    print('Not found')
