# Temporary script to read resume PDF
import sys
path = r"c:\xampp\htdocs\mike's_portfolio\MIKE_LOUIE_M._ORBE_2026-04-14.pdf"
try:
    import pypdf
    r = pypdf.PdfReader(path)
    t = "\n".join((pg.extract_text() or "") for pg in r.pages)
    sys.stdout.write(t[:20000])
except Exception as e:
    sys.stdout.write("ERR: " + repr(e))
