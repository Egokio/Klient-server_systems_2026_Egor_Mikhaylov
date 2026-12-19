# 5. API-kiht

Teamsi originaalkontroll: 30 kontrolli läbisid.

API-kiht teab aadresse, Accept-päist, ajalõppu ja JSON-i kuju. Vaade kutsub events, event, seatmap, ticket või buyTickets ning otsustab, mida ekraanile panna. Ostul automaatset kordust ei ole.

## Oma proovivastused ühe katsega

| Sisend | ApiError.kind | repeatable | forUser |
| --- | --- | --- | --- |
| 500 | server | jah | Server ei vasta. Proovi hiljem uuesti. |
| 404 | client | ei | Serverilt saadud veateade |
| TypeError | network | jah | Ühendus puudub. Kontrolli võrku. |
| 200 ja katkine JSON | format | ei | Server saatis vigase vastuse. |
| TimeoutError | timeout | jah | Server ei vastanud õigeaegselt. |
| AbortError | abort | ei | null |

Kohalikult serverilt tuli sündmuse 1 algus 2026-10-04T19:00. Date näitas UTC-s 16:00. 420 kohast oli müüdud 118, seega free oli 302 ja soldOut oli väär. Sain kohtadeks A1 ja A2. Node.js-i näidisost sai numbri 1 ja Chrome'i oma 2.

## Kolm lihtsustatud sisendit renderMode jaoks

- Valmis HTML, 0 JSON-päringut → server, 1 ring. Otsingumootor näeb kohe sisu.
- Tühi kest ja eraldi skript, 0 JSON-päringut → client, 2 ringi.
- Tühi kest, skript ja 1 JSON-päring → api_spa, 3 ringi.

Viimasel kahel juhul tuleb sisu nägemiseks käivitada JavaScript. Need on mudeli arvud. Päringute arv üksi ei tõesta päris rakenduse ülesehitust ja paralleelsed päringud võivad kattuda.
