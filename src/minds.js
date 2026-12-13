// Per-speaker working memory stays in this scene or chat thread, outside the save.
const streetNames = ('Aino Eeli Saara Eino Nella Leo Iiris Joni Sofia Olli Venla Topi ' +
  'Kerttu Vili Elli Arttu Mila Elias Elsa Valtteri Nora Mika Lumi Roope ' +
  'Alma Eetu Anni Jere Veera Luka Lilli Sami Helmi Aapo Emma Joona ' +
  'Salla Ville Olivia Eemil Nea Ilari Tuuli Atte Ida Niklas Silja Lauri').split(' ');
const interests = [
  ['katukuvaus','Sain eilen kuvaan kaksi aurinkoa.','Toinen näkyi bussin ikkunassa.','Kuvaisitko mieluummin ihmisiä vai maisemia?','sininen','yökuvaus'],
  ['moottoripyörät','Kävin aamulla tallilla valitsemassa uutta väriä.','Päädyin oranssiin, se näkyy kauas.','Minkä värisen pyörän sä ottaisit?','oranssi','rantareitti'],
  ['leipominen','Leivoin tänään pullaa naapurille.','Naapuri toi vaihtokaupassa mustikoita.','Leivotko sä koskaan?','keltainen','mustikkapiirakka'],
  ['pelit','Jäin yhden pisteen päähän ennätyksestä.','Sitten kissa istui näppäimistölle.','Mitä peliä suosittelet?','punainen','Kattoloikka'],
  ['linturetket','Löysin puistosta ihan oudon sulan.','Kiikarilla näin, että puussa istui närhi.','Minkä linnun sä tunnistat äänestä?','vihreä','aamuretki'],
  ['retkeily','Eksyin kotimatkalla tutulla kadulla.','Löysin samalla uuden oikotien puiston läpi.','Mihin kaupunkiin sä lähtisit?','turkoosi','Heinola'],
  ['musiikki','Nauhoitin sateen ropinaa parvekkeella.','Hidastin sen ja sain biisiin bassorummun.','Mitä kuuntelet juuri nyt?','violetti','konemusiikki'],
  ['sisustaminen','Maalasin eilen yhden seinän.','Nyt koko huone näyttää valoisammalta.','Mitä sun unelmakodissa olisi?','vaaleanvihreä','ullakkohuone'],
  ['uinti','Uin tänään kymmenen altaanmittaa.','Kaveri ui koko matkan vierellä selkää.','Tykkäätkö enemmän järvestä vai altaasta?','sininen','iltauinti'],
  ['iltakävelyt','Kävelin töistä kotiin aivan tyhjää katua.','Joku soitti avoimen ikkunan takana pianoa.','Ootko aamu- vai iltaihminen?','tummansininen','tähtitaivas'],
  ['piirtäminen','Mun sarjakuvan kettu löysi vihdoin reppunsa.','Repun sisältä kurkisti pieni lohikäärme!','Mikä sen nimeksi sopisi?','liila','sarjakuvat'],
  ['futis','Meillä oli tänään rankkarikisa välkällä.','Maalivahti teki voittomaalin viimeisellä potkulla!','Mitä paikkaa sä pelaisit?','vihreä','maalivahtina pelaaminen'],
];
const personalStories = regulars.map((_,i)=>audienceThreads.filter(t=>t[0][0]===i));
const extraStories = [
  [
    ['Piirsin tänään kaupungin kokonaan ylhäältä päin.', 'Vasta lopussa tajusin, että kaikki kadut muodostivat kissan naaman.'],
    ['Meiltä loppui kuviksen tunnilla sininen väri.', 'Tein taivaasta oranssin. Nyt koko luokka haluaa maalata auringonlaskuja.'],
    ['Kokeilin piirtää vasemmalla kädellä.', 'Mun ketusta tuli ihan peruna. Annoin sille nimeksi Pottu.'],
    ['Bussissa istui mies jolla oli valtava hattu.', 'Kun mies nousi, hatun alta pilkisti pikkuinen koira. Piirsin ne heti!'],
    ['Piilotin jokaiseen sarjakuvaruutuun pienen tähden.', 'Pikkusisko löysi yhden enemmän kuin mä muistin piirtäneeni.'],
    ['Aloitin eilen ekan animaation.', 'Tein 24 kuvaa ja kettu ehti vasta räpäyttää silmää.'],
    ['Löysin kirjaston kirjasta käsin piirretyn kartan.', 'Se johdatti lastenosastolle suoraan mun lempikirjan luo.'],
    ['Meidän luokka teki oman lehden.', 'Mun vitsisarjakuva pääsi takakanteen. Opettaja nauroi sille ääneen!'],
    ['Tänään tein tussilla muotokuvan Petestä.', 'Pete pyysi että piirrän vielä mestaruuspokaalin viereen.'],
  ],
  [
    ['Meidän futispallo vieri kerran suoraan bussiin.', 'Kuski syötti sen takaisin ennen kuin ovet sulkeutuivat.'],
    ['Tänään treenattiin vain heikommalla jalalla.', 'Osuin ensin kulmalippuun ja sitten ihan yläkulmaan!'],
    ['Koulussa oli tänään liikuntapäivä.', 'Valitsin suunnistuksen. Löydettiin kaverin kanssa kaikki rastit paitsi lähtöpaikka.'],
    ['Unohdin pelipaidan kotiin ennen turnausta.', 'Sain varapaidan, jossa oli numero 99. Nyt se on mun onnennumero.'],
    ['Välkällä tuli niin kova sade että kenttä tulvi.', 'Pelattiin loppumatsi pöytäfutista sisällä. Hävittiin 6–7.'],
    ['Harjoittelin eilen pallon pomputtelua.', 'Sain 32 putkeen! Sitten naapurin koira nappasi pallon.'],
    ['Meidän joukkue sai uuden maskotin.', 'Se on Liisan piirtämä kettu, jolla on ihan liian isot nappikset.'],
    ['Kokeilin selostaa kaverin matsia.', 'Innostuin niin että huusin maalin jo ennen laukausta. Pallo meni ohi.'],
    ['Pelasimme koulun jälkeen lumifutista.', 'Pallo keräsi lunta kunnes sitä ei enää jaksanut potkaista.'],
  ],
];
function newPedMind(p, serial) {
  const rnd=prng(117+serial*319+floor(abs(world.lon)*1000));
  const index=floor(rnd()*interests.length);
  const target=level.userData.parks?.[floor(rnd()*(level.userData.parks?.length||1))];
  return {name:streetNames[serial%streetNames.length], index, rnd, target,
    pace:1.04+rnd()*.66, pause:0, state:{spoken:0,turns:Object.create(null)}, visits:0,
    style:floor(rnd()*4), serial};
}
function pedDecision(p,dt) {
  const m=p.mind;
  if(!m || p.type==='cop')return;
  if(m.pause>0){
    m.pause-=dt;
    p.speed=0;
    return true;
  }
  if((p.wait-=dt)>0)return;
  p.wait=2.8+4.8*m.rnd();
  if(m.target && dist(p,m.target)<4){
    m.target=null;
    m.pause=2.5;
  } else if(m.rnd()<.16) m.pause=.7+m.rnd()*1.7;
  else if(m.target && m.rnd()<.62)
    p.heading=turn(p.heading,atan2(m.target.x-p.x,m.target.y-p.y),.46);
  else p.heading+=(m.rnd()-.5)*1.95;
}
function dialogue(state,message,named,street=null){
  const q=message.toLowerCase().trim().replace(/[?!.]+$/g,'').replace(/\s+/g,' ');
  const follow=/^(?:entä (?:sitten|sinä|sä|sen jälkeen)|ja sitten|jatka|lisää|kerro lisää|miksi|miks|joo|kyllä|ei|okei|mitä sitten|mitä tapahtui sitten)\b/u.test(q) || /^(jatka|lisää|kerro lisää|miksi|entä sä|kyllä)$/.test(q);
  const topic=regulars.findIndex(r=>r.pattern.test(q));
  const i=street?.index ?? (named>=0 ? named : (follow || /muistatko|mitä kerroin|unohda|tykkään|mun nimi/.test(q)) && state.lastTalk!=null ? state.lastTalk :
    topic>=0 ? topic : state.lastTalk ?? (state.spoken%regulars.length));
  const profile=regulars[i], [hobby,start,end,ask,color,favorite]=interests[i];
  const memory=(state.people??={})[i]??={count:0,story:street?.serial%5||0};
  const name=street?.name||profile.name;
  const say=text=>{state.lastTalk=i;memory.count++;return [[i,text]]};
  const next=()=>{
    if(i>=10){
      const pool=extraStories[i-10];
      const pair=pool[memory.story++%pool.length];
      memory.continueWith=pair[1];
      return say(pair[0]);
    }
    const stories=personalStories[i];
    const pair=stories[memory.story++%stories.length];
    if(street || named>=0){
      const parts=pair[0][1].match(/^(.{30,}?[.!?])\s+(.+)$/);
      if(parts){memory.continueWith=parts[2];return say(parts[1]);}
    }
    const lines=say(pair[0][1]);
    if(!street && named<0)lines.push(pair[1]);
    return lines;
  };
  if(/unohda (?:minut|mut|kaikki|mun)/.test(q)){
    delete state.people[i];return [[i,'Selvä, aloitetaan alusta.']];
  }
  const who=message.match(/(?:mun nimi on|nimeni on|kutsu mua|minun nimeni on)\s+([\p{L}-]{1,20})/iu);
  if(who){memory.nick=who[1];return say('Hauska tutustua, '+memory.nick+'! Mä oon '+name+'. '+ask);}
  const like=message.match(/(?:tykkään|tykkaan|pidän|rakastan|mun lempi(?:peli|ruoka|väri|harrastus) on)\s+([^?!.,]{1,42})/i);
  if(like){memory.like=like[1].trim();return say('Painoin mieleen! Mikä siinä on parasta?');}
  if(/muistatko|mun nimi|mistä (?:mä |minä )?(?:tykkään|pidän)|mitä kerroin/.test(q))
    return say([memory.nick && 'Sä olet '+memory.nick+'.',memory.like && 'Muistan kun sanoit ”'+memory.like+'”.'].filter(Boolean).join(' ')||'En vielä tiedä. Kerro vaikka ”tykkään piirtämisestä”.');
  if(/kuka (?:sä |sinä )?(?:oot|olet)|esittele|sun nimi|mikä nimes/.test(q))
    return say('Oon '+name+'. '+(street?'Mun harrastus on '+hobby+'.':profile.intro));
  if(/minne (?:oot|olet|men)|mihin menet/.test(q) && street)
    return say(street.target?'Mun suuntana on '+street.target.name+'. Tule mukaan jos haluat!':'Kiertelen lähikaduilla. '+ask);
  if(/kerro (?:joku |oma |hauska )?(?:tarina|juttu)|mitä tapahtui/.test(q) && !follow){
    if(memory.started){memory.chapter=0;return next();}
    memory.started=true;memory.chapter=1;return say(start);
  }
  if(follow || /kerro lisää|jatka tarinaa/.test(q)){
    if(memory.continueWith){const line=memory.continueWith;memory.continueWith=null;return say(line);}
    if(memory.chapter===1){memory.chapter=2;return say(end+' '+ask);}
    if(memory.chapter===2){memory.chapter=0;return next();}
    if(memory.reason){const r=memory.reason;memory.reason=null;return say(r);}
    return next();
  }
  memory.chapter=0;
  memory.continueWith=null;
  if(/harrast|mist[aä] (?:s[aä] |sin[aä] )?(?:tykk|pid)|lempijuttu/.test(q)){
    memory.reason=start+' '+end;
    return say('Mun juttu on '+hobby+'. Erityisesti '+favorite+'! Entä sulla?');
  }
  if(/lempiv[aä]ri|suosikkiv[aä]ri/.test(q))return say('Mun lempiväri on '+color+'. Mikä sun on?');
  if(/kysy (?:jotain|mult|minul)|kysymys/.test(q)){
    const prompts=[ask,'Mikä oli sun päivän paras hetki?','Jos saisit nyt lähteä minne vaan, mihin menisit?','Mitä haluaisit oppia seuraavaksi?','Kenen kanssa lähtisit seikkailulle?'];
    memory.asked=(memory.asked??-1)+1;
    memory.question=prompts[memory.asked%prompts.length];
    return say(memory.question);
  }
  if(memory.question && !message.includes('?') && !/^(?:mit|miks|ku|onko|kerro|moi|hei)/.test(q)){
    const question=memory.question; memory.question=null;
    return say(question===ask ? 'Ahaa, ”'+q.slice(0,36)+'”! Miten päädyit siihen?' : 'Kiva kun kerroit! '+ask);
  }
  if(/miten (?:saa|voi|voin|pääsee)|mistä (?:saa|löydän|voin)/.test(q)){
    const hints=[
      [/töi|työ|rahaa|tien/, 'Avaa J ja valitse Työt. Kaupunkikierros sopii alkuun.'],
      [/fan|yhteiskuv/, 'Kutsu fani Mun Tubesta ja ota yhteiskuva painamalla 5.'],
      [/striim/, 'Avaa kamera G:llä ja valitse Striimaa. Vähintään 30 sekunnista saa palkan.'],
      [/tont|talon|kodin/, 'Avaa K ja tutki tontteja. Muista säästää rahaa myös rakentamiseen.'],
      [/kaupun|laht|heinol/, 'Paina M ja valitse matkakohde.'],
      [/buss|pysäk/, 'U → Uudet 15 → Bussi. Varaa kolme euroa matkaan.'],
      [/kuv/, 'Avaa kamera G:llä ja ota kuva P:llä. Kuvat löytyvät Galleriasta.']
    ];
    const hit=hints.find(([pattern])=>pattern.test(q));
    if(hit)return say(hit[1]);
  }
  if(/paljonko kello|mitä kello/.test(q))return say('Pelikello näyttää '+hourText()+'.');
  if(/missä (?:ollaan|me|olen)|mikä kaupunki/.test(q))return say('Nyt ollaan täällä – '+world.name+'! '+ask);
  if(/surull|harmittaa|paha mieli|yksinäi|huono päivä/.test(q))
    return say('Voi kurja'+(memory.nick?', '+memory.nick:'')+'. Haluatko kertoa mitä tapahtui?');
  if(/onnistuin|voitin|sain ennäty/.test(q))return say('Jes, hienosti tehty! Miten onnistuit?');
  if(/vitsi|naurata/.test(q))return say(['Miksi kello meni kouluun? Se halusi oppia laskemaan tunteja.','Mitä nolla sanoi kasille? Hieno vyö!','Miksi kirja meni lääkäriin? Sillä oli selkä kipeä.','Mitä lumiukko syö? Jäävuorisalaattia!'][(i+memory.count)%4]);
  if(/poseer|salamanisku/.test(q))return say('Paina ulkona 2, valitse poseeraus ja kokeile sitä kolmosella!');
  if(/moro|^moi|^hei\b/.test(q)&&memory.nick)return say('Moi taas, '+memory.nick+'! '+ask);
  if(street && /moi|hei|kuuluu|terve/.test(q)){
    if(street.visits++===0)return say(['Moi! ','Terve! ','Moikka! ','Heippa! '][street.style]+start);
    return say(['Kiva kun pysähdyit! '+ask,end,ask,start][street.visits%4]);
  }
  if(street && /mitä teet|mitä puuhaat/.test(q))return next();
  const lines=[];
  if(!answerEveryday(state,message,named,(actor,line)=>lines.push([actor,line]))){
    if(/kiitos|kiitti|selfie|omakuv|tube|julkais|sanokaa/i.test(q))return null;
    if(topic>=0 && topic===i && !memory.tip){memory.tip=true;return say(profile.answer);}
    if(/kerro|jutell|jutel|puhu|tarin|kuulu|juttel/.test(q))return next();
    const keyword=q.split(' ').find(w=>w.length>=5 && /^[a-zäöå-]+$/.test(w) && w!==name.toLowerCase());
    return say([keyword?'Mitä tarkoitat sanalla ”'+keyword+'”?':'Kerro vähän tarkemmin, mä kuuntelen.',ask,'En ihan tajunnut. Kerrotko esimerkin?',start+' '+end][memory.count%4]);
  }

  state.lastTalk=lines[0][0];
  return lines;
}
