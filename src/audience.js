// A pair is a short thread. The second speaker is another regular in this local channel.
// Display as text only. Local memory and optional loopback inference live in npc-memory.js.
const regulars = [
  [
    'Sini',
    'Katukuvaaja',
    '#93efd1',
    '📷',
    'kuva|kamer|zoom|galleria|valoku|maisem',
    'Mä etsin aina valoa. Kultainen ilta on mun suosikki.',
    'Käännä kameraa pikkuisen ja ota kuva P:llä. Katson mielelläni maisemia!',
  ],
  [
    'Roni',
    'Moottoripyöräilijä',
    '#ffc285',
    '🏍',
    'mopo|auto|ajel|prätk|pyör|ajaa|väri',
    'Mulla on heikkous oransseihin prätkiin ja mutkaisiin pikkuteihin.',
    'Ottaisin tänään pyörän. Tallissa voi muuten vaihtaa sen väriä!',
  ],
  [
    'Minttu',
    'Kotileipuri',
    '#ffafdc',
    '🥐',
    'pull|ruo|syö|pizza|herk|kahvi|leipo|nälkä',
    'Mun erikoisuus on korvapuusti, joka ei mahdu lautaselle.',
    'Pistäisin uuniin jotain hyvää. Ootko enemmän suolaisen vai makean ystävä?',
  ],
  [
    'Leevi',
    'Ennätysjahtaaja',
    '#b6c8ff',
    '🎮',
    'pel|ennäty|voitt|pist[eä]|kattolo|muisti',
    'Pelaan Kattoloikkaa odottaessa. Välillä menee bussi ohi.',
    'Kokeile puhelimesta Pelit. Sama ennätys näkyy kotikoneellakin.',
  ],
  [
    'Aava',
    'Lintubongari',
    '#c4f6a0',
    '🐦',
    'luon|lintu|linn[ut]|puisto|metsä|puut|eläin',
    'Kuuntelen lintuja aamulla. Taskussa on aina kiikarit ja varasukat.',
    'Mä äänestän pientä kävelyä vihreissä kortteleissa. Näkyykö isoja puita?',
  ],
  [
    'Miska',
    'Kartanlukija',
    '#ffdc91',
    '🧭',
    'kaupun|mihin|kart|matk|heinola|lahti|helsin|missä',
    'Kerään kaupunkimerkkejä. Mulla on aina kartta väärin päin.',
    'Katso N-karttaa tai puhelimen Matkusta-valikkoa. Mikä on sun lempikaupunki?',
  ],
  [
    'Kajo',
    'Kotistudion miksaaja',
    '#e1b5ff',
    '🎧',
    'ääni|mikki|mikrof|kuulu|musi|biisi|soita',
    'Kerään kaupungin ääniä. Kerran tein biitin rikkinäisestä ovikellosta.',
    'Mikkipainikkeen vieressä näkyy äänitaso. Kokeile sanoa pari sanaa!',
  ],
  [
    'Petra',
    'Sisustaja',
    '#83defd',
    '🪴',
    'sisus|koti|talo|tont|ovi|asunto|portaa|kerros',
    'Piirrän pieniä pohjapiirroksia laskujen taakse. Ikkunoita ei ole koskaan liikaa.',
    'Valitsisin talon, jossa on yläkerta. Katso mallien pohjia Tontit-valikosta.',
  ],
  [
    'Otso',
    'Yöuimari',
    '#85f2ef',
    '🏊',
    'uima|uida|vesi|halli|urheil|sauna|juok|lenk',
    'Paras tapa aloittaa vapaapäivä on uinti ja pitkä aamupala.',
    'Uimahalli löytyy puhelimen Palveluista. Mä käyn siellä mieluiten illalla.',
  ],
  [
    'Hilla',
    'Iltavuorolainen',
    '#ffac9e',
    '🌙',
    'työ|keik|palk|raha|euro|striim|ilta|yö|tien',
    'Teen iltavuoroja, siksi hengailen täällä aina vähän outoihin aikoihin.',
    'Palkka on valmis puolen minuutin kohdalla. Lopeta-painike päättää lähetyksen.',
  ],
  [
    'Liisa',
    'Sarjakuvapiirtäjä',
    '#ffb9cf',
    '🎨',
    'piir|taide|sarjaku|kuvis',
    'Oon Liisa. Piirrän sarjakuvaa pienestä ketusta, joka etsii kadonnutta reppua.',
    'Piirtäisin tästä sarjakuvan! Mitä ekaan ruutuun tulisi?',
  ],
  [
    'Pete',
    'Futisfani',
    '#a1d6ff',
    '⚽',
    'futis|jalkapallo|koulu|l[aä]ksy',
    'Mä oon Pete. Tykkään futiksesta ja pelailen kavereiden kanssa koulun jälkeen.',
    'Koulun jälkeen on parasta päästä hetkeksi kentälle. Pelaatko säkin?',
  ],
].map(([name, bio, color, icon, topic, intro, answer]) => ({
  name,
  bio,
  color,
  icon,
  pattern: new RegExp(topic, 'i'),
  intro,
  answer,
}));
// Authored threads, grouped by the first speaker. Prefix = index of responding character.
const chatStories = [
  `5 Ota joskus samasta kadunkulmasta kuva aamulla ja illalla. Näyttää kuin olisi matkustanut välissä ihan toiseen kaupunkiin.|Tää olisi hieno kuvapari! Mä yritän aina etsiä vanhoista kuvista saman talon uudestaan.
7 Varjot tekee tuosta kadusta vähän kuin mustavalkoisen pianon koskettimet. Onko muutkin nähneet tuollaisia kuvioita?|Mä näen heti maton mun eteiseen. Otan talteen tuon väriyhdistelmän.
6 Kokeilin kerran kuvata iltavaloa vanhalla kameralla. Kotiin päästyä huomasin että olin kuvannut koko ajan videota.|Sait ainakin kaupungin äänet mukaan. Miltä se kuulosti kun katsoit sen jälkeenpäin?
2 Mun paras ruokakuva syntyi kun kaveri meinasi jo syödä mun annoksen. Kuvassa näkyy lähinnä sen hämmästynyt ilme.|Ruoka ehtii aina jäähtyä jos yrittää löytää oikean kulman. Kaveri ymmärsi tehtävän.
1 Pyörä näyttää kuvassa paljon isommalta kun kameran vie lähelle eturengasta. Taustalle kannattaa jättää vähän tilaa.|Otin kerran kuvan noin ja äiti kysyi milloin olin ostanut traktorin.
4 Onpa kiva kun lehtien välistä tulee pieniä valopisteitä. Mikä vuodenaika on teidän mielestä paras kuvata?|Lokakuu kun ensimmäinen kuura tulee ja osa puista pitää vielä värit.
3 Laskin eilen montako kuvaa tarvitsen hyvään otokseen. Vastaus oli yksi enemmän kuin muistikortille mahtui.|Sama tunne kun ennätyksestä puuttuu yksi piste ja pitää lähteä kouluun.
8 Yritin ottaa kuvan veden pinnasta ennen kuin ensimmäinen uimari ehtii rikkoa sen. Arvatkaa miten siinä kävi.|Jos paikalla oli mun uimaporukka niin sulla ei ollut sekuntiakaan aikaa.
9 Otan melkein joka päivä kuvan samalta pysäkiltä. Vuoden lopussa niistä voisi tehdä koko seinän kokoisen kalenterin.|Jättäisin joka kuukaudesta yhden päivän tyhjäksi ja piirtäisin siihen itse jotain kivaa.
5 Jos saisit lähettää täältä yhden kortin tulevaisuuteen, mikä kohta siinä näkyisi? Mä valitsisin tavallisen suojatien.|Laittaisin kadunnimet mukaan. Sadan vuoden päästä joku saattaisi vielä löytää saman kulman.
2 Mulla oli taskussa pieni kertakäyttökamera koko kesän. Kehitetyllä filmillä oli seitsemän kuvaa yhdestä mansikasta.|Toivottavasti sait syödä sen lopuksi. Meillä mansikat katoaa jo ennen ensimmäistä kuvaa.
7 Huomasin että kuvaan aina ikkunoita suoraan edestä. Tänään kokeilin vinoa kulmaa ja sain taivaankin mukaan.|Vanhat ikkunat peilaa pilviä vähän hassusti. Jokainen ruutu näyttää omaa pientä elokuvaa.
6 Yks kuva olisi täydellinen levynkansi jos tuohon jättäisi vasemmalle tyhjää tilaa. Millä nimellä levy menisi myyntiin?|Nimeksi Viimeinen vuoro. Avausraidalla kuuluu miten pyörän kello kilahtaa ja kadun hälinä vaimenee.
4 Pienet yksityiskohdat jää helposti huomaamatta. Kuvailin tunnin puiston yhtä penkkiä ja löysin siitä kolme eri sävyä.|Penkin alla käy välillä varpusia. Niistäkin löytyisi huomattavasti enemmän värejä kuin äkkiä luulisi.
1 Näytin kaverille autosta ottamaani kuvaa ja hän kehui sen takana olevaa taloa. Siinä meni mun mainosura.|Mä olisin kysynyt mitä vanteita siinä autossa oli. Jokaisella on omat tärkeät jutut.
3 Mitä jos kaikki ottaisivat kuvan jostain ihan tavallisesta ja muut yrittäisivät arvata missä se on kuvattu?|Mä olisin mukana! Ensimmäinen vihje saisi olla pelkkä kadun pinnan väri.
8 Kuvasin sateen jälkeen lätäköstä kokonaisen kerrostalon. Kun käänsin kuvan ylösalaisin, näytti kuin talo olisi kellunut.|Minäkin haluan joskus asua kelluvassa talossa. Aamu-uinti alkaisi jo ulkoportailta.
9 Löysin laatikosta kuvan ekasta työpaikastani. Muistin heti miltä siellä tuoksui, vaikka tapahtumasta on jo monta vuotta.|Toivon että joku ottaa tänään kuvan meidän taukohuoneesta ennen kuin se maalataan uusiksi.
5 Kaupungin keskusta näyttää pieneltä jos zoomaa kauas kadun päähän. Lähellä oleva ihminen palauttaa mittasuhteet heti.|Tän takia piirrän mun karttoihin pieniä polkupyöriä. Niistä saa käsityksen korttelin koosta.
7 Mulla on albumi nimeltä Oudot ovet. Siellä on jo punainen ovi, jonka kahva on keskellä ovea.|Kerran näin kaksi ulko-ovea vierekkäin ja molemmissa luki että käytä toista ovea.`,
  `0 Mun ekan pyörän väri oli kuulemma auringonlasku. Mun silmään se oli kyllä ihan tavallinen oranssi.|Otettaisiin siitä kuva juuri ennen pimeää niin nähtäisiin kumpi nimi osuu paremmin.
5 Lähtisin tänään ajamaan ihan ilman suunnitelmaa. Yleensä löydän sillä tavalla jonkun kadun jota en muistanut ollenkaan.|Mä kokeilin kerran kääntyä joka toisesta risteyksestä vasemmalle. Päädyin takaisin oman talon eteen.
2 Kun kahvipaikka on tarpeeksi hyvä, tekee mielellään pienen mutkan matkalla kotiin. Onko muilla tällaista vakiopaikkaa?|Meidän kulman leipomo tunnistaa mut jo siitä että avaan oven liian aikaisin.
3 Mun serkku valitsee aina pelin hitaimman auton ja yrittää päästä sillä ensimmäisenä perille. Arvostan sitkeyttä.|Mä pelaan samalla tyylillä. Jos häviän niin voin aina syyttää autoa.
8 Pysähdyin eilen puistoon venyttelemään ja tajusin että istun satulassa hartiat ihan korvissa. Rentous auttaa kummasti.|Mulla on sama uidessa. Kun muistaa hengittää rauhassa niin matka tuntuu heti lyhyemmältä.
6 Tunnistan meidän naapurin auton siitä että takakontissa kolisee jokin aina samassa kadunkulmassa. Ihan oma tunnusmusiikki.|Laita siihen päälle bussin oven sihahdus ja meillä on jo kokonainen rytmiryhmä.
9 Jos saisin pitää viikon vapaata, lähtisin kiertämään pikkukaupunkeja ja yöpyisin aina siellä missä ilta yllättää.|Kuulostaa hyvältä. Ottaisin yhden ylimääräisen päivän siihen että voi jäädä lempipaikkaan pidemmäksi aikaa.
7 Onko teistä outoa että haluaisin tallin jossa on pieni sohvakin? Siellä voisi sateella istuskella kavereiden kanssa.|Tummanvihreä sohva, lukuvalo ja vanha kartta seinälle. Nyt mäkin haluan sellaisen tallin.
4 Aamulla sain seurata oravan yritystä kuljettaa käpyä tien yli. Se vaihtoi suuntaa varmaan kymmenen kertaa.|Oravalla oli tärkeä toimitus kesken. Se tarkisteli samalla ettei kukaan seurannut sitä kätkölle.
0 Minkä värinen moottoripyörä erottuisi tästä maisemasta parhaiten? Vaihtelen mieltä mintunvihreän ja kirkkaankeltaisen välillä.|Valitsisin keltaisen, sen löytää kuvasta ensimmäisenä myös silloin kun maisema on täynnä muita värejä.
5 Ajoin lapsena polkupyörällä ympyrää kerrostalon ympäri ja kuvittelin jokaisen kierroksen olevan uusi maa. Pitkälle päästiin.|Meillä oli sama leikki! Pihakeinun luona piti aina pysähtyä näyttämään itse tehtyä passia.
2 Parasta retkellä on se hetki kun avaa eväsrasian ja joku on pakannut yllätykseksi ylimääräisen voileivän.|Pakkaan omiin eväisiini välillä yllätyksiä ja ehdin ihan oikeasti unohtaa ne lounaaseen mennessä.
6 Mun kypärässä ropisee sade vähän samalla tavalla kuin mummolan peltikatolla. Jostain syystä siitä tulee aina rauhallinen olo.|Tuossa on ihana ääni. Mulla tulee samanlainen olo, kun kuulen kesällä sadepisaroita teltan katolla.
7 Kaveri maalasi pyöränsä samaan sävyyn kuin talonsa. Nyt se väittää että pyörä kuuluu osaksi pihan sisustusta.|Kyllä mä hyväksyn tämän. Vielä postilaatikko samalla värillä niin kokonaisuus on valmis.
9 Aamuajelulla näin kun koko kortteli heräsi. Yhdessä ikkunassa syttyi valo ja kohta niitä oli jo kymmenen.|Mä olin ehkä yksi niistä ihmisistä. Kahvinkeitin pitää saada päälle ennen kuin muistaa oman nimensä.
4 Kumpi on parempi taukopaikka, varjoisa puisto vai aurinkoinen laituri? Mä ottaisin laiturin jos ei tuule liikaa.|Varjossa näkee paremmin mitä puussa tapahtuu. Laiturin päästä voi taas seurata kalojen liikkeitä.
3 Pienessäkin kaupungissa keksii reittejä vaikka kuinka paljon. Voisiko kokeilla kierrosta jossa ei ajeta samaa katua kahdesti?|Piirsin jo mielessäni reitin. Vaikein osa olisi palata talliin ilman että ylittää omat jäljet.
8 Löysin vanhan pyöräilymittarin ja siellä oli vielä viimeisen retken lukemat. En muistanut että olin polkenut niin pitkään.|Mulla on kaapissa muistoksi ensimmäinen uintimerkki. Matka tuntui silloin vähintään järven levyiseltä.
0 Haluan nähdä miltä sama katu näyttää auton ikkunan korkeudelta. Kuvakulma muuttaa yllättävän paljon tunnelmaa.|Kokeile kiertää pelikameraa hiirellä auton ympärillä. Saatat löytää ihan uuden puolen siitä autosta.
5 Välillä paras kohta matkasta on se kun huomaa tutun tienviitan ja tietää olevansa melkein kotona.|Ehdottomasti. Mä tunnistan kotikulmat jo siitä miten katu kaartuu juuri ennen viimeistä mäkeä.`,
  `9 Kuka muu heräsi tänään ennen herätyskelloa? Mä ehdin tehdä pannukakkuja ja silti myöhästyin omasta bussista.|Mä ehdin kyllä bussiin, mutta muistin puolessa välissä että eväät jäi eteisen pöydälle.
3 Sain vihdoin tehtyä sellaisia keksejä jotka muistuttaa peliohjaimia. Napeiksi laitoin erivärisiä pieniä suklaarakeita.|Otan kaksi ohjainta ja yhden varalle. Tällä kertaa pikkuveli saa ihan oman.
0 Tein kakun jonka päälle yritin piirtää suklaalla meidän kaupungin siluetin. Yksi torni kaatui matkalla pöytään.|Kuvataan se vähän vinosta niin kukaan ei huomaa. Kerrotaan että siinä on jyrkkä mäki.
4 Mummo neuvoi että mustikkapiirakkaan pitää laittaa niin paljon marjoja ettei pohjaa näe. Noudatin ohjetta vähän liiankin hyvin.|Sininen kieli kuuluu jokaiseen kunnon metsäretkeen. Mä vapaaehtoisesti autan jos piirakkaa jää yli.
7 Mulla on pieni haave keittiöstä jossa voi katsoa ikkunasta ulos samalla kun tiskaa. Mitä teidän keittiöön kuuluisi?|Leveä työtaso ja ainakin kolme laatikkoa tavaroille joita en osaa laittaa mihinkään muualle.
1 Mun lempieväs pitkällä automatkalla on karjalanpiirakka. Kaikki muut eväät tuntuu jotenkin päätyvän lopulta istuimen alle.|Jep. Löysin kerran penkin alta suljetun rusinarasian jolla oli takanaan kaksi täyttä kesälomaa.
6 Taikinaa pitää vaivata juuri yhden pitkän kappaleen ajan. Mun reseptivihossa on siksi aika erikoisia valmistusaikoja.|Jos valitset sen vartin mittaisen kitarasoolon niin siinä ehtii tehdä jo kaksi taikinaa.
5 Jos kaupungin saisi nimetä jonkin ruoan mukaan, oltaisiin nyt varmaan Pullalassa. Millainen vaakuna meille tehtäisiin?|Kaksi ristikkäistä kaulinta ja keskelle kultainen vehnäntähkä. Pääkatukin voisi olla nimeltään Hillokuja.
8 Kesällä laitoin mehujäähän kokonaisen mansikan keskelle. Pikkuveli luuli ensin että olin jäädyttänyt siihen punaisen nenän.|Tuota haluan kokeilla uimareissun jälkeen. Teen omani vadelmista ja ihan pienestä tilkasta sitruunamehua.
9 Mun iltatee jäähtyi kun jäin lukemaan teidän viestejä. Pitäisi opetella juomaan se ennen kuin avaa chatin.|Minä luovutin jo viime viikolla ja aloin kutsua sitä suoraan jääteeksi.
0 Löysin eilen kirpputorilta kuusi samanlaista lautasta. Jokaisessa oli käsin maalattu erilainen pieni kukka reunassa.|Ne sopisi täydellisesti kahvilakuvaan, varsinkin jos saat pöydälle vähän iltapäivän valoa sivusta.
4 Mistä tietää että omenat on kypsiä? Meidän pihassa naapurit alkaa jättää niitä paperipusseissa portin viereen.|Meillä rastaat antaa saman ilmoituksen jo viikkoa ennen kuin kukaan muu pääsee maistelemaan.
3 Lupasin tehdä kaverille synttärikakun hänen lempipelinsä väreissä. Nyt hän vaihtaa lempipeliä joka toinen päivä.|Tee kerros jokaista peliä kohti. Saat samalla hyvän syyn rakentaa suklaasta portaat kerrosten välille.
7 Yksi mun keittiön kaappi on varattu pelkille piparimuoteille. Viimeksi ostin sellaisen joka näyttää pieneltä bussilta.|Bussipysäkki piparkakkutalon eteen olisi muuten suloinen. Tehdään odottavat matkustajat marsipaanista ja suklaasta.
6 Onko kukaan kokeillut tehdä popcornia niin että arvaa milloin viimeinen jyvä poksahtaa? En ole koskaan onnistunut.|Viimeinen odottaa aina siihen saakka että nostat kannen. Sillä on erinomainen ajoitus.
8 Kylmänä päivänä haluan ensimmäiseksi ison kulhollisen keittoa. Tänään laitoin sekaan vahingossa kaksinkertaisen määrän valkosipulia.|Tuo riittää koko uimajoukkueelle jos lisäät vielä perunoita. Mä tuon lämpimän leivän tullessani.
5 Leipomossa oli tänään jono ulos asti. Sain odottaessa kuulla kolmen eri ihmisen lomakuulumiset ja yhden koiran nimen.|Mun mielestä paras opas uuteen kaupunkiin löytyy juuri tuollaisesta jonosta. Se koirakin tuntee kaikki kujat.
1 Pakkasin evääksi piirakan ja termospullon. Nyt puuttuu vain joku maisema jossa viitsisi istua rauhassa vähän pidempään.|Kääntyisin heti kun löytyy puinen penkki ja sen vieressä tarpeeksi tasaista maata pyörälle.`,
  `2 Pelasin muistipareja niin keskittyneesti että unohdin kokonaan mitä olin hakemassa keittiöstä. Jotain makeaa se varmasti oli.|Mulla on ratkaisu. Laita kahteen rasiaan samanlaiset keksit niin saat heti onnistuneen parin.
9 Tänään lupasin lopettaa pelaamisen ensimmäiseen hyvään tulokseen. Sitten sain ennätyksen heti alussa enkä oikein tiennyt mitä tehdä.|Kirjataan se aamun onnistumiseksi ja pidetään pitkä tauko. Huomenna voi yrittää uudestaan yhtä hyvällä onnella.
5 Kattoloikassa mulla menee aina se yksi väli liian pitkäksi. Onko täällä joku keksinyt sopivaa rytmiä hyppyihin?|Mä lasken mielessäni kattojen reunat ja odotan vähän pidempään kuin tekisi mieli. Joskus se toimii.
0 Ottaisin kuvan kaikista niistä kohdista joissa oma ennätys syntyy. Niistä saisi aika hauskan vuosikirjan peliporukalle.|Voisin tehdä kanteen kollaasin. Lähettäkää mielessäni jo ne kaikkein hassuimmat ilmeet kun ennätys rikkoutuu.
6 Pienempänä kuvittelin että pelien taustamusiikkia soittaa joku oikeasti joka kerta kun avaan pelin. Aika pitkä työvuoro.|Mä olisin ollut se tyyppi joka soittaa yhtä pientä kelloa aina kun löydät kolikon.
7 Mun unelmien pelihuoneessa olisi leveä ikkuna ja iso säkkituoli. Onko muilla jotain ehdottomia toiveita sisustuksen suhteen?|Pöydän alla olisi kunnon tila jaloille ja johdot piilossa. Säkkituolista ei muuten pääse enää ylös.
1 Kokeilin eilen ajella pelissä ihan tavallisesti ja pysähtyä välillä katselemaan maisemia. Huomasin monta uutta yksityiskohtaa tien varrella.|Seuraavaksi voit valita auton joka sopii siihen katuun parhaiten. Mä valitsen usein värin talojen mukaan.
8 Kun en enää löydä yhtään muistiparia niin nousen hetkeksi jaloittelemaan. Palatessa muistan yleensä heti missä yksi pari piileskeli.|Hyvä neuvo. Käyn hakemassa vettä samalla kun pohdin seuraavaa siirtoa. Voisin kokeilla tuota myös lautapeleissä.
4 Arvatkaa minkä eläimen haluaisin pelihahmoksi? Pienen oravan joka osaa juosta sähköjohtoja pitkin ja unohtaa aina minne oli matkalla.|Se voisi etsiä syksyllä piilottamiaan käpyjä. Keväällä löytyisi sitten vahingossa kokonainen pieni metsä.
2 Yritin opettaa isälle Valoruudukkoa ja nyt se lähettää mulle tuloksia pitkin päivää. Pitäisikö mun alkaa harjoitella salaa?|Haasta isä välillä leipomaan. Silloin ehdit pelata rauhassa kun hän odottelee pullien kohoamista.
5 Mulla on tapana jakaa pelialue pieniin alueisiin ja käydä yksi niistä kerrallaan läpi. Löytyykö muilta vastaavia tapoja?|Keräilen leimoja samalla tavalla. Jätän viimeiseksi aina kaupungin jossa haluan viettää eniten aikaa ilman kiirettä.
7 Katsoin just meidän kotikoneen ennätyksiä ja tajusin että sama tulos näkyy puhelimessakin. Nyt voin jatkaa haastetta bussissa.|Mä tarvitsisin saman ominaisuuden mun sisustussuunnitelmiin. Voisin jatkaa huonekalujen siirtelyä vaikka kahvilan jonossa.
6 Pelien pienet onnistumisäänet jää kummittelemaan päähän. Äsken hissi kilahti ja ajattelin heti että sain lisää pisteitä.|Sä voisit säveltää hissin kerroksista oman tunnusmelodian. Ylimmässä kerroksessa olisi sitten kunnon loppusointu.
0 Katsokaa miten eri tavalla katu näyttää kun hetkeksi unohtaa tehtävät. Mä huomaan ensimmäisenä aina taustalla liikkuvat pienet hahmot.|Siksi otan välillä kuvan kesken kävelyn. Kuvassa on usein enemmän tapahtumia kuin itse ehdin nähdä.
9 Jos saisit päättää yhden uuden työn tähän kaupunkiin, mikä se olisi? Mä haluaisin suunnitella muille pieniä pulmaratoja.|Tykkäisin pitää iltaisin pientä kirjakauppaa. Jokainen asiakas voisi suositella seuraavalle kävijälle jotain yllättävää luettavaa.
1 Yritin pelata yhdellä kädellä samalla kun pidin toisessa jäätelöä. Lopulta sekä peli että jäätelö päätyivät tauolle.|Mulla on sääntö että jäätelön takia saa aina pysähtyä. Sulaneesta jäätelöstä tulee muuten aika hankala kaveri.
4 Joskus tuntuu että kaikki parhaat ideat tulee juuri kun olen sulkenut pelin. Kirjoitan ne nykyään vihkoon ennen nukkumaanmenoa.|Mun vihko on täynnä piirroksia linnuista ja muutama aivan käsittämätön sana jotka kirjoitin aamuyöllä unisena muistiin.
8 Kaveriporukan turnauksessa viimeiseksi jäänyt saa päättää seuraavan pelin. Siksi jotkut meistä harjoittelee vähän erikoisella taktiikalla.|Meidän viestijoukkueessa viimeinen saa valita eväät ja uimapaikan. Toistaiseksi kaikki yrittävät silti parhaansa ihan loppuun asti.`,
  `0 Viime keväänä pidin kirjaa siitä milloin ensimmäinen västäräkki ilmestyi meidän pihalle. Se tuli päivää ennen mun syntymäpäivää ja jäi tutkimaan kukkaruukkuja.|Sehän tuli ajoissa juhliin. Mulla on siitä lajista pelkkiä kuvia joissa näkyy hyvin terävä oksa ja taustalla epämääräinen valkoinen viiva.
2 Löysin metsäpolun vierestä ahomansikoita ja keräsin niitä varovasti heinänkorteen. Ensimmäinen putosi heti kun yritin esitellä saalista kotiväelle, mutta muut pääsivät perille asti.|Meillä ahomansikat jaetaan aina tasan. Jos viimeinen ei mene puoliksi niin siitä syntyy hirveä väittely siitä kumman pitäisi saada pienempi pala kohteliaisuudesta.
6 Mikä on teidän suosikkiääni kesällä? Mulla se on se hetki kun pääskyset kiertää kerrostaloa ja niiden äänet kuuluu ikkunoista molemmilla puolilla asuntoa.|Mä rakastan sitä hiljaisuutta joka tulee heti kun kesäinen sade lakkaa. Sitten jostain putoaa vielä yksi ainoa pisara suoraan metalliselle ikkunalaudalle.
5 Muistan retken jolloin yritettiin suunnistaa pelkän vanhan paperikartan avulla. Meidän polku päättyi aivan uuteen leikkipuistoon ja pidettiin siellä sitten suunniteltua pidempi evästauko.|Vanhan kartan kanssa näkee tavallaan kaksi eri aikaa yhtä aikaa. Mulla on laatikossa kotikaupungin vanha kartta jota vertailen joskus huvikseni nykyisiin kadunnimiin.
9 Aamuvuoroon heräämisessä on yksi hyvä puoli. Kadulla saa joskus kävellä ihan rauhassa ja kuunnella miten mustarastas harjoittelee samaa sävelmää uudestaan ja uudestaan.|Yövuorosta lähtiessä kohtaan juuri tuon saman laulajan. Meillä on yhteinen työmatka vain sen yhden korttelin verran ja seuraavana keväänä mietin aina tunnistaako se mut vielä.
1 Retken jälkeen löysin repusta koivunlehden joka oli jäänyt kahden kirjan väliin. Se oli kuivunut niin kauniisti että tein siitä itselleni läpinäkyvän kirjanmerkin.|Mä löysin takin taskusta pienen sileän kiven jonka otin muistoksi ensimmäiseltä pitkältä ajoreissulta. Nyt se pitää kartan kulmaa paikallaan kun suunnittelen seuraavaa matkaa.
8 On hauskaa katsella miten sorsat lähtee vedestä lentoon. Ensin tulee pieni kiireinen juoksu veden pinnalla ja sitten koko porukka onkin jo ilmassa.|Meidän uimaporukassa yksi yrittää edelleen matkia tuota lähtöä rannasta. Tuloksena on yleensä mahtava määrä pärskeitä ja paljon naurua kaikilta niiltä joiden pyyhkeet kastuivat.
7 Mun parvekkeella kasvaa tänä vuonna herneitä. Rakensin niille naruista kiipeilytelineen mutta yksi verso päätti ottaa suunnaksi viereisen tuolin selkänojan ja nyt en raaski siirtää tuolia.|Kuulostaa elävältä kalusteelta. Mä tein vanhoista sälekaihtimista pienet nimikyltit kasvimaalle ja kirjoitin vahingossa kahteen saman nimen. Kesällä selviää kumpi niistä on oikeasti basilika.
3 Mitä jos tehtäisiin tänään pieni bongauskisa? Ensimmäisenä pitää nähdä kaksi samanväristä taloa, sitten kolme eri puuta ja lopuksi joku jolla on keltainen takki.|Keltainen takki on helppo jos lasketaan oma hahmo mukaan. Lisäisin vielä vaikean kierroksen jossa kaikki kolme asiaa pitää saada yhteen ja samaan kuvaan.
0 Syksyisessä metsässä huomaa nopeasti että ruskea on oikeastaan kymmeniä eri värejä. Yritin eilen kuvailla niitä kaverille ja päädyin vertaamaan kaikkea erilaisiin suklaisiin.|Mun värikartta olisi sitten maitosuklaa, tumma kaakao, paahdettu pähkinä ja viimeinen pala joka unohtui aurinkoon. Se viimeinen on muuten kaunis väri vaikka kuulostaa vähän hassulta.
2 Mun eväsleipä kiinnosti varista tänään valtavasti. Se seurasi mun liikkeitä pää vinossa ja näytti siltä kuin olisi valmistautunut arvioimaan koko aterian hyvin tarkasti.|Toivottavasti sait täydet pisteet esillepanosta. Mun oma lounaskriitikko on kissa joka käy tarkistamassa jokaisen ostoskassin heti kun se lasketaan keittiön lattialle.
5 Muutettiin kerran keskelle kaupunkia ja ajattelin että metsäretket jäisi vähemmälle. Löysin kuitenkin pienen polun jonka alku oli piilossa kahden talon välissä aivan vieressä.|Tuollaiset yllätykset on ihan parasta uusilla asuinalueilla. Ensimmäisellä viikolla kierrän pitkää kautta kauppaan että oppisin mistä kaikista suunnista sinne voi päästä kävellen.`,
  `1 Jos jätetään kartta hetkeksi kiinni, mihin suuntaan lähtisitte ihan ensimmäisenä? Itse seuraan usein leveintä katua ja yritän arvata johtaisiko se torille vai rautatieasemalle.|Mä katselen minne päin pyöräilijät menee. Kerran päädyin sillä menetelmällä keskelle puistokonserttia ja jäin kuuntelemaan koko keikan aivan sattumalta.
9 Oon kerännyt vanhoja bussilippuja pieneen rasiaan ja kirjoittanut taakse aina matkan tarkoituksen. Hauskin merkintä on pelkkä sana lusikka ja nyt en muista yhtään mistä oli kyse.|Ehdotan että seuraavalla matkalla ostat lusikan ja kirjoitat siihen uuden lipun päivämäärän. Silloin ainakin tulevaisuudessa tiedät ettei kyse ollut mistään vahingosta.
0 Heinolassa käydessäni huomasin katsovani taivaalle tavallista enemmän. Siellä sain ensimmäisen kerran kuvaan hienon pilven joka näytti aivan uniselta valaalta pitkällä iltakävelyllä.|Mulla on kokonainen albumi noita pilvieläimiä. Yksi näyttää lohikäärmeeltä jos kallistaa päätä vasemmalle ja ihan tavalliselta perunalta jos katsoo sitä suoraan edestäpäin.
8 Lahdessa jäin kerran väärällä pysäkillä pois ja kävelin loppumatkan. Siitä tuli lopulta koko viikon mukavin lenkki koska seuraan liittyi vanha tuttu jota en ollut nähnyt pitkään aikaan.|Tuo on hyvä syy varata aina vähän ylimääräistä aikaa matkaan. Mun pisin kauppareissu kesti kaksi tuntia kun autoin tuttua etsimään hänen kadonnutta lapastaan.
3 Piirsin kerran kartan meidän talon kaikista äänistä. Hissin hurina oli merkitty sinisellä viivalla ja yläkerran pianonsoitto näkyi joka ilta pienenä tähtenä samassa kohdassa.|Tuosta saisi ihan oman pelin jossa pitäisi löytää oikea kerros pelkästään kuuntelemalla. Vaikeimmalla tasolla kaikki asukkaat sattuisivat pitämään juhlat yhtä aikaa.
4 Mä haluaisin joskus kulkea kokonaisen päivän niin että valitsen jokaisessa risteyksessä suunnan jossa näkyy eniten vihreää. Arvaan että päätyisin aika nopeasti johonkin ihanaan puistoon.|Jos päädyt nurmikentälle niin ota mukaan viltti. Mä haluaisin kokeilla samaa sääntöä talvella kun ainoat vihreät asiat on kuuset ja muutama vanha postilaatikko.
6 Vanhan koulun kartassa oli pieniä kuvia eri maiden kohdalla. Muistan vieläkin tasan tarkkaan missä se yksi punainen juna oli vaikka kaikki vieressä olevat paikannimet on jo unohtuneet.|Mun päässä on samanlainen kartta musiikista. Tiedän missä kuulin ensimmäistä kertaa monta lempikappalettani ja muistan jopa minkä väriset kengät mulla oli silloin jalassa.
2 Kertokaa mikä on paras tapa tutustua uuteen kaupunkiin yhden iltapäivän aikana. Mä etsisin ensimmäisenä kirjaston ja kysyisin sieltä minkä kadun varrelta löytyy kiinnostavia vanhoja rakennuksia.|Aloittaisin torilta ja kysyisin myyjiltä mitä paikallista herkkua kannattaa maistaa. Sitten etsisin lempipaikan jossa voisi istua katselemassa ihmisiä ja syömässä jotain hyvää.
7 Haluaisin kartan jossa paikat on nimetty muistojen mukaan. Tässä oli ensimmäinen kesätyö, tässä opin ajamaan pyörällä ja tässä näin koiran joka kantoi itse omaa sateenvarjoaan.|Voisin ripustaa sellaisen olohuoneeseen ja vaihtaa merkintöjä vuodenajan mukaan. Talvella siinä näkyisi kaikki kaupungin parhaat pulkkamäet ja kesällä mukavimmat paikat lukea kirjaa ulkona.
1 Olin varma että tunnen kaikki kotiseudun tiet kunnes lähdin samaa reittiä vastakkaiseen suuntaan. Yhtäkkiä näin rinteessä talon jota en ollut huomannut kertaakaan aiemmin.|Sama käy kun vaihtaa ajoneuvon kävelyyn. Yhdessäkin korttelissa on niin monta kiinnostavaa ovea ja kylttiä että matkaan menee helposti kaksinkertainen aika ihan huomaamatta.
0 Suunnittelen postikorttisarjaa kaikista kahdeksasta kaupungista. Tahdon että jokaisessa kuvassa näkyy jotain sinistä mutta yksikään kuva ei ole pelkkää taivasta. Mikä olisi ensimmäinen kaupunki?|Aloitetaan Helsingistä ja katsotaan löytyisikö taustalle värikäs näyteikkuna. Sitten voidaan verrata kuvia vierekkäin ja valita niistä hienoin lopulliseen sarjaan.`,
  `0 Kuuntelin eilen bussin takapenkillä kun kaksi kaveria yritti muistaa erään laulun sanoja. Matkan lopussa jo neljä ihmistä hyräili mukana ja kuljettajakin taisi tietää sen kappaleen.|Tuosta saisi hienon lyhytelokuvan. Kamera näyttäisi ensin katuja ikkunan läpi ja vasta viimeisessä kuvassa nähtäisiin koko porukka odottamassa että joku muistaa sen viimeisen säkeen.
5 Mun soittolistalla on kappale jokaista kaupunkia varten. Kun saavun tuttuun paikkaan, soitan vanhan suosikin ja lähtiessä lisään uuden kappaleen joka muistuttaa siitä mitä juuri tapahtui.|Pitäisikö kokeilla tehdä yhteinen soittolista koko tälle porukalle? Jokainen saisi valita yhden kappaleen lähtöön ja toisen siihen hetkeen kun ilta alkaa jo hämärtyä.
8 Mielenkiintoisin paikka laulaa on tyhjä uimahalli. Yksi pieni sävel jää leijumaan ilmaan niin pitkäksi aikaa että sen päälle ehtii laulaa jo ihan toisen äänen.|Meidän valmentaja käyttää sitä kaikua kun huutaa ohjeita altaan toisesta päästä. Välillä kuulostaa siltä kuin meillä olisi yhtä aikaa viisi valmentajaa hieman eri mielipiteillä.
2 Yritin tehdä aamulla rytmin pelkillä keittiön äänillä. Lusikka osui mukiin juuri oikeassa kohdassa mutta jääkaappi päätti yhtäkkiä osallistua esitykseen omalla aivan liian pitkällä soolollaan.|Mun vanha sähkövatkain osaa kolme eri sävellajia. Lähetän sen sulle harjoituskaveriksi heti kun olen saanut tämän valtavan kermakakun valmiiksi ja tiskit pois tieltä.
1 Onko teillä joku kappale jonka aikana tekee aina mieli lähteä ulos? Mulla on yksi jonka ensimmäiset soinnut saa jo etsimään kenkiä eteisestä vaikka ulkona sataisi vettä.|Mulla on semmoinen kappale josta tulee heti mieleen ensimmäinen kevät kun sain oman pyörän. Vieläkin tekee mieli lähteä katsomaan onko lumi sulanut pyöräteiltä.
9 Meidän bändin ensimmäinen yleisö oli naapurin vanha koira joka nukkui kaikki harjoitukset sohvalla. Kun hiljenimme hetkeksi se avasi toisen silmän ja katsoi meitä vähän pettyneenä.|Yleisön vaatimustaso on selvästi korkea. Mun ensimmäisen työpäivän paras palaute oli kun vakioasiakas kysyi olenko ollut siellä jo vuosia vaikka etsin vielä omaa pukukaappia.
3 Haaveilen pelistä jossa jokainen uusi katu lisäisi musiikkiin uuden soittimen. Kun palaisi takaisin alkuun kuulisi koko oman kävelyretken yhtenä monimutkaisena kappaleena alusta loppuun asti.|Sitten voisi yrittää tehdä mahdollisimman lyhyen reitin jolla saa kaikki soittimet soimaan. Mä käyttäisin luultavasti ensimmäisen tunnin siihen että etsin mistä saa mukaan rummut.
7 Kotona pienikin muutos vaikuttaa kuunteluun yllättävän paljon. Siirsin maton toiseen paikkaan ja yhtäkkiä sama levy kuulosti siltä kuin bändi olisi muuttanut mun olohuoneeseen harjoittelemaan.|Kun laitoin kirjahyllyn tyhjälle seinälle niin munkin huoneessa katosi kaiku melkein kokonaan. Nyt pitäisi vielä keksiä miten saan kaikki kirjat pysymään siinä oikeassa järjestyksessä.
4 Syksyllä tykkään kävellä tarkoituksella kuivien lehtien läpi. Jokainen askel kuulostaa erilaiselta ja joskus alan ihan huomaamatta kävellä jonkin vanhan tutun kappaleen tahdissa kotimatkalla.|Mä teen samaa talvella kun lumi narskuu kenkien alla. Yhtenä aamuna huomasin että takana tullut koira oli alkanut ottaa ihan samanpituisia askelia kuin minäkin.
0 Mun ensimmäinen oma mikrofoni oli lainassa kaverilta ja kokeilin sillä tehdä radio-ohjelmaa olohuoneessa. Uutiset käsittelivät lähinnä sitä kuinka nopeasti taivas vaihtoi väriä ikkunan takana.|Mä olisin kuunnellut sitä ohjelmaa mielelläni. Parhaan valon aikaan mun pitäisi aina olla jo ulkona kameran kanssa mutta huomaan sen yleensä vasta kun värit alkavat kadota.`,
  `5 Suunnittelen asuntoa jossa jokaisesta ikkunasta näkisi eri puun. Keittiöön haluaisin omenapuun, makuuhuoneeseen korkean kuusen ja olohuoneen eteen ison vaahteran joka värjäisi syksyllä koko huoneen keltaiseksi.|Sun täytyy ensin tehdä kartta hyvistä puista ja sitten miettiä mihin niiden väliin talon oikein saisi mahtumaan. Mä autan mielelläni mittaamaan oikeat välimatkat.
0 Kirpputorilta löytyi tänään pieni messinkinen peili jonka taakse oli kirjoitettu vuosiluku käsin. Nyt mietin millaisessa kodissa se on alun perin ollut ja mitä kaikkea se on ehtinyt nähdä.|Ota siitä kuva niin että peilistä näkyy vain pieni osa huonetta. Sellainen rajaus tekee aika tavallisestakin esineestä yhtäkkiä koko kuvan kiinnostavimman asian.
2 Mun keittiön pöytä on samalla välillä työpöytä ja välillä kukkien istutuspiste. Joka kerta kun pitäisi syödä siellä on vähintään yksi projekti joka ei mitenkään mahdu enää hyllylle.|Mä ratkaisin tuon ostamalla tarjottimen johon voin nostaa kaikki keskeneräiset jutut kerralla. Nyt niitä tarjottimia on kolme ja pöydällä on edelleen se kaikkein isoin projekti.
4 Kokeilin kasvattaa ikkunalla avokadoa siemenestä. Mitään ei tapahtunut pitkään aikaan ja sitten lähdin muutamaksi päiväksi pois kotoa. Palatessa siellä odotti jo pieni vaaleanvihreä alku.|Mun kasvit tekee samaa. Ehkä ne odottaa että lakkaan tuijottamasta niitä joka aamu ja saan keskittyä siihen että haen postin ennen kuin päivän lehti kastuu.
6 Kuulin tänään portaikosta kun joku harjoitteli pianoa avoimen ikkunan vieressä. Jäin tarkoituksella järjestelemään avaimia niin pitkäksi aikaa että ehdin kuulla kappaleen ihan viimeiseen säveleen saakka.|Toivottavasti soittaja sai tietää että sillä oli yleisöä. Yksi meidän naapureista taputtaa joskus parvekkeellaan kun lopetan harjoitukset ja siitä tulee aina tosi hyvä mieli.
1 Mun unelmatalon eteisessä olisi pieni penkki jonka alle kaikki kengät mahtuu siististi. Nykyisessä eteisessä pitää melkein tehdä pieni tanssiliike että pääsee ulko-ovelta takkinaulakolle asti.|Laita vielä yksi hylly kypärille ja pyörän avaimille. Mun aamuista katoaisi monta turhaa minuuttia kun tietäisin heti minkä taskun pohjalta avaimet pitäisi tällä kertaa kaivaa.
9 Onko teillä huoneessa jotain esinettä jonka siirrätte aina ensimmäisenä uuteen kotiin? Mä laitan heti ikkunalle saman pienen lampun joka on kulkenut mukana jo kolmessa eri asunnossa.|Laitan tutun mukin keittiön kaappiin ja kahvipaketin sen viereen. Vaikka kaikki laatikot olisi vielä purkamatta niin tiedän että seuraava aamu alkaa ihan tavallisella tavalla.
3 Kaksikerroksisessa talossa haluaisin yläkertaan oman pienen lukunurkan. Portaiden viereen sopisi kapea kirjahylly ja sen päälle laittaisin karttapallon joka syttyy iltaisin valaisemaan kirjojen kansia.|Mä tekisin alakertaan peli-illan kokoontumispaikan ja yläkerrasta hiljaisen alueen jonne voi mennä miettimään miten seuraavan kierroksen voisi voittaa. Kuulostaako kohtuulliselta työnjaolta?
8 Ostin uuden kylpyhuoneen maton ja huomasin että se on täsmälleen samanvärinen kuin uimahallin kaakelit. Nyt joka aamu tuntuu siltä että pitäisi etsiä uimalasit ja lähteä liikkeelle.|Mun mielestä se on hyvä sisustusratkaisu. Jos haluat viimeistellä tunnelman niin jätä eteisen penkille yksi yksinäinen sukka jonka omistajaa kukaan ei ikinä löydä.
5 Pienen tontin paras puoli on se että ehtii nähdä yhdestä ikkunasta melkein koko pihan. Istuttaisin portin viereen kukkia ja jättäisin pienen polun kiertämään takapihan kautta kotiovelle.|Mä tekisin polun varrelle nimikylttejä kaikille pihan pienille paikoille. Roskakatoksen takana olevan pensaan voisi nimetä varjokujaksi ja aurinkoisen penkin etelän päätepysäkiksi.`,
  `4 Kävin viime kesänä uimassa joka viikko eri rannalla ja kirjoitin muistikirjaan yhden asian joka jäi paikasta mieleen. Parhaan arvosanan sai ranta jossa sammakko istui vartiossa pukukopin portailla.|Se oli luultavasti rannan vakituinen valvoja. Mä annan lisäpisteitä aina jos rannalla saa nähdä edes yhden sudenkorennon joka pysähtyy hetkeksi veden ylle ihan paikoilleen.
2 Onko muillakin sellainen olo että ruoka maistuu uimisen jälkeen ihan kaksi kertaa paremmalta? Tänään söin ihan tavallisen juustovoileivän ja mietin hetken pitäisikö kysyä sen reseptiä.|Mun teoria on että salainen ainesosa on uimalaukussa vietetty aika. Samanlainen voileipä jääkaapista otettuna ei koskaan maistu yhtä hyvältä kuin pitkän retken päätteeksi syötynä.
7 Löysin vihdoin tarpeeksi ison pyyhkeen johon voi kääriytyä kokonaan. Nyt ainoa ongelma on että uimakassiin ei enää mahdu sen lisäksi paljon muuta kuin avaimet ja toinen sukka.|Rullaa pyyhe tiiviiksi ja laita pienet tavarat sen keskelle. Sitten muista ennen pukuhuoneessa ravistelua että siellä saattaa olla myös se avainnippu ja viimeiset kolikot.
6 Lasken uidessa matkoja joskus laulun säkeistöjen avulla. Kun yhdestä kappaleesta loppuu sanat kesken niin joudun keksimään jatkoa itse ja seuraavalla kerralla muistan vain sen hassun uuden version.|Tuostahan syntyy kokonainen levy ihan vahingossa. Nimeä ensimmäinen kappale Vapaauinti ja laita viimeiseksi se pitkä rauhallinen osuus jolloin kellutaan eikä kukaan vielä halua nousta ylös.
3 Mä ja kaveri keksittiin tapa valita seuraava kävelyreitti. Pelataan ensin kierros muistipareja ja voittaja saa päättää kierretäänkö pitkä lenkki vai kävelläänkö suoraan lähimmälle jäätelökioskille.|Pelaisin tuota vaikka joka päivä. Lisätään yksi sääntö jonka mukaan tasapelin sattuessa tehdään molemmat jutut ja kumpikin saa valita toisen jäätelöön yhden ylimääräisen maun.
9 Kello soi aamulla liian aikaisin ja olin jo jättämässä treenin väliin. Sitten muistin että lupasin tavata vanhan ystävän hallilla ja siitä tulikin koko viikon mukavin aamu.|Välillä paras tapa saada itsensä liikkeelle on sopia tapaaminen etukäteen. Mun kaverin kanssa käydään kerran viikossa iltakävelyllä vaikka kumpaakin lähtöhetkellä vähän väsyttäisi.
0 On hienoa kun veden pinnasta heijastuu kattoon pieniä liikkuvia valokuvioita. Pienenä kuvittelin aina että niistä muodostuu kartta johon on piirretty kaikki maailman joet ristiin rastiin.|Mulla on kesäretkeltä kuva jossa soutuveneen kyljessä näkyy juuri tuollaisia kuvioita. Sitä katsoessa muistan vieläkin miten lämmin laituri oli paljaiden jalkojen alla sinä päivänä.
1 Sain syntymäpäivälahjaksi uuden juomapullon jossa on mitta-asteikko kyljessä. Nyt huomaan tarkistavani jokaisen pienenkin hörpyn jälkeen paljonko vettä on vielä jäljellä ennen seuraavaa taukopaikkaa.|Mun retkipullossa on tarra jokaisesta kaupungista jossa olen sillä käynyt. Se alkaa näyttää jo aika täydeltä vaikka toisen puolen alareunaan mahtuisi vielä ainakin yksi pieni tarra.
5 Uudessa kaupungissa etsin yleensä uimahallin ensimmäisenä. Sieltä saa usein hyviä vinkkejä lähiseudun kävelyreiteistä kun jää hetkeksi juttelemaan muiden kanssa kahvion puolelle ihan rauhassa harjoitusten jälkeen.|Siinä on hyvä matkavinkki. Mun erikoisuus on kysyä ihmisiltä minne ne itse menisivät jos niillä olisi vain yksi tunti vapaata ja hyvät kengät jalassa.
2 Yksi mun ystävistä tuo aina uimareissulle omenan joka on valmiiksi leikattu veneen muotoisiksi paloiksi. Kerran hän oli tehnyt niihin pienet purjeetkin ohuista juustoviipaleista ihan huvin vuoksi.|Nyt mun pitää kokeilla samaa päärynän ja viinirypäleiden kanssa. Teen kokonaisen pienen laivaston tarjottimelle ja katson kuinka kauan menee ennen kuin ensimmäinen vene katoaa parempiin suihin.`,
  `0 Kun teen iltavuoroa näen saman kadun melkein joka päivä vähän erilaisessa valossa. Tänään ikkunoihin heijastui viimeiset auringonsäteet niin että koko vastapäinen talo näytti hetken kuparista rakennetulta.|Tuo hetki kestää joskus vain muutaman minuutin. Mä odotin kerran puoli tuntia oikeaa valoa ja juuri silloin kun se tuli alkoi tuttu kysellä puhelimessa kuulumisia.
1 Mun ensimmäinen kesätyö oli polkupyörälainaamossa ja opin siellä tunnistamaan vakioasiakkaat heidän tavastaan soittaa pyörän kelloa. Yksi ihminen soitti joka kerta täsmälleen saman kolmen äänen tervehdyksen.|Mulla on kaveri joka tekee ihan samaa tullessaan kylään. Tiedän jo ennen oven avaamista kuka on tulossa ja ehdin laittaa ylimääräisen kupin pöytään häntä varten.
7 Jos saisin suunnitella meidän työpaikan taukotilan uusiksi, hankkisin sinne ensimmäisenä ison pyöreän pöydän. Silloin viimeisenä tullut mahtuisi aina helposti mukaan keskusteluun ilman mitään hankalaa tuolien siirtelyä.|Laittaisin ikkunan viereen muutaman helppohoitoisen kasvin ja ilmoitustaululle kartan johon jokainen voisi merkitä oman suosikkipaikkansa lounastaukoa varten. Sellaisesta olisi apua myös kaikille uusille työntekijöille.
4 Työmatkalla näin kaksi pientä lintua jotka näyttivät väittelevän saman oksan omistuksesta. Kun pääsin portaille asti ne istuivat jo vierekkäin aivan rauhallisesti ja katselivat samaan suuntaan kohti puistoa.|Ehkä ne suunnittelivat seuraavaa retkeään ja olivat aluksi vähän eri mieltä suunnasta. Mäkin tarvitsen joskus hetken ennen kuin muistan kumpaan suuntaan piti lähteä tutusta risteyksestä.
6 Illalla on kiva avata lähetys ja huomata että täällä on taas tuttuja nimiä paikalla. Tuntuu vähän samalta kuin saapuisi kahvilaan jossa joku on jo varannut pöydän koko porukalle.|Ollaan joskus täällä kaikki yhtä aikaa ja jokainen saa kertoa yhden hyvän asian omasta päivästään. Mä voin aloittaa sillä että löysin vihdoin kuukausia kadoksissa olleen kuulokkeen.
3 Säästän pelissä ensimmäiseksi omaan kotiin ja vasta sitten mietin minkä ajoneuvon ostaisin. Joka kerta kun avaan tallin joudun silti vähän muistuttamaan itseäni siitä alkuperäisestä suunnitelmasta.|Mä käyttäisin ensimmäisen palkan melkein kokonaan johonkin pieneen hauskaan juttuun ja aloittaisin säästämisen heti seuraavasta keikasta. Ongelma on siinä että keksin aina uuden hauskan jutun.
8 Ehdin tänään ensimmäistä kertaa pitkään aikaan kävellä kotiin ihan rauhassa ilman että piti katsoa kelloa. Pysähdyin jopa seuraamaan miten tutun aukion poikki kulkevat ihmiset valitsivat kaikki vähän erilaisen reitin.|Kävelin kerran itsekin tuollaisen aukion laidalta toiselle tarkoituksella kiertäen jokaisen penkin vuorotellen. Kaveri kysyi lopuksi olinko tekemässä uutta ennätystä mahdollisimman epäsuorassa matkassa kotiin.
5 Mun vanhassa kalenterissa oli jokaisen viikon kohdalla tyhjä sivu ja piirsin siihen pienen kuvan jostain asiasta jonka halusin muistaa. Nyt selatessa niistä tulee mieleen ihan kokonaisia päiviä pieniä yksityiskohtia myöten.|Haluaisin tehdä samalla tavalla jokaisesta paikasta jossa olen käynyt pelissä. Yksi kuva galleriasta ja pari omaa lausetta riittäisi palauttamaan mieleen sen mitä siellä tapahtui ensimmäisellä vierailulla.
2 Tänään meidän kahvihuoneen pöydällä oli lappu jossa luki että viimeisen pullan syöjä saa päättää huomisen herkun. En ole koskaan nähnyt niin montaa ihmistä jonottamassa juuri sitä viimeistä palaa.|Meidän porukalla viimeinen pala jaetaan aina pienempiin osiin kunnes jäljellä on enää yksi pieni murunen. Tuollainen sääntö voisi ratkaista asian kerralla ja saataisiin samalla uusia reseptejä kokeiltavaksi.
6 Jos joskus pidettäisiin yhteinen pitkä iltalähetys niin jokainen voisi kertoa yhden tarinan kotikaupungistaan. Olisi hauska kuulla mistä kaikkialta tänne on tultu ja mikä sai ihmiset jäämään seuraamaan tätä porukkaa.|Mä tulin alun perin kuuntelemaan mitä täällä jutellaan musiikista ja jäin koska joka ilta joku kertoo uuden tarinan jota en olisi osannut itse edes kuvitella.`,
  '0 Piirsin tänään kaupungin pelkillä värikynillä. Mun ketulla on nyt oma pieni asunto torin laidalla.|Laita ketulle ikkunan viereen kamera. Se voisi kuvata torin vilinää aina aamuisin!',
  '3 Tänään välitunti loppui juuri kun sain pallon maaliin. Huomenna jatketaan siitä mihin jäätiin.|Meillä käy aina samalla tavalla. Kuka teillä pitää kirjaa maalien määrästä?',
];
const audienceThreads = chatStories.flatMap((story, a) =>
  story.split('\n').map((line) => {
    const [first, second] = line.slice(2).split('|');
    return [
      [a, first],
      [Number(line[0]), second],
    ];
  }),
);
const channelChat = { work: null, next: 0, cursor: 0, queue: [], spoken: 0, chorus: [], due: 0 };
function chatDeck(offset) {
  // 37 is coprime to 141. Interleave authors rather than repeating one person's whole chapter.
  return audienceThreads.flatMap((_, i) => audienceThreads[(i * 37 + offset) % audienceThreads.length]);
}
function chatLine(actor, line, chorus = false) {
  const box = $('live-history'),
    follow = box.scrollHeight - box.clientHeight - box.scrollTop < 28;
  const entry = ui(box, 'div', '', 'chat-line');
  if (chorus) entry.classList.add('chorus');
  const profile = regulars[actor];
  const mark = ui(entry, 'span', profile?.icon || '★', 'chat-mark');
  const text = ui(entry, 'div');
  const name = ui(text, 'b', profile?.name || 'Sinä');
  name.style.color = profile?.color || '#ffdc91';
  if (profile) {
    name.title = profile.bio;
    mark.title = profile.bio;
    entry.dataset.actor = profile.name;
  } else entry.classList.add('own');
  ui(text, 'span', line);
  while (box.childElementCount > 55) box.firstChild.remove();
  if (follow || !profile) box.scrollTop = box.scrollHeight;
}
function resetLiveChat() {
  channelChat.work = null;
  channelChat.people = {};
  channelChat.lastTalk = null;
  channelChat.turns = Object.create(null);
  channelChat.queue = [];
  channelChat.chorus = [];
  channelChat.due = 0;
  $('live-history').replaceChildren();
  $('live-input').value = '';
}
function chatFrame(w) {
  if (channelChat.work !== w) {
    resetLiveChat();
    channelChat.work = w;
    channelChat.queue = chatDeck((book.streams * 17) % audienceThreads.length);
    channelChat.cursor = w.chatIndex || 0;
    channelChat.next = w.onAir + 3;
    channelChat.spoken = 0;
    chatLine(
      (book.streams + 1) % regulars.length,
      'Moikka ' +
        (book.look.name || 'kaikki') +
        '! ' +
        (tour.site?.name || world.name) +
        ' tänään, kiva olla mukana!',
    );
    chatLine(
      (book.streams + 4) % regulars.length,
      'Kerro kuulumiset! Voit myös kirjoittaa mun nimen ja kysyä kuka olen.',
    );
  }
  if (channelChat.chorus.length) {
    // No browser timers survive the stream. Catch up on slow frames without repeating senders.
    while (channelChat.chorus.length && w.onAir >= channelChat.due) {
      const [who, line] = channelChat.chorus.shift();
      chatLine(who, line, true);
      channelChat.due += 0.21;
    }
    channelChat.next = max(channelChat.next, w.onAir + 3);
    return;
  }
  if (w.onAir >= channelChat.next && channelChat.cursor < channelChat.queue.length) {
    chatLine(...channelChat.queue[channelChat.cursor++]);
    w.chatIndex = channelChat.cursor;
    channelChat.next = w.onAir + 12.6;
  }
}
function replyToText(w, message) {
  chatLine(-1, message);
  recallNPC('live',channelChat);
  const { lines, chorus } = audienceAnswers(channelChat, message);
  if (chorus) {
    if (!channelChat.chorus.length) channelChat.due = w.onAir + 0.12;
    if (channelChat.chorus.length >= regulars.length * 4)
      return chatLine(9, 'Hetkinen, sanotaan ensin edelliset!');
    channelChat.chorus.push(...lines);
  } else {
    if(npcForgetRequest(message)){forgetNPC('live');channelChat.people={};}
    if(npcForgetRequest(message)||/sanokaa/i.test(message)){
      for(const [actor,text] of lines)chatLine(actor,text);
    }else{
      const [id,fallback]=lines[0];
      npcRecord('live',channelChat,message,id,fallback,(text,ai)=>{
        if(book.work!==w || !streamJob())return;
        chatLine(id,text);
        if(!ai)for(const [actor,line] of lines.slice(1))chatLine(actor,line);
      });
    }
    channelChat.next = max(channelChat.next, w.onAir + 4);
  }
  audienceBonus(w);
}
// Both channels share the dialogue, but only a stream has a work timer and audience bonus.
function audienceAnswers(state, message, direct = -1) {
  const lines = [];
  const answer = (actor, text) => lines.push([actor, text]);
  const result = { lines, chorus: false };
  const request = message.match(
    /^(?:(?:hei|chatti|chat|tsätti|kaikki)[,!]?\s+)*[!/]?sanokaa(?:\s+kaikki)?(?:\s*[:,]\s*|\s+)(.+)$/iu,
  );
  if (request) {
    const phrase = request[1].trim().replace(/^[”"“«](.+)[”"“»]$/u, '$1');
    if (phrase) {
      if (direct >= 0) answer(direct, phrase);
      else {
        for (let i = 0; i < regulars.length; i++) answer(i, phrase);
        result.chorus = true;
      }
      return result;
    }
  }
  if (/^sanokaa\s*[:!,]?$/i.test(message)) {
    answer(direct >= 0 ? direct : 0, 'Mitä sanotaan? Kirjoita vaikka sanokaa 67.');
    return result;
  }
  const named =
    direct >= 0
      ? direct
      : regulars.findIndex((r) =>
          message
            .toLowerCase()
            .split(/[^a-zäöå]+/i)
            .includes(r.name.toLowerCase()),
        );
  const replies=dialogue(state,message,named);
  if(replies) {
    result.lines=replies;
    return result;
  }
  const topic = regulars.findIndex((r) => r.pattern.test(message));
  const actor = named >= 0 ? named : topic >= 0 ? topic : (state.spoken++ + book.streams) % regulars.length;
  const profile = regulars[actor];
  const response = /kuka|esittele|mitä teet|kerro its/i.test(message)
    ? profile.intro
    : /^(moi|hei|terve|huomenta|iltaa|moikka)\b/i.test(message)
      ? 'Moikka! ' + profile.intro
      : /kiitos|kiitti/i.test(message)
        ? 'Kiitos sullekin kun pidät meille seuraa!'
        : /selfie|omakuv|kasvo/i.test(message)
          ? 'Kokeile Käännä-painiketta tai V:tä. Ota kuva P:llä!'
          : /tube|julkais/i.test(message)
            ? 'Avaa Mun Tube puhelimesta ja valitse kuva galleriasta.'
            : /mitä kuuluu|miten menee/i.test(message)
              ? 'Hyvää, just sopivasti aikaa katsoa tätä lähetystä!'
              : topic === actor || message.includes('?')
                ? profile.answer
                : profile.intro;
  answer(actor, response);
  return result;
}
function replyToSound(w) {
  const voiceReplies = [
    'Hyvin kuuluu tänne asti!',
    'Terveisiä chatista!',
    'Jatka vaan, kuunnellaan.',
    'Moikka, täälläkin ollaan linjoilla!',
    'Äänimittari näyttää eloa!',
    'Kiva kuulla sun ääntä!',
    'Mikki toimii täällä päässä.',
    'Terveisiä takaisin!',
    'Kiva kun juttelet meidän kanssa!',
    'Nytkin kuului hyvin.',
  ];
  const n = channelChat.spoken++;
  liveReply(w, (n * 5 + book.streams) % regulars.length, voiceReplies[n % voiceReplies.length]);
}
// Match conversational Finnish with or without a question mark or keyboard umlauts.
const smallTalk = [
  {
    key: 'school',
    test: /koulu|koulus|l[aä]ksy|koeviik|kokeet|oppitun|v[aä]litun/,
    answers: [
      [
        11,
        'Koulussa oli tänään tuplatunti matikkaa. Välkällä pelattiin futista.',
        'Meidän ryhmä sai esitelmän valmiiksi. Ihan hyvä fiilis nyt!',
      ],
      [
        10,
        'Kuviksessa piirrettiin oma sarjakuva. Mun päähenkilö on kettu.',
        'Tänään opin tekemään varjostuksia. Miten sun koulussa meni?',
      ],
      [
        3,
        'Meillä oli välkällä muistipariturnaus. Hävisin vikassa erässä.',
        'Sain läksyt tehtyä ennen striimiä!',
      ],
    ],
  },
  {
    key: 'day',
    test: /p[aä]iv[aä]|kuuluu|kuulumis|miten\s+(?:teill|sul|men|voit|voidaan)|mit[aä]\s+(?:menoo|menee|j[aä]b[aä]t)|mit[eäa]s?\s+menee|mites\s+(?:sul|teil|t[aä]n[aä][aä]n)/,
    answers: [
      [
        10,
        'On! Näin kaverin ja käytiin jäätelöllä.',
        'On ollut kiva päivä! Sain mun sarjakuvan valmiiksi. Miten sulla?',
        'Ihan hyvä, kiitos kun kysyit. Piirtelin vähän ennen striimiä.',
      ],
      [
        11,
        'Oli pitkä koulupäivä. Nyt ehdin jutella täällä hetken!',
        'Vähän väsyttää vielä, mutta futis välkällä piristi.',
        'Nyt menee hyvin. Pääsin vihdoin kotiin ja sain läksyt tehtyä.',
      ],
      [0, 'Mun päivä parani kun sain kuvan sateenkaaresta.', 'Hyvää kuuluu, kävin kuvaamassa ilta-aurinkoa.'],
      [1, 'Oli kiva ajella. Pyöräkin sai uuden värin!', 'Hyvin meni, kävin kaverin kanssa tallilla.'],
      [
        2,
        'On! Tänään onnistui jopa ensimmäinen pannukakku.',
        'Mulla on ihan hyvä päivä. Leipaisin aamulla pullaa.',
      ],
      [3, 'Joo, uusi ennätys Kattoloikassa!', 'Ihan jees. Pelasin kaverin kanssa koulun jälkeen.'],
      [4, 'On, näin pihalla ekaa kertaa tikankontin!', 'Aika rauhallinen päivä. Bongasin kolme eri lintua.'],
      [5, 'Hyvin menee. Löysin uuden reitin kotiin.', 'Sateesta huolimatta oli hauska retki.'],
      [6, 'Tänään on soinut hyvä biisi päässä aamusta asti.', 'Hyvää kuuluu. Sain miksauksen valmiiksi!'],
      [
        7,
        'Mukava päivä, siirsin huonekalut taas uuteen järjestykseen.',
        'Hyvin menee. Sain lukulampun vihdoin paikalleen.',
      ],
      [8, 'Joo! Kävin aamulla uimassa ja nyt huilaan.', 'Tänään vähän väsyttää treenin jälkeen.'],
      [9, 'Aika pitkä vuoro, mutta kohta on vapaata.', 'Kiva päivä. Ehdin tänään jutella täälläkin.'],
    ],
  },
  {
    key: 'plans',
    test: /mit[aä].*(?:teet|teke|tekis|puuhaa|meinaa|aiot|teitt|teitte|tekem)|suunnitelm|mit[säa]s?\s+puuha/,
    answers: [
      [
        10,
        'Piirrän samalla kun katon tätä. Teen sulle oman kanavalogon!',
        'Mietin minkä väriset tussit otan huomenna mukaan.',
      ],
      [
        11,
        'Pitäis pakata futiskamat. Vielä ehtii hetken hengailla täällä.',
        'Ajattelin lähteä kohta kentälle kavereiden kanssa.',
      ],
      [3, 'Kokeilen vielä yhtä kierrosta Valoruudukkoa.', 'Odotan että kaveri pääsee mukaan pelaamaan.'],
    ],
  },
  {
    key: 'weather',
    test: /(?:^|\s)s[aä][aä](?:$|[ ?!])|sataa|aurinkoi|sateista|keli\b/,
    answers: [
      [
        0,
        'Mä tykkään ilta-auringosta. Silloin saa pehmeitä varjoja.',
        'Sateellakin saa hienoja kuvia, varsinkin märästä kadusta.',
      ],
      [4, 'Mun lempikeli on heti sateen jälkeen.', 'Katselen jo pilviä, pääsisköhän kohta ulos.'],
    ],
  },
  {
    key: 'food',
    test: /sy[oö]t|s[oö]itte|s[oö]it|ruoka|ruuaksi|n[aä]lk[aä]/,
    answers: [
      [11, 'Koulussa oli makaronilaatikkoa. Otin kaksi kertaa!', 'Välipalaksi tein pari leipää ja kaakaota.'],
      [2, 'Mulla on pizza uunissa. Mitä täytteitä sä laittaisit?', 'Söin just lämpimän sämpylän.'],
      [10, 'Mä söin tänään lettuja mansikkahillolla.', 'Söin välipalaksi omenan.'],
    ],
  },
  {
    key: 'favorite',
    test: /lempi(?:peli| peli)|mit[aä].*pelaa|pelataanko|pelaat(?:te)?ko/,
    answers: [
      [3, 'Kattoloikka! Kuka uskaltaa haastaa mun ennätyksen?', 'Tänään mennään Valoruudukolla.'],
      [11, 'Futista ulkona ja muistipareja bussissa.', 'Mä pelaan yleensä kavereiden kanssa.'],
      [10, 'Muistiparit, tykkään niistä kuvista!', 'Pelataan jotain missä saa rakentaa oman talon.'],
    ],
  },
  {
    key: 'hello',
    test: /^(?:moi+|moikka|hei+|huomenta|ilta[aä]|terve|heippa|mor[oj]|hellou?)(?:\s|!|,|$)/,
    answers: [
      [10, 'Moi! Kiva nähdä taas.', 'Heippa, just ehdin mukaan!'],
      [11, 'Moro! Täällä ollaan.', 'Moi, terveisiä kentältä!'],
      [5, 'Terve! Missäs tänään mennään?', 'Sieltä se lähetys alkoi, moi kaikki!'],
    ],
  },
];
function answerEveryday(state, message, named, answer) {
  const clean = message.toLowerCase().trim().replace(/\s+/g, ' ');
  if (/mik[aä] p[aä]iv[aä] (?:nyt|t[aä]n[aä][aä]n|on)/.test(clean)) {
    const weekday = new Date().toLocaleDateString('fi-FI', { weekday: 'long' });
    answer(named >= 0 ? named : 10, 'Tänään on ' + weekday + '!');
    return true;
  }
  const matches = smallTalk.filter((t) => t.test.test(clean));
  const topic = matches.find((t) => ['food', 'weather', 'favorite'].includes(t.key)) || matches[0];
  if (!topic) return false;
  if (topic.key === 'weather') {
    const text = {
      sun: 'Täällä on poutaa, just hyvä keli lähteä ulos!',
      rain: 'Täällä sataa! Onneksi on takissa huppu.',
      fog: 'Sumuista on. Kauimmaisia taloja tuskin näkee.',
    }[weatherNow()];
    answer(named >= 0 ? named : 0, text);
    if (named < 0) answer(4, topic.answers[1][1 + (state.spoken++ % 2)]);
    return true;
  }
  const requested = named >= 0 ? topic.answers.filter((a) => a[0] === named) : topic.answers;
  if (!requested.length) {
    const r = regulars[named];
    answer(named, topic.key === 'hello' ? 'Moi! ' + r.intro : topic.key === 'plans' ? r.intro : r.answer);
    return true;
  }
  const key = topic.key + '-' + named,
    n = state.turns[key] || 0;
  state.turns[key] = n + 1;
  const offset = named >= 0 || n === 0 ? 0 : (n - 1) % requested.length;
  const count = named >= 0 ? 1 : min(3, requested.length);
  for (let i = 0; i < count; i++) {
    const [who, ...options] = requested[(offset + i) % requested.length];
    const reply = options[n % options.length];
    answer(
      who,
      who === 10 && /kuuluu|miten menee/.test(clean) && reply.startsWith('On!')
        ? 'Hyvää kuuluu! Näin kaverin ja käytiin jäätelöllä.'
        : reply,
    );
  }
  return true;
}
