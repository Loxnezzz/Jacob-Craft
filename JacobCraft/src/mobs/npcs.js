// People who live in the landmarks: a ruler, a sailor, a pilot, a druid... Each role has its own clothes, things to say,
// questions you can ask, jobs to do for them, and a little shop. The Villager class plays them; this file is only their stories.
// hi:     what they say when you walk up            ask: [question, answer (text, or a function of the person)]
// quests: need = items to bring, clear = enemies to get rid of nearby; done in order, then `after` is said instead
import { box, PAT } from './models.js';

const M = PAT.metal, C = PAT.cloth, L = PAT.leather, F = PAT.flat, G = PAT.glow;
const both = (bs) => bs.concat(bs.map(b => Object.assign({}, b, { o: [-(b.o[0] + b.s[0]), b.o[1], b.o[2]] })));

// ---------------------------------------------------------------- hats and things to carry
const CROWN = [box([-4.5, 6.6, -4.5], [9, 1.9, 9], '#f0c030', M, '#c89018'), ...both([box([-4.5, 8.4, -4.5], [1.5, 1.8, 1.5], '#f0c030', M), box([-4.5, 8.4, 3], [1.5, 1.8, 1.5], '#f0c030', M), box([-4.5, 8.4, -0.75], [1.5, 1.8, 1.5], '#f0c030', M)]),
  box([-0.75, 8.4, -4.5], [1.5, 2.6, 1.5], '#f0c030', M), box([-0.75, 8.4, 3], [1.5, 1.8, 1.5], '#f0c030', M), box([-0.6, 7, -4.75], [1.2, 1.2, 0.4], '#e02848', G), ...both([box([-3.4, 7.1, -4.7], [0.9, 0.9, 0.3], '#38b0f0', G)])];
const BANDANA = (c, c2) => [box([-4.3, 5.8, -4.3], [8.6, 2.9, 8.6], c, C, c2), box([-1, 4, 4.1], [2, 2.6, 1], c, C, c2), ...both([box([-3.2, 6.7, -4.45], [0.8, 0.8, 0.2], '#f4f0e4', F)])];
const FLYER = [box([-4.5, 4.6, -4.4], [9, 4, 8.9], '#6a4526', L, '#4a2e18'), ...both([box([-4.7, 0.4, -2.2], [1, 4.6, 4.4], '#6a4526', L, '#4a2e18'), box([-3.7, 5.7, -5.2], [3, 2.1, 0.9], '#c8ccd4', M), box([-3.3, 6.1, -5.35], [2.2, 1.3, 0.3], '#7ad0f0', G)]), box([-0.7, 6.4, -5], [1.4, 0.6, 0.6], '#3a2a1c', L)];
const FURHOOD = [box([-5, 0, 3.4], [10, 9, 1.6], '#5a7a92', C, '#48667c'), box([-5, 7.7, -4.6], [10, 1.4, 9.4], '#5a7a92', C, '#48667c'), ...both([box([-5.1, 0, -4.4], [1.2, 8.6, 8.6], '#5a7a92', C, '#48667c'), box([-5.4, -0.4, -5.2], [1.7, 9.6, 1.4], '#f0ece2', PAT.fur, '#d8d2c4')]), box([-5.2, 7.6, -5.2], [10.4, 1.9, 1.4], '#f0ece2', PAT.fur, '#d8d2c4')];
const LEAFCROWN = [box([-4.5, 6, -4.5], [9, 1.3, 9], '#4a8a34', PAT.wool, '#2f6420'), ...both([box([-5, 6.6, -3], [1.4, 1.8, 1.4], '#6ab04a', PAT.wool), box([-3.2, 6.8, -5], [1.4, 1.6, 1], '#6ab04a', PAT.wool), box([-4.6, 6.9, 1.6], [1.2, 1.4, 1.4], '#f0b8d8', C)]), box([-0.7, 6.9, -5], [1.4, 1.4, 0.9], '#f8e070', C)];
const SAFARI = [box([-6.2, 6.6, -6.2], [12.4, 0.8, 12.4], '#d8c08a', C, '#c0a870'), box([-4.4, 7.3, -4.4], [8.8, 2.8, 8.8], '#d8c08a', C, '#c0a870'), box([-4.5, 7.4, -4.5], [9, 0.9, 9], '#7a4a26', L)];
const CONEHAT = [box([-6.6, 6.7, -6.6], [13.2, 0.8, 13.2], '#d8b870', C, '#c0a058'), box([-4.8, 7.5, -4.8], [9.6, 1.2, 9.6], '#d8b870', C, '#c0a058'), box([-3, 8.7, -3], [6, 1.1, 6], '#d8b870', C, '#c0a058'), box([-1.3, 9.8, -1.3], [2.6, 1, 2.6], '#d8b870', C, '#c0a058')];
const MUSHROOM = [box([-6, 6.9, -6], [12, 1.8, 12], '#d83a34', PAT.wool, '#b82a28'), box([-4.6, 8.7, -4.6], [9.2, 1.7, 9.2], '#d83a34', PAT.wool, '#b82a28'), box([-2.6, 10.4, -2.6], [5.2, 1, 5.2], '#d83a34', PAT.wool, '#b82a28'), box([-3.6, 8.6, -6.1], [1.8, 1.6, 1.6], '#f8f0e4', F), box([1.8, 7.3, -6.2], [1.7, 1.4, 0.4], '#f8f0e4', F), box([-0.6, 10.7, -2.8], [1.6, 0.9, 1.6], '#f8f0e4', F), box([5, 7.2, 0], [1.2, 1.3, 1.8], '#f8f0e4', F), box([-6.2, 7.3, 1.2], [0.5, 1.2, 1.7], '#f8f0e4', F)];
const TURBAN = (c, c2) => [box([-4.7, 5.7, -4.7], [9.4, 2.2, 9.4], c, C, c2, 2), box([-4.2, 7.8, -4.2], [8.4, 1.8, 8.4], c, C, c2, 2), box([-2.8, 9.5, -2.8], [5.6, 0.9, 5.6], c, C, c2), box([-0.8, 7, -5.1], [1.6, 1.8, 0.6], '#38d088', G)];
const HALO = [box([-3.6, 10.6, -3.6], [7.2, 0.6, 1], '#ffe680', G), box([-3.6, 10.6, 2.6], [7.2, 0.6, 1], '#ffe680', G), ...both([box([-3.6, 10.6, -2.6], [1, 0.6, 5.2], '#ffe680', G)])];
const HEADLAMP = [box([-4.6, 6.8, -4.6], [9.2, 3, 9.2], '#d8a020', M, '#b07c10'), box([-4.6, 6.7, -6], [9.2, 0.8, 1.6], '#b07c10', M), box([-1.2, 7.6, -5.6], [2.4, 2.2, 1.2], '#4a4e58', M), box([-0.8, 8, -5.8], [1.6, 1.4, 0.4], '#fff0a0', G)];
const CAPTAIN = [box([-4.6, 6.8, -4.6], [9.2, 2.6, 9.2], '#f0f0ea', C, '#d4d4cc'), box([-4.6, 6.3, -4.6], [9.2, 0.9, 9.2], '#203058', C), box([-3.6, 6, -6.2], [7.2, 0.6, 1.9], '#101420', L), box([-0.9, 7.1, -4.9], [1.8, 1.5, 0.4], '#f0c030', M)];

