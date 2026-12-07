const express = require('express');
const app = express();
app.use(express.json());

let lastEvent = {
  event: "No event yet",
  server: "N/A",
  players: 0,
  updatedAt: new Date().toISOString()
};

app.post('/api/event', (req, res) => {
  lastEvent = {
    ...req.body,
    updatedAt: new Date().toISOString()
  };
  console.log("New event received:", lastEvent);
  res.json({ success: true, message: "Event received successfully" });
});

app.get('/api/event', (req, res) => {
  res.json({
    success: true,
    data: lastEvent
  });
});

app.get('/', (req, res) => {
  res.json({ success: true, message: "Blox Fruits Event API is online" });
});

app.listen(process.env.PORT || 3000, '0.0.0.0');