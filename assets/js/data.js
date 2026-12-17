// Branches drive the theme. Prices below are SAMPLES in KES: replace them with your real prices.
export const BRANCH = {
  club: { name: 'Club Space', tag: 'Both spots, one club', img: 'stage.jpg', h: 'Kimana’s night starts here', p: 'Drinks, food, pool, rooms and parking. Pick a spot, order from your phone, pay with M-Pesa.' },
  downtown: { name: 'Downtown', tag: 'Drinks, food and pool table', img: 'pool.jpg', h: 'Cold drinks, hot plates, one more game', p: 'The everyday spot. Beer, beef, sembe, fish and a pool table that is rarely free.' },
  upstairs: { name: 'Upstairs', tag: 'Music, events and rooms', img: 'room.jpg', h: 'Music up high, a bed when it’s over', p: 'DJ and live band nights, big screens, and rooms for after closing.' }
};
export const DEPTS = { drinks: 'Drinks', kitchen: 'Kitchen', rooms: 'Rooms', parking: 'Parking', events: 'Events and pool' };
const B = ['downtown', 'upstairs'], D = ['downtown'], U = ['upstairs'];
const I = (id, dept, name, desc, price, br = B, alc = 0) => ({ id, dept, name, desc, price, br, alc });
export const ITEMS = [
  I('d1', 'drinks', 'Tusker Lager', 'Cold bottle', 250, B, 1), I('d2', 'drinks', 'Viceroy Brandy', 'Bottle', 1800, B, 1),
  I('d3', 'drinks', 'Chrome Brandy', 'Bottle', 1500, B, 1), I('d4', 'drinks', 'Gilbey’s Special Dry Gin', 'Bottle', 1600, B, 1),
  I('d5', 'drinks', 'General Meakins', 'Bottle', 1200, B, 1), I('d6', 'drinks', 'Casa Buena Sangria', 'Sweet red wine', 1400, B, 1),
  I('d7', 'drinks', 'Soda', 'Chilled, 300ml', 100), I('d8', 'drinks', 'Bottled water', '500ml', 80),
  I('k1', 'kitchen', 'Beef and sembe', 'Stewed beef with sembe', 450), I('k2', 'kitchen', 'Fried fish and sembe', 'Whole fried fish', 550),
  I('k3', 'kitchen', 'Nyama choma', 'Half kilo, kachumbari', 700), I('k4', 'kitchen', 'Chips', 'Fresh cut', 250),
  I('r1', 'rooms', 'Standard room', 'One night, sleeps 2', 1500, U), I('r2', 'rooms', 'Double room', 'One night, bigger bed', 2000, U),
  I('p1', 'parking', 'Parking, per hour', 'Secure spot', 50), I('p2', 'parking', 'Overnight parking', 'Until 8am', 200),
  I('e1', 'events', 'Saturday night cover', 'Entry for the night', 300, U), I('e2', 'events', 'Live band ticket', 'Band night entry', 500, U),
  I('e3', 'events', 'VIP table', 'Table for up to 6', 3000, U), I('e4', 'events', 'Pool table, per game', 'Rack and cue', 50, D)
];
export const byId = id => ITEMS.find(i => i.id === id);
