const http = require('http');
let events = [];
const MY_KEY = "gravity-bloxfruit";
function clean(){
  const now = Date.now();
  events = events.filter(x => now - x.t < 120000);
}
const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(200); return res.end(); }
  if (req.url.startsWith('/events') && req.method === 'GET') {
    clean();
    const url = new URL(req.url, 'http://localhost');
    const bossFilter = (url.searchParams.get('boss') || '').toLowerCase();
    let list = events;
    if (bossFilter) list = list.filter(e => e.boss.toLowerCase() === bossFilter);
    list = [...list].sort((a,b) => b.t - a.t);
    res.writeHead(200, {'Content-Type':'application/json'});
    return res.end(JSON.stringify(list.map(e => ({boss:e.boss, sea:e.sea, players:e.players, job:e.job}))));
  }
  if (req.url === '/push' && req.method === 'POST') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        if (data.apiKey !== MY_KEY) {
          res.writeHead(200, {'Content-Type':'application/json'});
          return res.end(JSON.stringify({ok:false}));
        }
        clean();
        const e = { boss: data.boss, sea: data.sea, players: data.players, job: data.job, t: Date.now() };
        const old = events.find(x => x.job === e.job && x.boss === e.boss);
        if (old) {
          old.t = Date.now(); old.players = e.players;
          res.writeHead(200, {'Content-Type':'application/json'});
          return res.end(JSON.stringify({ok:true, dup:true}));
        }
        events.unshift(e);
        if (events.length > 1000) events = events.slice(0,1000);
        res.writeHead(200, {'Content-Type':'application/json'});
        return res.end(JSON.stringify({ok:true}));
      } catch(err) {
        res.writeHead(200, {'Content-Type':'application/json'});
        return res.end(JSON.stringify({ok:false}));
      }
    });
    return;
  }
  res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'});
  res.end(`
  <html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>
    body{background:#fff;margin:0;padding:12px;font-family:sans-serif;color:#111}
    .card{border:1px solid #e5e5e5;border-radius:10px;padding:12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center}
    .name{font-weight:700;text-transform:capitalize}
    .meta{font-size:12px;color:#666;margin-top:2px}
    button{border:1px solid #111;background:#111;color:#fff;border-radius:8px;padding:8px 12px;cursor:pointer}
  </style></head><body>
  <div id="list"></div>
  <script>
    async function load(){
      const r = await fetch('/events'); const data = await r.json();
      const el = document.getElementById('list');
      if(!data.length){ el.innerHTML=''; return; }
      el.innerHTML = data.slice(0,50).map(e => '<div class="card"><div><div class="name">'+e.boss+'</div><div class="meta">World '+e.sea+' - '+e.players+' nguoi</div></div><button onclick="navigator.clipboard.writeText(\\''+e.job+'\\')">Copy Job</button></div>').join('');
    }
    load(); setInterval(load, 5000);
  </script></body></html>`);
});
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("running on " + PORT));