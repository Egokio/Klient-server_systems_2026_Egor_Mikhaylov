# Ex3. Korratav ehitus

C15 ja L15 slaidide põhjal tegin oma lihtsa näite. Arhiivis puudusid materials-failid ja õpetaja testid.

| Küsimus | npm install | npm ci |
|---|---|---|
| Lukufail | võib luua | nõutud |
| Vastuolu | võib lukku uuendada | peatub |
| Olemasolevad moodulid | võib kasutada | puhastab enne |
| Ühe paketi lisamine | võimalik | ei |
| Failide muutmine | võimalik | manifeste ei kirjuta |
| Kasutus | arendus | puhas ehitus |

Kaustas deploy/app paigaldas npm ci võrguühenduseta kohalikust vahemälust 65 paketti. npm run build kontrollis süntaksit ja tegi main.cjs faili. Käivitasin selle Node’iga. GET /health andis 200 ja ok oli true.

Lugesin Windowsis pärast ehitust kokku 571 faili ja 2 473 785 baiti. .dockerignore lubab viis faili kogumahuga 31 580 baiti. Vahe oli 2 442 205 baiti. Need on failide suurused. Dockerile saadetud baitide arvu ei mõõtnud.

Lihtne Dockerfile.simple kopeerib koodi enne paigaldust. Põhivariant kopeerib esmalt manifestid ja käivitab npm ci. Nii ei pea ainult server.js muutmisel sõltuvusi uuesti paigaldama. Käitusastmesse jõuavad main.cjs ja vajalikud moodulid. Kasutaja on node. Aluskujutise silt võib liikuda. Täpseks kordamiseks peab fikseerima ka kontrollitud räsi.

Dockerit ja Podmani ei olnud. Kujutiste suurused, käivitus ja vahemälu ajavõit jäid mõõtmata. Kui Docker on olemas, saab projekti juures kasutada järgmisi kohalikke käske.

    docker build -f deploy/Dockerfile.simple -t pilet-simple:local deploy/app
    docker build -t pilet:local deploy/app
    docker image ls
    docker run --rm -p 127.0.0.1:31515:31515 pilet:local

[Docker](https://docs.docker.com/build/building/multi-stage/) · [npm ci](https://docs.npmjs.com/cli/commands/npm-ci/)

## Järelkontroll Teamsi materjalidega

Teamsi kontrolli kohalik osa enne Dockerit läbis 16 kontrolli. Arvutusmudelis oli faili kontekst ilma välistusteta 3813 kB ja reeglitega 83 kB. Päris kujutisi ei ehitatud ja CACHED aega ei mõõdetud.
