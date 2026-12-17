// Edit this file to change what each spot sells. Prices are SAMPLES in KES: replace with your real prices.
export const PROP = {
  downtown: { name: 'Downtown', tag: 'Drinks, food and pool table', hero: 'bar', gate: 'pool', logo: 'logo-downtown.png',
    h: 'Cold drinks, hot plates, one more game.', p: 'Downtown is the everyday spot. Beef, sembe or fish, a pool table, and a bar that stays friendly.' },
  upstairs: { name: 'Upstairs', tag: 'Music, events and rooms', hero: 'stage', gate: 'stage', logo: 'logo-upstairs.png',
    h: 'Music up high. A bed when it’s over.', p: 'Upstairs is where Kimana goes out. DJ nights, live bands, big screens, and rooms for after closing.' }
};
export const DEPTS = {
  drinks: { n: 'Drinks', s: 'Beer, spirits, wine and sodas', img: { downtown: 'shelf', upstairs: 'viceroy' } },
  kitchen: { n: 'Food', s: 'Beef, sembe, fish and more', img: 'tables' },
  pool: { n: 'Pool table', s: 'Pay per game', img: 'pool' },
  events: { n: 'Events', s: 'Cover and tickets', img: 'stage' },
  rooms: { n: 'Rooms', s: 'Stay the night', img: 'neon' },
  parking: { n: 'Parking', s: 'By the hour or overnight', img: 'sign' }
};
const B = ['downtown', 'upstairs'], D = ['downtown'], U = ['upstairs'];
const I = (id, dept, name, desc, price, br = B, alc = 0) => ({ id, dept, name, desc, price, br, alc });
export const ITEMS = [
  I('d1', 'drinks', 'Tusker Lager', 'Cold bottle', 250, B, 1), I('d2', 'drinks', 'Viceroy Brandy', 'Bottle', 1800, B, 1),
  I('d3', 'drinks', 'Chrome Brandy', 'Bottle', 1500, B, 1), I('d4', 'drinks', 'Gilbey’s Special Dry Gin', 'Bottle', 1600, B, 1),
  I('d5', 'drinks', 'General Meakins', 'Bottle', 1200, B, 1), I('d6', 'drinks', 'Casa Buena Sangria', 'Sweet red wine', 1400, B, 1),
  I('d7', 'drinks', 'Soda', 'Chilled, 300ml', 100), I('d8', 'drinks', 'Bottled water', '500ml', 80),
  I('k1', 'kitchen', 'Beef and sembe', 'Stewed beef with sembe', 450, D), I('k2', 'kitchen', 'Fried fish and sembe', 'Whole fried fish', 550, D),
  I('k3', 'kitchen', 'Nyama choma', 'Half kilo with kachumbari', 700, D), I('k4', 'kitchen', 'Chips', 'Fresh cut', 250, D),
  I('e4', 'pool', 'Pool table, one game', 'Rack and cue', 50, D),
  I('e1', 'events', 'Saturday night cover', 'Entry for the night', 300, U), I('e2', 'events', 'Live band ticket', 'Band night entry', 500, U),
  I('e3', 'events', 'VIP table', 'Table for up to 6', 3000, U),
  I('r1', 'rooms', 'Standard room', 'One night, sleeps 2', 1500, U), I('r2', 'rooms', 'Double room', 'One night, bigger bed', 2000, U),
  I('p1', 'parking', 'Parking, per hour', 'Secure spot', 50), I('p2', 'parking', 'Overnight parking', 'Until 8am', 200)
];
export const byId = id => ITEMS.find(i => i.id === id);
// The story scrolls top to bottom. Each scene has a background photo and a few quick-add items.
export const STORY = {
  downtown: [
    { id: 'lunch', k: 'Midday', t: 'Lunch is on', p: 'Beef and sembe, fried fish, nyama choma. Order from your table and it comes out hot.', img: 'tables', dept: 'kitchen', pick: ['k1', 'k2', 'k3'], cta: 'See the food menu' },
    { id: 'game', k: 'Afternoon', t: 'Game on', p: 'Rack up at the pool table. Pay for a game from your phone, no queue at the counter.', img: 'pool', dept: 'pool', pick: ['e4'], cta: 'Pay for a game' },
    { id: 'bar', k: 'Sundown', t: 'Pull up a stool', p: 'A cold Tusker, a bottle of Viceroy or something soft. The bar is long and the seats are free.', img: 'bar', dept: 'drinks', pick: ['d1', 'd2', 'd7'], cta: 'See all drinks' },
    { id: 'park', k: 'On the road', t: 'Park easy', p: 'Leave the car with us by the hour or overnight, and pay before you arrive.', img: 'sign', dept: 'parking', pick: ['p1', 'p2'], cta: 'Reserve parking' }
  ],
  upstairs: [
    { id: 'doors', k: 'Doors', t: 'The room wakes up', p: 'Neon on, sound check done, Tusker on ice. Start with a drink and find your table.', img: 'neon', dept: 'drinks', pick: ['d1', 'd4', 'd6'], cta: 'See all drinks' },
    { id: 'dj', k: 'Peak', t: 'The DJ takes over', p: 'Big speakers, a crowd on its feet and every phone in the air. Cover gets you in.', img: 'dj2', dept: 'events', pick: ['e1'], cta: 'Get cover' },
    { id: 'band', k: 'Live', t: 'Band night', p: 'Drums, keys and a floor that sings along. Book a table if you want the best view.', img: 'drums', dept: 'events', pick: ['e2', 'e3'], cta: 'See all events' },
    { id: 'after', k: 'After', t: 'Don’t drive home', p: 'Skip the late ride. Book a room upstairs, sleep it off and park the car with us.', img: 'balcony', dept: 'rooms', pick: ['r1', 'r2'], cta: 'Book a room' }
  ]
};
