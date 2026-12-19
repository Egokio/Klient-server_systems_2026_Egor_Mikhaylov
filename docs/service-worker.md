# 6. Teenustöötaja ja võrguta pilet

Teamsi originaalkontroll: 19 kontrolli läbisid, sh uue kesta paigaldamine, vanade versioonide eemaldamine ja kolm vahemälureeglit.

## Katse Chrome'is

1. Avasin töötava serveriga http://localhost:3055/. Ootasin teadet „Vahemälu valmis“. Avasin nimekirja ja näidispileti.
2. Peatasin ainult kohaliku serveri. curl ei saanud enam pordiga 3055 ühendust.
3. Laadisin lehe uuesti. Kest avanes vahemälust. Nimekiri näitas 8 ms järel kaht sündmust, esimesel oli 302 vaba kohta. Need andmed võivad olla aegunud.
4. Näidispiletil oli endiselt Sügiskontsert ja koht A1. Ostu proovimisel sain „Kontrolli võrguühendust“. Päris ostu selles rakenduses ei tehta.

## Strateegiad

- Kest kasutab esimesena vahemälu. install salvestab HTML-i ja moodulid ühte versiooni.
- /api/events küsib esmalt võrgust. Ühenduse vea või 1500 ms ajalõpu korral proovin vana vastust.
- /api/tickets/1 näitab salvestatud näidispiletit kohe ja uuendab seda taustal. Esimest korda on vaja võrku. Tausta viga ei peida piletit.
- /api/orders ja POST käivad ainult võrgu kaudu. Ost muutub ja võib sisaldada isikuandmeid.

## Eraldi Node.js-i katse

Kasutasin proovivahemälu. activate kustutas piletikassa-v1 ja piletikassa-v2, alles jäi piletikassa-v3. Teiste rakenduste nimesid ei kustuta. 20 ms piiriga ootama jäänud näidispäring andis vana vastuse. Taustal uuendamisel nägin algul „vana“ ja pärast salvestamist „uus“.

skipWaiting võib panna vana lehe kasutama uut, sobimatut API-t. Siin on üks väike ühilduv õppevaade ning kogu kest laaditakse enne aktiveerimist. clients.claim võtab avatud lehe üle.
