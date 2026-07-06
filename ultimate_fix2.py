import os
import glob
import re

replacements = {
    # Double encoded
    b'Supervisi\xc3\x83\xc2\xb3n': b'Supervisi\xc3\xb3n',
    b'SUPERVISI\xc3\x83\xc2\xb3N': b'SUPERVISI\xc3\x93N',
    b'a\xc3\x83\xc2\xban': b'a\xc3\xban', # aún
    b'a\xc3\x83\xc2\xb1o': b'a\xc3\xb1o', # año
    b'A\xc3\x83\xc2\xb1o': b'A\xc3\xb1o', # Año
    b'\xc3\x83\xc2\xb3': b'\xc3\xb3', # ó generic
    b'\xc3\x83\xc2\xad': b'\xc3\xad', # í generic
    b'\xc3\x83\xc2\xa1': b'\xc3\xa1', # á generic
    b'\xc3\x83\xc2\xa9': b'\xc3\xa9', # é generic
    b'\xc3\x83\xc2\xb1': b'\xc3\xb1', # ñ generic
    b'\xc3\x83\xc2\xba': b'\xc3\xba', # ú generic
    b'\xc3\x83\xc2\x91': b'\xc3\x91', # Ñ generic
    b'\xc3\x83\xc2\x81': b'\xc3\x81', # Á generic
    b'\xc3\x83\xc2\x89': b'\xc3\x89', # É generic
    b'\xc3\x83\xc2\x8d': b'\xc3\x8d', # Í generic
    b'\xc3\x83\xc2\x93': b'\xc3\x93', # Ó generic
    b'\xc3\x83\xc2\x9a': b'\xc3\x9a', # Ú generic
    
    # Generic replacement character issues
    b'Antig\xef\xbf\xbdedad': b'Antig\xc3\xbcedad',
    b'AntigA\xef\xbf\xbdedad': b'Antig\xc3\xbcedad',
    b'Antig\xef\xbf\xbd': b'Antig\xc3\xbcedad',
    b'Antig\xc3\x83\xc2\xbc': b'Antig\xc3\xbc',
    b'AntigA\xc3\xbc': b'Antig\xc3\xbc',
    
    b'AntigA.edad': b'Antig\xc3\xbcedad',
    b'\xc2\xbfEn qu\xef\xbf\xbd ': b'\xc2\xbfEn qu\xc3\xa9 ',
    b' a\xef\xbf\xbdo': b' a\xc3\xb1o',
    b' A\xef\xbf\xbdo': b' A\xc3\xb1o',
    b' Configuraci\xef\xbf\xbdn': b' Configuraci\xc3\xb3n',
    b' Autenticaci\xef\xbf\xbdn': b' Autenticaci\xc3\xb3n',
    b' Sesi\xef\xbf\xbdn': b' Sesi\xc3\xb3n',
    b' Contrase\xef\xbf\xbda': b' Contrase\xc3\xb1a',
    b' N\xef\xbf\xbdm': b' N\xc3\xbam',
    b' Operaci\xef\xbf\xbdn': b' Operaci\xc3\xb3n',
    b' d\xef\xbf\xbdas': b' d\xc3\xadas',
    b' d\xef\xbf\xbda ': b' d\xc3\xada ',
    b' Cerr\xef\xbf\xbd': b' Cerr\xc3\xb3',
    b' Inici\xef\xbf\xbd': b' Inici\xc3\xb3',
    b' Excepci\xef\xbf\xbdn': b' Excepci\xc3\xb3n',
    b' M\xef\xbf\xbds': b' M\xc3\xa1s',
    b' \xc3\x89xito': b' \xc3\x89xito',
    b' Aceptar\xef\xbf\xbd': b' Aceptar\xc3\xa1',
    b' bas\xef\xbf\xbdndose': b' bas\xc3\xa1ndose',
    b' Ning\xef\xbf\xbdn': b' Ning\xc3\xban',
    b' Secci\xef\xbf\xbdn': b' Secci\xc3\xb3n',
    b' F\xef\xbf\xbdcil': b' F\xc3\xa1cil',
    b' est\xef\xbf\xbd ': b' est\xc3\xa1 ',
    b' s\xef\xbf\xbdlo': b' s\xc3\xb3lo',
    b' Aqu\xef\xbf\xbd': b' Aqu\xc3\xad',
    b' Selecci\xef\xbf\xbdn': b' Selecci\xc3\xb3n',
    b' Cancelaci\xef\xbf\xbdn': b' Cancelaci\xc3\xb3n',
    b' Informaci\xef\xbf\xbdn': b' Informaci\xc3\xb3n',
    b' Ubicaci\xef\xbf\xbdn': b' Ubicaci\xc3\xb3n',
    b' Edici\xef\xbf\xbdn': b' Edici\xc3\xb3n',
    b' Locaci\xef\xbf\xbdn': b' Locaci\xc3\xb3n',
    b' hist\xef\xbf\xbdric': b' hist\xc3\xb3ric',
    b' autom\xef\xbf\xbdtic': b' autom\xc3\xa1tic',
    b' M\xef\xbf\xbdtodo': b' M\xc3\xa9todo',
    b' C\xef\xbf\xb3mo': b' C\xc3\xb3mo',
    b' c\xef\xbf\xb3mo': b' c\xc3\xb3mo',
}

for ext in ('*.html', '*.js', '*.css'):
    for filepath in glob.glob(ext):
        with open(filepath, 'rb') as f:
            content = f.read()
        
        original = content
        for k, v in replacements.items():
            content = content.replace(k, v)
            
        if content != original:
            with open(filepath, 'wb') as f:
                f.write(content)
            print(f"Fixed {filepath}")
