# Fala — Portuguese for Travel

A small, mobile-friendly active-recall deck for tourists learning Brazilian Portuguese.

## What it does

- 200 practical phrases across 10 travel streams: Hotels, Shopping, Food, Directions, Taxis & Travel, Weather, Emergencies, Friends, Romance, and Basics & Courtesy.
- Choose a stream or practise the full balanced deck.
- Reveal the Portuguese answer after trying to recall it.
- Tap **Listen** for browser speech-synthesis pronunciation in `pt-BR`.
- Rate each card **Again / Hard / Good / Easy**. Failed cards are inserted back into the current session and receive the shortest future interval.
- Progress is stored locally in the standalone app and through Fairground's snapshot contract in the hosted ride.

This is an Anki-inspired review loop, not a claim to be a compatible Anki deck exporter. The spaced-repetition scheduler is intentionally visible and lightweight so a traveller can use it immediately without account setup.

## Run

```sh
npm install
npm run dev
```

Open the LAN URL printed by Vite. Build with `npm run build`.

## Fairground ride

The `ride/` folder exports the same app through the Fairground plugin contract. The production route is:

`https://fg.prismism.com/x/portuguese-tourist-anki`

The ride uses Fairground email-link SSO and snapshot persistence when signed in; it does not add a second login or Firebase configuration.

## Content boundary

Portuguese is Brazilian-leaning where choices differ, and gendered alternatives are shown explicitly rather than hidden. Audio uses the browser's installed Portuguese speech voice, so exact voice quality depends on the device/browser.
