const express = require('express');
const app = express();
app.use(express.json());

let events = [];
const MY_KEY = "gravity-key-moi";

app.post('/push', (req, res) => {
  if (req.body.apiKey !== MY_KEY) {
    return res.json({ ok: false, error: "sai key" });
  }
  const e = {
    boss: req.body.boss,
    sea: req.body.sea,
    players: req.body.players,
    job: req.body.job,
    time: new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })
  };
  events = events.filter(x => x.boss !== e.boss);
  events.unshift(e);
  if (events.length > 50) events = events.slice(0, 50);
  res.json({ ok: true });
});

app.get('/events', (req, res) => {
  res.json(events);
});

app.get('/', (req, res) => {
  res.send(`
  <html>
  <head><meta charset="utf-8"><title>Gravity Hub - Live Event</title></head>
  <body style="background:#111;color:white;font-family:sans-serif;padding