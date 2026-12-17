# Ülesanne 7 - Latents ja renderdustee

Kuupäev: 2026-12-17; platvorm: Windows.
Mõõtmine: curl. Sihtkohad: https://ut.ee/et, https://www.neti.ee/, http://127.0.0.1:3000/index.html.
Etappide kestused on kõrvutiste curl-i ajamärkide vahed. Kohalik HTTP ei kasuta TLS-i.

| Samm | ut.ee | neti.ee | 127.0.0.1 |
|---|---:|---:|---:|
| DNS | 21,44 ms | 10,91 ms | 0,04 ms |
| TCP käepigistus | 5,42 ms | 4,80 ms | 0,64 ms |
| TLS käepigistus | 19,25 ms | 92,96 ms | 0,00 ms |
| Server + 1. bait | 66,49 ms | 6,36 ms | 0,50 ms |
| TTFB kokku | 112,59 ms | 115,04 ms | 1,18 ms |

ut.ee kordusmõõtmisel TTFB vähenes (112,59 ms → 83,06 ms); DNS vähenes (21,44 ms → 21,13 ms). Mõlemad mõõtmised kasutasid eraldi curl-i protsessi.

| Kolm päringut | ut.ee | 127.0.0.1 |
|---|---:|---:|
| Järjest | 496,55 ms | 69,51 ms |
| Paralleelselt | 463,42 ms | 39,50 ms |
ut.ee: paralleelkatse ja järjestikuse katse aja vahe oli 33,12 ms.

## Renderdustee
Mõõtmine: Chrome/159.0.8154.58; DevToolsi Performance’i jälg (CDP) kohalikul katselehel, mida laaditi ilma vahemäluta.
Jäljes nähtud sündmused: ParseHTML, EvaluateScript, Paint, sync-script, defer-script.
HTML-ist tekib DOM ja CSS-ist CSSOM. Neid kasutatakse renderduspuu koostamiseks.
- Peas olev sobiva meediatüübiga väline CSS võib blokeerida esimest renderdust.
- Sünkroonne skript peatab HTML-i parsimise. Katses ei näinud sünkroonne skript veel main-elementi.
- defer-skript käivitus pärast parsimist ja nägi main-elementi. defer ei muuda CSS-i laadimist ega eemalda CSS-i renderdustõket.

## Seos L01 loenguga
1. Latents ei ole null. ut.ee esimese baidi ooteaeg oli 112,59 ms.
2. Transport ei ole tasuta. ut.ee TLS-i käepigistus võttis 19,25 ms.
3. Võrk ei ole ühtlane. Kohaliku serveri TTFB oli 1,18 ms, ut.ee puhul 112,59 ms; kohalik mõõtmine ei asenda võrgukatset.
