# Creates the two real-encryption fixtures. Needs: pip install pypdf cryptography
from pypdf import PdfReader, PdfWriter
import os
here = os.path.dirname(__file__)
src = PdfReader(os.path.join(here, 'sample-3p.pdf'))

def out(name, **kw):
    w = PdfWriter()
    for p in src.pages: w.add_page(p)
    w.encrypt(**kw)
    w.write(os.path.join(here, name))

out('encrypted-real.pdf', user_password='secret', owner_password='owner', algorithm='AES-256')
out('restricted-empty-password.pdf', user_password='', owner_password='owner', algorithm='RC4-128')
print('ok')
