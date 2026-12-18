# 5. Tehing ja sama koha ost

Arhiivis olid ainult slaidid. Näidisandmed, abifunktsioonid ja testid tegin ise.

Saatsin korraga 100 ostusoovi nelja ühendusega kogumisse. FOR UPDATE ja uq_ticket_seat olid kasutusel. Sain ühe pileti, 99 keeldumist ja 0 töötlemata viga. Teine ostja näeb pärast luku vabanemist juba müüdud kohta. Vigast ostuviisi ja ilma unikaalse indeksita katset ei teinud. Kontrollisin eraldi, et baas keeldub teise pileti lisamisest samale kohale.

Hoidsin kohta lukus 300 ms. Teise ostu algusest kinnitamiseni kulus 311,79 ms. Baasi innodb_lock_wait_timeout oli 50 s. Pikemal ootamisel võib tulla ER_LOCK_WAIT_TIMEOUT. Siis pööran tehingu tagasi ja tagastan ühenduse.

Viis paari, iga paar kahes järjekorras, andsid kümnest taotlusest viis edukat ostu. Kokku oli lõpuks 12 piletit. Lukustan kohad väiksemast id-st alates. Ummikseisu korral kordan tervet tehingut kuni kolm katset. lock_deadlocks lugemine enne ja pärast vajab PROCESS õigust. Sain vea 1227, seega ei tea loenduri muutust.

| Katse | MySQL | HTTP |
|---|---|---:|
| sama e-post uuesti | ER_DUP_ENTRY | 409 |
| kasutuses oleva saali kustutamine | ER_ROW_IS_REFERENCED_2 | 409 |
| olematu saali määramine | ER_NO_REFERENCED_ROW_2 | 422 |
| null kohta | ER_CHECK_CONSTRAINT_VIOLATED | 422 |
| nime väärtus NULL | ER_BAD_NULL_ERROR | 422 |
| 101 märki nimes | ER_DATA_TOO_LONG | 422 |

Enne tehingut kontrollin sisendit. Kiri võib minna järjekorda pärast kinnitamist, et väline teenus ei hoiaks lukku.
