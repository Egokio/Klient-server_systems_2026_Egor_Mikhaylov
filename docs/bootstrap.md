# Bootstrap ja jõudlus

Kasutan Bootstrap 5.3.3 ja Sassi 1.77.8. Failis template.scss on põhivärv, ümardus ja nupu vahe enne importe. Bootstrapi !default jätab olemasoleva väärtuse alles. Funktsioonid, muutujad, värvikaardid ja mixin'id on nuppude jaoks. Root annab CSS-i muutujad.

Paigalda npm install --no-save bootstrap@5.3.3 sass@1.77.8. Seejärel käivita projekti kaustas järgmine käsk.

    npx sass -I node_modules public/template.scss public/template.css --style=compressed --no-source-map

## Mida välja jätsin?

- Modal puudub, sest ostuvorm on oma lehel.
- Dropdown ei ole vajalik. Valikuks on select.
- Carousel puudub, sest soovitused on korraga näha.
- Offcanvas ei ole vajalik. Menüüs on kolm linki.
- Accordion puudub, sest jaotised jäävad avatuks.
- Toast ei ole vajalik. Vastus on vormi all.
- Tooltip ja popover puuduvad. Sildid ja juhised on alati näha.
- Spinner puudub, sest serveri vastust ei oodata.
- Progress puudub, sest ost on ühel lehel.
- Grid ja kaardid tegin ise CSS Gridiga. Vormil ja tabelil on oma stiilid.

Saaliplaani vabade ja võetud kohtadega peab ise tegema. Tavaline nupp ei tea, kas koht on veel vaba.

## Katse 5000 kaardiga

Chrome DevTools → Performance → Record and reload. CPU ja võrk olid piiramata. Mõlemas katses oli CSS selector stats sees. Valisin Bottom-up vaates Layout rea, mitte kogu laadimisaja.

| performance.html | Layout |
|---|---:|
| Tavaline | 57,0 ms |
| #auto, content-visibility: auto ja contain-intrinsic-size: auto 18px | 88,5 ms |

Teises katses kulus 31,5 ms rohkem. Link #auto lülitab reegli sisse :target abil. Ka ankru juurde liikumine võib tulemust mõjutada. Üks paar mõõtmisi ei näita, et auto on alati aeglasem. Statistika kogumine ise võtab ka aega.

| Valija esimesel laadimisel | Selector stats, Elapsed |
|---|---:|
| .card | 0,264 ms |
| div | 0,247 ms |
| * p | 0,265 ms |
| #nest .card p | 0,302 ms |

Valisin oma faili read. Brauseri enda div oli eraldi. Sügava valija puhul kontrollib brauser p kõrval ka tema esivanemaid. Isegi kõige kallim neist neljast võttis alla millisekundi. Kõigepealt uuriksin paigutust ja prooviksin näidata vähem kaarte korraga.
