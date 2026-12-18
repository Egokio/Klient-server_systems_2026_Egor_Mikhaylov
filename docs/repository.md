# 3. Repositoorium

Arhiivis olid ainult slaidid. Näidisandmed, abifunktsioonid ja testid tegin ise.

| Baas | Rakendus | Miks |
|---|---|---|
| id INT | id number | rea tunnus |
| starts_at DATETIME | startsAt sõne | kuupäev ei nihku ajavööndi tõttu |
| seat_count INT | seatCount number | kohtade arv |
| price DECIMAL | price number | klient saab arvutada |
| venue.name | venue sõne | kasutaja näeb saali nime |

Draiver andis hinnaks sõne „24.00“, rowToEvent andis arvu 24. Nii annab liitmine kahega 26. Üks teisendus hoiab loendi ja üksiku sündmuse kuju samana. Raha täpseks arvestuseks kasutan baasis DECIMAL tüüpi.

add tagastas uue sündmuse. findAll ja readTotal leidsid nimega O'Neil ühe vaste. findById ja update andsid puuduva id 999999 puhul nulli (404). Sama hinna ja võõra väljaga update tagastas muutmata objekti (200). Võõrast välja SQL-i ei lisatud. remove andis true ja teisel korral false.

Pärast testi käivitasin node db/repo.js. Chrome näitas aadressil http://127.0.0.1:3009/events?q=Kevad üht sündmust Kevadkontsert, Tartu, 12 kohta ja hind 24.
