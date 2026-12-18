# 4. Taustatööd

Arhiivis olid ainult slaidid. Tegin ise õppenäite ja kontrollid.

Klient annab ostule võtme, et katkenud päringu kordamisel ei tekiks teist ostu.

| Olukord | Testi tulemus |
|---|---|
| uus võti | next |
| sama keha, töö pooleli | running |
| sama keha, töö valmis | repeat ja sama vastus, id 5 |
| sama võti, kogus muutus | conflict |

Pärast tõrget vabastasin võtme ja sain uuesti next. Kiri läheb pärast ostu järjekorda võtmega mail:5. Nii ei pea ostja ootama SMTP vastust. Sama kirja teine lisamine ei õnnestunud. Kasutasin saatmise asemel testifunktsiooni. Pärast esimest tõrget jäi töö ootele ja pärast teist läks surnukirjade hulka.

Cron kasutab töö nime ja UTC tundi. Testis andsid 0 ja 3599999 ms sama võtme, 3600000 ms järgmise. Kahe serveri korral peaks võti olema ühises hoidlas ja selle lisamine aatomiline. Kohalik Map kaob taaskäivitamisel.

Esimene jooks vabastas aegunud ootel hoiu 1. Ostetud koht 3 jäi alles. Teine jooks ei vabastanud midagi, sest kontrollin ka olekut.
