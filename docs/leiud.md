# Ülesanne 5 - Päringu jälgimine DevToolsiga

Uuritud leht: https://www.ut.ee/et  
Kuupäev: 2026-12-17  
Platvorm: Windows. Meetod: Chrome/159.0.8154.58; mõõtmine Chrome DevTools Protocoli Network sündmuste abil eraldi brauseriprofiilis. Esimene laadimine toimus vahemäluta, seejärel lubati vahemälu, tehti soojenduslaadimine ja mõõdeti järgmist värskendust. Mõõtmisaken lõppes pärast laadimist ja 1,6 sekundit võrguvaikust või 60 sekundi möödudes.

## Disable cache sisse

Päringuid kokku: 54  
Ülekantud maht: 2.93 MB  
Ebaõnnestunud päringuid: 0; lõpetamata päringuid: 1.

## Disable cache välja

| Staatuskood | Arv | Mida tähendab |
|---|---:|---|
| 200 | 45 | Päring õnnestus. Brauser võib saada vastuse võrgust või vahemälust. |
| 304 | 6 | Sisu pole muutunud ja brauser võib kasutada vahemälus olevat koopiat. |

Päringuid kokku: 53; ülekantud maht: 105.67 kB.  
Muud või teadmata staatused: 2; ebaõnnestunud päringuid: 0; lõpetamata päringuid: 1.

## Päringud sisutüübi järgi

Vahemäluta laadimise ülekantud maht (CDP encodedDataLength, mitte lahtipakitud sisu maht).

| Sisutüüp | Päringuid | Maht |
|---|---:|---:|
| HTML | 3 | 53.52 kB |
| CSS | 3 | 100.90 kB |
| JavaScript | 18 | 348.41 kB |
| Image | 24 | 2.09 MB |
| Font | 5 | 340.80 kB |
| Other | 1 | 1.50 kB |

Suurima mahu andnud sisutüüp: Image.

Suurim üksikpäring: https://ut.ee/sites/default/files/styles/ut_content_main_big/public/2026-12/Alasoo%20ja%20Ja%CC%88rv.png?h=9e5ba7df&itok=8JDBqbT5, Image, 821.85 kB, 183 ms.

## curl ja brauseri võrdlus

Korratud päring: GET https://ut.ee/et  
Brauser: HTTP 200, 525821 baiti vastuse kehas.  
curl: HTTP 200, 525460 baiti vastuse kehas.  
Kas vastus kattus? ei  
Erinevus: HTTP staatused või vastuse kehad erinesid; dünaamiline sisu ja päringu päiste erinevused võivad seda põhjustada.

curl kordas avalikku GET-päringut koos brauseri päringust võetud Accept-, Accept-Language- ja User-Agent-päistega, kui need olid olemas. Küpsiseid ega autoriseerimisandmeid ei lisatud. Võrdluses kasutati lahtipakitud vastuse keha SHA-256 räsi ja HTTP staatust.

## Kolm järeldust

1. Ühe lehe laadimiseks tegi brauser 54 HTTP(S)-päringut ja edastas 2.93 MB andmeid. See näitab, et veebileht koosneb mitmest ressursist.
2. Kõige rohkem andmemahtu andis Image: 2.09 MB.
3. Vahemälu lubamisel oli 6 vastust koodiga 304 ning ülekantud maht oli 105.67 kB. 304 korral ei pea server vastuse keha uuesti saatma. HTTP staatused või vastuse kehad erinesid; dünaamiline sisu ja päringu päiste erinevused võivad seda põhjustada.
