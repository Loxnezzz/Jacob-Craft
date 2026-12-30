// Things you wear on your face, look through or hide behind: glasses, night vision goggles, binoculars and shields.
// Items are numbered in this order and saved by number: only ever add to the end.
const face = (art, armor, desc, more) => ({ art, stack: 1, eyewear: true, armor: Object.assign({ slot: 0, pts: 1, dur: 300, tough: 0 }, armor), desc, ...more });
const shield = (dur, guard, power, desc, more) => ({ stack: 1, shield: { dur, guard, power }, desc, ...more });
export const GEAR = [
  ['round_glasses', 'Round Glasses', face('round_glasses', { smart: true }, 'Look smart, be smart: you earn a quarter more XP.')],
  ['sunglasses', 'Sunglasses', face('sunglasses', { shade: true }, 'Too cool. The sun no longer dazzles you.')],
  ['heart_glasses', 'Heart Glasses', face('heart_glasses', { love: true }, 'Animals trust you at first sight: they are always tamed on the first treat.')],
  ['star_glasses', 'Star Glasses', face('star_glasses', { lucky: true }, 'Superstar! Ores sometimes give you extra.')],
  ['glasses_3d', '3D Glasses', face('glasses_3d', {}, 'Whoa. Everything looks so three-dimensional.')],
  ['night_goggles', 'Night Vision Goggles', face('night_goggles', { nv: true, dur: 700 }, 'See in the dark. Press N to turn them on and off.', { glow: true })],
  ['binoculars', 'Binoculars', { art: 'binoculars', stack: 1, optic: { lenses: 2, min: 2, max: 16, start: 6 }, desc: 'Hold right click to look. Scroll to zoom in and out.' }],
  ['wooden_shield', 'Wooden Shield', shield(180, 0.8, null, 'Stops most of a hit from the front.')],
  ['iron_shield', "Knight's Shield", shield(450, 1, null, 'Stops every hit from the front.')],
  ['frost_shield', 'Frost Shield', shield(650, 1, 'frost', 'Freezes whoever hits it.', { glow: true })],
  ['mirror_shield', 'Mirror Shield', shield(900, 1, 'mirror', 'Sends arrows and magic straight back, and half of every punch.')],
  ['ember_shield', 'Dragonfire Shield', shield(1200, 1, 'ember', 'Sets whoever hits it on fire.', { rare: true, glow: true })],
  ['storm_shield', 'Storm Shield', shield(1600, 1, 'storm', 'Lightning jumps to whoever hits it, and to their friends.', { rare: true, glow: true })],
];
// [result, [rows], { letter: ingredient }] or [result, ...ingredients]
export const GEAR_RECIPES = [
  ['round_glasses', ['GCG'], { G: 'glass', C: 'copper_ingot' }],
  ['sunglasses', 'round_glasses', '#coal'],
  ['heart_glasses', 'round_glasses', 'flower_rosebell'],
  ['star_glasses', 'round_glasses', 'gold_ingot'],
  ['glasses_3d', 'round_glasses', 'stained_glass_red', 'stained_glass_blue'],
  ['night_goggles', ['LCL', 'GSG'], { L: 'leather', C: 'copper_ingot', G: 'glass', S: 'sunstone_shard' }],
  ['binoculars', ['C.C', 'CLC', 'G.G'], { C: 'copper_ingot', L: 'leather', G: 'glass' }],
  ['wooden_shield', ['PIP', 'PPP', '.P.'], { P: '#planks', I: 'iron_ingot' }],
  ['iron_shield', ['IGI', 'III', '.I.'], { I: 'iron_ingot', G: 'gold_ingot' }],
  ['frost_shield', ['FFF', 'FSF', '.F.'], { F: 'frostite_shard', S: 'iron_shield' }],
  ['mirror_shield', ['DGD', 'GSG', '.D.'], { D: 'diamond', G: 'glass', S: 'iron_shield' }],
  ['ember_shield', ['E.E', 'ESE', '.E.'], { E: 'emberite_ingot', S: 'iron_shield' }],
  ['storm_shield', ['GHG', 'GSG', '.G.'], { G: 'gold_ingot', H: 'storm_heart', S: 'iron_shield' }],
];
