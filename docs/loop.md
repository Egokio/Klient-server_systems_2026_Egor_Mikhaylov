# 1. Sündmuste tsükkel

Kasutasin slaidide põhjal tehtud õppenäiteid ja oma kontrolle. Algfaile ega õppejõu teste arhiivis ei olnud.

## Ennustus enne käivitamist

- threeQueues: algus, lõpp, Promise.then, queueMicrotask, setTimeout 0.
- microBeforeMacro: mikro 1, mikro 2, mikro 3, makro 1, makro 2.
- delay(100, 250): umbes 250 ms, sest lõim on kinni.
- pyramid: sündmus, koht, pilet.

## Tulemus käsuga node queue-tool.js

1. algus
2. lõpp
3. Promise.then
4. queueMicrotask
5. setTimeout 0

Teine katse andis mikro 1, mikro 2, mikro 3, makro 1, makro 2. Uued mikrotegumid 2 ja 3 läksid ette, sest enne järgmist taimerit tühjendatakse mikrotegumite järjekord.

100 ms taimer käivitus 250 ms pärast. Taimer määrab varaseima aja. Samal lõimel töötas veel 250 ms pikk tsükkel. Viimane katse andis sündmus, koht, pilet. Ennustustega erinevusi ei olnud.

Tagasikutseid tuleb siin üksteise sisse panna ja viga iga kord edasi anda. Lubaduse järgmine then saab eelmise tagastusväärtuse. Lõppu saab panna ühise catch'i.

Piletikassas võib pikk töö peatada otsingu sisestamise, lükata edasi broneeringu kella uuenduse ning takistada saaliplaani joonistamist.
