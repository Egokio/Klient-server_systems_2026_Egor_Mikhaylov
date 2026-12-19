# 1. Node ja brauser kõrvuti

Teamsi originaalkontroll: 29 kontrolli läbisid. Õppefail sisaldas nelja sündmust ja aruande päist id,name,sold,seats.

Käivitasin envVars() Node.js 26.15.0-s ja sama funktsiooni Chrome'is lehel http://127.0.0.1:3006/. Funktsioon luges globalThis omaduste tüüpe.

| Nimi | Chrome | Node |
| --- | --- | --- |
| window, document | object | undefined |
| localStorage | object | undefined |
| process | undefined | object |
| Buffer | undefined | function |
| fetch, URL | function | function |
| JSON | object | object |

Node teatas, et localStorage vajab selles versioonis valikut --localstorage-file. processInfo näitas platvormi win32, Node'i versiooni ja protsessi numbrit.

ES-mooduli kaust on `path.dirname(fileURLToPath(import.meta.url))`. Katses sisaldas URL-i pathname tühiku kohal %20. fileURLToPath annab Windowsi failitee.

Lugesin events.json-ist kaks sündmust. Testis asendas writeReport vana aruande uuega. Kirjutan ajutise faili samasse kausta ning nimetan selle ümber, et lugeja ei saaks poolikut faili.

| Nõue | Sobib | Ei sobi |
| --- | --- | --- |
| ^5.1.0 | 5.1.9 ja 5.2.0 | 6.0.0 |
| ~5.1.0 | 5.1.9 | 5.2.0 |
| 5.1.0 | 5.1.0 | 5.1.1 |

Ilma lukufailita võib sama nõue anda hiljem teised alamversioonid. npm ci võtab versioonid failist package-lock.json. Expressi kontrollisin npm-i ametlikust registrist. Kasutasin versiooni 5.3.0.
