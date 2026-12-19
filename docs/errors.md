# 4. Vead ja arendushügieen

Vea tüüpe ja pärast päiseid vea edastamist kontrollisin kohalike testidega. Käitusvea tunneb ära runtimeError sildi järgi.

RuntimeError eristab oodatavaid vigu. Puuduv kirje annab 404, vigane väli 422 ja vabade kohtade puudus 409. Kasutaja saab selgituse ja päringu ID. Kontrollisin, et 404, 409, 413 ja 422 vastuste ID-d olid ka serveri logis.

Tavaline Error andis testis 500. Tootmises kuvatakse „Serveri sisemine viga“. Ainult arenduses lisan pinu, sest see võib näidata sisemisi failiteid ja koodi. Eraldi kohalikus katses lõpetasin ServerResponse'i meetodiga end ja viskasin siis testivea. headersSent ja writableEnded olid mõlemad true. Veakäsitleja edastas sama vea next-ile. Teist vastust enam saata ei saa.

Kui viga pääseb protsessis kõigist käsitlejatest läbi, võib olek olla vigane. Eraldi prooviprotsessis andis installProcessGuards teate „Ootamatu viga Error“ ja väljumiskoodi 1. Uue protsessi saab käivitada teenusehaldur. Puudulik seadistus peab selguma enne pordi avamist.

## Expressi käivitamine Windows PowerShellis

    npm.cmd ci --ignore-scripts
    $env:DB_URL='memory:'
    $env:APP_SECRET=[guid]::NewGuid().ToString()
    $env:PORT='3006'
    npm.cmd start

Ava http://127.0.0.1:3006/. Kasutada saab ka kohalikku .env faili. Git ignoreerib seda. Näites .env.example jätsin saladuse tühjaks.

- npm run dev kasutab node --watch võimalust nodemoni asemel. Arenduse pinu jaoks tuleb seada NODE_ENV=development.
- --env-file-if-exists loeb valikulist faili ilma dotenv-ita.
- npm test kasutab node --test ja node:assert moodulit. Kuus oma testi läbisid kontrolli koos voo katsetega.
- npm ci paigaldas lukustatud sõltuvused. npm audit leidis katse ajal 0 teadaolevat turvaviga.

Node 26 andis moodulitüübi hoiatuse. Varasemad serverid kasutavad CommonJS-i ja C06 kasutab ES-mooduleid. Jätsin tüübi kogu projektile määramata, et varasem require töötaks edasi.
