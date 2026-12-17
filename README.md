# Club Space portal (vanilla JS SPA)
No build step. ES modules need a server:  python3 -m http.server 8000  then open http://localhost:8000
Routes (hash): /#/  /#/menu  /#/menu/<dept>  /#/gate  /#/dashboard
Themes: Club (pink + orange), Downtown (orange), Upstairs (pink + purple), plus light/dark. The spot you pick also filters the menu.
Edit products and prices in assets/js/data.js (prices are samples).
Before launch: set DEMO=false in assets/js/api.js, put your Worker URL in WORKER, and implement /api/login and /api/stkpush there.
Demo staff logins: owner@clubspace.co.ke / owner123, drinks@clubspace.co.ke / drinks123 (same pattern for kitchen, rooms, parking, events).
