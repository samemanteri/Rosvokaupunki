// Local illustrations for the shop. Only catalogue constants enter the SVG.
const foodArt={
 'Kotiruoka':['🍲','🥣','🧀','🥬','🥩','🦌','🥔','🐟','🥔','🥬'],
 'Leipomo':['🥟','🍞','🥯','🫓','🧈','🥮','🥐','🌿','🥯','🍞'],
 'Hedelmät ja marjat':['🍐','🍊','🥝','🥭','🍍','🍉','🍇','🍓','🫐','🍓'],
 'Katuruoka':['🍔','🍔','🧆','🍟','🍟','🌭','🌮','🌯','🍖','🥙'],
 'Italia':['🍕','🍕','🍕','🧀','🍝','🍝','🍄','🌿','🥟','🍅'],
 'Aasia':['🍣','🍙','🥣','🍜','🍜','🍛','🍛','🍛','🍚','🥢'],
 'Jälkiruoat':['🫐','🥧','🍰','🍫','🍨','🍧','🥞','🧇','🍰','🍫']
};
const foodSwatches=[
 'ef9770 88a342 f6bf54 98a64c 924320 703621 9a4f23 b36b36 f4d474 7ea537',
 'de9b50 834421 e6a448 e1b467 ffc146 f6d487 d78322 d9b163 bd793a 602e1b',
 'a3cf30 ff8312 93c333 f6ae1d ffd239 f14c43 933d91 e9364c 4954af d82954',
 'e38926 f4c970 839848 ffcc45 e28034 cf4a26 f7c04e c68841 b95c26 8acd5b',
 'd94524 c42826 ffbe42 e17536 d4391b ffe298 b58453 77ae38 eac573 c64a2e',
 'ff855a 55ac64 c28141 eab643 d88f27 86ac49 eb7b26 507934 b9823b c28130',
 '443686 b96227 fbd682 582611 fff0cd ff789a e9a048 b76828 754325 4c241a',
 '52240e 34190e c29062 e4b882 81422b 97ab46 78360d ffd671 c7915a 9f1737',
 'fbb742 ff9217 ffdd4c d83819 93132a d71241 6b1054 ffa324 f57993 ffe696',
 'a7e6ff 67c9f8 f6e374 592918 f29515 d48d33 966245 fff1d6 7e4227 f785aa'
].map(row=>row.split(' '));
function drawGrocery(card,id,icon,group){
 const product=foodPackages.get(id);
 const shelf=marketShelves.findIndex(s=>s[0]===group);
 if(!product&&shelf<0){ui(card,'div',icon,'grocery-art');return}
 const i=marketShelves[shelf]?.[3].split('|').findIndex(n=>'menu-'+n.toLowerCase().replaceAll(' ','-')===id);
 const color=product?.[0]||'#'+foodSwatches[shelf%10][i];
 const art=ui(card,'div','','product-art');
 const emoji=(item,x,y,size)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" font-family="Segoe UI Emoji, sans-serif">'+item+'</text>';
 let shape='';
 if(product){
  const [ink,brand,symbol,type]=product;
  const path=type==='bag'?'M19 6H101L96 39L101 77H19L24 39Z':type==='bar'?'M4 20H116V66H4Z':'M22 8H98L93 75H27Z';
  shape='<path d="'+path+'" fill="'+ink+'" stroke="#ffffff80"/><path d="'+path+'" fill="url(#foil-'+id+')"/>'+
   '<text x="60" y="'+(type==='bar'?35:27)+'" text-anchor="middle" fill="white" font-size="12" font-weight="900">'+brand+'</text>'+emoji(symbol,60,type==='bar'?60:65,type==='bar'?22:32);
 }else if(shelf>=7&&shelf<=9){
  const hot=shelf===7;
  shape=(hot?'<path d="M84 33Q116 29 99 53Q94 59 81 57M46 19Q40 14 48 6M62 19Q56 14 64 6" fill="none" stroke="#fff9" stroke-width="4"/>':'<path d="M67 45L79 7H97" fill="none" stroke="#ff7660" stroke-width="4"/>')+
   '<path d="M30 24H90L82 73H38Z" stroke="#fff" stroke-width="2" fill="'+(hot?'#ffeedb':'#c3efff55')+'"/>'+
   '<path d="M34 31H86L80 70H40Z" fill="'+color+'"/><ellipse cx="60" cy="31" rx="26" ry="5" fill="'+color+'"/>'+
   '<path d="M40 34L44 62" stroke="#fff8" stroke-width="4"/>'+emoji(['🍎','🍊','🍍','🍅','🍒','🍓','🫐','🥭','🍓','🍌'][i],85,72,shelf===8?24:0);
 }else{
  shape='<ellipse cx="60" cy="55" rx="51" ry="22" fill="#bacad0"/><ellipse cx="60" cy="51" rx="51" ry="22" fill="#fff5df"/><ellipse cx="60" cy="51" rx="42" ry="16" fill="'+color+'"/>';
  if(shelf===4&&i<3){
   shape+='<ellipse cx="60" cy="41" rx="44" ry="30" fill="#dfa04f" stroke="#ac6524" stroke-width="3"/><ellipse cx="60" cy="41" rx="38" ry="25" fill="#ffd46a"/>';
   for(let j=0;j<12;j++){
    const a=j*2.4,r=Math.sqrt(j)*9;
    shape+='<ellipse cx="'+(60+Math.sin(a)*r)+'" cy="'+(41+Math.cos(a)*r*.65)+'" rx="5" ry="4" fill="'+(i===0?j%2?'#337c33':'#d73322':i===1?'#ba271a':j%2?'#f68d82':'#fff097')+'"/>';
   }
  }else shape+=emoji(foodArt[group]?.[i]??marketShelves[shelf][4].split(" ")[i],60,58,50)+emoji(['🌿','🧈','🍃','🍅','🌿','🥢','🍒'][shelf]??marketShelves[shelf][1],88,61,17);
 }
 art.innerHTML='<svg width="120" height="82" viewBox="0 0 120 82" aria-hidden="true"><defs><linearGradient id="foil-'+id+'"><stop stop-opacity=".35"/><stop offset=".22" stop-color="white" stop-opacity=".24"/><stop offset=".6" stop-opacity="0"/><stop offset="1" stop-opacity=".28"/></linearGradient></defs><ellipse cx="60" cy="73" rx="46" ry="7" fill="#0003"/>'+shape+'</svg>';
}
