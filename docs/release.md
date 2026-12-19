# Ex6. HTTPS ja väljalaske kontroll

C15 ja L15 slaidide põhjal tegin oma lihtsa näite. Arhiivis puudusid materials-failid ja õpetaja testid.

| Omadus | Let’s Encrypt | Ostetud sertifikaat |
|---|---|---|
| Hind | tasuta | pakkuja hinnakiri |
| Domeeni kontroll | jah | jah |
| Organisatsiooni kontroll | puudub | sõltub tüübist |
| Uuendamine | ACME | sõltub pakkujast |
| Tugi | kogukond | lepinguline võimalus |
| Krüptimine | sõltub TLS-i seadetest | sama põhimõte |

Käitasin Windowsis nginx 1.30.9 otse, kuna Docker puudus. Kasutasin ajutist ühepäevast kohalikku sertifikaati. Võti jäi projektist välja. nginx -t õnnestus. Portide 80 ja 443 asemel kasutasin ainult kohalikku aadressi portidel 18080 ja 18443. HTTP /info andis 301 ning HTTPS /info ja /health andsid 200. curl kontrollis sertifikaati kohaliku sertifikaadifailiga.

nginx andis edasi Host, X-Forwarded-For ja X-Forwarded-Proto päised. Ilma usalduseta nägi Express protokolli http. LOCAL_PROXY=yes korral usaldas rakendus aadressi 127.0.0.1 ja nägi https. Mõlemas katses oli kliendi IP 127.0.0.1, sest kõik töötas samas arvutis. Erinevaid väliseid IP-aadresse ei kontrollinud. Otse rakenduse /health vastuses polnud X-Content-Type-Options päist. nginx lisas väärtuse nosniff.

Kordamiseks vajab nginx oma conf kausta faile local.crt ja local.key ning seadistuse deploy/nginx.conf koopiat nimega c15.conf. Käivita deploy/app kaustas npm run build ja node main.cjs. Seadistuse kontroll on nginx -t -c conf/c15.conf. Käivitamiseks kasuta nginx -c conf/c15.conf ja lõpetamiseks nginx -c conf/c15.conf -s quit. Avaliku teenuse puhul peab rakenduse port olema kättesaadav ainult usaldatud vahendajale.

Näite 90 päeva kehtivuse puhul andis 60 päeva tulemuse ok, 25 päeva renew ja 0 päeva EXPIRED. Päris sertifikaadi kuupäeva kontrollin väljastaja järgi. Veebiserver vastutab TLS-i, rakendus ärireeglite ja andmebaas andmete terviklikkuse eest.

Seitse kontrolli on testid, õigused, seadistus, varukoopia, migratsioonid, HTTPS ja seire. Täielik näidis läbis kontrolli. Ilma varukoopia ja seireta peatus see mõlemal põhjusel. Enne päris väljalaset peab valve eest vastutav inimene saama prooviteate ja oskama teenuse taastada. Päris väljalaset ega välist seiret ei teinud.

## Järelkontroll Teamsi materjalidega

Teamsi kontrolli kohalik seadistusosa läbis 7 kontrolli. Väljalaskevärav ja sertifikaadi mudel läbivad kohalikud testid. Õpetaja Dockeri-põhist nginxi kontrolli ei käivitatud; ülal on eraldi kohalik Windowsi nginxi varasem mõõtmine.
