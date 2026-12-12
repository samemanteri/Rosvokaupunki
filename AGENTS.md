# Rosvokaupunki | Unsloth Studio ja Qwen 4

Työkansio on C:\Samuel\Pelit\Rosvokaupunki. Kun käyttäjä pyytää ominaisuutta tai korjausta, toteuta ja testaa se. Vastaa suomeksi, pidä pelin tekstit suomeksi. Pelkkään kysymykseen tai suunnittelupyyntöön vastataan muuttamatta peliä.

## Työskentely joka tehtävässä

1. Lue tämä ohje sekä Unslothin read_skill-työkalulla rosvo-feature. Lue alta vain tehtävään sopivat muut skillit. Jos työkalua ei ole tarjolla, vastaavat ohjeet ovat docs/skills/-kansiossa. Tutki nykyiset lähteet ja tasks/ ennen muokkausta. Älä oleta, että vanha keskustelu vastaa tämänhetkistä koodia.
2. Kuvaa yksi näkyvä onnistuminen ja yksi virhetilanne. Käynnistä uusi työ komennolla .\factory.cmd start lyhyt-tunnus. Käytä pieniä englannin aakkosia, numeroita ja yhdysmerkkejä. Täytä tasks/lyhyt-tunnus/TASK.md ja merkitse siihen palautuskopio. Jatkettaessa käytä samaa tehtävää ja aja .\factory.cmd backup. Älä korvaa käyttäjän tai toisen agentin uudempia tiedostoja.
3. Tarkista lähtötilanne .\factory.cmd check ja .\factory.cmd test. Tutki poikkeamat ennen jatkoa. Kopioi tarvittavat qa/latest-kuvat tehtävän before-kansioon. Suunnittele ulkoasu, kamera, mittakaava, väripaletti ja tarvittavat mallit ennen työkaluesimerkkien lukemista. Käytä DESIGN.md:tä tyyliohjeena.
4. Muokkaa vain kyseiseen tehtävään liittyviä lähteitä. Toteuta kokonainen polku pelaajan syötteestä pelitilaan, kuvaan, käyttöliittymään, tallennukseen ja palautumiseen. Huomioi tauko, fokuksen menetys, reunatapaukset ja resurssien vapautus.
5. Lisää hyväksymisehtoa mittaava testi. Aja .\factory.cmd test ja tarvittavat lisätestit. Laajassa muutoksessa aja .\factory.cmd all. Tarkasta raportin päiväys, poistumiskoodi ja kuvat. Korjaa löydökset ja testaa uudelleen. Tallenna olennaiset kuvat ja tulokset tasks/<tunnus>/after/. Päivitä TASK.md.
6. Kerro mitä voi nyt tehdä, miten toiminto käynnistyy, mitkä testit ajoit ja mitä jäi todentamatta. Älä kuittaa vaatimusta valmiiksi pelkän syntaksitarkistuksen perusteella.

## Muokkaa lähteitä

