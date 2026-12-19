# 5. Vood ja tagasisurve

Teamsi originaalkontroll: 11 kontrolli läbisid. 120 MB failis oli 5 991 864 rida. RSS-i kasv oli täislugemisel 516 MB, vooga 17 MB (30,4 korda vähem).

Minu CSV-s on igal real kuupäev, sündmuse number ja kaks piletit. Päiserida ja jutumärgid puuduvad. Failis oli 120 000 000 baiti. Faili saab luua käsuga node server/measure.js make. Olemasolevat faili generaator üle ei kirjuta.

Käivitasin memory ja stream eraldi Node'i protsessides. Lahutasin suurimast RSS-ist algse RSS-i. maxRSS oli KiB-des, seega korrutasin selle enne lahutamist 1024-ga. Üks MB on tabelis miljon baiti.

| Käsk | Ridu | RSS kasv |
| --- | ---: | ---: |
| node server/measure.js memory | 6 000 000 | 592,11 MB |
| node server/measure.js stream | 6 000 000 | 16,48 MB |

Kogu faili lugemisel oli kasv umbes 35,9 korda suurem ja 4,93 korda faili suurus. Mälus olid puhver, tekst, massiiv ja miljonid sõned. Voo korral töötlesin ridu järjest.

node server/measure.js summary andis 6 000 000 rida ja 12 000 000 piletit. pipeline edastab ka vead. Transform hoiab pooliku rea alles. Seitsmebaidiste tükkidega testis tuli mõlemast reast kolm välja. flush andis välja reavahetuseta lõpurea.

Faili loomisel tagastas write 1500 korda false. Iga kord ootasin drain-sündmust. sendAsStream sai testis kirjutatavaks vooks prooviväljundi ning kohale jõudsid mõlemad sündmused.
