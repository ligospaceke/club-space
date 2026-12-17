# Club Space portal (vanilla JS SPA)
No build step. ES modules need a server:  python3 -m http.server 8000  then open http://localhost:8000
Routes (hash): /#/ (choose a spot, or that spot's story)  /#/menu  /#/menu/<dept>  /#/gate  /#/dashboard
Downtown and Upstairs have their own colours, fonts, story, menu and nav. Desktop uses a top nav; phones use the side drawer.
Edit products, prices and the scroll story in assets/js/data.js (prices are samples).
Before launch: set DEMO=false in assets/js/api.js, put your Worker URL in WORKER, and implement /api/login and /api/stkpush there.
Demo staff logins: owner@clubspace.co.ke / owner123, drinks@clubspace.co.ke / drinks123 (same pattern for kitchen, pool, events, rooms, parking).
