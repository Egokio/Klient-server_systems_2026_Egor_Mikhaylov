# Koha müük

100 samaaegset buySeat kutset ühele vabale kohale andsid ühe müüdud koha, loenduri 1 ja ühe eduka vastuse. Vaba koht oli filtri tingimus. Koht ja loendur muutusid sama dokumendi sees korraga. Eraldi tehingut polnud vaja. Ebaturvalist buyWRONG varianti ei kirjutanud ega käivitanud. Eraldi lugemine ja muutmine võiks anda mitu kinnitust.

Kahe sündmuse A01 ostul oli teine koht juba müüdud. Viga katkestas withTransaction tehingu. Esimene koht jäi vabaks, loendur oli 0 ja tellimusi 0. Lihtne false tagastamine võiks esimese muudatuse kinnitada. Uus ühe koha ost koos tellimusega õnnestus rs0 peal.

Üksik mongod andis vaikeseadega, URI valikuga retryWrites=false ja sama kliendivalikuga kõigil kolmel korral täpselt sama teate.

> This MongoDB deployment does not support retryable writes. Please add retryWrites=false to your connection string.

Kordamise keelamine ei lisa tehingute tuge. Kasutasin ühe liikmega replikakomplekti.

| Omadus | MongoDB bulkWrite | Tehing |
|---|---|---|
| Üksus | Üks dokument korraga | Kõik seotud muudatused |
| Algus | Saadan paki | Avan seansi |
| Lugemine | Kirjutuste loend | Saab lugeda ja otsustada |
| Puuduv vaste | Muudab null dokumenti | Pean ise vea andma |
| Tagasivõtmine | Varasemad jäävad | Katkestus tühistab kõik |
| Näide | Märgised | Kahe koha ost |

Paki kolmas tunnus puudus. Esimesed kaks märgist jäid alles. Võrgu katkemisel eelistan müügis kooskõla. Vana vabade kohtade arv ei sobi ostu kinnitamiseks. Statistika võib hilineda.
