# C10 · Dokumendimudel

Arhiivis olid ainult slaidid. Kõik kuus näidet, prooviandmed ja testid tegin ise. Õppejõu kontrollfaile polnud.

| Liik või kuju | Piletikassa näide |
|---|---|
| Dokument | Sündmus koos saali kirjeldusega |
| Võti ja väärtus | Ostukorv tunnuse järgi |
| Veerupere | Päeva müük saalide kaupa |
| Graaf | Seosed esinejate vahel |
| Normaliseeritud | events sisaldab Proovi (id 1), seats sisaldab A01 (eventId 1). Kaks kollektsiooni ja kaks lugemist. |
| Pesastatud | Proov (id 1) sisaldab massiivi seats koos vaba kohaga A01. Üks kollektsioon ja üks lugemine. |

Rakendus eeldab kindlaid välju ka siis, kui baas skeemi ei kontrolli. Ühes dokumendis saab muuta kohta ja loendurit ühe atomaarse kirjutusega. Kohtade arvu piirab saal. Kommentaarid võivad lõputult kasvada, seega panen need eraldi.

- Saali nimi muutub ühe korra. 2000 × 1 = 2000 kirjutust säästab 50 000 lugemist. Kopeerin nime.
- Vabade kohtade arv muutub 5000 korda. 1 × 5000 = 5000 kirjutust säästab 3000 lugemist. Kasutan viidet.

Testis oli kommentaar 98 tähega ja BSON-is 114 baiti. Koos sündmuse, koha ning massiivi indeksitega mahtus 138 428 kommentaari (16 777 189 baiti). Järgmine ületas [16 MiB piiri](https://www.mongodb.com/docs/manual/reference/limits/).
