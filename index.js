const http = require('http');
let events = [];
const MY_KEY = "gravity-key-moi";
const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(200); return res.end(); }
  if (req.url === '/events' && req.method === 'GET') {
    res.writeHead(200, {'Content-Type':'application/json'});
    return res.end(JSON.stringify(events));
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
        const e = {
          boss: data.boss,
          sea: data.sea,
          players: data.players,
          job: data.job,
          time: new Date().toLocaleString("vi-VN", {timeZone:"Asia/Ho_Chi_Minh"})
        };
        events = events.filter(x => x.boss !== e.boss);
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
    async function load(){
      const r = await fetch('/events'); const data = await r.json();
      const el = document.getElementById('list');
      if(!data.length){ el.innerHTML='Chua co Boss nao'; return; }
      el.innerHTML = data.map(e => '<p>🔥 <b>'+e.boss+'</b> - Sea '+e.sea+' - '+e.players+' nguoi - '+e.time+'</p>').join('');
    }
    load(); setInterval(load, 5000);
  </script></body></html>`);
});
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("running on " + PORT));