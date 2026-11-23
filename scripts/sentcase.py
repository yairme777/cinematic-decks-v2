#!/usr/bin/env python3
"""Turn ALL-CAPS label strings in the film sources into sentence case, keeping acronyms and identifiers.

  python3 -I sentcase.py <src dir> [--apply]

A string literal ('...' or the literal parts of `...`) is a candidate when it holds an upper-case word of 3+ letters that is
not an acronym. Each ' · '-separated segment starts with a capital; other upper-case words become lower case unless they are
acronyms or carry a digit (identifiers such as WS-0142, C2). Lines that are code tables (toolKey rules, glyph sets) are skipped.
"""
import os, re, sys

if len(sys.argv) < 2:
    sys.exit(__doc__)
D = sys.argv[1]; APPLY = '--apply' in sys.argv
ACR = set('''EDR XDR SIEM NDR UEBA ITDR SOC SOAR VPN API APIS CNAPP CASB DLP WAF PAM MDM ITSM IP ID IDS MFA RDP AI ML KPI SLA UTC CVE
ETL URL DNS VM IOC TB GB PB DB KQL SPL AWS GCP CSPM DSPM MSSP HR CISO SDK JSON CSV CVSS SSO OT IAM NAC SASE ZTNA MITRE TTP
TTPS USB EOL NDA RFP PO RACI AM PM SOCS EDRS SIEMS PDF SMS DC MDR FIM CDN'''.split())
SKIP = ('const GLY', 'const rules', 'ICON_D', '@font', 'font-family')
RULE = re.compile(r"\[\s*'[A-Z /]+',\s*'[a-z]+'\s*\]")
WORD = re.compile(r"[A-Za-z][A-Za-z'’]*")

def is_cand(s):
    if re.fullmatch(r'#[0-9A-Fa-f]{3,8}', s) or '"' in s: return False
    return any(len(w) >= 3 and w.isupper() and w not in ACR for w in WORD.findall(s))

def convert(s):
    segs = re.split(r'(\s+·\s+|\s+—\s+)', s)
    out = []
    for i, seg in enumerate(segs):
        if i % 2 == 1: out.append(seg); continue
        # a segment that starts with a number or a space continues a phrase: its first word stays lower case
        first = [not (seg[:1].isspace() or seg.lstrip()[:1].isdigit())] if seg.strip() else [False]
        words = list(WORD.finditer(seg))
        def chunk(m):                                        # the run of non-space characters around the word
            a, b = m.start(), m.end()
            while a > 0 and not seg[a - 1].isspace(): a -= 1
            while b < len(seg) and not seg[b].isspace(): b += 1
            return seg[a:b]
        def w(m):
            t = m.group(0)
            if t.isupper() and (t in ACR or any(ch.isdigit() for ch in chunk(m))): first[0] = False; return t
            if t.isupper() and len(t) == 1 and m.start() == words[-1].start(): first[0] = False; return t   # a label letter: desk A
            if t.isupper():
                r = t.lower(); r = r[0].upper() + r[1:] if first[0] else r
            else: r = t
            first[0] = False; return r
        out.append(WORD.sub(w, seg))
    return ''.join(out)

LIT = re.compile(r"'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`")
changes = []
for fn in sorted(os.listdir(D)):
    if not fn.endswith('.js'): continue
    p = os.path.join(D, fn); src = open(p, encoding='utf-8').read().split('\n'); new = []
    for n, ln in enumerate(src, 1):
        if any(k in ln for k in SKIP) or RULE.search(ln): new.append(ln); continue
        def rep(m):
            if m.group(1) is not None:
                s = m.group(1)
                if not is_cand(s): return m.group(0)
                r = convert(s); changes.append((fn, n, s, r)); return "'" + r + "'"
            s = m.group(2); subs = re.findall(r'\$\{[^}]*\}', s); flat = re.sub(r'\$\{[^}]*\}', '\x01', s)
            if not is_cand(flat): return m.group(0)
            r = convert(flat)
            for x in subs: r = r.replace('\x01', x, 1)
            changes.append((fn, n, s, r)); return '`' + r + '`'
        new.append(LIT.sub(rep, ln))
    if APPLY: open(p, 'w', encoding='utf-8').write('\n'.join(new))
for fn, n, a, b in changes: print(f'{fn}:{n}: {a!r} -> {b!r}')
print(len(changes), 'strings', 'applied' if APPLY else '(dry run)')
