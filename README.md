# NeuraVox: speak it, and it gets reported

Voice-first civic help for India. Emergency reports (fire, accident, police, fallen wire, gas leak),
everyday civic problems (power, streetlight, pothole, water, sewage, garbage) and government forms
(ration card, pension, birth certificate), plus a customs-declaration demo. Five languages:
English, Hindi, Tamil, Telugu, Kannada.

## Run it
1. Install Python 3 (python.org; on Windows tick "Add Python to PATH").
2. Windows: double-click `start.bat`. Mac/Linux: `./start.sh`.
3. It opens http://localhost:8000 in your browser. Use Chrome or Edge (Brave blocks browser speech recognition), and allow the microphone.

Open it through localhost, not by double-clicking index.html, or the mic will not work.
No keys or installs are needed to start it.

## How the voice works (Wispr Flow)
Click a service. NeuraVox asks the first question out loud, then listens, fills the field,
asks the next question and listens again until the form is complete. Say "submit" (or the
word in your language) to send it.

There are three input paths:
1. **Wispr Flow dictation (works without any key).** Install the Wispr Flow app. Click the text
   box in NeuraVox (it is focused for you), hold your Flow hotkey and speak. The text lands in the
   box and NeuraVox sends it by itself after a short pause.
2. **Wispr Flow API (needs an API key).** Wispr gives API keys by approval at platform.wisprflow.ai.
   Put it in a `.env` file (copy `.env.example`) or set `WISPR_API_KEY` before starting. The mic button then records, stops by itself when you go
   quiet, sends the audio through `server.py` to Wispr Flow, and fills the form from the transcript.
   Without a key this path is off.
   - Windows: `set WISPR_API_KEY=your_key` then `start.bat`
   - Mac/Linux: `export WISPR_API_KEY=your_key` then `./start.sh`
3. **Browser speech recognition (Chrome/Edge).** Used when there is no API key.

## What is real and what is demo
- Real: the voice flow, field filling, safety warnings, read-back, voice corrections, ticket
  IDs, My reports, and the "Was it really fixed?" follow-up that reopens and escalates a report.
  Reports are saved in your browser only.
- Demo: departments and ticket routing. Nothing is sent to any government portal.
- Field extraction is rule-based. English works best for free speech. In the other languages the app
  asks one question at a time and takes your answer as the field value.
- Tile pictures are original illustrations. Forms are marked SPECIMEN. To use real photos or
  specimen images, put `<service-id>.jpg` into `frontend/assets/img/` (for example `ration.jpg`).

## Change things
- Rename the app: `window.APP_NAME` in `frontend/assets/services.js` and the `<title>` in `frontend/index.html`.
- Texts in all languages: `frontend/assets/i18n.js`. Services and questions: `frontend/assets/services.js`.
- The switch at the top right toggles the animated view and a plain, simple view.

In an emergency call 112. This app does not replace an emergency call.

![NeuraVox home](demo/screenshots/01-home.png)

## Layout
```
frontend/  the app (index.html + assets/)
backend/   server.py (serves the app, proxies Wispr Flow)
docs/      architecture.md
demo/      screenshots/
```
