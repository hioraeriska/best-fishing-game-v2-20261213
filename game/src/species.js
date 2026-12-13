// species.js — the sixteen reservoir fish and what each one swallowed.
export const SPECIES = [
  { id:'plate-carp',   name:'License-Plate Carp', junk:'a bent license plate', value:64, size:1.25, body:'#c96f2e', belly:'#f2c184', fin:'#8a3f16', mark:'bands',  spot:2, hour:'dawn',  rarity:'rare' },
  { id:'tire-perch',   name:'Tire Perch',         junk:'a bicycle tire',       value:38, size:1.0,  body:'#5d7a52', belly:'#d8dfae', fin:'#31452c', mark:'stripes',spot:1, hour:'day',   rarity:'uncommon' },
  { id:'cap-bream',    name:'Bottlecap Bream',    junk:'nine bottlecaps',      value:22, size:0.82, body:'#b8a24a', belly:'#f4e3a1', fin:'#7a6420', mark:'scales', spot:0, hour:'day',   rarity:'common' },
  { id:'cork-pike',    name:'Cork Pike',          junk:'a wine cork',          value:30, size:1.12, body:'#4f7d72', belly:'#cfe3cf', fin:'#274a42', mark:'spots',  spot:1, hour:'dusk',  rarity:'uncommon' },
  { id:'key-eel',      name:'Keyring Eel',        junk:'a ring of brass keys', value:57, size:1.18, body:'#6b5a8a', belly:'#cbbfe0', fin:'#3d3157', mark:'bands',  spot:2, hour:'night', rarity:'rare' },
  { id:'boot-cat',     name:'Boot Catfish',       junk:'one left boot',        value:45, size:1.2,  body:'#71543c', belly:'#d9bd93', fin:'#46301e', mark:'spots',  spot:2, hour:'dusk',  rarity:'uncommon' },
  { id:'coin-gudgeon', name:'Coin Gudgeon',       junk:'a pocket of coins',    value:26, size:0.7,  body:'#c9a227', belly:'#f7e7ae', fin:'#8a6d12', mark:'scales', spot:0, hour:'dawn',  rarity:'common' },
  { id:'mirror-minnow',name:'Mirror Minnow',      junk:'a hand mirror',        value:18, size:0.6,  body:'#9fb6b8', belly:'#eef4f2', fin:'#5d7a7d', mark:'plain',  spot:0, hour:'day',   rarity:'common' },
  { id:'kettle-sturgeon',name:'Kettle Sturgeon',  junk:'a copper kettle',      value:92, size:1.45, body:'#8a5a44', belly:'#e8c39a', fin:'#54341f', mark:'bands',  spot:2, hour:'night', rarity:'legendary' },
  { id:'chain-pickerel',name:'Chain Pickerel',    junk:'a length of chain',    value:41, size:1.08, body:'#54704a', belly:'#d5e0b8', fin:'#2f4429', mark:'stripes',spot:1, hour:'dawn',  rarity:'uncommon' },
  { id:'lamp-fish',    name:'Lampshade Fish',     junk:'a paper lampshade',    value:34, size:0.9,  body:'#d9c9a3', belly:'#fbf3dd', fin:'#a68d55', mark:'plain',  spot:1, hour:'night', rarity:'uncommon' },
  { id:'anchor-bass',  name:'Anchor Bass',        junk:'a toy anchor',         value:52, size:1.15, body:'#46606e', belly:'#c3d3d8', fin:'#26383f', mark:'stripes',spot:2, hour:'day',   rarity:'rare' },
  { id:'spoon-trout',  name:'Spoon Trout',        junk:'a silver spoon',       value:24, size:0.85, body:'#a86a5a', belly:'#f0d2c2', fin:'#6e3d30', mark:'spots',  spot:0, hour:'dawn',  rarity:'common' },
  { id:'clock-carp',   name:'Clockwork Carp',     junk:'a stopped pocket watch',value:78,size:1.22, body:'#b07a2e', belly:'#f2d49a', fin:'#6e4a14', mark:'scales', spot:2, hour:'dusk',  rarity:'legendary' },
  { id:'net-eel',      name:'Ghost-Net Eel',      junk:'a tangle of old net',  value:49, size:1.16, body:'#7a8a7d', belly:'#dde5d5', fin:'#47544a', mark:'bands',  spot:1, hour:'night', rarity:'rare' },
  { id:'bell-perch',   name:'Bell Perch',         junk:'a bicycle bell',       value:20, size:0.75, body:'#c25e4a', belly:'#f4cdbd', fin:'#7d3626', mark:'stripes',spot:0, hour:'day',   rarity:'common' },
];

export const SPOTS = [
  { name:'The Shallows', note:'minnows and bottlecaps', depth:0.32 },
  { name:'The Sunken Road', note:'perch along the old tarmac', depth:0.55 },
  { name:'The Deep Channel', note:'carp, eels and heavier salvage', depth:0.82 },
];

export const BAITS = [
  { name:'Bread Crust', note:'honest fish, small salvage' },
  { name:'Brass Spinner', note:'draws fish that swallowed metal' },
  { name:'Glow Grub', note:'night feeders rise for it' },
];

export const GEAR = [
  { id:'rod',  name:'Longer Rod',   note:'casts reach the deep channel sooner', costs:[40,90,160] },
  { id:'line', name:'Braided Line', note:'tension band widens, fewer snaps',    costs:[35,80,150] },
  { id:'winch',name:'Barge Winch',  note:'each pulse pulls the fish closer',    costs:[50,110,190] },
  { id:'lamp', name:'Dawn Lamp',    note:'rare salvage glints before the bite', costs:[45,100,175] },
];

export function speciesForCast(spot, hourName, baitIndex, roll) {
  const pool = SPECIES.map((fish) => {
    let weight = fish.rarity === 'common' ? 30 : fish.rarity === 'uncommon' ? 17 : fish.rarity === 'rare' ? 8 : 3;
    if (fish.spot === spot) weight *= 2.6;
    if (fish.hour === hourName) weight *= 2.2;
    if (baitIndex === 1 && fish.value >= 38) weight *= 1.8;
    if (baitIndex === 2 && fish.hour === 'night') weight *= 2.4;
    if (baitIndex === 0 && fish.rarity === 'common') weight *= 1.7;
    return { fish, weight };
  });
  const total = pool.reduce((sum, entry) => sum + entry.weight, 0);
  let needle = roll * total;
  for (const entry of pool) {
    needle -= entry.weight;
    if (needle <= 0) return entry.fish;
  }
  return pool[0].fish;
}
