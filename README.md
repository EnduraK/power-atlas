# Power Atlas

Who runs every country, how they got there, and for how long.

[![Power Atlas: a globe where each country rises with its ruler's time in power](og.jpg)](https://endurak-power-atlas.static.hf.space/)

**[Open the live site](https://endurak-power-atlas.static.hf.space/)**

## What it shows

- 199 countries and territories on a 3D globe. The taller a country stands, the longer its leader has held power.
- 497 coup attempts since 1950, played year by year. 248 succeeded.
- "Your life": how many of today's leaders were already in power when you were born.
- "Ask": a question box that answers from the atlas data.
- [100 people](https://endurak-power-atlas.static.hf.space/people.html): each country as a crowd of 100, showing who has electricity, clean water and enough to eat.

## How it was made

Idea, direction, design, selection and final decisions: Khalik Oketokoun. Code written with AI (Claude), which also helped with research. Next, I rebuild it from the ground up in my own code, starting with the data.

The rule: a fact goes on the site only if it has a source. If it cannot be confirmed, it is left out.

## How it works

It is plain JavaScript and Three.js. There is no build step and no framework.

| File | Job |
|---|---|
| `data.js`, `data2.js` | The leaders, dates, coups and their sources |
| `wb.js` | World Bank figures, with the year of each one |
| `map1.js`, `map2.js` | Country shapes |
| `globe.js` | Draws the globe and raises each country |
| `app.js` | The screens, the timeline and the questions |
| `people.js`, `crowd.js`, `body.js` | The 100 people page |
| `voice.js`, `voice2.json`, `w0.bin` to `w3.bin` | The recorded voice |

The question box runs on a separate Cloudflare Worker, a small program on Cloudflare's servers. It keeps the AI key out of this code.

## Run it yourself

```
git clone https://github.com/EnduraK/power-atlas
cd power-atlas
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Sources

- Leaders and dates: Wikipedia, read 23 December 2026
- Birth dates and family: Wikidata
- Coups: Jonathan Powell and Clayton Thyne, version of 29 August 2026
- Living conditions and life expectancy: World Bank
- Median ages: UN World Population Prospects 2024
- Country shapes: Natural Earth
- Human figure: MakeHuman (CC0)
- Voice: Kokoro, an open voice model

Each source keeps its own licence.

## Rights

© 2026 Khalik Oketokoun. All rights reserved. You may read the code and share links to the site. You may not copy, republish or sell it without written permission. Data from the sources above stays under its own licence.
