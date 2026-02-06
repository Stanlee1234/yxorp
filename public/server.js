const express = require('express');
const Unblocker = require('unblocker');
const app = express();

// 1. Initialize Unblocker
const unblocker = new Unblocker({prefix: '/proxy/'});
app.use(unblocker);

// 2. The Smart Design (Iframe Layout)
const homepage = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Speed Proxy</title>
    <style>
        /* RESET */
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: sans-serif;
            background: #1a1a2e;
            color: white;
            height: 100vh;
            display: flex;
            flex-direction: column;
            overflow: hidden; /* Stop the main page from scrolling */
        }

        /* TOP NAVIGATION BAR */
        header {
            background: #16213e;
            padding: 10px 20px;
            display: flex;
            align-items: center;
            gap: 15px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.3);
            z-index: 10;
        }

        .logo { font-weight: bold; font-size: 1.2rem; color: #e94560; }

        /* COMPACT SEARCH BOX */
        .search-box {
            display: flex;
            flex-grow: 1;
            max-width: 800px;
            background: rgba(255,255,255,0.1);
            border-radius: 5px;
        }

        input {
            border: none; background: transparent; flex-grow: 1;
            padding: 10px 15px; font-size: 1rem; color: white; outline: none;
        }
        
        button {
            background: #0f3460; color: white; border: none;
            padding: 0 20px; font-weight: bold; cursor: pointer;
            border-left: 1px solid rgba(255,255,255,0.1);
        }
        button:hover { background: #e94560; }

        /* THE BROWSER WINDOW (IFRAME) */
        #browser-frame {
            flex-grow: 1;
            border: none;
            background: white;
            width: 100%;
        }
        
        /* WELCOME MESSAGE (Hidden when browsing) */
        .welcome-msg {
            position: absolute;
            top: 50%; left: 50%;
            transform: translate(-50%, -50%);
            text-align: center;
            pointer-events: none; /* Let clicks pass through if needed */
        }
    </style>
    <script>
        function handleSearch(event) {
            event.preventDefault(); // STOP the page from reloading
            
            const input = document.querySelector('input[name="url"]').value.trim();
            const frame = document.getElementById('browser-frame');
            const welcome = document.querySelector('.welcome-msg');
            
            // 1. Hide the welcome message
            if(welcome) welcome.style.display = 'none';

            // 2. Logic: URL vs Search Term
            let destination = "";
            if (input.includes('.') && !input.includes(' ')) {
                let url = input;
                if (!url.startsWith('http')) {
                    url = 'https://' + url;
                }
                destination = '/proxy/' + url;
            } else {
                destination = '/proxy/https://duckduckgo.com/?q=' + encodeURIComponent(input);
            }

            // 3. Load the URL into the iframe (instead of the main window)
            frame.src = destination;
        }
    </script>
</head>
<body>
    <header>
        <div class="logo">⚡ Proxy</div>
        <form onsubmit="handleSearch(event)" class="search-box">
            <input name="url" placeholder="Search or type URL..." autocomplete="off">
            <button>Go</button>
        </form>
    </header>

    <iframe id="browser-frame" name="browser-frame"></iframe>

    <div class="welcome-msg">
        <h1>Ready to Browse</h1>
        <p>Type a URL above to start.</p>
    </div>
</body>
</html>
`;

// 3. Serve the page
app.get('/', (req, res) => res.send(homepage));

// 4. Start Server
const port = process.env.PORT || 8080;
app.listen(port).on('upgrade', unblocker.onUpgrade);
console.log(`Proxy running on http://localhost:${port}`);