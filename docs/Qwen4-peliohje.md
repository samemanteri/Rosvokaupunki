# Rosvokaupungin jatkokehitys Unsloth Studiossa

Valitse Unsloth Studiossa Rosvokaupunki-projekti ja koodaustyökalut. Työhakemisto on `C:\Samuel\Pelit\Rosvokaupunki`. Aloita uusi keskustelu, jotta agentti saa uusimman AGENTS.md-ohjeen ja taitoluettelon. Kun haluat muokata avointa 3D-kohtausta, avaa Blender ja valitse Studioon Blender MCP. Yhteys antaa agentille mahdollisuuden suorittaa Pythonia paikallisella käyttäjätilillä. Tallenna omat keskeneräiset työt ensin.

Voit kuvailla uuden ominaisuuden tavallisella suomella. Kirjoita mukaan, mitä pelaaja tekee ja mitä seuraa. Alla on esimerkkipyyntö.

> Lisää uimahalliin ajastettu uinti. Yksi kierros on matka altaan päästä toiseen ja takaisin. Näytä kierrosaika ja säilytä kaupungin paras tulos tallennuksessa. Tee muutos Rosvokaupunki-projektiin. Noudata AGENTS.md:tä, testaa kierros ja keskeytys ja näytä pelikuva.

## Mitä agentti tekee

1. Avaa `AGENTS.md` ja `rosvo-feature`. Valitse muut taidot tehtävän perusteella. Jos read_skill ei ole käytössä, samat ohjeet löytyvät kansiosta `docs/skills`.
2. Tutki muuttuvat tiedostot. Kirjaa hyväksymisehdot ja tee palautuskopio tehtaan komennolla. Säilytä toimivat ominaisuudet ja pelaajan vanha tallennus.
3. Päätä mittakaava, väripaletti, valaistus ja kamerakulma. Käytä olemassa olevaa DESIGN.md:tä. Kokeile tärkein pelaajan toiminto alusta loppuun ja katso siitä oikea pelikuva.
4. Muokkaa src-kansion lähteitä. Lisää uusi moduuli tools/build.cjs:n latausjärjestykseen. Anna tehtaan rakentaa index.html. Älä korvaa alkuperäistä peliä erillisellä prototyypillä.
5. Lisää onnistuneen toiminnon ja virhetilanteen tarkistus. Aja tehtäväkohtaiset testit ja laajassa muutoksessa `.\factory.cmd all`. Tutki qa/latest-raportit ja kuvat. Korjaa näkyvä virhe ja toista sama testi. Kerro mitä testattiin ja mitä jäi avoimeksi.

| Taito | Käyttö |
| --- | --- |
| rosvo-feature | Työn aloitus, palautuskopiot ja toteutus |
| rosvo-world | Kaupungit, sisätilat, palvelut, talous ja tallennukset |
| rosvo-motion | Askeleet, uinti, ajaminen, törmäykset ja kamera |
| rosvo-blender | Tarkista yhteys ensin get_objects_summary-työkalulla. Tee hahmot ja nivelmuutokset omassa kokoelmassaan. Vie vain tarkoitetut objektit GLB-muotoon. |
| rosvo-skap | Luo toistettavia 3D-esineitä, tarkista geometria ja katso neljä kuvakulmaa ennen vientiä |
| rosvo-draum | Kokeile uutta pelimekaniikkaa erillisessä experiments-kansiossa. Siirrä toimivaksi osoitettu ratkaisu nykyiseen peliin. |
| rosvo-qa | Tarkista tuore pelikäännös Chromiumissa, vertaa kuvia ja mittaa pelitilaa |

## Kuvallinen työskentely

