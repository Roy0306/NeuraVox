# Architecture

Static front end (vanilla HTML/CSS/JS, no build step) plus a tiny Python standard-library server. No database, no dependencies to install.

```
frontend/
  index.html
  assets/
    services.js   service catalogue, fields, parsers
    i18n.js       English, Hindi, Tamil, Telugu, Kannada
    art.js        tile illustrations (original SVG)
    app.js        voice flow, router, reports
    styles.css
backend/
  server.py       serves frontend/ on localhost, proxies /api/transcribe to Wispr Flow
```

## Voice input, in order
1. Wispr Flow API: audio recorded in the browser, sent to `POST /api/transcribe`, forwarded by the server with `WISPR_API_KEY` (key never reaches the page).
2. Browser speech recognition (Chrome, Edge): used when there is no key.
3. Wispr Flow dictation into the text box: auto-sent after a short pause.

## Conversation loop
The app speaks a question, listens, fills the field being asked about, and repeats until all required fields are filled.

## Limits
Departments and tickets are demo data and nothing is sent to any authority. Reports are stored in the browser (localStorage). Field extraction is rule-based and English-oriented.