index.html on automaattisesti koottu itsenäinen peli. Älä muokkaa sitä suoraan tai lue sitä mallin kontekstiin. Sama koskee assets.js:n base64-dataa, src/vendor/-kirjastoja ja suuria src/maps/*.json-tiedostoja. _check.js, qa_slice*.txt ja qa_bl_*.py ovat aiemman version apuaineistoa. Lue rajatut koodialueet funktioiden nimien perusteella.

| Polku | Vastuu |
| --- | --- |
| src/shell.html | HUD, suomenkieliset ohjeet, valikot, CSS. Säilytä scripts-kommentti. |
| src/core.js | Three.js r128, kamera, valaistus, koordinaatit, törmäysruudukko ja yhteinen tila |
| src/pocket.js | Uudet 15, Luontokirja, Bussi, studiot ja tulot, pelit, omat väriteemat ja muut kolmannen sivun sovellukset |
| src/parks.js | 100 puistomallia, sijoittelu, istutukset, polut, puhelimen puistovalikko ja opastus |
| src/terrain.js | Korkeus, tieverkko, tarkka lähitekstuuri, minikartta |
| src/city.js | Rakennukset, materiaalit, puusto ja katuvalojen instanssit |
| src/shop-data.js ja src/storefront.js | OSM-liikenimet, ikkunoiden paikat, kivijalat, kyltit ja markiisit |
| src/details.js | Näyteikkunat, oven yksityiskohdat, pysäkit, katukalusteet ja valotolppien osat |
| src/streetlights.js | Valotolpan törmäys, kaatuminen, valon sammutus ja palautus |
| src/civic.js | Neljä palvelua, uiminen, koulutehtävä, kiinniotto ja vapautuminen |
| src/actors.js ja art/actor.py | Blender-hahmon nivelhierarkia, askelratkaisu, ajoneuvot |
| src/interior.js | Sisäänkäynnit, huoneet, kalusteet ja poistuminen |
| src/targets.js | Kuvitteellisten pankkien ja automaattien sijoittelu, pankkisali, B-opastus, toimintovihjeet ja karttamerkit |
| src/floorplan.js | Tonttitalon todellinen pohjakoko, kalustus, portaat, välikatto, jalkakontakti, kameran esteet ja sisäkartta |
| src/plots.js ja src/houses.js | Tonttien paikat, ostot, rakentaminen, esikatselu, 3D-talot ja K-valikon mallisto |
| src/garage.js | K-valikko, kodit, ostot, ajoneuvon kutsu, maalaus ja omistusten validointi |
| src/bike.js | Moottoripyörän geometria, kuljettajan asento ja värjättävät osat |
| src/motion.js | Liike, törmäykset, E, R, saalis, liikenne, takaa-ajo ja kamera |
| src/travel.js | Kaupungin lataus, paikkahaku, tallennus, palautus, resurssien vapautus |
| src/studio.js | Kotikone, rakentaminen, 3D-varustelu ja studiolisä |
| src/disputes.js | Riita, puhekupla, sovinto ja ilmoitus pelin poliisille |
| src/camera.js | Etsin G, omakuva V, zoom, striimi, lupa ja paikallinen äänitaso |
| src/audience.js | 12 NPC-katsojaa, vuoropuhelut, aiheet, nimellä puhuttelu ja chatin historia |
| src/gallery.js | IndexedDB, kuvat, Galleria, kuvatekstit sekä pelinsisäinen Mun Tube |
| src/career.js | Yhdentoista työn ehdot ja rastit, palkkiot, keräily, saavutukset ja tallennuksen book-kentän validointi |
| src/speech.js | V jalan, Enter, paikalliset vastaukset, puhekuplan sijoittaminen 3D-hahmon päälle |
| src/arcade.js | Kotikone O, puhelimen Pelit, kolme minipeliä ja yhteiset ennätykset |
| src/phone.js | U-puhelin, sovellukset, paluu peliin, laskin, muistio, lompakko ja palvelut |
| src/wardrobe.js | Y, hahmon 3D-esikatselu, cleanLook, omat värit, hiukset ja asusteet. Käytä erillistä geometriaa pelaajalle, kokeilulle ja ajajalle. |
| src/journal.js | J-päiväkirja, N-kartta, omistukset, asetukset sekä varmuuskopion vienti ja vahvistettu tuonti |
| src/atmosphere.js | Sää, valaistus, peliäänet, ajovalot, pelikuva, lisänäppäimet ja tilannevihjeet |
| src/patrol.js | Pelin kuvitteellinen ilmapartio, pelaajan oikean käden pulssipistooli (I), ilmaan piirtyvä pulssi, seuranta ja pakkolasku |
| src/main.js | Näppäimet, kartta, HUD, käynnistys ja pelisilmukka |
| tools/build.cjs | Lähteiden suoritusjärjestys. Lisää uudet skriptit parts-listaan ennen main-tiedostoa. |

Skriptit jakavat selaimen globaalin nimiavaruuden. Tarkista nimiristiriidat ja latausjärjestys. Pelin tulee toimia myös avaamalla index.html suoraan ilman palvelinta. Pidä paketissa kaikki kahdeksan keskustaa ja paikalliset kirjastot.

## Valitse taidot ja työkalut

- Ohjaus, fysiikka, maaston korkeus, jalat ja ajaminen → rosvo-motion. Maailmassa x on itä, y pohjoinen. Three.js-sijainti on (x, korkeus, −y). Yksi yksikkö on metri. heading 0 osoittaa pohjoiseen. Simulaatio etenee 1/90 sekunnin askelin. Käytä height(x,y) ulkona ja floorY(x,y) pelaajalle. Älä lisää erillistä litteää tien pintaa.
- Meshit ja nivelpisteet → rosvo-blender. Käytä Blender MCP:tä tai eristettyä Blender-taustaprosessia. Säilytä käyttäjän avoin kohtaus. Pelaaja ja sivuhahmot käyttävät assets/actor.glb:tä. Esimerkiksi player.glb:n muokkaaminen ei muuta nykyistä pelaajaa. Ajoneuvot tehdään vehicle-funktiossa.
- Kaupunki, sisätilat, tallennukset → rosvo-world. Säilytä vanhat tallennukset ja nollan euron saldo. Tue hylättyä verkkopyyntöä, peruuttamista ja palautusta sisälle. Älä lähetä hakusanoja automaattisesti kirjoitettaessa.
- Ryöstöt, ostokset, kodit ja ajoneuvot → rosvo-world, rosvo-motion ja rosvo-qa. Säilytä tallennuksen property.homes, property.vehicles ja property.crowbar. Pankki ja automaatti vaativat ostetun sorkkaraudan. Käytä missingCrowbar-funktiota sekä toimintovihjeessä että R-toiminnossa. Tarkista maksukyky ja omistus myös ostohetkellä. Pidä rahamuutos ja sitä vastaava omistus tai odotusaika samassa saveGame-kutsussa. Kun muutat ajoneuvoa, tarkista myös hull, intersectsCar, placeCar, palautus ja värjättävät panels-osat. Pidä pankit ja automaatit pelin kuvitteellisina kohteina.
- Parametrinen 3D-rekvisiitta → rosvo-skap. Uuden pelimekaniikan erillinen prototyyppi → rosvo-draum. Näiden komentorivit ovat tools-kansiossa. Älä alusta Draumia projektin juureen tai vaihda pelimoottoria sivuvaikutuksena.
- Kaikki muutokset → rosvo-qa. Testaa toiminta oikealla syötteellä ja tarkasta lopputulos myös kuvasta.

## Tontit ja talot

- Lue src/plots.js ja src/houses.js. Pelitallennuksen property.plots sisältää vain koordinaatit lat ja lon, negatiivisen tonttitunnuksen id ja mallinumeron model. Tyhjän tontin model on null. Myös numero 0 on kelvollinen malli. Älä numeroi tontteja tai malleja uudelleen. restorePlots palauttaa rakennetut talot myös property.homes-luetteloon.
- placeLots luo myyntikyltit ja ostetut talot restoreStreetlights-kutsun jälkeen ennen pelaajan ja liikenteen sijoittamista. Tarkista julkisivun suunta, sokkelin korkeus, kuistin esteet, oven saavutettavuus ja paluu. Kadunvarsien todelliset rakennuspohjat eivät muutu. Tontit toimivat vain mukana tulevissa kaupungeissa.
- Käytä samaa houseModel-funktiota esikatseluun ja maailmaan. Huolehdi disposeCatalogue-kutsusta poistuessa. Tarkista ennen veloitusta saldo, omistus, rakennuspaikka ja valitun mallin tunnus. Tallenna rahamuutos ja koti kerralla. Tarkista sekä rakentamaton että valmis tontti uudelleenlatauksella ja kaupungin vaihdolla.

- Tonttitalon sisätilaan käytetään furnishPlan-funktiota. Sido ulko- ja sisämitat samaan plan-tietueeseen ja jätä leveydestä ja syvyydestä seinille 0,13 m kummallakin reunalla. Pidä etuoven ja molempien lepotasanteiden kulkualueet vapaina. Tallennuksen storey on 1 tai 2. Portaissa korkeus lasketaan sijainnista. Älä salli uloskäyntiä yläkerrasta. Päivitä samalla jalkojen asettelu, välipohja, kaiteen törmäys ja kamera. tools/floorplan.cjs tarkistaa jokaisen mallin osana plots-testiä.

## Palvelut ja katutaso

- Luo kohteet mount-funktiossa vasta ovien ja aloituspaikan jälkeen. Pidä järjestys placeTargets, placeCivic, streetFronts, streetExtras, restoreStreetlights. Säilytä ostetut kodit. Valitse palveluille saavutettavat ovet ja rajaa ne talon oston ja saaliin ulkopuolelle.
- Kun lisäät palvelun, tarkista N-kartan kerros ja pikavalinta, getActions, F, sisätila, tallennus ja paluu. Poliisin kiinniotto ja vapaaehtoinen antautuminen käyttävät samaa arrest-funktiota. Käytä tähtimäärää kiinniottohetkellä. Kolmella tähdellä seuraa sakko. Neljällä tai viidellä seuraa myös vankila. Tarkista ettei tuomiota voi katkaista matkustusvalikolla tai latauksella.
- Laske jokaisen ikkunan alareuna streetProfile-funktion paikallisesta huipusta. Ikkuna ei saa osua maahan tai oveen. Liiketiedot ovat vain somistusta. Älä kytke OSM-nimiä pelin toimintoihin. Karttojen päivitys käyttää tools/maps.py- ja tools/import-shops.cjs-tiedostoja. Tavallinen build toimii ilman karttojen uusimista.
- Lisää pysyvä muutos readBook-funktion oletuksiin. Katuvalojen book.brokenLights sisältää kaupungin ja paikan yksilöivän tunnisteen sekä kaatumiskulman. Käytä samaa kulmaa kaikissa osissa ja poista käytöstä vain kaatuneen tolpan este.

## Keskustelu ja minipelit

- Puhekuplat käyttävät paikallista simulaatioaikaa. Anna V:n ohjata ajovaloja ajoneuvossa. Enter avaa ja sulkee puhekentän. Näytä pelaajan teksti textContent-ominaisuudella. Älä tallenna puhetta. Tarkista kamera, esteet, keskustelun päättyminen ja kaupunginvaihto.
- Minipelit toimivat tietokoneessa ja puhelimessa samasta arcadeMenu-funktiosta. Älä käynnistä pelimaailman simulaatiota minipelin aikana. Vapauta ajastimet, animaatiokutsut ja näppäinkäsittelijät stopArcade-kutsussa. Tallenna vain tarkistetut ennätykset book.arcade-kenttään. Käytä computerReady-tarkistusta etäisyydelle, kerrokselle ja omistukselle. Aja arcade, phone ja plots. Viimeinen tarkistaa tietokoneen paikan jokaisessa 60 mallissa sekä tietokoneella saadun tuloksen puhelimessa.

## Lähikauppa

- src/market.js käyttää omaa market-ovea ja L-merkkiä. Sijoita kauppa vasta muiden kohteiden ja tonttien jälkeen. Suojaa omistetut talot ja vanhan tallennuksen ovi. Muista getActions, robTarget, buyHouse, huoneen törmäykset, opastus ja sisäkartta.
- K-valikon ja lähikaupan T-kassan tulee avata sama marketPage. Ostoskori on tilapäinen. Tarkista saldo ja tuotteiden enimmäismäärät maksun yhteydessä. book.market säilyttää maksetut tuotteet ja vaikutusten jäljellä olevan ajan. Aja .\factory.cmd market ja tarkasta kassan kuva sekä tallennus kaikissa kahdeksassa kaupungissa.

## Ajoneuvojen ja puhelimen jatkokehitys

- Pidä 1/90 sekunnin laskenta motion.js:ssä. src/driving.js vastaa pidosta, dynaamisesta jälkigeometriasta ja rengassavusta. Sekä autot että moottoripyörät kestävät aina kolarit. Alusta omat, lainatut ja muut ajoneuvot sekä vanhojen tallennusten property.wear vahingoittumattomiksi newRideCondition-funktiolla. Säilytä törmäysvaste, jarrutus ja luisto. Testaa molempien ajoneuvojen luisto, jarrutus ja törmäys komennolla .\factory.cmd driving.
- U avaa ensimmäisen sivun. src/apps.js sisältää 14 erillistä sovellusta toisella sivulla. Säilytä sovelluksen paluureitti ja vapauta sekuntikellon ajastin endPhoneApp-kutsulla. Tarkista book.apps lukemalla readApps. Muistilistat ovat tekstiä. Aja .\factory.cmd apps ja .\factory.cmd phone.
- src/tube-chat.js säilyttää 80 viestiä keskustelua kohti vain muistissa. Kutsu closeTubeChat aina sivun vaihtuessa. Käytä audienceAnswers-funktiota sekä striimissä että kanavalla. src/tube-feed.js käsittelee 12 hahmon julkaisut. Käytä vain tunnisteita book.tube-tallennuksessa. Pelaajan kuvat kuuluvat erilliseen IndexedDB-tietokantaan. Luo src/tube-photos.js tarvittaessa eristetyllä tools/tube-photos.cjs-ajolla ja tarkasta tube-contact.png ennen uudelleenrakennusta. Älä käytä yksityisiä pelaajakuvia.
- src/radio.js käyttää yhtä Audio-elementtiä ja kirjastoa src/radio-data.js. Säilytä musiikin oma äänenvoimakkuus, käyttäjän aloittama toisto, näppäimet 8, 9 ja 0 sekä erillinen IndexedDB-tallennus. Pidä music/ ja Radio.html jakelussa. Radio-soittimen käyttö ja testaus ei kuluta tilikrediittejä. Älä luo tai lataa kappaleita automaattisesti. Aja .\factory.cmd radio ja testaa koko toimitus verkkoyhteys suljettuna. Suno-linkit vaativat verkkoyhteyden.

## Puhelin

- Pidä sivut erillään. Koti sisältää 20 sovellusta, Lisää sovelluksia 14 ja Uudet 15 on kolmas sivu. Rekisteröi kolmannen sivun kuvake, vakaa tunniste ja näkymä src/pocket.js-tiedoston pocketApps-taulukossa. Käytä phone.js-tiedoston yhteisiä siirtymiä. Säilytä sovelluksen paluusivu myös sivujen välisissä siirtymissä.
- Lue kolmannen sivun tallennus readPocket-funktiolla. Säilytä vanhat tallennukset ja rajaa taulukot ja syötteet. Kirjaa lähetys recordShow-kutsulla vain palkanmaksun yhteydessä. Luontokirjassa fieldVisible tarkistaa kulun kohteen reunaan asti. Bussi saa veloittaa vain vapaan ja sallitun siirtymän. Käytä avustetussa matkassa samaa maastoa ja liiketilan nollausta kuin pelissä.
- Vapauta puhelimen ajastimet endPhoneApp-kutsulla myös suljettaessa ja sovellusta vaihdettaessa. Aja .\factory.cmd pocket, .\factory.cmd apps ja .\factory.cmd phone. Tarkista pieni näkymä, tallennus ja paluu, pelit, äänet ja rahan riittävyys. Raportti on qa/latest/pocket.json.

- Pikanäppäin U sekä HUDin puhelinkuvake kutsuvat openPhone-funktiota. Peli pysähtyy. Sisäinen sovellus avautuu samalla tauolla. Avaa pelin valikko phoneLaunch-kutsulla ja käytä olemassa olevia toimintoja. Paluu tapahtuu Puhelin-painikkeesta. Älä ohita ostoehtoja tai vankilan lukitusta. resume siivoaa myös puhelimen, sovituskopin ja taloesikatselun.
- Tallenna muistiinpanot book.memo-kenttään enintään 1 200 merkin merkkijonona. Käytä tekstikentän value-ominaisuutta. Puhelimen pikavalinnan pitää sallia U-kirjaimen kirjoittaminen tekstikenttään. Kamera ja G avaavat saman etsimen. Laukaisin tai P tallentaa kuvan Galleriaan. Lataa PNG vie tiedoston vain pelaajan valitessa viennin. Muistio ja sijainnit ovat pelin omia tietoja.

## Puistot

- src/parks.js sisältää 10 teemaa ja 100 mallia. Käytä samaa parkModel-geometriaa kaupungissa ja kuvastossa. Puistot ja luonnon yksityiskohdat ovat lavastusta. Nimet ja muodot ovat omia, sijainnit laskennallisia. Erota ne todellisista nähtävyyksistä ja vanhasta sadan katuyksityiskohdan luettelosta.
- plantParks ajetaan tonttien ja kaupan sijoituksen jälkeen. Käytä erillistä prng-siemenlukua, height-funktiota ja suurille malleille indexBlock-esteitä. Jätä autotiet, vesialueet, ovet ja tontit vapaiksi. Älä vapauta kaupunkien kesken jaettua geometriaa kaupunkia vaihdettaessa. Käytä appRoute-opastusta.
- Aja .\factory.cmd parks ja tarkista qa/latest/parks.json, parks.html, park-path.png, park-meadow.png ja park-art.png. Jokaisessa kahdeksassa kaupungissa pitää olla kaikki 100 muodoltaan erilaista mallia. Toistot ja värivaihtoehdot eivät kuulu lukuun. Suorita lisäksi test, physics, phone ja journey, jos muutat sijoitusta tai liikkumista.

## Striimaamo ja riidat

- Lue src/studio.js, src/arcade.js ja src/interior.js. Kalusteet ankkuroidaan roomScene.userData.computer-tietoihin. Huomioi pc.front, pc.scale ja pc.up. Käytä computerReady-tarkistusta, jotta kerros ja etäisyys täsmäävät. Muuta vain book.decor[nickKey(h)]-tietueen asianomaisia kenttiä ja säilytä kodin nimi ja seinäväri.
- K rakentaa vaiheissa omassa kodissa. O avaa tietokoneen. 6 aloittaa tai jatkaa lähetystä työpisteen luona. Viisi sekuntia omakuvaa antaa 40, 80 tai 120 € tason mukaan. Vain korkein lisä maksetaan. Varmista 30 sekunnin vähimmäiskesto ja 3 600 sekunnin raja. Käytä finishWork-funktiota vain kerran.
- Kadulla 1 aloittaa sanallisen riidan vieressä olevan ohikulkijan kanssa. Riita toimii vain puhekuplilla. Koulussa 1 kuuluu tehtävälle. Puhelimessa U → Palvelut ja kadulla V tai 7 ratkaisevat riidan. Käytä listenerNear- ja clearReach-tarkistuksia. Jätä disputeActor muistimuuttujaksi. Tallenna book.dispute-tiedot, palauta hahmo resumeDispute-funktiolla ja tarkista sovitut sekä ilmoitetut riidat latauksen jälkeen. Ilmoitukset ovat pelin sisäisiä.
- Aja .\factory.cmd studio. Tarkista qa/latest/studio.json ja kuvat studio.png, studio-live.png, studio-upper.png, dispute.png ja police-report.png. Kun muutat yhteisiä toimintoja, aja myös civic, arcade, fans ja stream.

## Fanit ja lahjoitukset

- src/fans.js käyttää src/audience.js:n regulars-henkilöitä. Kaksi fania alussa ja kaksi per loppuun tehty striimi. Kutsu vain ulkona jalan vapaaseen paikkaan. Säilytä yksi vieras per tunniste ja kaupunki. Testaa kutsu, tapaaminen ja puhekupla.
- Näppäin 4 pyytää rahaa lähimmältä fanilta tai ohikulkijalta. Noudatetaan tallennettuja cooldowns.gift- ja gift:-aikoja. 5 ottaa kuvan kahden hahmon väliaikaisista kopioista. Säilytä alkuperäiset hahmot ja niiden liike. Gallerian metatiedon fan on nimi. Julkaisu Mun Tubeen on aina pelaajan oma valinta.
- Striimin tipCount palautetaan rajattuna aktiiviseen lähetysaikaan. Chat näyttää tipit heti. finishWork maksaa ne kerran muun palkan yhteydessä. Säilytä vanhat tallennukset. Aja .\factory.cmd fans, .\factory.cmd landmarks, .\factory.cmd stream, .\factory.cmd phone ja .\factory.cmd driving. Tarkista erityisesti fan-photo.png sekä fan-photo-small.png.

## Kamera ja Striimaaminen

- Kuvausmatkoissa src/landmarks.js hallitsee valikkoa, kameran rajausta ja bonuslaskuria. src/scenery.js rakentaa yhden erillisen Three.js-näkymän. Pidä alkuperäinen world, level, player sekä kaupungin kamera ennallaan. Vapauta myös varjokartta vaihdettaessa. Älä tallenna geometriaa.
- Lisää kohteelle pysyvä id, kuva, suomenkielinen nimi, maa, tunnistamiseen tarvittavat y-rajat ja puolileveys sekä katsojan kommentti. Kirjaa lähde tiedostoon docs/Nahtavyydet.md. Aja muutoksen jälkeen ensin .\factory.cmd build, sitten node tools/sight-previews.cjs ja uudelleen .\factory.cmd build. Esikatselut syntyvät suoraan 3D-näkymistä. Älä avaa koko src/sight-previews.js-tiedostoa mallin kontekstiin.
- book.work.sights sisältää vain ansaitut tunnisteet. Suodata vanha tallennus validSights-funktiolla. Säilytä kolmen aktiivisen sekunnin yhtäjaksoinen rajaus ja yksi lisä per kohde per lähetys. Vain finishWork kasvattaa rahaa. P-kuva menee galleriaan kohteen nimellä. Aja .\factory.cmd landmarks sekä stream ja tarkista landmarks.png, sight-live.png ja sight-small.png.

- G avaa ja sulkee pelin etsimen jalan sekä ajoneuvossa. Esc sulkee etsimen ennen taukovalikon avaamista. V vaihtaa hahmon kasvoihin vain kamerassa jalan. Säilytä V:n muut toiminnot ja F:n äänimerkki ajoneuvossa. Etsin näyttää pelin 3D-näkymän. Laitekameraa ei tarvita.
- Striimaaminen on työnumero 10 ilman rasteja. planWork palauttaa sille tyhjän taulukon. Älä oleta, että käynnissä oleva työ tarkoittaa olemassa olevaa activeStop-pistettä. Työn voi aloittaa myös sisältä. book.work.onAir on aktiivisten sekuntien kokonaismäärä. Muunna kahden rastin tallennuksesta ensin jo suoritettu viisi sekuntia. G tai valikko pysäyttää lähetyksen. Aikaraja on 3 600 sekuntia ja palkan saa lopettamalla aikaisintaan 30 sekunnin kohdalla. Käytä endStream- ja finishWork-funktioita. Tallenna palkka, XP, katsojat ja päättynyt työ samassa päivityksessä.
- Avaa mikki vain nimenomaisesta painikkeesta. Pyydä audio ilman videota. Käytä paikallista Web Audio -mittausta. Vapauta kaikki raidat ja solmut myös piilotuksessa, myöhäisessä luvassa, virheessä ja lopetuksessa. Älä lähetä tai tallenna ääntä tai chattia. Kirjoittaminen estää ohjausnäppäimet. Aseta pelaajan syöte textContent-ominaisuudella. Testaa vain eristetyssä selaimessa synteettisellä äänellä.
- Pidä alkuperäinen kuva ja esikatselu omissa IndexedDB-tauluissaan saman transaktion sisällä, erillään pelitallennuksesta. Mun Tube on pelin oma kuvakanava. Julkaisu on kuvan metatieto ja poistaminen kanavalta säilyttää kuvan. Jos tila on estetty, merkitse kuva istuntokohtaiseksi. Vapauta väliaikaiset URL-osoitteet katselun päättyessä.
- Aja landmarks, stream, phone, journal ja journey sekä tarkista jakelutiedosto. Tarkista erityisesti selfie.png, stream.png, gallery.png, tube-post.png sekä 20 toimintoa puhelimen ensimmäisellä ja 14 toisella sivulla. Tarkista myös ”onko kiva päivä” ja nimellä osoitettu koulukysymys. Säilytä yli 5 000 sanaa keskustelua ja yksilölliset keskusteluparit. Kun viesti on esimerkiksi ”sanokaa 67”, kukin vakiohahmo vastaa kerran. Vastaukset etenevät lähetyskellolla. Sulkeminen tyhjentää jonon. Tallenna vain chatIndex ja lukuarvot, älä viestejä.

## Päiväkirja ja tallennus

Lisää pysyvä kenttä readBook-funktion oletuksiin ja tarkista vanha v2-tallennus. Säilytä myös sorkkarauta, nollasaldo, kassakaappi, suoritukset ja keräilymerkit. Työn peruspalkka on contracts-rivin kolmas arvo. Lisää striimiin ansaitut kohdelisät, studiolisä ja tipit. Kirjaa palkka ja työn päättyminen samalla tallennuksella. Käytä 1/90 s simulaatioaskelta, jotta tauko pysäyttää työn ajan ja kopterin vaiheet. Jätä geometria ja Three.js-viitteet tallennuksen ulkopuolelle. Katso ominaisuudet tiedostosta PÄIVITYKSET.md.

## Tehtaan komennot Windowsissa

Aja komennot projektin juuresta Unslothin komentotyökalulla. Älä käytä järjestelmästä sattumalta löytyvää Node-versiota. factory.cmd käyttää Unslothin Nodea.

- .\factory.cmd build kokoaa index.html:n ja tarkistaa resurssit. Jos käännös ilmoittaa ulkopuolisesta muutoksesta, säilytä vanha HTML ja vertaa sitä lähteisiin ennen yhdistämistä. Älä ohita suojausta poistamalla tiivistettä.
- .\factory.cmd pack actor päivittää assets/actor.glb:n molempiin paketteihin. Anna vain muuttuneiden tiedostojen perusnimet. Uusi malli tarvitsee myös käyttökohdan ja testin.
- .\factory.cmd check vertaa lähteitä ja pakettia. .\factory.cmd test rakentaa ja pelaa Helsingissä. .\factory.cmd physics mittaa rinteet, askeleet ja ajamisen. .\factory.cmd journey käy kaikki kaupungit, sisätilan ja tallennuksen läpi. .\factory.cmd controls testaa ohjaussuunnat, jarrutuksen ja hiiren oikeilla syötteillä. .\factory.cmd economy testaa ryöstöt, ostot, värit, kaksipyöräisen ja kotiinpaluun. .\factory.cmd journal testaa kartan, kaikki keikat, tallennusten siirron ja kopterin pakkolaskun. .\factory.cmd lights testaa tolppien törmäykset ja palautuksen. .\factory.cmd details tuottaa kuvallisen luettelon qa/latest/details.html ja lähikuvat. .\factory.cmd civic käy kaikissa palveluissa ja testaa kiinnioton kolmella, neljällä ja viidellä tähdellä. .\factory.cmd wardrobe testaa ulkoasun esikatselun, peruuttamisen, tallennuksen, matkustamisen ja ajajan. .\factory.cmd plots testaa tontin oston, malliston, rakentamisen ja kotiinpaluun sekä kokoaa qa/latest/houses.html-tiedoston. .\factory.cmd phone testaa puhelimen sovellukset, muistiinpanon, laskimen ja latauksen. .\factory.cmd arcade testaa keskustelun, kolmen minipelin ohjauksen ja ennätysten pysyvyyden. .\factory.cmd stream testaa kameran, striimin tauot, latauksen ja palkan. .\factory.cmd all ajaa työkalun tools/factory.cjs kaikki osatestit.
- qa/latest päivittyy joka ajolla. Älä käynnistä päällekkäisiä testejä. Anna all-komennolle useita minuutteja. Jos komentotyökalu katkaisee pitkän ajon, aja osatestit yksitellen. Testit eivät arvioi varsinaisen näytönohjaimen suorituskykyä.
- Tarkista toimitettava peli tarvittaessa erikseen ajamalla Unslothin Nodella tools/standalone.cjs polku/peliin.html. Aja ensin .\factory.cmd details, .\factory.cmd plots ja .\factory.cmd parks. Testi avaa pelin tiedostona verkko estettynä ja tarkistaa myös kuvaston. Tuloksena on qa/latest/offline.json.
- Palautuskopiot ovat .factory/backups/-kansiossa. Ne kattavat pelin lähteet, art/-kansion, työkalut ja ydintiedostot. Tee erillinen kopio muista muutettavista tiedostoista. Älä tyhjennä selaimen käyttäjätallennuksia testien vuoksi.

