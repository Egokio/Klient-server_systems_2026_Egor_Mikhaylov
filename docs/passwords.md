# 1. Paroolid ja sisselogimine

C10 ja algfailid puudusid. Tegin C09 harule slaidide järgi oma õppenäite ja kontrollid.

Paigaldasin sõltuvused käsuga npm.cmd ci. Testi käsk on node --test test/c11.test.js. Paroolid tekivad katse ajal. Tabelis on ühe kohaliku jooksu ajad.

| Meetod | Töömaht | Aeg (ms) |
|---|---:|---:|
| scrypt | 2^12 | 17 |
| scrypt | 2^13 | 24 |
| scrypt | 2^14 | 48 |
| scrypt | 2^15 | 91 |
| scrypt | 2^16 | 219 |
| scrypt | 2^17 | 411 |
| bcryptjs | 10 | 82 |
| bcryptjs | 11 | 150 |

Valisin sihiks 1000 ms. Suurim proovitud N selle piires oli 2^17. Töökulu sõltub arvutist ja teegi teostusest. Tabel ei näita, kumb algoritm on üldiselt parem. SHA-256 üksi on paroolide jaoks liiga kiire. scrypt kasutab ka palju mälu.

Sama parool andis kaks eri räsi, sest iga kord tekkis uus 16-baidine sool. Salvestan ka N, r ja p. Seadeteta väärtus ei läbinud kontrolli. Koodis võrdlen baite timingSafeEqual abil. Edukal sisselogimisel saab vanema räsi asendada.

Vale parooliga kulus proovikontol 460 ms ja puuduva konto puhul 512 ms. Suhe oli 1,11. Mõlema vastus oli sama. Ainult samast tekstist ei piisaks, sest kiire vastus võiks anda infot konto kohta. Seepärast kontrollin ka puuduva konto puhul räsi. Üks mõõtmine ei tõesta ajastuse võrdsust. Ebaturvalist sisselogimist ei teinud.
