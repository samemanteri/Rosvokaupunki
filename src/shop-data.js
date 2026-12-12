// OSM -> display data only. No link to targets, inventory, addresses or gameplay.
function readShopSigns(elements, coords) {
  const signs = [];
  const category = {
    cafe: 0,
    bakery: 0,
    confectionery: 0,
    ice_cream: 0,
    pastry: 0,
    chocolate: 0,
    coffee: 0,
    greengrocer: 1,
    supermarket: 1,
    convenience: 1,
    deli: 1,
    cheese: 1,
    food: 1,
    kiosk: 1,
    organic: 1,
    general: 1,
    clothes: 2,
    shoes: 2,
    tailor: 2,
    bag: 2,
    fabric: 2,
    fashion: 2,
    sports: 2,
    boutique: 2,
    florist: 3,
    garden_centre: 3,
    plants: 3,
    books: 4,
    stationery: 4,
    newsagent: 4,
    copyshop: 4,
    art: 4,
    music: 4,
    toys: 4,
    games: 4,
    restaurant: 5,
    fast_food: 5,
    bar: 5,
    pub: 5,
    biergarten: 5,
    food_court: 5,
    hairdresser: 6,
    beauty: 6,
    cosmetics: 6,
    massage: 6,
    tattoo: 6,
    perfumery: 6,
    pharmacy: 7,
    optician: 7,
    hearing_aids: 7,
    medical_supply: 7,
    electronics: 8,
    computer: 8,
    mobile_phone: 8,
    photo: 8,
    hifi: 8,
    video_games: 8,
    furniture: 9,
    interior_decoration: 9,
    lighting: 9,
    houseware: 9,
    gift: 9,
    kitchen: 9,
    second_hand: 9,
    jewellery: 10,
    watches: 10,
    accessories: 10,
    leather: 10,
    fashion_accessories: 10,
    bicycle: 11,
    outdoor: 11,
    hardware: 11,
    doityourself: 11,
    repair: 11,
    pet: 11,
  };
  for (const e of elements) {
    const t = e.tags;
    if (
      !t ||
      t.access === 'private' ||
      t.disused === 'yes' ||
      t.vacant === 'yes' ||
      t.location === 'underground' ||
      t.indoor === 'room' ||
      (t.level && !String(t.level).split(';').includes('0'))
    )
      continue;
    const type = t.shop || t.amenity;
    if (!Object.hasOwn(category, type)) continue;
    const label = String(t['name:fi'] || t.name || t.brand || '')
      .replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g, '')
      .trim()
      .replace(/\s+/g, ' ');
    if (!label || label.length > 52 || /[<>]|https?:|www\./i.test(label)) continue;
    let p = coords.get(e.id);
    if (e.type === 'way') {
      const nodes = (e.nodes || []).map((id) => coords.get(id)).filter(Boolean);
      if (nodes.length < 4 || nodes[0] !== nodes.at(-1)) continue;
      nodes.pop();
      p = [0, 1].map((k) => nodes.reduce((sum, n) => sum + n[k], 0) / nodes.length);
    } else if (e.type !== 'node') continue;
    if (!p || !p.every((v) => Number.isFinite(v) && Math.abs(v) < 510)) continue;
    signs.push([Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10, category[type], label]);
  }
  return signs;
}
