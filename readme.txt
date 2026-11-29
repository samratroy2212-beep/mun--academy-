MUN ACADEMY · GLOBAL CRISIS GRID (UPDATED 26 NOV 2026)

HOW TO DEPLOY
Upload this whole folder (or drag the zip's contents) to Netlify. Keep these files together:
  index.html        existing site with Global Crisis Map subsection
  crisis-map.css   map styling and intro animation
  crisis-map.js    map engine: pan, zoom, click, search, filters, panel
  right-of-reply.js (Procedures tab: Right of reply)
  speech-coach.js  (Tools tab: Speech coach with dictation, timer and score)
  news-config.js   ReliefWeb appname configuration (optional)
  crisis-data.js   UPDATED crisis entries, checked 26 Nov 2026


CRISIS DATA
Several entries were stale and have been updated with late-2026 context for Iran, Ukraine,
Venezuela, Cuba, Ethiopia, Yemen, Saudi Arabia, and the Gulf states. Crisis lines are short
educational summaries, not live incident alerts. Front lines, reports and official claims may
change quickly; check the linked sources and news box before using details in committee.


COUNTRY BORDERS — OFFLINE DATASET STILL NEEDED
The map already checks for a local file named world-110m.json first, then tries the CDN.
To make borders fully offline, put the world-atlas countries-110m.json dataset beside index.html
and rename it world-110m.json. The dataset was not included in the ZIP you uploaded, so it is
not bundled here. Without the local file and without internet, the map can fall back to crisis nodes.

Expected dataset URL (for reference):
https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json


LIVE NEWS (optional, ReliefWeb / UN OCHA)
When you click a country, a Latest news box can show reports from ReliefWeb.
Request an appname at https://apidoc.reliefweb.int, then enter it in news-config.js.
This is an identifier, not a secret key. Until configured, the news box stays hidden.


SOURCE NOTES — CHECKED 26 NOV 2026
Iran: UK Parliament briefing (27 Aug 2026), CRS report (18 Sep 2026), Reuters report on Qatar-mediated contacts (21 Nov 2026).
https://commonslibrary.parliament.uk/research-briefings/CBP-11075/
https://www.everycrsreport.com/files/2026-09-18_R48887_bfd76010a42a6c04dd7691ebd96d44b2dcb54418.pdf
https://www.reuters.com/world/middle-east/qatari-delegation-visits-tehran-talks-iranian-official-says-2026-11-21/

Venezuela: Congressional Research Service, 12 Jan 2026.
https://www.everycrsreport.com/files/2026-01-12_IN12618_d1c02442476616b85e9d71f24c1a2ecd43d330eb.pdf

Cuba: UN experts' statement / UN document A/81/76 and reporting on the January fuel measures.
https://digitallibrary.un.org/record/4126636/files/A_81_76-EN.pdf
https://www.investing.com/news/world-news/un-experts-warn-us-fuel-blockade-in-cuba-puts-human-rights-at-risk-4670276

Ethiopia/Tigray: UK government country bulletin (Oct 2026).
https://www.gov.uk/government/publications/ethiopia-country-policy-and-information-notes/country-bulletin-ethiopia-security-situation-in-tigray-october-2026-accessible

Yemen/Saudi: ACLED analysis; UN Security Council letter S/2026/754; September reporting on Houthi attacks.
https://acleddata.com/report/houthi-gains-around-bab-al-mandab-raise-risks-red-sea-shipping-and-global-oil-markets
https://digitallibrary.un.org/record/4129398/files/S_2026_754-EN.pdf
https://www.aljazeera.com/news/2026/9/8/saudi-houthi-fighting-in-yemen-escalates-what-happened-and-whats-next

Ukraine: Reuters reporting on Abu Dhabi talks 10–11 Nov 2026.
https://www.reuters.com/world/europe/us-hold-trilateral-talks-with-ukraine-russia-abu-dhabi-next-week-us-official-2026-11-02/

Gulf states: ACLED/IISS regional coverage and Nov 2026 reporting.
https://acleddata.com/report/gulfs-critical-infrastructure-presents-lasting-vulnerability-iran-exploit
https://www.aljazeera.com/news/2026/11/18/kuwait-bahrain-face-new-iran-attacks-after-us-strike-on-qeshm-island

The source notes provide a verification trail; check the linked reports for details and subsequent updates.


---- UPDATE: BLOCS, HANDSHAKE AND SPEECH PLANNER ----
blocs.html            Blocs & Alliances page: now 18 blocs in 4 categories (Security, Economy, Regional, Middle East & Palestine).
blocs-more.js         The 15 new blocs (CSTO, SCO, AUKUS, Quad, G7, G20, OPEC, EU, ASEAN, GCC, Arab League, OIC,
                      Abraham Accords, Palestine recognition wave 2024-25, UNGA "No" votes on the New York Declaration).
                      Edit this file to add or correct a bloc. Fields: name, full, cat, tag, colorClass, count, type, rule, members, desc, purpose, note.
ally-popup.js         The alliance network pop-up. It plays ONLY when you click a bloc (or press 'Play alliance animation'):
                      member countries light up and link with glowing arcs, a counter climbs to the member total, then it closes.
                      The convergence animation and the handshake were removed. 'Pop-up on click' can be switched off on the page.
speech-planner-ui.js  Redesigned Speech planner (steps, quick-start chips, live time plan, outline cards).
Membership checked 27 Nov 2026. The Israel/Palestine groups are built from facts (UN vote 12 Sep 2025: 142-10-12;
recognitions in 2024-25; Abraham Accords signatories) and are not endorsements. Always confirm with official sources.


---- UPDATE 27 NOV 2026: DETAILED OVERVIEW, CORRECTIONS AND AUTOMATIC NEWS ----
crisis-data.js    Every country file now has a 4th field, the DETAILED OVERVIEW (Background / Now / Positions / MUN angle).
                  Format per crisis:  title^summary^UN / legal angle^detailed overview
                  Paragraphs inside an overview are separated by the pilcrow sign. Do not use | ~ ^ or backticks inside text.
                  Ukraine, Russia, Israel, Palestine, Lebanon, Syria, Iran, Yemen, Saudi Arabia, the Gulf states, Sudan,
                  Ethiopia, DR Congo, the Sahel, Myanmar, Afghanistan, Pakistan, Venezuela, Cuba, the US, Haiti and others were
                  rewritten with late-2026 facts. 89 country files (Jordan and Latvia are new).
                  Corrections made: Cuba (the 29 Jan tariff order was rescinded on 20 Feb 2026 but the emergency and fuel squeeze
                  remain), Sudan (El Fasher fell Oct 2025; Kordofan is now the front), Myanmar (managed election; Min Aung Hlaing
                  became president in April 2026), Syria (Jan 2026 government advance, Sweida still contested), Lebanon (June 2026
                  framework accord), Ukraine (talks, no deal), Belarus/Latvia, Pakistan, Venezuela (interim government, 18 Nov
                  military agreement).
crisis-map.js     Shows the detailed overview (first card open) and runs the AUTOMATIC SYSTEM below.
news-config.js    gdelt:true by default. Optional ReliefWeb appname still supported and used first when set.
world-110m.json   Local country borders, so the map no longer depends on the CDN. Keep it beside index.html.

AUTOMATIC UPDATE SYSTEM (what updates itself and what does not)
  Updates itself: the LATEST NEWS box of the selected country (refreshes every 5 minutes) and the WORLD WIRE on the home panel
  (every 10 minutes) pull live headlines from the free GDELT news index, or from ReliefWeb if you set an appname. A freshness
  banner shows when the written files were last reviewed and turns amber after 45 days. If the news service is unreachable,
  the box shows direct links (Google News, UN News, ReliefWeb, CrisisWatch) instead.
  Does NOT update itself: the written summaries and overviews. A static site cannot rewrite its own text. To refresh them,
  edit crisis-data.js (and change CRISIS_ASOF at the top) or send the file to Claude for a review. Treat headlines as leads:
  open the source and check it before you cite it in committee.
