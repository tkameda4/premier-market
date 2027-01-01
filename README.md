# Premier Market

1. Get a free API key from https://www.football-data.org/client/register.
2. Copy `.env.example` to `.env`, then open `.env` and replace `your-api-key` with your actual key.
3. Run `node server.js` and open http://localhost:3000. Stop the server with Ctrl+C.

The key stays on the server and is not sent to the browser. The `.env` file is ignored by Git. Restart the server after changing the key. Node.js 20.12 or newer is required. Data is cached for five minutes; provider limits apply.

This local prototype displays upcoming Premier League fixtures from football-data.org. Predictions on real fixtures and automatic settlement are not implemented yet. Previous sample predictions remain in browser storage; clearing browser data resets them. It does not yet have accounts or server-side accounting.
