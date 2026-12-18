# 5. Õigused ja vahevara

C10 ja algfailid puudusid. Tegin C09 harule slaidide järgi oma õppenäite ja kontrollid.

Käivitasin node security/permissions.js ja avasin Chrome'is http://localhost:3011/. Prooviseanss loob ainult ajutise õppeostja. Parooli kontrollisin eraldi Node'i testis. Anonüümse päringu req.user on null.

| Olukord | Kood | Tähendus |
|---|---:|---|
| GET /api/events/42 | 200 | avalik sündmus |
| GET /api/me ilma sessioonita | 401 | logi sisse |
| GET /api/me prooviseansiga | 200 | oma konto, roll buyer |
| ostja küsib aruannet | 403 | õigus puudub |
| korraldaja enda sündmus | 200 | omaniku õigus |
| teise korraldaja sündmus | 404 | objekti olemasolu ei avaldata |

Esimesed kaks vastust kontrollisin curliga. Chrome näitas ostja kontot ja aruande puhul teksti „Õigus puudub“. Pärast väljalogimist nägin „Logi sisse“. Kaht viimast olukorda kontrollisin ainult õiguste funktsiooniga. Võõraid andmeid ei muutnud.

Roll koondab õigusi. Kahel korraldajal on sama muutmisõigus, kuid kontrollin ka objekti omanikku. Administraator sai testis aluse all. Peidetud nupp ei kontrolli päringut, seega otsustab server. Avalik on ainult loendis olev meetodi ja tee paar. Sama sündmuse DELETE ja uus aruande tee olid kaitstud.
