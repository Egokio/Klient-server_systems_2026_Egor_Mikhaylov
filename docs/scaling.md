# 6. Olekuta server

Arhiivis olid ainult slaidid. Tegin ise õppenäite ja kontrollid.

Kui päring läheb teisele serverile, peab ka see teadma vajalikku seisu.

| Kohalik olek | Mis juhtub kahe serveriga | Lahendus |
|---|---|---|
| Istung | kasutaja logitakse vahel välja | Redis ja TTL |
| Vahemälu | hind sõltub serverist | ühine Redis |
| WebSocket | A klient ei näe B teadet | Redis Pub/Sub, ühendus jääb kohalikuks |
| Loendur | osa külastusi puudub | Redis INCR |
| Cron | ostja saab kaks kirja | andmebaasis ainulaadne ajaakna võti |
| Fail | teine server annab 404 | ühine objektihoidla |

Redis on kiire ja toetab aegumist, aga vajab eraldi teenust. Andmebaas toetab tehinguid, kuid sage istungi lugemine koormab seda. Objektihoidla sobib suurtele failidele. Istung muutub sageli ja terve objekti uuesti kirjutamine oleks tülikas.

Kontrollisin findProblems funktsiooni. Kohaliku istungi ja faili puhul soovitas see redis ja object_store. Redisest loetud vahemälu ei sattunud vigade hulka. Ainult jagatud istungiga tuli tühi loend. See on mudel, väliseid teenuseid ei käivitanud.
