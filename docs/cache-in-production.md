# Ex4. Pakkimine ja vahemälu

C16 ja L16 slaidide põhjal tegin oma kohaliku näite. Arhiivis ei olnud materials-faile ega õpetaja teste. Kasutasin ainult näidisandmeid.

Lugesin kohaliku /events vastusest 500 näidisüritust. Pakkisin sama JSON-i Node’i zlib mooduliga. Pärast lahtipakkimist võrdlesin baite algse sisuga.

| Vorm | Baiti |
|---|---:|
| JSON | 27 891 |
| gzip | 1334 |
| Brotli | 665 |
| Juhuslik sisu | 50 000 |
| Juhuslik sisu gzipiga | 50 038 |

Juhuslikud baidid matkivad juba pakitud faili. Kordusi on vähe ja vorming lisab päise. Need on sisu suurused. HTTP päiseid ma ei mõõtnud.

| Liik | Pakkida? | Miks? |
|---|---|---|
| HTML | jah | märgendid korduvad |
| CSS | jah | omadused korduvad |
| JavaScript | jah | tekst kordub |
| JSON | jah | võtmed korduvad |
| JPEG | ei | juba pakitud |
| ZIP | ei | juba pakitud |

Näites algab pakkimine 1024 baidist. Juba kodeeritud vastuse jätan vahele. Muutumatu JS-fail saab sisuräsi nimesse ja pika kehtivuse. HTML-i aadress peab jääma leitavaks, seepärast kasutan no-cache ja valideerimist. Isiklikule vastusele sobib private, no-store. Katserakendus kasutab no-store.

Kui 100 000 päringust saavad 92% vastuse CDN-ist, jõuab algserverini 8000. See on arvutus. CDN-i ei seadistanud. Vigast vastust ei tohiks pikalt säilitada, sest siis näeb kasutaja vana viga ka pärast parandust.

[Node’i zlib](https://nodejs.org/api/zlib.html)

## Järelkontroll Teamsi materjalidega

Teamsi algne materials/check-performance.js läbis 13 kontrolli: JSON 40 385 baiti, gzip 1337 baiti, Brotli 739 baiti. Juhusliku sisu 50 000 baiti paisus 50 038 baidini.