[Vertailuvideon työkalukokeessa](https://www.youtube.com/watch?v=sgBmn5YU6Jw&t=456s) Qwen käytti Pi-agenttia Pithagoras-ympäristössä, kuvien tulkintaa, selaintyökaluja sekä Skap- ja Draum-komentorivityökaluja. Tämän projektin työnkulussa sama periaate toteutuu Unslothin, Blenderin, paikallisten mallinnustyökalujen ja selaintestien avulla. Ensin kuvaile tavoite, sitten rakenna yksi toimiva osuus, katso tulos ja korjaa havaittu puute. Videon nopeusluvut koskevat tekijän omaa laitteistoa.

Kun pyydät uutta 3D-esinettä, nimeä pelissä näkyvä kohde ja sen käyttötapa. Agentin tulee tarkistaa Blenderin aktiivinen kohtaus ennen muokkausta. Rosvokaupungin pelaaja käyttää actor.glb-mallia. Skap ja Draum löytyvät projektin tools-kansiosta omien käynnistyskomentojensa kautta.

## Uusien ominaisuuksien testit

| Komento | Tarkistettava tulos |
| --- | --- |
| `.\factory.cmd civic` | Uinti, koulutehtävä, palvelut, kiinnioton rajat, tuomion lataus ja vapautuminen |
| `.\factory.cmd journey` | Kaikki kahdeksan kaupunkia, palveluovet ja ikkunoiden korkeus maasta |
| `.\factory.cmd lights` | Hidas kosketus, kaatuminen, esteen poistuminen ja paluu kaupunkiin |
| `.\factory.cmd details` | Kuvasto qa/latest/details.html ja katutason lähikuvat |
| `.\factory.cmd journal` | Työt, opastus, palkkiot, ilmapartio ja varmuuskopiot |
| `.\factory.cmd wardrobe` | Hahmon muokkaus, esikatselu, peruminen ja moottoripyörä |
| `.\factory.cmd plots` | Tonttikauppa, rakentaminen, 24 sijaintia, 60 pohjaa, portaat molempiin suuntiin ja qa/latest/houses.html |
| `.\factory.cmd driving` | Ajoneuvojen pito, kumijäljet, auton ja moottoripyörän kestävyys myös vanhasta tallennuksesta |
| `.\factory.cmd market` | Lähikaupan ovi, myymälä, kassa, ostoskori ja eväät, saldon tarkistus sekä kauppa kaikissa kahdeksassa kaupungissa |
| `.\factory.cmd apps` | Puhelimen toisen sivun 14 sovellusta ja tallennuksen säilyminen |
| `.\factory.cmd radio` | Kymmenen kanavaa, 50 kappaletta, paikalliset MP3:t, tuonti ja toisto ajon aikana |
| `.\factory.cmd phone` | Puhelin, muistio, laskin, lompakko, palvelut, Galleria, Mun Tube ja kuvan säilyminen sivun latauksessa |
| `.\factory.cmd arcade` | Puhekuplat, kolme minipeliä ja ennätysten säilyminen |
| `.\factory.cmd pocket` | U → Uudet 15, sovellukset, puistohavainnot, bussimatka, kuitit, studiot, kuvaukset, pienoisohjelmat, pelit, tallennus ja ajastimien pysäytys |
| `.\factory.cmd parks` | 100 eri 3D-mallia, 10 puistoa, 8 kaupunkia, korkeudet, kulkureitit, nopea vierailu, opastus ja kuvasto qa/latest/parks.html |
| `.\factory.cmd studio` | Kotistudion ostot, värit, kerros ja palkka, riidan sovinto, pelin poliisille ilmoittaminen ja palautus |
| `.\factory.cmd fans` | Fanit, tapaaminen, lahjat, tipit, yhteiskuvan julkaisu ja Galleria |
| `.\factory.cmd landmarks` | Kuvausmatkat, kohteen näkyvyys, tallennus, 3 s, eri kohteiden lisäpalkka, tauko, galleria ja tunnin raja |
| `.\factory.cmd stream` | Pelikamera, V-omakuva, oma chat, sanokaa-komento, keinotekoinen mikrofoni, vapaasti aloitettava striimi, tunnin raja ja palkka |
| `.\factory.cmd all` | Kaikki osatestit peräkkäin |

Pelaamiseen riittää koottu HTML. Kehitystyökalut käyttävät tämän koneen Unsloth-asennusta ja rinnakkaista QwenTools-kansiota. Lähdepaketti sisältää projektin, ohjeet ja testikoodin. Se ei sisällä mallipainoja, Blenderiä, Unslothia tai QwenTools-ympäristöä.

