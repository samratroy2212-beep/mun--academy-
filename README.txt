MUN ACADEMY · GLOBAL CRISIS GRID (COUNTRY COVERAGE EXPANDED 8 DEC 2026)

HOW TO DEPLOY
Upload this whole folder (or drag the zip's contents) to Netlify. Keep these files together:
  index.html        existing site with Global Crisis Map subsection
  crisis-map.css   map styling and intro animation
  crisis-map.js    map engine: pan, zoom, click, search, filters, panel
  right-of-reply.js (Procedures tab: Right of reply)
  speech-coach.js  (Tools tab: Speech coach with dictation, timer and score)
  news-config.js   ReliefWeb appname configuration (optional)
  crisis-data.js   Expanded 8 Dec 2026: 196 country profiles and research links


CRISIS DATA
The country dataset now contains 196 profiles: all 193 UN Member States, plus the Palestine,
Taiwan and Western Sahara entries already present in the original map. The 109 new country
profiles cover countries that previously showed "No dedicated crisis file yet". Existing
country profiles were retained rather than replaced.

Severity guide:
  4 CRITICAL — the most acute ongoing conflict or humanitarian emergencies.
  3 HIGH     — serious, sustained security or humanitarian pressures.
  2 ELEVATED — significant, persistent pressures such as displacement, drought, debt or
               regional insecurity.
  1 WATCH    — longer-term resilience and policy challenges; not a claim of armed conflict.

The severity scale is MUN Academy's editorial synthesis, not an official UN ranking or a live
incident alert. A WATCH or ELEVATED country file may focus on climate, water, public finance,
governance, infrastructure or migration rather than armed conflict. The map's live news panel
is separate and appears only when a ReliefWeb appname is configured.

The 109 new summaries were prepared using the October 2026 INFORM Severity Index, OECD
States of Fragility 2026, UNHCR Mid-Year Trends 2026, UNDP's Pacific climate-finance review,
ADB's Pacific Approach 2026–2030 and the 20 November 2026 IATA debt overview. Country
situations can change; delegates should open the source links in each country file and check
the latest UN / ReliefWeb reporting before relying on a point in committee.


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

---- COUNTRY COVERAGE EXPANSION — 8 DEC 2026 ----
INFORM Severity Index (October 2026; monthly country crisis dataset):
https://drmkc.jrc.ec.europa.eu/inform-index/INFORM-Severity/Results-and-data

OECD, States of Fragility 2026 update (published 16 Nov 2026):
https://www.oecd.org/en/publications/states-of-fragility-2026-update_866ee7f4-en/full-report.html

UNHCR, Mid-Year Trends 2026 (published 17 Nov 2026):
https://www.unhcr.org/mid-year-trends

UNDP, Pacific Climate Finance State of Play 2026:
https://www.undp.org/sites/g/files/zskgke326/files/2026-09/undp-pacific-climate-finance-state-of-play-final-2026_1.pdf

ADB, Pacific Approach 2026–2030: Inclusive and Sustainable Growth Assessment:
https://www.adb.org/sites/default/files/linked-documents/pacific-approach-2026-2030-isga.pdf

IATA, Record Debt and the Burden of Paying for it (20 Nov 2026):
https://www.iata.org/en/publications/economics/chart-week/chart-of-the-week-20-november-2026/

Country files link directly to a primary research source where a dedicated source was used.
The overview also links to the main datasets used to classify wider, long-term risk themes.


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


---- LEGAL ACCURACY CHECK (27 Nov 2026) ----
All 46 documents on the Legal context page were checked (names, years, article numbers, status). Updated:
 - International Health Regulations: 2024 amendments in force since 19 Sep 2025 (new "pandemic emergency" level).
 - CTBT: now lists the nine Annex 2 states that have not ratified.
Crisis file citations corrected: Russia veto document is S/2022/155 (was S/2022/154); Somalia now cites 2767 (AUSSOM) and 2719;
Mali cites 2690 (MINUSMA ended 2023) instead of 2640; Fiji cites the ICJ climate advisory opinion (July 2025).
Blocs: Belgium removed from the Palestine recognition wave (its formal recognition is still conditional); OIC wording fixed.

---- HOSTING ON GITHUB PAGES ----
Put every file in this folder in the ROOT of the repo (index.html must be at the top level).
Settings > Pages > Deploy from a branch > main / (root). The site then loads at https://USERNAME.github.io/REPO/.
All links in the site are relative, so it works under a repo sub-path. (.nojekyll is included so Pages serves files as-is.)


---- LEGAL CONTEXT INTRO ----
legal-intro.js   Plays when someone presses Legal context from another page: the scales of justice draw in, your 46 treaties
                 fly onto the pans, the scales rock and balance, then a gavel knock. About 4.5 seconds. Click, Esc or Skip to close.
                 It does not replay while you are already on the Legal page, and it is skipped for reduced-motion users.


---- ABOUT MUN ACADEMY ----
The main navigation now includes a dedicated About page introducing founder Samrat Sur Roy (student of Oakridge), the purpose and mission of MUN Academy, and the friends who contributed ideas and feedback. The previous Watch Our Story film has been removed. Keep samrat-founder.jpg beside index.html; it is used on the About page.


GLOBAL CRISIS MAP DASHBOARD UPDATE
The map now colours all country and territory shapes. Entries with a matched Academy country file use their WATCH / ELEVATED / HIGH / CRITICAL classification; unmatched geography is shown in blue as baseline and is clearly labelled as not separately assessed. The map now spans the full width. Global Overview, research basis, UN News live RSS region feeds, and the original Hotspot Feed are displayed directly below the map. Country selections open a larger briefing with issue summaries, UN/legal framing and delegate research prompts.
