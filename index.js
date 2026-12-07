const http = require('http');
let events = [];
const MY_KEY = "gravity-key-moi";
function getWorld(placeId){
  if(placeId==2753915549 || placeId==85211729168715) return "World 1";
  if(placeId==4442272183 || placeId==79091703265657) return "World 2";
  if(placeId==7449423635 || placeId==100117331123089) return "World 3";
  return "World ?";
}
function clean(){
  const now = Date.now();
  events = events.filter(x => now - x.t < 30000);
}
const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(200); return res.end(); }
  if (req.url === '/events' && req.method === 'GET') {
    clean();
    res.writeHead(200, {'Content-Type':'application/json'});
    return res.end(JSON.stringify(events.map(e => ({boss:e.boss, placeId:e.placeId, players:e.players, job:e.job}))));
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
        const e = {
          boss: data.boss,
          placeId: data.placeId,
          players: data.players,
          job: data.job,
          t: Date.now()
        };
        events = events.filter(x => x.boss !== e.boss || x.placeId !== e.placeId);
        events.unshift(e);
        if (events.length > 50) events = events.slice(0,50);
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
  <html><body style="background:#111;color:white;font-family:sans-serif;padding:20px">
  <h1>GRAVITY HUB - LIVE EVENT</h1>
  <p>Tu dong cap nhat moi 5 giay</p>
  <div id="list">Dang tai...</div>
  <script>
    function getWorld(id){
      if(id==2753915549 || id==85211729168715) return "World 1";
      if(id==4442272183 || id==79091703265657) return "World 2";
      if(id==7449423635 || id==100117331123089) return "World 3";
      return "World ?";
    }
    async function load(){
      const r = await fetch('/events'); const data = await r.json();
      const el = document.getElementById('list');
      if(!data.length){ el.innerHTML='Chua co Boss nao'; return; }
      el.innerHTML = data.map(e => '<p>🔥 <b>'+e.boss+'</b> - '+getWorld(e.placeId)+' - '+e.players+' nguoi - <button onclick="navigator.clipboard.writeText(\\''+e.job+'\\')">Copy JobId</button></p>').join('');
    }
    load(); setInterval(load, 5000);
  </script></body></html>`);
});
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("running on " + PORT));