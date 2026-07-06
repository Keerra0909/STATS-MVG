import os
import glob
import re

cp1252_to_utf8_bytes = {
    b'\x80': b'\xe2\x82\xac', b'\x82': b'\xe2\x80\x9a', b'\x83': b'\xc6\x92', b'\x84': b'\xe2\x80\x9e',
    b'\x85': b'\xe2\x80\xa6', b'\x86': b'\xe2\x80\xa0', b'\x87': b'\xe2\x80\xa1', b'\x88': b'\xcb\x86',
    b'\x89': b'\xe2\x80\xb0', b'\x8a': b'\xc5\xa0', b'\x8b': b'\xe2\x80\xb9', b'\x8c': b'\xc5\x92',
    b'\x8e': b'\xc5\xbd', b'\x91': b'\xe2\x80\x98', b'\x92': b'\xe2\x80\x99', b'\x93': b'\xe2\x80\x9c',
    b'\x94': b'\xe2\x80\x9d', b'\x95': b'\xe2\x80\xa2', b'\x96': b'\xe2\x80\x93', b'\x97': b'\xe2\x80\x94',
    b'\x98': b'\xcb\x9c', b'\x99': b'\xe2\x84\xa2', b'\x9a': b'\xc5\xa1', b'\x9b': b'\xe2\x80\xba',
    b'\x9c': b'\xc5\x93', b'\x9e': b'\xc5\xbe', b'\x9f': b'\xc5\xb8'
}

# Inverse mapping: from UTF-8 byte sequences of the CP1252 interpretation back to original byte
utf8_seq_to_byte = {}
for i in range(256):
    b = bytes([i])
    if b in cp1252_to_utf8_bytes:
        utf8_seq = cp1252_to_utf8_bytes[b]
    else:
        # It's mapped to the same unicode codepoint, so encode to UTF-8
        utf8_seq = chr(i).encode('utf-8')
    utf8_seq_to_byte[utf8_seq] = b

# To safely find mangled sequences, we can look for the typical start bytes of mangled UTF-8.
# UTF-8 emojis typically start with \xF0 or \xE2.
# When mangled, \xF0 (240) becomes \xc3\xb0 (ð).
# \xE2 (226) becomes \xc3\xa2 (â).
# \xE3 (227) becomes \xc3\xa3 (ã).
# \xEF (239) becomes \xc3\xaf (ï).
# So we look for sequences starting with these, and try to decode.

def demangle(match):
    mangled_bytes = match.group(0)
    
    # Try to reconstruct original bytes
    original_bytes = bytearray()
    i = 0
    while i < len(mangled_bytes):
        found = False
        for seq_len in (3, 2, 1):
            if i + seq_len <= len(mangled_bytes):
                seq = mangled_bytes[i:i+seq_len]
                if seq in utf8_seq_to_byte:
                    original_bytes.append(utf8_seq_to_byte[seq][0])
                    i += seq_len
                    found = True
                    break
        if not found:
            return mangled_bytes # Cannot demangle

    # Check if the original_bytes is valid UTF-8
    try:
        original_bytes.decode('utf-8')
        return bytes(original_bytes)
    except UnicodeDecodeError:
        return mangled_bytes

# Regex to match sequences of typical mangled UTF-8 bytes
# Match at least 2 characters that look like mangled UTF-8.
# We'll match \xc2 or \xc3 followed by anything, or the 3-byte cp1252 sequences.
pattern = b'(?:' + b'|'.join(re.escape(k) for k in utf8_seq_to_byte.keys() if len(k) >= 2) + b'){2,}'

count_files = 0
for filepath in glob.glob('*.html') + glob.glob('*.js'):
    with open(filepath, 'rb') as f:
        content = f.read()
    
    original_content = content
    content = re.sub(pattern, demangle, content)
    
    if content != original_content:
        with open(filepath, 'wb') as f:
            f.write(content)
        print(f"Fixed {filepath}")
        count_files += 1

print(f"Total fixed files: {count_files}")
