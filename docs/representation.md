# 6. Sisu läbirääkimine ja osaline sisu

Esimene mõõtmine tehti slaidide põhjal loodud kohalikul serveril. Teamsi originaalil tehtud korduskatse on toodud lõpuks.

Kirjutasin ka mime-match.js ja range.js õppevariandid. Õppejõu 25 kontrolli ei olnud saadaval.

## GET /api/report

- Accept: text/csv andis 200 ja text/csv.
- Accept: text/*;q=0.8, application/json andis 200 ja application/json. Ilma q-ta on kaal 1.
- Accept: */*;q=0 andis 406. Null keelab tüübi. Võrdse kaalu korral eelistan täpsemat tüüpi.

Kõigil kolmel vastusel oli Vary: Accept. Muidu võiks vahemälu saata esimese küsija CSV järgmisele küsijale, kes soovis sama URL-i kaudu JSON-i.

## /api/log päised curliga (HEAD)

| Range | Kood | Content-Range | Content-Length |
| --- | ---: | --- | ---: |
| puudub | 200 | puudub | 1400 |
| bytes=0-49 | 206 | bytes 0-49/1400 | 50 |
| bytes=100- | 206 | bytes 100-1399/1400 | 1300 |
| bytes=-60 | 206 | bytes 1340-1399/1400 | 60 |
| bytes=99999- | 416 | bytes */1400 | 0 |
| bytes=0-499 | 206 | bytes 0-499/1400 | 500 |
| bytes=500- | 206 | bytes 500-1399/1400 | 900 |
| bytes=-500 | 206 | bytes 900-1399/1400 | 500 |
| bytes=1390-2000 | 206 | bytes 1390-1399/1400 | 10 |

Liiga suur lõpp kärbiti. Failist kaugem algus andis 416. GET vahemikuga 0–13 tagastas rea „Pilet — ost“ koos reavahetusega. Mõttekriips on UTF-8-s kolm baiti. Seetõttu lõikan Bufferist, mitte sõnest.

## Korduskatse Teamsi serveri ja kontrollskriptiga

Õppejõu `check-representation.js`: **25/25** kontrolli läbisid. Õppejõu serveri `/api/report` tagastas CSV (129 B) või JSON-i (413 B). `/api/log` tervik oli 15 499 B; `bytes=0-49` tagastas 206 ja 50 B (`bytes 0-49/15499`), `bytes=-60` 206 ja 60 B (`bytes 15439-15498/15499`), `bytes=99999-` 416 (`bytes */15499`).
