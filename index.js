const http = require('http');
let events = [];
const MY_KEY = "gravity-bloxfruit";
function clean() {
  const now = Date.now();
  events = events.filter(x => now - x.t < 15000);
}
function formatPlayers(p) {
  if (p === undefined || p === null) return "0/12";
  let s = String(p);
  if (/^\d+$/.test(s)) return s + "/12";
  return s;
}
function normalizeBoss(boss) {
  let n = String(boss || "").toLowerCase().replace(/[\s_]+/g, "");
  if (n.includes("fruit")) return "fruit";
  const map = {
    "berry": "berry",
    "server4hours": "server4hours",
    "darkbeard": "darkbeard",
    "cursedcaptain": "cursedcaptain",
    "factory": "factory",
    "shizu": "shizu",
    "oroshi": "oroshi",
    "saishi": "saishi",
    "cakequeen": "cakequeen",
    "ripindratrueform": "ripindra",
    "ripindra": "ripindra",
    "doughking": "doughking",
    "cakeprince": "cakeprince",
    "pirateraid": "pirateraid",
    "nearcake": "nearcake",
    "tyrantoftheskies": "tyrant",
    "soulreaper": "soulreaper",
    "elitehunter": "elitehunter",
    "diablo": "diablo",
    "deandre": "deandre",
    "urban": "urban",
    "mirageisland": "mirage",
    "kitsuneisland": "kitsune",
    "prehistoricisland": "prehistoric",
    "frozendimension": "frozen",
    "fullmoon": "fullmoon",
    "nearmoon": "nearmoon"
  };
  return map[n] || n;
}
function matchBoss(boss, filter) {
  if (!filter) return true;
  if (filter === "elite" || filter === "elitehunter") {
    return boss === "diablo" || boss === "deandre" || boss === "urban" || boss === "elitehunter";
  }
  return boss === filter;
}
const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(200); return res.end(); }
  if (req.url.startsWith('/events') && req.method === 'GET') {
    clean();
    const url = new URL(req.url, 'http://localhost');
    const bossFilter = (url.searchParams.get('boss') || url.searchParams.get('name') || '').toLowerCase().replace(/[\s_]+/g, "");
    let list = events;
    if (bossFilter) list = list.filter(e => matchBoss(e.boss, bossFilter));
    list = [...list].sort((a, b) => b.t - a.t);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(list.map(e => ({ boss: e.boss, sea: e.sea, players: formatPlayers(e.players), job: e.job }))));
  }
  if (req.url === '/push' && req.method === 'POST') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        if (data.apiKey !== MY_KEY) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ ok: false }));
        }
        clean();
        const exists = events.find(x => x.job === data.job);
        if (exists) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ ok: false, dup: true }));
        }
        const e = {
          boss: normalizeBoss(data.boss),
          sea: data.sea,
          players: formatPlayers(data.players),
          job: data.job,
          t: Date.now()
        };
        events.unshift(e);
        if (events.length > 1000) events = events.slice(0, 1000);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ ok: false }));
      }
    });
    return;
  }
  if (req.method === 'GET') {
    clean();
    const url = new URL(req.url, 'http://localhost');
    let nameFilter = (url.searchParams.get('name') || url.searchParams.get('boss') || '').toLowerCase().replace(/[\s_]+/g, "");
    if (!nameFilter) {
      const path = url.pathname.replace(/^\/+/, '').toLowerCase().replace(/[\s_]+/g, "");
      if (path) nameFilter = path;
    }
    let list = [...events].sort((a, b) => b.t - a.t);
    if (nameFilter) list = list.filter(e => matchBoss(e.boss, nameFilter));
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    if (nameFilter && list.length === 0) {
      return res.end(`{"Status","Server":"0","Owner":"TBoy_Roblox"}`);
    }
    let out = `{"Status","Server":"${list.length}","Owner":"TBoy_Roblox"}\n`;
    for (let e of list) {
      out += `{"Name":"${e.boss}","Players":"${formatPlayers(e.players)}","JobID":"${e.job}"}\n`;
    }
    return res.end(out);
  }
  res.writeHead(404); res.end("Not Found");
});
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("running on " + PORT));