const SCEPTER = [box([-0.4, -13, -4.5], [0.8, 0.8, 7], '#f0c030', M), box([-1, -13.7, -6.4], [2, 2.2, 2], '#e02848', G)];
const LANTERN = [box([-1.3, -15.6, -1.6], [2.6, 3, 2.6], '#ffd070', G), box([-1.5, -12.7, -1.8], [3, 0.6, 3], '#3a3e48', M), box([-1.5, -16, -1.8], [3, 0.6, 3], '#3a3e48', M)];
const CANE = [box([-0.45, -19, -1.2], [0.9, 13, 0.9], '#7a5230', PAT.bark), box([-0.5, -6.6, -2.8], [1, 1, 2.6], '#7a5230', PAT.bark)];
const LEAFSTAFF = [box([-0.55, -18, -2], [1.1, 23, 1.1], '#6a4a2a', PAT.bark), box([-2, 4.4, -3.4], [4, 2.4, 4], '#5a9a3c', PAT.wool, '#3a7024'), box([-0.8, 6.6, -2.2], [1.6, 1.6, 1.6], '#b0ff90', G)];
const PICK = [box([-0.4, -11.8, -8], [0.8, 0.8, 10], '#7a5230', PAT.bark), box([-0.55, -15.2, -8.2], [1.1, 7.4, 1.2], '#a8acb8', M)];
const WRENCH = [box([-0.5, -12, -5.4], [1, 1, 6.4], '#b8bcc8', M), box([-1.3, -12.5, -7], [2.6, 2, 1.8], '#b8bcc8', M)];
const BASKET = [box([-2, -14.6, -2], [4, 2.6, 4], '#b08a50', C, '#8a6a3a', 2), box([-1.6, -12.4, -1.6], [1.6, 1.2, 1.6], '#d83a34', PAT.wool), box([0.1, -12.4, 0], [1.5, 1, 1.5], '#c89a6a', PAT.wool)];
const FAN = [box([-0.3, -13, -1.6], [0.6, 2.6, 0.8], '#7a3020', PAT.bark), ...both([box([-2.6, -16.6, -1.4], [2.4, 3.6, 0.4], '#f0d8e0', C, '#e08aa8', 2)])];
const FISHES = [box([-0.2, -15.5, -0.6], [0.4, 4.2, 0.4], '#e0d8c0', F), box([-0.9, -18, -1.4], [1.6, 2.8, 2.2], '#6a9ac0', PAT.scales), box([-0.7, -19.2, -0.9], [1.2, 1.3, 1.2], '#4a7aa0', F)];

const need = (...n) => n, SOME = (n) => n[Math.floor(Math.random() * n.length)];
const near = (v, types, fn, none) => { const f = v.findPlace && v.findPlace(types); return f ? fn(f.dir, Math.max(50, Math.round(f.d / 50) * 50)) : none; };

