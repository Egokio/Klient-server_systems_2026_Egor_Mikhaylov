# Ex4. Töövoog ja saladused

C15 ja L15 slaidide põhjal tegin oma lihtsa näite. Arhiivis puudusid materials-failid ja õpetaja testid.

| Asukoht | Kes võib näha? |
|---|---|
| Lähtekood | kõik hoidla lugejad |
| Git-ajalugu | ka vana versiooni lugejad |
| Kujutise kiht | kujutise saajad |
| CI logi | logi lugejad |
| Käituskeskkond | rakendus ja õigustega haldur |
| Saladuste hoidla | lubatud identiteet |

Kohalik mudel läbis kuus sammu. Kui testide samm andis vea, jooksis kolm sammu ja kolm jäid vahele. Värav kontrollib haru, teste, keskkonda ja kinnitust. Iga nõude eraldi eemaldamine peatas mudelis juurutuse.

Asendusfail deploy/ci.yml.example on väljaspool .github/workflows kausta. Kontrollisin tekstist käsitsi käivituse märget, sõltuvust testist, edu tingimust ja eelvaate keskkonda. Eelvaade prindib ainult teate. Tekstikontroll ei tõenda GitHub Actionsi tööd. Töövoogu ei aktiveerinud. Käsitsi käivitamiseks peab töövoog olema vaikeharus. Seda haru ei muutnud.

Kohaliku jsconfig.json kontrolli puhul jõudis TypeScript sõltuvuse string_decoder lähtekoodini. Seadsin maxNodeModuleJsDepth väärtuseks 0. Range kontroll jäi projekti varasematele valitud failidele alles. tsc -p jsconfig.json läbis kontrolli. C15 kontrollisin eraldi Node’i testidega.

Kümne protsendi lipu puhul valiti tunnustest 1 kuni 1000 kokku 109. Sama tunnus andis kordamisel sama tulemuse. Seisuga 01.05.2026 olid kaks näidislippu aegunud. Mõlemal oli omanik.

Dockerfile’i kontroll ei leidnud saladuse nimega ENV ega ARG ridu. See on esmane kontroll. Saladust sisaldavat kujutist ei ehitanud ega uurinud. Lekke korral tuleb vana võti kohe tühistada, luua uus, uuendada teenust ja kontrollida kasutust. Faili kustutamisest ei piisa.

[GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)

## Järelkontroll Teamsi materjalidega

Teamsi kontrolli kohalik osa enne Dockerit läbis 13 kontrolli: punased testid peatasid järgmised kolm sammu, algne töövoo näide läbis struktuurikontrolli. Docker ega GitHub Actions ei käivitunud. Käsitsi testitud lipud ja saladuste kontroll töötasid kohalikult.
