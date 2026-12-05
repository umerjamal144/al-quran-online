# Al-Quran Online — القرآن الكريم

A responsive, user-friendly website for reading the Holy Quran, built with vanilla HTML, CSS and JavaScript. It provides easy access to Quranic text, translations and audio recitation in a clean bilingual (Arabic/English) interface.

## Features

- **Complete surah index** — all 114 surahs fetched from the AlQuran Cloud API, with Arabic names, English names and translations.
- **Surah reading view** — Arabic ayahs displayed with the translation beneath each verse, in a traditional RTL layout.
- **Search** — filter surahs from the home page and search inside an open surah.
- **Audio recitation** — full-surah playback (Mishary Rashid Alafasy) with play/pause, previous/next ayah, 10-second skip, volume and a progress bar.
- **Reading controls** — page view and Quranic text format, zoom in/out (75%–150%).
- **Themes** — dark and light mode, with the preference saved in `localStorage`.
- **Responsive design** — adapts to desktop, tablet and mobile screens.
- **Welcome animation** — a short Arabic greeting on first load.

## Tech Stack

- HTML5 (semantic, `dir="rtl"`, Arabic language support)
- CSS3 (custom properties, flexbox, grid, animations, responsive breakpoints)
- Vanilla JavaScript (ES6+, Fetch API, DOM manipulation, `localStorage`)
- [AlQuran Cloud API](https://alquran.cloud/api) for surah and ayah data
- [Islamic Network CDN](https://cdn.islamic.network) for audio
- Google Fonts (Amiri, Inter) and Font Awesome icons

## Getting Started

No build step or dependencies are required.

1. Download or clone this repository.
2. Open `index.html` in any modern browser.

Or serve the folder locally:

```bash
npx serve .
```

> An internet connection is needed the first time, because surah data, translations, audio and web fonts are loaded from public APIs and CDNs.

## Project Structure

```
al-quran-online/
├── index.html    # Page structure: landing page, surah reader, audio player
├── styles.css    # Theme, layout, animations and responsive rules
├── script.js     # Data fetching, rendering, search, audio and theme logic
└── README.md
```

## API Endpoints Used

| Purpose | Endpoint |
| --- | --- |
| Surah list | `https://api.alquran.cloud/v1/surah` |
| Surah with translation | `https://api.alquran.cloud/v1/surah/{number}/ar.asad` |
| Audio recitation | `https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/{number}.mp3` |

## Author

**Fatima Khalid** — 2024-AG-10839
BS Information Technology, 5th Semester
CS-513 Web Programming
