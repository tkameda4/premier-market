const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
let cache, cachedAt = 0, pending;
async function matches() {
  if (cache && Date.now() - cachedAt < 300000) return cache;
  if (!pending) pending = (async () => {
    const response = await fetch('https://api.football-data.org/v4/competitions/PL/matches', { headers: { 'X-Auth-Token': process.env.FOOTBALL_DATA_API_KEY }, signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error(`Provider HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.matches)) throw new Error('Invalid provider response');
    cache = data.matches.map(m => ({ id: m.id, utcDate: m.utcDate, status: m.status, home: m.homeTeam.name, away: m.awayTeam.name, homeScore: m.score.fullTime.home, awayScore: m.score.fullTime.away }));
    cachedAt = Date.now(); return cache;
  })().finally(() => { pending = undefined; });
  return pending;
}
http.createServer(async (req, res) => {
  if (new URL(req.url, 'http://localhost').pathname === '/api/matches') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    if (!process.env.FOOTBALL_DATA_API_KEY) { res.writeHead(503); return res.end(JSON.stringify({ error: 'Set FOOTBALL_DATA_API_KEY and restart the server.' })); }
    try { return res.end(JSON.stringify(await matches())); }
    catch (err) { console.error('Match fetch failed:', err.message); res.writeHead(502); return res.end(JSON.stringify({ error: 'Could not load matches. Check your API key and try again.' })); }
  }
  const files = { '/': ['index.html', 'text/html'], '/app.js': ['app.js', 'text/javascript'] };
  const file = files[new URL(req.url, 'http://localhost').pathname];
  if (!file) { res.writeHead(404); return res.end('Not found'); }
  fs.readFile(path.join(__dirname, file[0]), (err, data) => {
    if (err) { res.writeHead(500); return res.end('Server error'); }
    res.writeHead(200, { 'Content-Type': `${file[1]}; charset=utf-8` }); res.end(data);
  });
}).listen(3000, () => console.log('Open http://localhost:3000'));
