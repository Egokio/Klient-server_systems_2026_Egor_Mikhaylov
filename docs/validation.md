# 4. Valideerimine ja ühtne veakuju

Algfaile ega õppejõu teste arhiivis ei olnud. Kasutasin slaidide põhjal loodud õppenäiteid ja oma katseid.

OrderSchema kontrollib ostu enne teenust. event on positiivne täisarv, qty on täisarv 1 kuni 10, buyer on pärast tühikute eemaldamist 2 kuni 100 märki ja email peab olema õiges vormis. JSON-i arv peab olema arv. Võõraid välju ei luba. EventChange vajab vähemalt üht lubatud välja. ListQuery jätab tundmatud väljad kõrvale. URL-ist tulevad arvud tekstina, seega teisendan need päringu plaanis.

validate asendab req.body kontrollitud väärtusega. Testis sai „ Mari “ väärtuseks „Mari“. cleanText eemaldab juhtmärgid, aga jätab reavahetuse ja märgi < alles. Brauseris kuvan teksti textContent abil.

Saatsin korraga neli vigast väärtust. Sain 422, err oli „Vigane sisend“, code oli invalid ja fields sisaldas kõiki nelja välja. Nii saab vorm kõik vead korraga näidata. Inimesele mõeldud err võib tõlkida. Klient saab otsustada püsiva code järgi. Puuduva sündmuse korral sain 404 not_found ning kohtade nappusel 409 conflict. Mõlemal oli fields tühi objekt.
