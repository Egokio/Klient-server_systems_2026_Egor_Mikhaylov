# C07. Kontroll Teamsi materjalidega

L07 õpetaja proovijooksudega kontrollisin teenuse ja kontrolleri piiri (26),
sisendi valideerimist (43), vastuste lepingut (32) ning ühendust ja CORS-i (34).
Päringute tavapärased filtreerimise, otsingu ja lehekülje kontrollid läbisid
33 kontrolli. Kohalikke teste oli 15, sh päris HTTP-nimekiri, ost ja eelkontroll.

REST-i proovijooksus läbis 32 kontrolli 37-st. Saaliplaani meetodid, URL-id,
olekukoodid, PUT/PATCH ja teised kontrollid läbisid, kuid viie aadressi
meetoditabel ei kattu kontrolliga. Marsruutide Allow-päis kajastab neid
meetodeid, mida kohalik rakendus tegelikult teenindab.