export const NPCS = {
  // ---------------------------------------------------------------- the castle
  ruler: {
    title: (g) => g ? 'Queen of the Castle' : 'King of the Castle', names: [['King Aldric', 'King Osmund', 'King Leofric'], ['Queen Maribel', 'Queen Rowena', 'Queen Isolde']], wander: 1.6,
    look: (g) => ({ shirt: '#8a1e34', robe: '#8a1e34', robeTrim: '#f0c838', collar: '#f4f0e6', cuff: '#f4f0e6', cape: '#5a1030', capeTrim: '#f4f0e6', pants: '#3a1420', hat: CROWN, handR: SCEPTER, earring: g ? '#f0c838' : null, beardStyle: 'full', elder: true }),
    hi: ['A living visitor! I had almost given up hope.', 'You stand before the crown, traveler. Mind the carpet.', 'Speak softly. My own guards would strike you down.'],
    ask: [
      ['What happened to your castle?', 'A shadow crept in one night. Every knight who touched it was cursed. Now they guard me from everybody, even my friends.'],
      ['How do I beat the knights?', 'Carry a shield! Hold F, or right click with your sword, and turn to face them. Raise it at the very last moment and the blow cannot hurt you at all.'],
      ['Is there treasure here?', 'There is a chest by my bed, and more at the tops of the towers. Take it. Gold is no use to a prisoner.'],
    ],
    quests: [
      { ask: 'Free my halls! Defeat the cursed knights around the castle, then come back to me.', clear: { kinds: ['cursed_knight'], r: 42, name: 'cursed knights' }, reward: [['mirror_shield', 1], ['emerald', 10]], done: 'The curse is lifting! Take the Mirror Shield of my family. It throws arrows back at whoever shot them.' },
      { ask: 'My crown has lost its shine. Bring me 5 Gold Ingots and I will have it mended.', need: need(['gold_ingot', 5]), reward: [['golden_apple', 2], ['diamond', 2]], done: 'Splendid! These apples come from the royal orchard. Save them for a hard fight.' },
    ],
    after: 'You are a friend of the crown for life. My gates are always open to you.',
    trades: [[[['emerald', 6]], ['iron_shield', 1]], [[['emerald', 12]], ['knight_blade', 1]], [[['emerald', 4]], ['golden_apple', 1]], [[['gold_ingot', 2]], ['emerald', 1]]],
  },
  stablehand: {
    title: 'Stable Hand', names: [['Wat', 'Perrin', 'Colm'], ['Tilly', 'Bryn', 'Hazel']], wander: 2,
    look: () => ({ shirt: '#8a6a3a', rolled: true, vest: '#5a3e22', pants: '#4a4030', kneePatch: '#7a6a4a', boots: '#3a2a1a', handR: BASKET, freckles: true }),
    hi: ['Shh, you will scare the horses!', 'The knights leave me alone. I think they like the horses too.', 'Oh good, somebody normal.'],
    ask: [
      ['How do I tame a horse?', 'Right click to hop on. You might get thrown off a few times. When it trusts you, give it a saddle and you can ride anywhere.'],
      ['Can I take one of these?', 'Please do! They hate it here. Just be kind to them.'],
      ['Who lives upstairs?', 'The ruler of the castle, up in the royal rooms. Be careful, one of the cursed knights stands guard there.'],
    ],
    quests: [{ ask: 'The horses are hungry. Could you bring me 6 Apples?', need: need(['apple', 6]), reward: [['saddle', 1], ['emerald', 2]], done: 'Listen to them munch! Here, this saddle is yours.' }],
    after: 'Come back any time. The horses remember you.',
    trades: [[[['emerald', 3]], ['saddle', 1]], [[['emerald', 1]], ['hay_bale', 4]], [[['emerald', 1]], ['carrot', 8]]],
  },
  // ---------------------------------------------------------------- at sea
  castaway: {
    title: 'Captured Sailor', names: [['Finn', 'Barnaby', 'Jonah'], ['Pearl', 'Coral', 'Marina']], wander: 1.2,
    look: () => ({ shirt: '#e8e8e0', shirt2: '#3a5a9a', stripe: 3, rolled: true, pants: '#3a4a6a', kneePatch: '#6a5a3a', boots: '#3a2a1e', hat: BANDANA('#c83a30', '#a02a24'), beardStyle: 'stubble' }),
    hi: ['Psst! Down here. Keep your voice low.', 'You are not one of them! Oh, thank goodness.', 'I have been peeling potatoes for these pirates for a month.'],
    ask: [
      ['Who are these pirates?', 'The worst crew on the water. The captain sleeps in the cabin at the back, with the best chest on the ship.'],
      ['Where is the treasure?', 'Two chests at the back of this deck, right behind the gold. And one more in the cabin upstairs.'],
      ['Any more ships out there?', (v) => near(v, ['shipwreck', 'pirate_ship'], (dir, d) => `There is another one, about ${d} blocks ${dir} of here. Take a boat!`, 'None that I know of. The sea keeps its secrets.')],
    ],
    quests: [{ ask: 'Chase the pirates off this ship and I am a free sailor again. Will you help me?', clear: { kinds: ['pirate'], r: 34, name: 'pirates' }, reward: [['binoculars', 1], ['emerald', 8], ['rocket', 4]], done: 'The ship is ours! Take my binoculars. Hold right click to look, and scroll to zoom in.' }],
    after: 'Fair winds, friend! I will sail her home myself.',
    trades: [[[['emerald', 1]], ['cooked_fish', 6]], [[['emerald', 3]], ['oak_boat', 1]], [[['emerald', 5]], ['spyglass', 1]], [[['raw_fish', 8]], ['emerald', 1]]],
  },
  keeper: {
    title: 'Lighthouse Keeper', names: [['Old Silas', 'Edmund', 'Murdo'], ['Old Agatha', 'Winifred', 'Nell']], wander: 1.4,
    look: () => ({ shirt: '#24406a', collar: '#f0ece0', cuff: '#e0c040', pants: '#2a2e3a', boots: '#1e1e22', scarf: '#d8d0b8', scarf2: '#b84a3a', hat: CAPTAIN, handR: LANTERN, beardStyle: 'full', elder: true }),
    hi: ['Wipe your boots! I just swept.', 'A visitor! The gulls are poor company.', 'The lamp never sleeps, and neither do I.'],
    ask: [
      ['What do you see from up there?', 'Everything! Climb the ladder to the lamp and look around. With binoculars you can even read how far away things are.'],
      ['Seen any pirates?', (v) => near(v, ['pirate_ship'], (dir, d) => `Aye. A ship with dark sails, about ${d} blocks ${dir} of here. They took a sailor.`, 'Not this month. My light scares them off.')],
      ['Is it lonely here?', 'Sometimes. But every ship that gets home safe is a friend I never met.'],
    ],
    quests: [
      { ask: 'My lamp is running low. Bring me 4 Sunstone Shards to keep it burning.', need: need(['sunstone_shard', 4]), reward: [['binoculars', 1], ['emerald', 5]], done: 'Bright as day! Take my spare binoculars. You will spot trouble long before it spots you.' },
      { ask: 'Now I am hungry. Would you cook me 5 fish?', need: need(['cooked_fish', 5]), reward: [['fishing_rod', 1], ['emerald', 6]], done: 'Delicious. This rod never let me down.' },
    ],
    after: 'If you are ever lost at sea, look for my light.',
    trades: [[[['emerald', 6]], ['binoculars', 1]], [[['emerald', 4]], ['compass', 1]], [[['emerald', 2]], ['lantern', 4]], [[['emerald', 3]], ['oak_boat', 1]]],
  },
  // ---------------------------------------------------------------- farms and forests
  miller: {
    title: 'Miller', names: [['Gus', 'Barley Bill', 'Otto'], ['Rosie', 'Clementine', 'Greta']], wander: 1.2,
    look: () => ({ shirt: '#f0e8d4', rolled: true, apron: '#e8e0cc', apronPocket: '#c8b890', pants: '#6a5a44', boots: '#4a3828', hat: [box([-4.4, 6.6, -4.4], [8.8, 2, 8.8], '#f4f0e4', C), box([-4.9, 8.4, -4.9], [9.8, 2.6, 9.8], '#f4f0e4', PAT.wool)], handR: BASKET, blushy: true }),
    hi: ['Come in, come in! Sorry about the flour.', 'Smell that? Fresh bread!', 'The wind is good today, so the bread is good today.'],
    ask: [
      ['What can I bake?', 'So much! Cake, pie, cookies, pizza, donuts... Open your recipes and press Food. You can put a cake on the ground and share it.'],
      ['How do I get wheat?', 'Break tall grass for seeds, use a hoe near water and wait. Tomatoes, corn and potatoes grow too, just plant them.'],
      ['Do the sails really work?', 'They did until a monkey got stuck in them. Long story.'],
    ],
    quests: [
      { ask: 'My bins are empty! Bring me 12 Wheat and I will bake you something special.', need: need(['wheat_item', 12]), reward: [['cake', 1], ['cookie', 8]], done: 'Ta-da! Put the cake down and take a slice.' },
      { ask: 'I want to try pizza! Bring me 3 Tomatoes and 2 Cheese.', need: need(['tomato', 3], ['cheese', 2]), reward: [['pizza', 3], ['emerald', 4]], done: 'It is round! It is hot! It is perfect!' },
    ],
    after: 'You always get the first loaf out of my oven.',
    trades: [[[['wheat_item', 12]], ['emerald', 1]], [[['emerald', 1]], ['bread', 8]], [[['emerald', 2]], ['cake', 1]], [[['emerald', 1]], ['cookie', 8]], [[['emerald', 1]], ['donut', 4]]],
  },
  hermit: {
    title: 'Treehouse Hermit', names: [['Moss', 'Rowan', 'Birk'], ['Willow', 'Fern', 'Juniper']], wander: 1.3,
    look: () => ({ shirt: '#5a7a3a', vest: '#6a4a2a', rolled: true, pants: '#5a4a30', kneePatch: '#8a7a4a', boots: '#4a3420', belt: '#3a2a1a', hat: LEAFCROWN, handR: CANE, hairStyle: 'long', beardStyle: 'full', elder: true }),
    hi: ['You climbed all that way? Sit down, sit down!', 'Careful near the edge.', 'The birds told me somebody was coming.'],
    ask: [
      ['Why do you live in a tree?', 'No Shamblers! They cannot climb ladders. Also, the view.'],
      ['Which animals can I tame?', 'A wolf likes bones, a fox likes berries and a red panda likes apples. Heart Glasses help too. Nobody can resist Heart Glasses.'],
      ['Is anything dangerous nearby?', (v) => near(v, ['warden_grove', 'bandit_camp', 'dungeon'], (dir, d) => `I would stay away from what lives ${dir} of here, about ${d} blocks out.`, 'Only the squirrels.')],
    ],
    quests: [{ ask: 'I am out of snacks. Bring me 8 Berries and I will give you my old bow.', need: need(['berries', 8]), reward: [['bow', 1], ['arrow', 32], ['emerald', 3]], done: 'Mmm! Shoot straight, friend.' }],
    after: 'The door is always open. Well, the ladder is.',
    trades: [[[['emerald', 1]], ['arrow', 20]], [[['emerald', 3]], ['heart_glasses', 1]], [[['berries', 12]], ['emerald', 1]], [[['emerald', 1]], ['apple', 6]]],
  },
  witch: {
    title: 'Mushroom Witch', names: [['Toadwick', 'Morel', 'Fungus Fred'], ['Granny Toadstool', 'Chanterelle', 'Maude']], wander: 1.2,
    look: () => ({ shirt: '#7a3a6a', robe: '#7a3a6a', robeTrim: '#f0d8a0', cuff: '#f0d8a0', pants: '#3a1e34', boots: '#3a2430', hat: MUSHROOM, handR: BASKET, hairStyle: 'curly', beardStyle: 'long', elder: true, glasses: '#5a4a3a' }),
    hi: ['Do not lick the walls. Everybody tries it once.', 'Hee hee! Come in, come in!', 'You smell like adventure. And a little like cow.'],
    ask: [
      ['Is your house a mushroom?', 'Of course! It grew by itself. I only added the door.'],
      ['Can you teach me potions?', 'Build an Alchemy Table. Glowdust, berries and mushrooms do most of the work. The recipe book does the rest.'],
      ['Are you a good witch?', 'I am an excellent witch.'],
    ],
    quests: [
      { ask: 'My soup needs more soup! Bring me 5 Red Mushrooms and 5 Brown Mushrooms.', need: need(['mushroom_red', 5], ['mushroom_brown', 5]), reward: [['healing_potion', 3], ['heart_glasses', 1]], done: 'Perfect! And take these glasses. Animals will adore you.' },
      { ask: 'Now something for my lamp: 6 Glowdust, please.', need: need(['glowdust', 6]), reward: [['swift_potion', 2], ['night_potion', 2]], done: 'Ooh, sparkly! Two of each, fresh from the pot.' },
    ],
    after: 'Hee hee! My favorite customer.',
    trades: [[[['emerald', 3]], ['healing_potion', 1]], [[['emerald', 2]], ['night_potion', 1]], [[['mushroom_red', 6]], ['emerald', 1]], [[['emerald', 2]], ['glowdust', 6]]],
  },
  druid: {
    title: 'Druid', names: [['Taliesin', 'Bran', 'Oakley'], ['Nimue', 'Sorrel', 'Elowen']], wander: 2.4,
    look: () => ({ shirt: '#e4e0cc', robe: '#e4e0cc', robeTrim: '#5a8a3a', cuff: '#5a8a3a', cape: '#3e6a2c', capeTrim: '#8ac060', pants: '#8a7a5a', boots: '#6a5030', hat: LEAFCROWN, handR: LEAFSTAFF, hairStyle: 'long', beardStyle: 'long', elder: true }),
    hi: ['The stones said you would come.', 'Walk softly. This ground is very old.', 'Welcome to the circle.'],
    ask: [
      ['Who built this circle?', 'Nobody remembers. The stones hum when the moon is full. Put your ear against one.'],
      ['Is something under the altar?', 'You have sharp eyes. Dig, if you must. The old ones left a gift there.'],
      ['Tell me about the giants.', 'Great guardians sleep all over the world: in the forest, the ice, the sand and the fire. Beat them all, and the biggest of them will hear about it.'],
    ],
    quests: [{ ask: 'The circle needs flowers. Bring me 5 Sunpetals and 5 Rosebells.', need: need(['flower_sunpetal', 5], ['flower_rosebell', 5]), reward: [['magic_wand', 1], ['glowdust', 6]], done: 'The stones are singing! This wand was waiting for you.' }],
    after: 'The forest knows your name now.',
    trades: [[[['emerald', 4]], ['healing_potion', 2]], [[['emerald', 1]], ['sapling_cherry', 2]], [[['frostite_shard', 2]], ['emerald', 1]], [[['emerald', 8]], ['magic_wand', 1]]],
  },
  // ---------------------------------------------------------------- ruins and danger
  explorer: {
    title: 'Explorer', names: [['Dr. Jasper Flint', 'Professor Quill', 'Rex Harlow'], ['Dr. Ivy Locke', 'Professor Marlowe', 'Tess Harlow']], wander: 2,
    look: () => ({ shirt: '#c8b080', rolled: true, vest: '#8a6a3a', pants: '#7a6844', belt: '#4a3018', pouch: '#6a4a2a', boots: '#4a3018', hat: SAFARI, handR: LANTERN, back: 'pack', beardStyle: 'mustache' }),
    hi: ['Stop! Do not step on anything. Or touch anything.', 'Marvelous, is it not? A thousand years old!', 'I drew a map. Then a monkey ate it.'],
    ask: [
      ['What is inside the temple?', 'Mummies. Lots of cobwebs. A great hall with two chests, and a hole in the floor that leads to a treasure room.'],
      ['Any tips?', 'Bring torches, watch out for lava under the treasure room, and never fight two mummies in one hallway.'],
      ['Why are you standing outside?', 'I am... guarding the entrance. Yes. Somebody has to do it.'],
    ],
    quests: [{ ask: 'Prove that you were inside: bring me 6 Bones for my museum.', need: need(['bone', 6]), reward: [['night_goggles', 1], ['emerald', 6]], done: 'Fascinating! Take my Night Vision Goggles. Wear them and the dark is not dark any more.' }],
    after: 'I will name a room of the museum after you.',
    trades: [[[['emerald', 1]], ['torch', 24]], [[['emerald', 9]], ['night_goggles', 1]], [[['emerald', 4]], ['compass', 1]], [[['bone', 10]], ['emerald', 1]]],
  },
  tradesman: {
    title: 'Captured Merchant', names: [['Bartholomew', 'Sten', 'Dario'], ['Philippa', 'Odette', 'Zara']], wander: 1,
    look: () => ({ shirt: '#3a5a8a', shirt2: '#e0b040', vest: '#c89a3a', cuff: '#e0b040', pants: '#3a2a3a', belt: '#4a3020', pouch: '#e0b040', boots: '#3a2a20', hat: [box([-4.4, 7.2, -4.4], [8.8, 2.4, 8.8], '#3a5a8a', C), box([-4.4, 7.2, -6], [8.8, 0.7, 1.8], '#24406a', F), box([2.6, 9, 0.6], [0.7, 3.6, 2], '#f0ece0', PAT.feathers)], back: 'pack' }),
    hi: ['Help! They took my cart, my cat and my lunch!', 'Are you here to rescue me? Please say yes.', 'Shh, the one on the lookout has good ears.'],
    ask: [
      ['How did they catch you?', 'I stopped to pet a horse. It was a trap. The horse was very nice, though.'],
      ['How many bandits are there?', 'Two by the fire, one near the tents and one up on the lookout. Shoot that one first.'],
      ['What do you sell?', 'The best things in the land. Get me out of here and you will see.'],
    ],
    quests: [{ ask: 'Get rid of the bandits and I will make it worth your time!', clear: { kinds: ['bandit'], r: 30, name: 'bandits' }, reward: [['emerald', 15], ['sunglasses', 1], ['golden_apple', 1]], done: 'Free at last! Fifteen emeralds, as promised. And sunglasses, because you are cool.' }],
    after: 'For you, my friend, everything is half price!', half: true,
    trades: [[[['emerald', 3]], ['sunglasses', 1]], [[['emerald', 5]], ['saddle', 1]], [[['emerald', 2]], ['rifle_rounds', 24]], [[['gold_ingot', 2]], ['emerald', 1]], [[['emerald', 6]], ['star_glasses', 1]]],
  },
  prisoner: {
    title: 'Lost Miner', names: [['Dusty', 'Gruff', 'Tobias'], ['Pebble', 'Ruby', 'Opal']], wander: 1,
    look: () => ({ shirt: '#8a4a2a', rolled: true, pants: '#4a5a7a', vest: '#4a5a7a', boots: '#3a2a1e', kneePatch: '#6a7a9a', hat: HEADLAMP, handR: PICK, beardStyle: 'full', freckles: true }),
    hi: ['Light! Real light! You are not a Bonewalker, are you?', 'I dug left. I should have dug right.', 'How long have I been down here? What day is it?'],
    ask: [
      ['What is this place?', 'A dungeon. Monsters in every room, and treasure at the end of every hallway to make up for it.'],
      ['Where are the good ores?', 'Diamonds hide near the bottom, close to the lava. Big caves are the best place to look, you can see the ore in the walls.'],
      ['How do I get out?', 'Straight up, with a lot of ladders. And a good pickaxe. I broke mine.'],
    ],
    quests: [{ ask: 'I have not eaten in days. Do you have 4 Bread?', need: need(['bread', 4]), reward: [['diamond', 3], ['iron_shield', 1]], done: 'You saved my life! I found these while I was lost. They are yours.' }],
    after: 'I will find my own way home. Probably.',
    trades: [[[['emerald', 1]], ['torch', 24]], [[['coal', 12]], ['emerald', 1]], [[['emerald', 10]], ['diamond', 1]], [[['emerald', 9]], ['night_goggles', 1]]],
  },
  // ---------------------------------------------------------------- snow, sand and sky
  icefisher: {
    title: 'Ice Fisher', names: [['Nanuk', 'Sven', 'Bjorn'], ['Aila', 'Sedna', 'Freya']], wander: 0.8,
    look: () => ({ shirt: '#5a7a92', cuff: '#f0ece2', collar: '#f0ece2', pants: '#48586a', boots: '#e0d8c8', scarf: '#d05a3a', hat: FURHOOD, handR: FISHES, hideEars: true, beardStyle: 'full', blushy: true }),
    hi: ['Close the door! Oh. There is no door.', 'Come in and warm up by the fire.', 'Cold enough for you?'],
    ask: [
      ['Do you live here all year?', 'Yes! In summer it is only a little bit freezing.'],
      ['What is under the rug?', 'The rug? Nothing! Certainly not a secret cellar.'],
      ['Seen any giants?', (v) => near(v, ['mammoth_valley', 'frost_spire'], (dir, d) => `Yes. Something huge lives ${dir} of here, about ${d} blocks away. The ground shakes at night.`, 'Only big footprints. I hope they are old ones.')],
    ],
    quests: [{ ask: 'My fire is almost out. Bring me 10 Coal, please!', need: need(['coal', 10]), reward: [['frost_shield', 1], ['cooked_fish', 6]], done: 'Toasty! Take the Frost Shield off my wall. Anything that hits it freezes on the spot.' }],
    after: 'Stay as long as you like. The fire is warm.',
    trades: [[[['raw_fish', 8]], ['emerald', 1]], [[['emerald', 1]], ['cooked_fish', 8]], [[['emerald', 1]], ['popsicle', 4]], [[['emerald', 2]], ['frostite_shard', 2]]],
  },
  nomad: {
    title: 'Desert Trader', names: [['Tariq', 'Idris', 'Samir'], ['Layla', 'Amira', 'Soraya']], wander: 1.4,
    look: () => ({ shirt: '#e8dcc0', robe: '#d88a3a', robeTrim: '#7a2a5a', cuff: '#7a2a5a', pants: '#8a6a4a', boots: '#8a5a30', scarf: '#7a2a5a', scarf2: '#e0b040', hat: TURBAN('#f0e4c8', '#d8c498'), beardStyle: 'goatee', earring: '#f0c838', back: 'pack' }),
    hi: ['Water, shade and good prices. What more do you need?', 'Sit, sit! The sand will wait.', 'Welcome to the only cool spot for a mile.'],
    ask: [
      ['What is out in the desert?', (v) => near(v, ['desert_temple'], (dir, d) => `A pyramid, half buried, about ${d} blocks ${dir} of here. Something with a very big stinger sleeps under it.`, 'Sand. More sand. Scorpions in the sand.')],
      ['Where do you get your things?', 'I walk from village to village. My feet know every road.'],
      ['Is it always this hot?', 'You should see it in summer. My sandals melted.'],
    ],
    quests: [{ ask: 'I would trade anything for something cold. Bring me 3 Ice Creams!', need: need(['ice_cream', 3]), reward: [['star_glasses', 1], ['emerald', 10]], done: 'Ahhh! Best day of my life. These Star Glasses help you find more ore.' }],
    after: 'May your water never run out, friend.',
    trades: [[[['emerald', 1]], ['orange', 6]], [[['emerald', 5]], ['star_glasses', 1]], [[['emerald', 2]], ['wool_purple', 8]], [[['gold_ingot', 2]], ['emerald', 1]], [[['emerald', 8]], ['ember_shield', 1]]],
  },
  sage: {
    title: 'Sky Sage', names: [['Aurelio', 'Zephyr', 'Cirrus'], ['Celeste', 'Aurora', 'Skye']], wander: 1.6,
    look: () => ({ shirt: '#f0f0f8', robe: '#f0f0f8', robeTrim: '#7ab8f0', cuff: '#7ab8f0', cape: '#a8d0f8', capeTrim: '#ffffff', pants: '#c8d0e0', boots: '#c8b070', hat: HALO, keepHair: true, handR: 'staff', hairStyle: 'long', hair: '#f0ece0', beardStyle: 'long', elder: true }),
    hi: ['You flew all the way up here? I am impressed.', 'Breathe in. The air is clean up here.', 'I can see the whole world, and I saw you coming.'],
    ask: [
      ['How does this island float?', 'It simply never learned how to fall.'],
      ['What is the strongest monster?', 'Two giants. Reefmaw comes out of the sea when you blow the Tide Horn. Stormjaw comes when you beat the Thunder Drum. Stay far away from your house when you call them.'],
      ['Where are the dragons?', (v) => near(v, ['dragon_roost'], (dir, d) => `One circles the heights ${dir} of here, about ${d} blocks away. Give it treats and it may carry you.`, 'They sleep in high places. Look up more often.')],
    ],
    quests: [
      { ask: 'Bring me 4 Frostite Shards and 4 Sunstone Shards: a piece of winter and a piece of summer.', need: need(['frostite_shard', 4], ['sunstone_shard', 4]), reward: [['storm_shield', 1], ['swift_potion', 2]], done: 'Winter and summer make a storm! The Storm Shield is yours. It throws lightning at whoever strikes it.' },
      { ask: 'One more thing. I miss real food. Would you bring me a Burger?', need: need(['burger', 1]), reward: [['golden_apple', 3], ['diamond', 4]], done: 'Oh my. That is wonderful. Do not tell the other sages.' },
    ],
    after: 'The wind will always carry you, friend.',
    trades: [[[['emerald', 4]], ['swift_potion', 1]], [[['emerald', 14]], ['storm_shield', 1]], [[['emerald', 4]], ['dragon_treat', 1]], [[['emerald', 6]], ['star_glasses', 1]]],
  },
  master: {
    title: 'Shield Master', names: [['Master Kenji', 'Master Hiro', 'Master Ren'], ['Master Sakura', 'Master Yuki', 'Master Hana']], wander: 1.4,
    look: (g) => ({ shirt: '#f0ece4', robe: '#c84a5a', robeTrim: '#f8d8e0', cuff: '#f8d8e0', pants: '#3a2a34', belt: '#2a2230', boots: '#5a4030', hat: CONEHAT, handR: g ? FAN : CANE, hairStyle: g ? 'bun' : 'short', beardStyle: 'goatee', elder: true }),
    hi: ['Bow, and be welcome.', 'The petals fall, and the student arrives.', 'You hold your sword like a spoon. We can fix that.'],
    ask: [
      ['Teach me to block.', 'Put a shield in the slot under your boots. Then hold F, or right click with a sword. Face the danger. A shield does nothing for your back.'],
      ['What is a perfect block?', 'Raise the shield just before the hit lands. You take no damage, and your enemy stumbles. Then strike!'],
      ['Can a shield attack?', 'Of course. While you block, left click to shove whoever is in front of you. Each shield also has a power of its own.'],
    ],
    quests: [{ ask: 'A student needs discipline. Bring me 4 Iron Ingots and 8 Cherries.', need: need(['iron_ingot', 4], ['cherries', 8]), reward: [['iron_shield', 1], ['emerald', 6]], done: 'Well done. The iron was for your shield. The cherries were for me.' }],
    after: 'You are no longer a student. You are a friend.',
    trades: [[[['emerald', 5]], ['iron_shield', 1]], [[['emerald', 1]], ['sushi', 4]], [[['emerald', 1]], ['ramen', 2]], [[['emerald', 1]], ['sapling_cherry', 3]]],
  },
  // ---------------------------------------------------------------- places from older worlds too
  pilot: {
    title: 'Pilot', names: [['Ace Mallory', 'Buzz Carter', 'Skip Dawson'], ['Amelia Finch', 'Dot Carter', 'Roxy Vance']], wander: 2.4,
    look: () => ({ shirt: '#8a5a30', collar: '#f0e4c8', cuff: '#f0e4c8', pants: '#8a7a54', boots: '#4a3018', belt: '#4a3018', scarf: '#f4f0e8', scarf2: '#d83a34', hat: FLYER, hideEars: true, handR: WRENCH, beardStyle: 'mustache' }),
    hi: ['Isn\'t she a beauty? Go on, climb in!', 'Perfect flying weather. It is always perfect flying weather.', 'Hey there! Mind the propeller.'],
    ask: [
      ['How do I fly a plane?', 'Right click to get in. W goes faster, the mouse steers and Space climbs. Get up to speed before you pull up. Left click shoots, Shift gets you out.'],
      ['What if I crash?', 'Go slow and you bounce. Go fast and you EXPLODE like a pile of TNT. Ask me how I lost my eyebrows.'],
      ['Can I build one?', 'Sure! You need an engine, a propeller and two wings. Look under Tools in the recipe book.'],
    ],
    quests: [{ ask: 'I need parts. Bring me 8 Iron Ingots and I will give you a spare engine.', need: need(['iron_ingot', 8]), reward: [['plane_engine', 1], ['propeller', 1], ['sunglasses', 1]], done: 'Now you only need wings! Take the sunglasses too. Every pilot needs them.' }],
    after: 'See you in the clouds, ace!',
    trades: [[[['emerald', 6]], ['propeller', 1]], [[['emerald', 8]], ['plane_wing', 1]], [[['emerald', 10]], ['plane_engine', 1]], [[['emerald', 2]], ['rifle_rounds', 24]], [[['emerald', 3]], ['sunglasses', 1]]],
  },
  oldminer: {
    title: 'Old Miner', names: [['Grandpa Coal', 'Rusty', 'Hob'], ['Grandma Quartz', 'Flint', 'Marge']], wander: 2,
    look: () => ({ shirt: '#6a5a4a', rolled: true, vest: '#5a3a24', pants: '#3a3a44', boots: '#2a221c', belt: '#3a2a1a', pouch: '#7a5a34', hat: HEADLAMP, handR: PICK, beardStyle: 'long', elder: true }),
    hi: ['Hear that? The rock is talking.', 'Forty years down here, and I still find new tunnels.', 'Watch your head. And your feet. And everything else.'],
    ask: [
      ['What did you dig for?', 'Coal, iron, gold. And once, a sandwich that I had dropped.'],
      ['How do I see in the dark?', 'Torches! Or Night Vision Goggles, if you are fancy. Put them on and press N to switch them on and off.'],
      ['Where do the tunnels go?', 'All over. Follow the wooden beams. There are chests down here if you look around every corner.'],
    ],
    quests: [{ ask: 'My lunch box is empty. A Beef Stew would make me very happy.', need: need(['beef_stew', 1]), reward: [['night_goggles', 1], ['diamond', 2]], done: 'Just like home! Here, my goggles. My old eyes know the way without them.' }],
    after: 'Dig safe, youngster.',
    trades: [[[['coal', 12]], ['emerald', 1]], [[['emerald', 1]], ['torch', 24]], [[['emerald', 3]], ['iron_pickaxe', 1]], [[['emerald', 9]], ['night_goggles', 1]]],
  },
};

export const npcTitle = (role, gender) => { const t = NPCS[role].title; return typeof t === 'function' ? t(gender) : t; };
export const npcAnswer = (v, a) => typeof a === 'function' ? a(v) : a;
export const npcHello = (role) => SOME(NPCS[role].hi);
