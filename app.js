const fixturesElement = document.querySelector('#matches');
const historyElement = document.querySelector('#history');
const labels = ['Home win', 'Draw', 'Away win'];
let state;
try { state = JSON.parse(localStorage.getItem('premier-market-demo-v1')) || { balance: 1000, bets: [] }; } catch { state = { balance: 1000, bets: [] }; }
document.querySelector('#balance').textContent = `${state.balance} points`;
function element(tag, text, className) { const el = document.createElement(tag); el.textContent = text; if (className) el.className = className; return el; }
function renderMatch(match, target) {
  const card = element('div', '', 'card');
  card.append(element('h3', `${match.home} vs ${match.away}`), element('p', new Date(match.utcDate).toLocaleString(), 'note'));
  card.append(element('strong', match.status === 'FINISHED' ? `${match.homeScore} – ${match.awayScore}` : match.status));
  target.append(card);
}
async function loadMatches() {
  try {
    const response = await fetch('/api/matches'); const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to load matches.');
    fixturesElement.replaceChildren();
    const seenTeams = new Set();
    const upcoming = data.filter(m => ['SCHEDULED', 'TIMED'].includes(m.status) && m.home && m.away && new Date(m.utcDate).getTime() > Date.now()).sort((a,b) => new Date(a.utcDate) - new Date(b.utcDate)).filter(m => {
      const isNext = !seenTeams.has(m.home) || !seenTeams.has(m.away);
      seenTeams.add(m.home);
      seenTeams.add(m.away);
      return isNext;
    });
    upcoming.forEach(m => renderMatch(m, fixturesElement));
    if (!upcoming.length) fixturesElement.textContent = 'No upcoming matches are currently available.';
  } catch (err) { fixturesElement.textContent = err.message; }
}
if (state.bets.length) {
  historyElement.append(element('p', 'Previous demo predictions are preserved below; they do not correspond to real fixtures.', 'note'));
  state.bets.forEach(b => historyElement.append(element('p', `Demo match ${b.id}: ${labels[b.pick]}, ${b.stake} points — ${b.result === null ? 'pending' : b.result === b.pick ? 'won' : 'lost'}`)));
} else historyElement.textContent = 'No predictions yet.';
loadMatches();
