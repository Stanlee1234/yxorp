const express = require('express');
const Unblocker = require('unblocker');
const app = express();

// 1. Initialize Unblocker
const unblocker = new Unblocker({prefix: '/proxy/'});
app.use(unblocker);

// --- PAGE 1: THE HOME SCREEN (Clean, Center) ---
const homePage = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Speed Proxy</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: sans-serif;
            background: linear-gradient(135deg, #1a1a2e, #16213e);
            color: white;
            height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
        }
        h1 { font-size: 4rem; margin-bottom: 20px; text-shadow: 0 5px 15px rgba(0,0,0,0.5); }
        form {
            background: white; border-radius: 50px; padding: 5px;
            display: flex; width: 90%; max-width: 600px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.3);
            transition: transform 0.2s;
        }
        form:hover { transform: scale(1.02); }
        input {
            border: none; background: transparent; flex-grow: 1;
            padding: 20px 30px; font-size: 1.2rem; outline: none;
        }
        button {
            background: #0f3460; color: white; border: none;
            padding: 15px 40px; border-radius: 50px;
            font-size: 1.1rem; cursor: pointer; font-weight: bold;
        }
        button:hover { background: #e94560; }
    </style>
</head>
<body>
    <h1>⚡ Speed Proxy</h1>
    <form action="/browser" method="GET">
        <input name="q" placeholder="Search web or type URL..." required autocomplete="off" autofocus>
        <button>Go</button>
    </form>
</body>
</html>
`;

// --- PAGE 2: THE BROWSER (Top Bar + Iframe) ---
const browserPage = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Browsing...</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: sans-serif;
            background: #1a1a2e;
            height: 100vh;
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        header {
            background: #16213e; padding: 10px 20px;
            display: flex; align-items: center; gap: 15px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.3);
        }
        .home-btn {
            color: white; text-decoration: none; font-weight: bold; font-size: 1.2rem;
        }
        form {
            display: flex; flex-grow: 1; max-width: 800px;
            background: rgba(255,255,255,0.1); border-radius: 5px;
        }
        input {
            border: none; background: transparent; flex-grow: 1;
            padding: 8px 15px; font-size: 1rem; color: white; outline: none;
        }
        button {
            background: #0f3460; color: white; border: none;
            padding: 0 20px; font-weight: bold; cursor: pointer;
        }
        iframe { flex-grow: 1; border: none; background: white; width: 100%; }
    </style>
    <script>
        function loadProxy(query) {
            const frame = document.getElementById('browser-frame');
            let destination = "";
            
            // Logic: Is it a URL or a Search?
            if (query.includes('.') && !query.includes(' ')) {
                if (!query.startsWith('http')) query = 'https://' + query;
                destination = '/proxy/' + query;
            } else {
                destination = '/proxy/https://duckduckgo.com/?q=' + encodeURIComponent(query);
            }
            frame.src = destination;
        }

        window.onload = () => {
            // 1. Get the query from the URL (passed from Home Screen)
            const params = new URLSearchParams(window.location.search);
            const query = params.get('q');
            
            if(query) {
                document.querySelector('input').value = query; // Fill the bar
                loadProxy(query); // Run the proxy
            }
        };

        function handleNewSearch(event) {
            event.preventDefault();
            const query = document.querySelector('input').value;
            // Update the URL without reloading page (optional, keeps history clean)
            window.history.pushState({}, '', '/browser?q=' + encodeURIComponent(query));
            loadProxy(query);
        }
    </script>
</head>
<body>
    <header>
        <a href="/" class="home-btn">⚡</a>
        <form onsubmit="handleNewSearch(event)">
            <input name="q" placeholder="Type URL..." autocomplete="off">
            <button>Go</button>
        </form>
    </header>
    <iframe id="browser-frame"></iframe>
</body>
</html>
`;

// --- ROUTES ---

// 1. Route for Home Screen
app.get('/', (req, res) => res.send(homePage));

// 2. Route for Browser Screen
app.get('/browser', (req, res) => res.send(browserPage));

// 3. Start Server
const port = process.env.PORT || 8080;
app.listen(port).on('upgrade', unblocker.onUpgrade);
console.log(`Proxy running on http://localhost:${port}`);