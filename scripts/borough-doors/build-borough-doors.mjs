#!/usr/bin/env node
/**
 * Borough-door template — THE production renderer (adopted 31 Aug 2026).
 *
 * Reads data/<slug>.json, writes public/<slug>/. Built as a parallel design for
 * comparison against the original template, then adopted on Rob's call.
 * The superseded renderer is kept as build-borough-doors-v1.mjs — the three
 * doors opened before adoption were produced by it and have NOT been
 * re-rendered; retrofitting them changes three live pages and is a separate call.
 *
 * Grammar: TYPOGRAPHIC POSTER (scrollcraft §2.5). Chosen because Sound Ethics'
 * design IS type-as-architecture, and because findimg found no BLKOUT-owned
 * photography of this borough — the grammar scrollcraft names for exactly that.
 *
 * Fingerprint (differs >=4/6 from every registry row):
 *   grammar   typographic poster        (movement=split stage; enterprise=chaptered editorial)
 *   nav       index set at composition scale, jumps — answers Derek Aidoo's
 *             28 Aug note that vital sections get lost on one long page
 *   hero      borough name at extreme scale, real <h1> behind it
 *   close     the door COMPLETES the signature move (not a colophon — that is taken)
 *   signature THE GUESS BEFORE THE NUMBER (Rob's idea, 31 Aug 2026). The figure is
 *             masked until the visitor commits a guess; the field then paints their
 *             guess against the census estimate and names the gap. Public data only,
 *             nothing recorded, nothing sent. Replaces the cut Roll Call.
 *
 *   cut       The Roll Call (dots lighting as men signed the door) was removed on
 *             Rob's instruction, 31 Aug 2026: displaying a per-borough tally of the
 *             people we hold runs against the privacy maxim the door itself states.
 *             The dot field survives as a picture of the CENSUS estimate only — public
 *             data about a population, never our own record of individuals. No
 *             replacement gimmick has been invented to fill the slot.
 *
 * Constraints held deliberately:
 *   - flexbox only. No grid, no :has, no sticky — wkhtmltoimage (the render
 *     check) supports none of them, and both templates must stay verifiable.
 *   - degrades without JS: reveals are opt-IN via a .js class on <html>, so a
 *     no-JS reader gets the whole page at full opacity.
 *   - palette is the ratified brand: black ground, sovereignty gold, white.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
// Places directory (scripts/places/merge.mjs output) — doors read the same data the
// Places page shows, which is also where the never-list gate is enforced.
const boroughMapData = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'data', '_boroughs-map.json'), 'utf8'));
const placesAll = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'places', 'places.json'), 'utf8'));
const slugify = (b) => String(b ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const placesIn = (slug) => placesAll.filter((pl) => pl.published && slugify(pl.borough) === slug);
const DATA = join(HERE, 'data');
// The shared constellation footer (one source for every BLKOUT site). Read at build time
// and emitted verbatim after the door's closing band (the page's only footer, 29 Nov 2026); the markers let sync.py refresh it.
// "New on BLKOUT Local" (12 Nov 2026): one strip under every door's hero announcing the events-door
// links and the Birmingham door. One copy for all doors; Birmingham gets its own last line. Remove
// or rewrite here when it stops being new.
// Subtle colourways (Rob, 13 Nov 2026: "so much more welcoming"): each local page names one in its
// data file; neighbours never share one (assignment in ~/blkout/projects/32-boroughs/design-advice-2026-11-13/
// ADVICE.md, "Colourways, subtle"). Lemon stays for everything clickable; the colourway is "where".
const COLOURWAYS = {
  // glowRgb: dimmed warm hues go brown on obsidian, so apricot and rose glow in a more saturated coral/pink than their text accent
  apricot: { cw: '#FFB380', rgb: '255,179,128', glowRgb: '255,179,138', tint: '#FCE7D8', glow: 0.8, row: 0.5, glowW: '55vw', glowH: '700px', glowEnd: '46%' }, // small bright core: dimmed apricot browns
  jade:    { cw: '#7DDBB5', rgb: '125,219,181', tint: '#DFF4EA', glow: 0.30 },
  rose:    { cw: '#FF9FA8', rgb: '255,159,168', glowRgb: '255,110,150', tint: '#FBE3E5', glow: 0.52, row: 0.45 },
  lilac:   { cw: '#C3A6FF', rgb: '195,166,255', tint: '#ECE4FC', glow: 0.30 },
};
function cwStyle(d) {
  const c = COLOURWAYS[d.colourway];
  if (!c) return '';
  return ` style="--cw:${c.cw}; --cw-rgb:${c.rgb}; --cw-glow-rgb:${c.glowRgb ?? c.rgb}; --cw-tint:${c.tint}; --cw-glow:${c.glow}; --cw-row:${c.row ?? 0.28}${c.glowW ? `; --cw-glow-w:${c.glowW}; --cw-glow-h:${c.glowH}` : ''}${c.glowEnd ? `; --cw-glow-end:${c.glowEnd}` : ''}"`;
}

// Membership (Rob, 29 Dec 2026: "roll out membership promotion to all local borough pages"). One copy
// for every page, straight under the hero (after a featured event, if there is one). The terms are the
// ones on commons.blkoutuk.com/join: change them there first, then here. The First Wave row hides
// itself after 31 January 2027, so the page is never out of date between rebuilds.
function membershipBlock(d, place) {
  const url = (path) => `https://commons.blkoutuk.com/${path}?utm_source=local-${esc(d.slug)}&amp;utm_medium=web&amp;utm_campaign=membership`;
  return `<section class="feature member" id="membership" aria-labelledby="mb-h">
  <div class="ft-head">
    <p class="ft-kicker">Membership is open</p>
    <h2 id="mb-h" class="ft-h">Join BLKOUT<span class="ft-sub">One member, one vote.</span></h2>
    <p class="ft-lede">BLKOUT is a co-operative, owned by its members: Black queer men across the UK, ${esc(place)} included.</p>
  </div>
  <div class="ft-text">
    <ul class="ft-rooms">
      <li><span class="ft-time">&pound;20</span><span>&pound;10 to join and &pound;10 for your first year. Then &pound;10&nbsp;a&nbsp;year.</span></li>
      <li><span class="ft-time">Or in kind</span><span>Time, skills or something the collective can use, worth about &pound;20. Zeffy, our payment service, takes &pound;1 at checkout.</span></li>
      <li id="mb-wave"><span class="ft-time">By 31 Jan</span><span>Everyone we admit by 31 January 2027 is a First&nbsp;Wave member.</span></li>
    </ul>
    <div class="ft-ctas"><a class="ft-btn" href="${url('join')}" rel="noopener">Join BLKOUT &rarr;</a></div>
    <p class="ft-note">For Black queer men aged 16 or over. Two directors review every application. <a href="${url('expect')}" rel="noopener">What you can expect from us</a></p>
  </div>
  <script>if (Date.now() >= Date.UTC(2027, 1, 1)) document.getElementById('mb-wave').remove();</script>
</section>

`;
}

function localNews(slug) {
  const lead = 'Every gathering on our calendar now links to the local page for where it&rsquo;s happening, and gatherings that have happened keep their page.';
  const tail =
    slug === 'birmingham'
      ? 'Birmingham is our first local page outside London, and it grows with what you tell us. <a href="#s-truer">Tell us what we&rsquo;ve missed &rarr;</a>'
      : 'And we&rsquo;ve opened our first local page outside London: <a href="/birmingham/">Birmingham &rarr;</a>';
  const why = '<span class="why">Why we&rsquo;re building these pages: <a href="https://voices.blkoutuk.com/articles/the-advantage-of-being-everywhere" rel="noopener">The advantage of being&nbsp;everywhere</a>.</span>';
  return `<aside class="local-news" aria-label="New on BLKOUT Local"><strong>New on BLKOUT Local.</strong> ${lead} ${tail} ${why}</aside>\n\n`;
}

// Featured event (Rob, 21 Nov 2026: "our event should be v prominent" on the Croydon page).
// Optional d.feature in a door's data file; rendered straight under the hero. Dropped at build
// time once d.feature.until has passed (a static page: rebuild to remove it).
function featureBlock(d) {
  const f = d.feature;
  if (!f || (f.until && new Date() > new Date(f.until))) return '';
  const rooms = f.rooms.map((r) => `      <li><span class="ft-time">${esc(r.time)}</span><span><strong>${esc(r.name)}</strong> ${esc(r.body)}</span></li>`).join('\n');
  return `<section class="feature" aria-labelledby="ft-h">
  <div class="ft-head">
    <p class="ft-kicker">${esc(f.kicker)}</p>
    <h2 id="ft-h" class="ft-h">${esc(f.heading)}<span class="ft-sub">${esc(f.sub)}</span></h2>
  </div>
  <div class="ft-text">
    <p class="ft-lede">${esc(f.lede)}</p>
    <ul class="ft-rooms">
${rooms}
    </ul>
    <div class="ft-ctas"><a class="ft-btn" href="${esc(f.primary.url)}" rel="noopener">${esc(f.primary.label)} &rarr;</a><a class="ft-btn ghost" href="${esc(f.secondary.url)}" rel="noopener">${esc(f.secondary.label)}</a></div>
    <p class="ft-note">${esc(f.note)} <a href="${esc(f.more.url)}" rel="noopener">${esc(f.more.label)} &rarr;</a></p>
  </div>
  <img class="ft-img" src="${esc(f.image.src)}" alt="${esc(f.image.alt)}" width="${Number(f.image.w)}" height="${Number(f.image.h)}" loading="eager">
</section>

`;
}

const CONSTELLATION = readFileSync(join(HERE, '..', '..', '..', '..', 'packages', 'constellation-nav', 'fragment.html'), 'utf8').trim();
if (CONSTELLATION.includes('`') || CONSTELLATION.includes('${')) throw new Error('constellation fragment must not contain backticks or ${');
const OUT = join(HERE, '..', '..', 'public');


// Per-borough photographic grounds. Images and anchors come from
// src/components/foundation/FoundationLayer.tsx (33 curated, anchors audited
// eyes-first). Chosen per borough so no two doors wear the same pictures:
// a "power" frame under the history, a "joy" frame at the door.
const GROUNDS = {
  haringey: { history: ['power-06.jpg', '50% 30%'], door: ['joy-05.jpg', '50% 30%'] }, // BLKOUT fan · Black Boy Joy tee (13 Nov: power-09 was AI-generated; joy-09 centred a woman)
  croydon:  { history: ['power-05.jpg', '50% 35%'], door: ['joy-07.jpg', '50% 30%'] }, // flag onstage · 3 men laughing
  lambeth:  { history: ['power-01.jpg', 'center'],  door: ['joy-08.jpg', '50% 30%'] }, // picket signs · selfie at Pride
  enfield:  { history: ['power-04.jpg', '50% 30%'], door: ['joy-01.jpg', '50% 35%'] }, // two men with the Baldwin portrait (13 Nov: power-10 was AI-generated) · 2 conversing
};
// A new borough with no entry still gets a distinct pair rather than a repeat.
// power-09 and power-10 removed 13 Nov 2026: AI-generated photoreal people ("illustrate, never fake").
const POWER = ['power-06.jpg','power-05.jpg','power-01.jpg','power-04.jpg','power-03.jpg','power-06.jpg','power-02.jpg'];
const JOY   = ['joy-05.jpg','joy-07.jpg','joy-08.jpg','joy-01.jpg','joy-04.jpg','joy-10.jpg','joy-03.jpg'];
const ANCHOR = { 'power-01.jpg':'center','power-02.jpg':'50% 30%','power-03.jpg':'50% 25%','power-05.jpg':'50% 35%',
  'power-04.jpg':'50% 30%','power-06.jpg':'50% 30%',
  'joy-01.jpg':'50% 35%','joy-05.jpg':'50% 30%','joy-03.jpg':'50% 25%','joy-04.jpg':'50% 30%','joy-07.jpg':'50% 30%',
  'joy-08.jpg':'50% 30%','joy-09.jpg':'50% 30%','joy-10.jpg':'50% 40%' };
const groundsFor = (slug) => {
  if (GROUNDS[slug]) return GROUNDS[slug];
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  const pw = POWER[h % POWER.length];
  const jy = JOY[(h >>> 3) % JOY.length];
  return { history: [pw, ANCHOR[pw] ?? 'center 30%'], door: [jy, ANCHOR[jy] ?? 'center 30%'] };
};


// London boroughs, ONS generalised boundaries projected to SVG once (data/_boroughs-map.json).
// This borough is filled gold; neighbours are outlined; boroughs with a door open are
// links. Everything else sits dark — the 32-borough ambition, drawn.
const boroughMap = (d, openSlugs) => {
  const slugOf = (nm) => String(nm).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const self = slugOf(boroughWordOf(d));
  const neighbourSlugs = new Set((d.neighbours ?? []).map((n) => n.slug));
  const entries = Object.entries(boroughMapData.paths);
  const shapes = entries
    .map(([name, path], i) => {
      const sl = slugOf(name);
      const isSelf = sl === self;
      const isNb = neighbourSlugs.has(sl);
      const hasDoor = openSlugs.has(sl);
      const cls = ['b', isSelf ? 'self' : '', isNb ? 'nb' : '', hasDoor && !isSelf ? 'door' : ''].filter(Boolean).join(' ');
      const shape = `<path class="${cls}" style="--i:${i}" d="${path}"><title>${esc(name)}${
        isSelf ? ' — you are here' : hasDoor ? ' — page live' : ''
      }</title></path>`;
      return hasDoor && !isSelf ? `<a href="../${esc(sl)}/">${shape}</a>` : shape;
    })
    .join('');
  return `      <div class="boroughmap reveal">
        <svg viewBox="${boroughMapData.viewBox}" role="img" aria-label="Map of the 33 London boroughs with ${esc(
    boroughWordOf(d)
  )} highlighted">${shapes}</svg>
        <p class="map-note">${esc(boroughMapData.attribution)}</p>
      </div>`;
};
const boroughWordOf = (d) => d.brandForm.replace(/^BLKOUT in\s+/i, '');

const esc = (s) =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// A paragraph starting "## " marks an era/date subhead. 24 Sep 2026: upgraded
// again, from a click-to-reveal <details> accordion (23 Sep, per "the more that
// can be click to reveal like the FAQs the better") to a horizontal scroll-snap
// rail — Rob: "use the scroll skill [scrollcraft] and generate a horizontal
// scroll for the history section... a couple of pictures to break up the text
// if we can find copyright [-cleared] pics of the borough in the past". Uses
// scrollcraft's own documented REDUCED-MOTION FALLBACK shape (native
// overflow-x:auto + scroll-snap + proximity), not its vertical-scroll-hijack
// `pan` device — this environment has no working browser to verify scroll-
// jacking behaviour in, and the fallback shape is simpler, more robust, and
// genuinely click-through via the prev/next buttons Rob asked for, with zero
// JS required for the core interaction (buttons are pure enhancement).
// `eraImages` is optional: { [era label]: { src, alt, credit } } — a door only
// attaches images it has actually sourced and verified the licence of; a card
// with no image just doesn't render a <figure>. Fully opt-in as before: a
// door's history with no "## " markers renders as flat <p> tags, unchanged.
// A block starting "» " is a closing line that bridges to the next section —
// added 24 Sep 2026 (Rob: "it's okay to end a section with a linking sentence
// or two, in standfirst size italics"). Same lightweight-prefix convention as
// "## " for eras: opt-in, author it where it earns its place, not every section.
const renderP = (p) => (p.startsWith('» ') ? `<p class="bridge">${esc(p.slice(2))}</p>` : `<p>${esc(p)}</p>`);
const paras = (s, eraImages) => {
  const blocks = String(s ?? '').split('\n\n');
  if (!blocks.some((b) => b.startsWith('## '))) {
    return blocks.map(renderP).join('\n');
  }
  const eras = [];
  for (const b of blocks) {
    if (b.startsWith('## ')) eras.push({ label: b.slice(3), body: [] });
    else if (eras.length) eras.at(-1).body.push(b);
    else eras.push({ label: null, body: [b] }); // text before any "## " marker
  }
  // A trailing "» " block belongs to the section as a whole, not inside the
  // last card — pull it out and place it after the rail closes.
  const lastEra = eras.at(-1);
  const bridgeBlock =
    lastEra?.body.length && lastEra.body.at(-1).startsWith('» ') ? lastEra.body.pop() : null;
  const pre = eras[0]?.label ? '' : `${eras.shift().body.map(renderP).join('\n')}\n`;
  const cards = eras
    .map(({ label, body }, i) => {
      const img = eraImages?.[label];
      const figure = img
        ? `<figure class="era-figure"><img src="${esc(img.src)}" alt="${esc(img.alt)}" loading="lazy">${
            img.credit ? `<figcaption>${esc(img.credit)}</figcaption>` : ''
          }</figure>`
        : '';
      return `      <article class="era-card" id="era-${i}" data-era-index="${i}">
        <h3>${esc(label)}</h3>
        ${figure}
        ${body.map(renderP).join('\n        ')}
      </article>`;
    })
    .join('\n');
  // Rob, 24 Sep 2026: "fine to opt for a click over a scroll but the arrows
  // then need to be more inviting — a set at the top and bottom and a dot
  // indication of how many more to go." Bigger, filled (not just outlined)
  // buttons with a text label, not just a glyph; a control bar above AND
  // below the rail; dot pagination that's also a direct jump, kept in sync
  // by an IntersectionObserver watching which card is actually in view (so
  // it updates correctly whether the reader clicked, scrolled or swiped).
  const dots = eras.map((_, i) => `<button type="button" class="era-dot${i === 0 ? ' active' : ''}" data-era-index="${i}" aria-label="Go to era ${i + 1} of ${eras.length}"></button>`).join('');
  const controls = `<div class="era-rail-controls">
        <button type="button" class="era-nav era-prev" aria-label="Previous era">&#8249; Previous</button>
        <div class="era-dots">${dots}</div>
        <button type="button" class="era-nav era-next" aria-label="Next era">Next &#8250;</button>
      </div>`;
  return `${pre}<div class="era-rail-wrap">
      ${controls}
      <div class="era-rail" tabindex="0" role="region" aria-label="History, by era — scroll or use the arrows">
${cards}
      </div>
      ${controls}
    </div>${bridgeBlock ? `\n${renderP(bridgeBlock)}` : ''}`;
};
const DESTINATION_GRADES = new Set(['black-queer-men', 'black-lgbtq']);
const num = (n) => String(n).padStart(2, '0');
const fmt = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function ringList(entries = []) {
  if (!entries.length) return '';
  return `<ul class="ring">
${entries
  .map(
    (e) => `      <li class="reveal">
        <a class="ring-name" href="${esc(e.url)}" rel="noopener">${esc(e.name)}</a>
        <p>${esc(e.note)}</p>
        <span class="stamp">${e.currencyChecked ? 'checked' : 'listed, not yet re-checked'}</span>
      </li>`
  )
  .join('\n')}
    </ul>`;
}




// Photographic grounds, ported from src/components/foundation/FoundationLayer.tsx.
// Same 33 curated images, same per-image anchors (eyes first, hands if no eye line),
// same background-size:cover mechanism. Dark sections only: a photograph under the
// bone or gold plates would muddy both.
const ground = (img, anchor) => `      <div class="ground" aria-hidden="true" style="background-image:url('../images/foundation/${img}'); background-position:${anchor}"></div>
      <div class="scrim" aria-hidden="true"></div>`;

// `subtitle` added 24 Sep 2026 — Rob, reading the headings cold: "if you didn't
// know the content these would be more mysterious/enigmatic than descriptive/
// engaging - they all need a subtitle or reframing." The poetic H2 stays
// (it's on-brand and does real work once you're reading), but a stranger
// shouldn't have to read the body copy to find out what a section IS. Plain,
// literal, one line. Required in practice, not just optional decoration —
// every call site below supplies one.
function plate(n, kicker, heading, subtitle, bodyHtml, extraClass = '', id = null, bg = null) {
  return `  <section class="plate ${extraClass}${bg ? ' has-bg' : ''}" id="${id ?? `s-${n}`}">
${bg ? ground(bg[0], bg[1]) : ''}
    <div class="plate-head reveal">
      <span class="numeral">(##)</span>
      <span class="kicker">${esc(kicker)}</span>
    </div>
    <h2 class="display reveal">${esc(heading)}</h2>
    ${subtitle ? `<p class="subtitle reveal">${esc(subtitle)}</p>` : ''}
    <div class="plate-body reveal">
${bodyHtml}
    </div>
  </section>`;
}

function build(slug) {
  const d = JSON.parse(readFileSync(join(DATA, `${slug}.json`), 'utf8'));
  const census = JSON.parse(readFileSync(join(DATA, '_census.json'), 'utf8'));
  const row = census.rows.find((r) => r.borough.toLowerCase().replace(/\s+/g, '-') === slug.toLowerCase());

  const split = (entries = []) => {
    const kept = [], skipped = [];
    for (const e of entries) (DESTINATION_GRADES.has(e.centres) ? kept : skipped).push(e);
    return { kept, skipped };
  };
  const hereSplit = split(d.here?.entries);
  const journeySplit = split(d.worthTheJourney?.entries);
  const skipped = [...hereSplit.skipped, ...journeySplit.skipped];
  const unchecked = [...(d.besideUs?.entries ?? []), ...journeySplit.kept, ...hereSplit.kept].filter(
    (e) => !e.currencyChecked
  );

  // THE ROLL CALL — signature move. Upper bound of the published estimate.
  // Boroughs outside the census top-10 table aren't in _census.json's rows — they carry
  // their own estLower/estUpper in numbers{}, computed with the same ratio as the dossier.
  const estUpper = row
    ? parseInt(String(row.estBqm).split('–').pop().replace(/[^0-9]/g, ''), 10)
    : d.numbers?.estUpper ?? 0;
  const estLower = row
    ? parseInt(String(row.estBqm).split('–')[0].replace(/[^0-9]/g, ''), 10)
    : d.numbers?.estLower ?? 0;
  const namedHere = hereSplit.kept.length;

  const boroughWord = d.brandForm.replace(/^BLKOUT in\s+/i, '');

  // ---- sections -----------------------------------------------------------
  const sections = [];
  let n = 0;

  sections.push(
    plate(
      ++n,
      'The record',
      'It started here',
      `Where it started, verified: real people, real dates in ${boroughWord}.`,
      paras(d.numbers?.history, d.numbers?.eraImages),
      '',
      'the-record',
      groundsFor(d.slug).history
    )
  );

  // authored silence before the peak (scrollcraft: one peak, silence before it)
  const silence = `  <section class="silence" aria-hidden="true"></section>`;

  // Named separately (not one shared `rings` array) so the map ("Next door")
  // can sit directly after "Worth the journey" — Rob, 24 Sep 2026: "the map
  // should be adjacent to worth the journey". Both are about other places;
  // Services and the gallery come after, not between them.
  let hereRing = '';
  let besideUsRing = '';
  let worthTheJourneyRing = '';
  let servicesRing = '';
  if (hereSplit.kept.length || d.here?.quietNote) {
    hereRing =
      plate(
        ++n,
        'In the borough',
        d.here.heading,
        'Nights, groups and spaces, checked one by one.',
        (d.here.intro ? `<p>${esc(d.here.intro)}</p>` : '') +
          (hereSplit.kept.length
            ? ringList(hereSplit.kept)
            : `<p class="quiet">${esc(d.here.quietNote ?? '')}</p>`) +
          // Spec E (13 Nov 2026): this borough's next gatherings, filled on load from gatherings_live.
          // Hidden until a fetch succeeds, so no-JS or a failed call shows nothing, never a broken box.
          `\n      <div class="recently coming-up" id="coming-up" data-borough="${esc(boroughWordOf(d))}" hidden>
        <h3>Coming up in ${esc(boroughWordOf(d))}</h3>
        <ul></ul>
        <p class="recently-note" data-empty hidden>Nothing listed yet. Know of something? <a href="https://events.blkoutuk.com/?submit=1&utm_source=borough-door&utm_campaign=${esc(d.slug)}" rel="noopener">Add it to the calendar</a>.</p>
      </div>` +
          // Past events are rot-proof: what already happened here never goes stale.
          (d.here.recently?.length
            ? `\n      <div class="recently">
        <h3>Recently in the borough</h3>
        <ul>
${d.here.recently.map((r) => `          <li><span class="when">${esc(r.when)}</span> ${r.eventId ? `<a href="/e/${esc(r.eventId)}">${esc(r.what)}</a>` : esc(r.what)}</li>`).join('\n')}
        </ul>
${d.here.recentlyNote ? `        <p class="recently-note">${esc(d.here.recentlyNote)}</p>` : ''}
      </div>`
            : '') +
          ((pls) => pls.length
            ? `\n      <div class="directory">
        <h3>In the directory — ${esc(d.brandForm ?? d.slug)}</h3>
        <ul>
${pls.map((pl) => `          <li><strong>${pl.url ? `<a href="${esc(pl.url)}" rel="noopener">${esc(pl.name)}</a>` : esc(pl.name)}</strong> — ${esc(pl.what)}</li>`).join('\n')}
        </ul>
        <p class="directory-note">From the BLKOUT Places directory — <a href="https://events.blkoutuk.com/places">every entry checked for activity in the last year</a>.</p>
      </div>`
            : '')(placesIn(d.slug)) +
          `\n      <div class="calendar-card">
        <h3><a href="https://events.blkoutuk.com/gatherings?borough=${esc(d.slug)}&utm_source=borough-door&utm_campaign=${esc(d.slug)}" rel="noopener">What's on in ${esc(boroughWordOf(d))} — the BLKOUT events calendar</a></h3>
        <p>Fewer and truer: what's actually on, checked by people, never padded. <a href="https://events.blkoutuk.com/?utm_source=borough-door&utm_campaign=${esc(d.slug)}" rel="noopener">Or see everything on the calendar</a>.</p>
      </div>`,
        '',
        'in-the-borough'
      );
  }
  if (d.besideUs?.entries?.length) {
    besideUsRing =
      plate(++n, 'Neighbours', d.besideUs.heading, 'Not us, but worth knowing about.', `<p>${esc(d.besideUs.intro)}</p>` + ringList(d.besideUs.entries));
  }
  if (journeySplit.kept.length) {
    worthTheJourneyRing =
      plate(
        ++n,
        'Further out',
        d.worthTheJourney.heading,
        'Elsewhere, but worth the journey to reach.',
        `<p>${esc(d.worthTheJourney.intro)}</p>` + ringList(journeySplit.kept)
      );
  }
  if (d.services?.entries?.length) {
    servicesRing =
      plate(++n, 'Health', d.services.heading, 'Sexual health services, NHS and community-run.', `<p>${esc(d.services.intro)}</p>` + ringList(d.services.entries) + `\n      <p class="directory-note">For mental health, BLKOUT's own page starts with connection, and the evidence we're gathering: <a href="https://blkoutuk.com/mental-health" rel="noopener">mental health and Black queer men</a>.</p>`, 'invert');
  }

  const rollcall = `  <section class="plate rollcall invert" id="the-count">
    <div class="plate-head reveal">
      <span class="numeral">(##)</span>
      <span class="kicker">The count nobody keeps</span>
    </div>
    <p class="subtitle reveal">The count nobody keeps — so guess first, then see it.</p>
    <div class="plate-body reveal">
      <div class="guess" id="guess" hidden>
        <label class="guess-q" for="guess-input">Before you look — how many Black queer men do you think live in ${esc(
          boroughWord
        )}?</label>
        <input type="range" id="guess-input" min="0" max="${estUpper * 2}" step="25" value="${Math.round(
    estUpper / 4
  )}">
        <p class="guess-read"><span class="guess-label">Your guess so far</span><output id="guess-out">${fmt(Math.round(estUpper / 4))}</output></p>
        <button class="submit" type="button" id="guess-go">Show me the estimate</button>
        <p class="guess-note">Your guess stays in this browser.</p>
      </div>
      <h2 class="display reveal" id="count-figure" data-figure="${esc(fmt(estUpper))}">${esc(fmt(estUpper))}</h2>
      <p class="guess-result" id="guess-result" hidden></p>
      <p class="rollcall-lede" id="count-lede">One dot for every Black queer man the census estimate puts in ${esc(
        boroughWord
      )} — between ${esc(fmt(estLower))} and ${esc(fmt(estUpper))} of us.</p>
      <div class="field" id="rollfield" data-total="${estUpper}"></div>
      <p class="census-caption">${esc(census.note)}</p>
      <div class="table-wrap"><table class="census">
        <thead><tr><th>Borough</th><th>Black residents (2021)</th><th>Black queer men (est.)</th></tr></thead>
        <tbody>
${census.rows.map((r) => `          <tr${r.borough === boroughWord ? ' class="self"' : ''}><td>${esc(r.borough)}</td><td>${esc(r.blackResidents)}</td><td>${esc(r.estBqm)}</td></tr>`).join('\n')}
        </tbody>
      </table></div>
      <p class="census-source">${esc(census.source).replace('Critical Frequency', '<a href="https://critical.blkoutuk.com/#demographics" rel="noopener">Critical&nbsp;Frequency</a>')}</p>
      <p class="rollcall-note">Nobody keeps this number. Not the council, not the NHS, not the people who commission work in this borough. The estimate is ours, built from the 2021 Census, because a population nobody counts is a population nobody plans for.</p>
      ${d.numbers?.body ? `<p class="aside">${esc(d.numbers.body)}</p>` : ''}
    </div>
  </section>`;


  const quiz = d.quiz
    ? plate(
        ++n,
        'Test yourself',
        d.quiz.heading,
        'Everything on this page, turned into a game.',
        `<p>${esc(d.quiz.sub)}</p>
${d.quiz.questions
  .map(
    (q, i) => `      <div class="q">
        <p class="q-q"><span class="q-n">${num(i + 1)}</span> ${esc(q.q)}</p>
        <div class="q-options">
${q.options.map((o) => `          <button type="button" data-correct="${o.correct ? 1 : 0}">${esc(o.t)}</button>`).join('\n')}
        </div>
        <p class="q-reveal">${esc(q.reveal)}</p>
      </div>`
  )
  .join('\n')}
      <p class="q-score" id="q-score"></p>`,
        'gold'
      )
    : '';

  const biblio = d.bibliography?.entries?.length
    ? plate(
        ++n,
        'Read further',
        'Reading the borough',
        'What we read to write this, and what you can read next.',
        `<p>${esc(d.bibliography.intro)}</p>
      <ul class="biblio">
${d.bibliography.entries
  .map(
    (b) => `        <li><em>${esc(b.title)}</em>${b.author ? ` — ${esc(b.author)}` : ''}${
      b.year ? `, ${esc(b.year)}` : ''
    }${b.note ? `. ${esc(b.note)}` : ''}${
      b.url ? ` <a href="${esc(b.url)}" rel="noopener">${esc(b.urlLabel ?? 'Open')}</a>` : ''
    }</li>`
  )
  .join('\n')}
      </ul>` +
          (d.archive
            ? `\n      <div class="archive"><h3>From the BLKOUT archive</h3><p>${esc(d.archive.intro)}</p>${
                d.archive.entries?.length
                  ? `<ul class="biblio">${d.archive.entries
                      .map(
                        (e) =>
                          `<li><em><a href="${esc(e.url)}" rel="noopener">${esc(e.title)}</a></em>${
                            e.when ? ` — ${esc(e.when)}` : ''
                          }</li>`
                      )
                      .join('')}</ul>`
                  : ''
              }<a class="ghost" href="https://blkoutuk.com/?tab=stories&utm_source=borough-door&utm_campaign=${esc(
                d.slug
              )}" rel="noopener">Browse the story archive</a></div>`
            : '')
      )
    : '';

  const faq = d.faq?.length
    ? plate(
        ++n,
        'Questions',
        'Asked, answered',
        'What people actually ask us, answered plainly.',
        d.faq
          .map(
            (f) => `      <details class="faq"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`
          )
          .join('\n')
      )
    : '';

  const doorN = ++n;
  const door = `  <section class="plate door has-bg" id="s-door">
${ground(...groundsFor(d.slug).door)}
    <div class="plate-head">
      <span class="numeral">(##)</span>
      <span class="kicker">Join in</span>
    </div>
    <h2 class="display">${esc(d.door.heading)}</h2>
    <p class="subtitle">The first step, if you want one.</p>
    <p class="tender">${esc(d.door.tender)}</p>
    <p>${esc(d.door.intro)}</p>
    <form id="door-form" novalidate>
${d.door.options
  .map(
    (o, i) => `      <label class="option"><input type="radio" name="interest" value="${esc(o.value)}"${
      i === 0 ? ' checked' : ''
    }><span class="opt-text"><strong>${esc(o.title)}</strong><span>${esc(o.body)}</span></span></label>`
  )
  .join('\n')}
      <label class="field-l" for="f-name">Your name</label>
      <input id="f-name" type="text" autocomplete="name" required>
      <label class="field-l" for="f-email">Your email</label>
      <input id="f-email" type="email" autocomplete="email" required>
      <label class="holder"><input id="f-holder" type="checkbox"><span>${esc(d.door.holderLabel)}</span></label>
      <label class="holder"><input id="f-news" type="checkbox"><span>Send me BLKOUT's monthly letter too. A separate choice: we'll email you to confirm, and you can leave any time.</span></label>
      <button class="submit" type="submit">Walk through</button>
      <p class="msg" id="door-msg"></p>
    </form>
  </section>`;

  // These were missing from the first draft of this template and restored from v1;
  // a section dropped here is a section that silently vanishes from every door.
  const nextDoor = d.neighbours?.length
    ? plate(++n, 'The other local pages', 'Next door', 'Every local page so far, and the boroughs next to this one.',
        `<p>The pages are opening borough by borough. Step through, or help us open the next one.</p>
${boroughMap(d, existingSlugs)}
      <div class="pills">
${d.neighbours
  .map((nb) =>
    existingSlugs.has(nb.slug)
      ? `        <a class="pill open" href="../${esc(nb.slug)}/">${esc(nb.name)}</a>`
      : `        <span class="pill closed">${esc(nb.name)} — no page yet</span>`
  )
  .join('\n')}
      </div>`, '', 'next-door')
    : '';

  const hubN = ++n;
  const hub = `  <section class="plate invert" id="join">
    <div class="plate-head reveal">
      <span class="numeral">(##)</span>
      <span class="kicker">The members' room</span>
    </div>
    <h2 class="display reveal">Step inside</h2>
    <p class="subtitle reveal">BLKOUTHUB, the room behind this page.</p>
    <div class="plate-body reveal">
      <p class="tender">The door is how we find each other. BLKOUTHUB is where we live.</p>
      <p>The members' room: Black queer men across the UK, owned by the men in it. Why knock:</p>
      <ul class="reasons">
        <li><strong>Real connection.</strong> Nearly four in five members say they came to find it — and found it.</li>
        <li><strong>No algorithm, no ads, nothing sold onward.</strong> A room that doesn't monetise you. Your attention is yours; we're after your company.</li>
        <li><strong>Where things actually start.</strong> Occasions, groups, and the knowledge that never gets written down — passed man to man, the way it always has been.</li>
        <li><strong>Owned by us.</strong> <a href="https://blkoutuk.com/membership?utm_source=borough-door" rel="noopener">A co-operative</a> with an asset lock: what we build together stays ours, and passes to the men who come after.</li>
      </ul>
      <p>BLKOUTHUB is our app. Using it doesn&rsquo;t make you a member of the co-operative: <a href="#membership">membership is separate</a>, and it&rsquo;s open now.</p>
      <a class="ghost" href="https://blkouthub.com/?utm_source=borough-door&utm_campaign=${esc(d.slug)}" rel="noopener">Join BLKOUTHUB</a>
      <div class="aivor">
        <p>And don't just read about <strong>AIvor</strong> — talk with him. Our own voice, named for the man whose name is over every door. Ask him about BLKOUT, about Black queer life, about ${esc(boroughWord)} — he answers.</p>
        <a class="ghost" href="https://blkoutuk.com/?chat=open&utm_source=borough-door&utm_campaign=${esc(d.slug)}" rel="noopener">Talk with AIvor now</a>
        <video controls preload="none" playsinline poster="../images/aivor-poster.jpg">
          <source src="https://blkoutuk.com/videos/onboarding/Ask%20Ivor%20%E2%80%91%20Made%20with%20FlexClip.mp4" type="video/mp4">
          Your browser doesn't support video — <a href="https://blkoutuk.com/intro" rel="noopener">meet AIvor at blkoutuk.com/intro</a>.
        </video>
        <p class="aivor-more"><a href="https://blkoutuk.com/intro" rel="noopener">Prefer to meet him first? The full introduction</a></p>
      </div>
    </div>
  </section>`;

  const workN = ++n;
  const workWithUs = `  <section class="plate invert" id="working-with-us">
    <div class="plate-head reveal">
      <span class="numeral">(##)</span>
      <span class="kicker">For professionals</span>
    </div>
    <h2 class="display reveal">If you work here</h2>
    <p class="subtitle reveal">For NHS, council and community-sector partners.</p>
    <div class="plate-body reveal">
      <p>This page is for Black queer men first. But if you serve this borough — NHS, social prescribing, council, community sector, creative health, or you run a room — there's a way in for you too.</p>
      <ul class="reasons">
        <li><strong>Refer.</strong> Supporting a Black queer man who could use his people? Send him this page — that is a referral, and every knock gets answered by a human.</li>
        <li><strong>Commission or partner.</strong> Working on Black queer men's health, culture or connection in ${esc(boroughWord)}? We're the community-owned, by-and-for partner — and the evidence base is already on this page. Write to <a href="mailto:rob@blkoutuk.com">rob@blkoutuk.com</a>.</li>
        <li><strong>List us.</strong> Maintain a directory, a support page, a signposting service? Our entry, ready to paste:
          <code class="listing">BLKOUT — the UK's community-owned co-operative for Black queer men. In your neighbourhood: ${esc(d.canonicalUrl)} · blkoutuk.com · rob@blkoutuk.com</code>
        </li>
        <li><strong>Run a room.</strong> A venue, night or group our men should know about? <a href="#s-truer">Tell us</a> — the page gets truer, and it points at you.</li>
      </ul>
      <p class="closing-note">We list our neighbours and our neighbours list us. That's how a borough works.</p>
    </div>
  </section>`;

  const truer = d.truer
    ? `  <section class="plate truer" id="s-truer">
    <div class="plate-head">
      <span class="numeral">(##)</span>
      <span class="kicker">Corrections</span>
    </div>
    <h2 class="display">${esc(d.truer.heading)}</h2>
    <p class="subtitle">Help make it truer — tell us what's wrong or missing.</p>
    <p>${esc(d.truer.intro)}</p>
    <form id="truer-form" novalidate>
      <label class="field-l" for="t-note">What should we know?</label>
      <textarea id="t-note" rows="4" placeholder="${esc(d.truer.placeholder)}" required></textarea>
      <label class="field-l" for="t-name">Your name</label>
      <input id="t-name" type="text" autocomplete="name">
      <label class="field-l" for="t-email">Your email</label>
      <input id="t-email" type="email" autocomplete="email">
      <button class="submit" type="submit">Send it</button>
      <p class="msg" id="truer-msg"></p>
    </form>
  </section>`
    : '';

  const gallery = d.gallery?.images?.length
    ? plate(++n, 'On this ground', d.gallery.heading, 'Real BLKOUT photos, taken right here.',
        `<p>${esc(d.gallery.intro ?? '')}</p>
      <div class="gallery">
${d.gallery.images.map((g) => `        <figure><img src="${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy"><figcaption>${esc(g.caption ?? '')}</figcaption></figure>`).join('\n')}
      </div>`)
    : '';

  // Moved silence+rollcall (the one interactive, animated, inverted-palette moment)
  // to directly after the hero, 23 Sep 2026 — retrofitted from the Birmingham build.
  // The original "one peak, silence before it" placement (31 Aug 2026) put it after
  // 6 static sections; the Croydon and Lambeth review meetings both fed back that
  // readers weren't getting that far before hitting the page's only game.
  // nextDoor (the map) placed directly after worthTheJourneyRing, 24 Sep 2026
  // — Rob: "the map should be adjacent to worth the journey". Both are about
  // other places; services follows, not sitting between them.
  // Gallery moved up to directly after the history section, 24 Sep 2026 — Rob:
  // "the gallery brings the page to life... should be used to break up
  // text-heavy blocks." History (sections[0]) is the single densest block on
  // the page; the gallery was sitting five sections later, past all the text
  // it was meant to interrupt.
  const assembled = [
    silence,
    rollcall,
    sections[0],
    gallery,
    hereRing,
    besideUsRing,
    worthTheJourneyRing,
    nextDoor,
    servicesRing,
    quiz,
    biblio,
    faq,
    door,
    hub,
    truer,
    workWithUs,
  ]
    .filter(Boolean)
    .join('\n\n');
  // Numerals are stamped here, in document order — never at construction time.
  let seq = 0;
  const body = assembled.replace(/\(##\)/g, () => `(${num(++seq)})`);

  // index/nav — composition scale, jumps. Derek Aidoo's note, answered.
  const indexItems = [
    ['the-count', 'The count'],
    ['the-record', 'The record'],
    ...(hereSplit.kept.length || d.here?.quietNote ? [['in-the-borough', 'In the borough']] : []),
    ['s-door', 'Join in'],
    ['join', 'BLKOUTHUB'],
    ['working-with-us', 'If you work here'],
  ];

  const html = `<!doctype html>
<html lang="en-GB"${cwStyle(d)}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(d.title)}</title>
<meta name="description" content="${esc(d.metaDescription)}">
<link rel="canonical" href="${esc(d.canonicalUrl)}">
${d.noindex ? '<meta name="robots" content="noindex,nofollow">\n' : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="BLKOUT">
<meta property="og:title" content="${esc(d.title)}">
<meta property="og:description" content="${esc(d.metaDescription)}">
<meta property="og:url" content="${esc(d.canonicalUrl)}">
<meta property="og:image" content="https://events.blkoutuk.com/images/foundation/${esc(groundsFor(d.slug).door[0])}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    ...(d.faq?.length
      ? [{ '@type': 'FAQPage', mainEntity: d.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }]
      : []),
    { '@type': 'Organization', '@id': 'https://blkoutuk.com/#org', name: 'BLKOUT UK', url: 'https://blkoutuk.com',
      description: "BLKOUT is the Black Queer Men's Liberation Collective. We host gatherings, build space for dialogue, and create community-owned technology for the health, wealth and happiness of Black gay, bi and trans men across the UK. Through local chapters, cooperative membership, creative events, shared learning, and digital media, we turn connection into individual well-being and collective power — owned by and accountable to the people we serve.",
      logo: 'https://blkoutuk.com/blkout-logo.png',
      sameAs: ['https://instagram.com/blkoutuk', 'https://youtube.com/@blkoutuk', 'https://facebook.com/blkoutuk', 'https://linkedin.com/company/blkoutuk', 'https://blkouthub.com', 'https://twitter.com/blkoutuk', 'https://www.wikidata.org/wiki/Q141700546'] },
    { '@type': 'WebPage', '@id': d.canonicalUrl, url: d.canonicalUrl, name: d.title,
      description: d.metaDescription, about: { '@id': 'https://blkoutuk.com/#org' },
      dateModified: new Date().toISOString().slice(0, 10) },
  ],
})}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Work+Sans:ital,wght@0,400;0,500;0,600;0,800;0,900;1,400&family=Fraunces:ital,wght@1,400;1,600;1,700&display=swap" rel="stylesheet">
<style>
  :root{
    --ink:#ffffff; --bg:#000000; --gold:#FFD700; --gold-deep:#D4AF37;
    --dim:#b9b4a8; --line:#2a2721; --shell:#0b0b0b; --bone:#f4f1ea;
  }
  *{box-sizing:border-box}
  html,body{margin:0;padding:0}
  body{
    background:var(--bg); color:var(--ink);
    font-family:'Work Sans',system-ui,-apple-system,sans-serif;
    /* Bumped 18px/1.7 from 17px/1.62, 23 Sep 2026 — Rob: "text seems small and more
       daunting as a result". The headline scale runs to 127px with nothing between
       it and body text except each section's one italic lede line; that cliff, more
       than the base size alone, is most of what reads as daunting. Small, safe lift. */
    font-size:18px; line-height:1.7; -webkit-font-smoothing:antialiased;
    overflow-x:hidden; overflow-x:clip;
  }
  a{color:var(--gold); text-decoration:none; border-bottom:1px solid rgba(255,215,0,.35)}
  a:hover{color:#fff; border-bottom-color:#fff}

  /* animated film grain — Sound Ethics' signature texture, brand palette */
  .grain{position:fixed; inset:0; pointer-events:none; z-index:90; opacity:.05;
    background-image:radial-gradient(circle at 1px 1px, #fff 1px, transparent 0);
    background-size:3px 3px; animation:grain .6s steps(3) infinite}
  @keyframes grain{
    0%,100%{transform:translate(0,0)} 33%{transform:translate(-1px,1px)} 66%{transform:translate(1px,-1px)}
  }

  .wrap{max-width:1180px; margin:0 auto; padding:0 5vw}

  /* ---- HERO: type as architecture ---- */
  header.hero{padding:7rem 0 3.5rem; border-bottom:1px solid var(--line)}
  .eyebrow{font-family:'Work Sans',system-ui,sans-serif; text-transform:uppercase;
    letter-spacing:.16em; font-size:.9rem; color:var(--gold); margin:0 0 1rem}
  h1.mega{
    font-family:'Work Sans',system-ui,sans-serif; font-weight:900;
    text-transform:uppercase; letter-spacing:-.025em; line-height:.9;
    font-size:5.5rem; font-size:clamp(2.6rem,10vw,7.5rem); margin:0; color:var(--ink);
  }
  h1.mega .of{display:block; font-size:.24em; letter-spacing:.06em; color:var(--gold); line-height:1.1; margin-bottom:.4em}
  .standfirst{font-family:'Fraunces',Georgia,serif; font-style:italic;
    font-size:1.2rem; font-size:clamp(1.05rem,1.7vw,1.35rem); color:var(--dim); max-width:56ch; margin:7.5rem 0 0}
  /* minimal media: the one drawing this grammar allows, and it stays subordinate to type */
  header.hero{position:relative; overflow:hidden; min-height:44rem}
  /* Scrim between the palace and the type: same z-index as the image but later in
     paint order, so it darkens the drawing without touching the copy above it. */
  header.hero::after{content:''; position:absolute; left:0; top:0; right:0; bottom:0;
    z-index:0; pointer-events:none;
    background-image:linear-gradient(90deg, rgba(0,0,0,.94) 0%, rgba(0,0,0,.86) 34%, rgba(0,0,0,.45) 62%, rgba(0,0,0,0) 88%)}
  .hero-row{}
  .hero-type{position:relative; z-index:1; max-width:56%}
  img.landmark{position:absolute; right:-4%; bottom:-3%; width:42rem; height:52.1rem;
    max-width:none; object-fit:contain; opacity:.95; z-index:0; pointer-events:none}
  .standfirst{position:relative; z-index:1}
  /* Optional split, added 23 Sep 2026 (Birmingham build, retrofitted): a door
     can supply hero.standfirstMore, a second paragraph rendered full-width below
     the header, entirely clear of the landmark image. Rob's steer: "split the
     standfirst — 35 words and then a paragraph below to protect the image" — a
     long standfirst otherwise grows tall enough to fight the image regardless of
     the 56ch width cap. Optional — a door without it renders exactly as before. */
  /* featured event (21 Nov 2026) */
  .feature{display:grid; grid-template-columns:1fr 1fr; column-gap:2.5rem; row-gap:1.4rem; align-items:start;
    margin:0 0 3rem; padding:2.4rem; background:#0a0a14; border:2px solid var(--gold); position:relative; z-index:1}
  .ft-kicker{font-family:'Work Sans',system-ui,sans-serif; font-weight:600; text-transform:uppercase; letter-spacing:.14em;
    font-size:.85rem; color:var(--gold); margin:0 0 .8rem}
  .ft-h{font-family:'Work Sans',system-ui,sans-serif; font-weight:900; text-transform:uppercase; line-height:.95;
    font-size:clamp(2.4rem,6vw,4.6rem); margin:0 0 1rem; color:var(--ink)}
  .ft-sub{display:block; font-family:'Fraunces',Georgia,serif; font-style:italic; font-weight:400; text-transform:none;
    font-size:clamp(1.3rem,2.6vw,1.9rem); color:var(--gold); margin-top:.5rem; line-height:1.2}
  .ft-lede{font-size:1.1rem; color:var(--bone); margin:0 0 1.2rem}
  .ft-rooms{list-style:none; padding:0; margin:0 0 1.6rem; border-top:1px solid var(--line)}
  .ft-rooms li{display:grid; grid-template-columns:6.2rem 1fr; gap:.6rem; padding:.7rem 0; border-bottom:1px solid var(--line); color:var(--dim); line-height:1.5}
  .ft-rooms strong{color:var(--ink); font-weight:700; margin-right:.3rem}
  .ft-time{padding-top:.15rem; font-weight:600; text-transform:uppercase; letter-spacing:.06em; font-size:.85rem; color:var(--gold)}
  .ft-ctas{display:flex; flex-wrap:wrap; align-items:stretch; gap:.8rem; margin-bottom:1rem}
  .ft-ctas a{border-bottom-width:2px; line-height:1.2; display:inline-flex; align-items:center; min-height:3.4rem; box-sizing:border-box}
  .ft-btn{display:inline-block; background:var(--gold); color:#0a0a14; border:2px solid var(--gold); padding:.85rem 1.6rem;
    font-weight:800; text-transform:uppercase; letter-spacing:.04em; font-size:1rem}
  .ft-btn:hover{background:#fff; border-color:#fff; color:#0a0a14}
  .ft-btn.ghost{background:transparent; color:var(--gold)}
  .ft-btn.ghost:hover{background:var(--gold); color:#0a0a14; border-color:var(--gold)}
  .ft-note{font-size:.95rem; color:var(--dim); margin:0}
  .ft-head{grid-column:1 / -1}
  .ft-h{margin-bottom:0}
  .ft-img{width:100%; height:auto; display:block}
  .member .ft-head{grid-column:auto}
  .member .ft-lede, .member .ft-rooms li{text-wrap:pretty}
  .member .ft-note{font-size:1rem}
  @media (max-width:860px){ .member{padding:1.2rem; row-gap:.9rem} .member .ft-kicker{margin-bottom:.4rem} .member .ft-lede{margin-top:.7rem; line-height:1.5}
    .member .ft-rooms{margin-bottom:1rem} .member .ft-rooms li{padding:.5rem 0; line-height:1.4} .member .ft-ctas a{width:100%; justify-content:center} .member .ft-note{line-height:1.5} }
  .member .ft-lede{margin:1.2rem 0 0}
  header.hero:has(+ .feature){min-height:0; padding-bottom:2rem}
  @media (max-width:860px){ .feature{grid-template-columns:1fr; padding:1.4rem; row-gap:1.2rem} .ft-img{order:-1} .ft-rooms li{grid-template-columns:1fr; gap:.1rem} }
  .local-news .why{display:block; margin-top:.4em}
  .local-news{max-width:46rem; margin:0 auto 2rem; padding:.9rem 1.1rem; border-left:3px solid var(--gold);
    background:rgba(255,215,0,.06); font-family:'Work Sans',system-ui,sans-serif; font-size:.95rem; line-height:1.5; color:var(--dim)}
  .local-news strong{color:var(--gold); font-weight:700}
  .local-news a{color:var(--gold); text-underline-offset:3px}
  .standfirst-more{font-family:'Fraunces',Georgia,serif; font-style:italic;
    font-size:1.1rem; font-size:clamp(1rem,1.5vw,1.2rem); color:var(--dim); max-width:66ch;
    margin:0 0 3rem; padding-top:.5rem}
  @media (max-width:760px){
    .hero-type{max-width:100%}
    img.landmark{width:19rem; height:23.6rem; opacity:.45; right:-12%; bottom:0}
  }

  /* ---- INDEX: nav at composition scale, and it jumps ---- */
  nav.index{display:flex; flex-wrap:wrap; padding:1.6rem 0; border-bottom:1px solid var(--line)}
  nav.index a{margin:0 2rem .4rem 0; font-family:'Work Sans',system-ui,sans-serif; text-transform:uppercase;
    font-size:1.05rem; font-size:clamp(.95rem,1.5vw,1.15rem); font-weight:600; letter-spacing:.01em; border:0; color:var(--dim)}
  nav.index a:hover{color:var(--gold)}

  /* ---- PLATES ---- */
  .plate{padding:5.5rem 0; border-bottom:1px solid var(--line)}
  .plate-head{display:flex; align-items:baseline; gap:1rem; margin-bottom:.8rem}
  .numeral{font-family:'Work Sans',system-ui,sans-serif; color:var(--gold); font-size:1.1rem; letter-spacing:.08em}
  .kicker{text-transform:uppercase; letter-spacing:.18em; font-size:.72rem; color:var(--dim)}
  h2.display{
    font-family:'Work Sans',system-ui,sans-serif; font-weight:900; text-transform:uppercase;
    letter-spacing:-.02em; line-height:1.0; font-size:2.6rem; font-size:clamp(1.8rem,4.6vw,3.3rem); margin:0 0 1.6rem; color:var(--ink);
  }
  .plate-body{max-width:66ch}
  /* Plain-language clarifier between the poetic H2 and the body copy, 24 Sep
     2026 — see plate()'s own note. Rob, 24 Sep: "the subtitles are repeated —
     is there a way to make them distinctive". Given its own colour (gold, the
     same register as the kicker/numeral — wayfinding text, not body prose) so
     it reads as a distinct layer rather than blending into the paragraph
     underneath it. */
  /* Sized up, 24 Sep 2026 — Rob: "you went smaller, i thought bigger would be
     better". Now clearly bigger than the lede paragraph below it (1.2rem),
     reading as a real sub-heading tier rather than a quiet caption. */
  .plate p.subtitle{text-wrap:balance; font-size:1.5rem; font-size:clamp(1.2rem,2.6vw,1.7rem);
    font-weight:600; line-height:1.25; margin:-.4rem 0 1.8rem; max-width:34ch; color:var(--gold)}
  .plate.invert p.subtitle{color:#6b5300}
  .plate.gold p.subtitle{color:#000}
  .plate p{margin:0 0 1.4rem; color:var(--dim); max-width:66ch}
  /* Sized up alongside the subtitle, 24 Sep 2026, so the sequence reads as a
     clear descending hierarchy (subtitle > lede > body) rather than a big bold
     line dropping straight to body size — Rob noticed the lede reading as if
     it had vanished, right after the subtitle got bigger. */
  .plate-body > p:first-child{color:var(--ink); font-family:'Fraunces',Georgia,serif; font-style:italic; font-size:1.4rem; font-size:clamp(1.15rem,2vw,1.4rem)}
  /* A closing line that bridges to the next section, 24 Sep 2026 — Rob: "it's
     okay to end a section with a linking sentence or two, in standfirst size
     italics." Authored with a "» " prefix (see paras()); same treatment as the
     opening lede, sized to match .standfirst exactly as asked. */
  p.bridge{color:var(--ink); font-family:'Fraunces',Georgia,serif; font-style:italic;
    font-size:clamp(1.05rem,1.7vw,1.35rem); margin-top:1.8rem}
  .aside{border-left:3px solid var(--gold); padding-left:1.2rem}
  .quiet{border:1px solid var(--line); padding:1.2rem 1.4rem; color:var(--dim)}

  ul.ring{list-style:none; padding:0; margin:1.1rem 0 0; display:flex; flex-direction:column}
  ul.ring li{border-top:1px solid var(--line); padding:1.4rem 0}
  .ring-name{font-family:'Work Sans',system-ui,sans-serif; text-transform:uppercase;
    font-size:1.3rem; font-size:clamp(1.1rem,1.9vw,1.4rem); font-weight:700; border:0; display:inline-block}
  ul.ring p{margin:.4rem 0 .5rem}
  .stamp{text-transform:uppercase; letter-spacing:.14em; font-size:.65rem; color:var(--gold-deep)}


  /* Inverted plates mark progress through the page — and, for "If you work here",
     signal a different reader. Tokens flip; gold stays gold. */
  .plate.invert{background:var(--bone); color:#111; margin-left:-50vw; margin-right:-50vw; padding-left:50vw; padding-right:50vw}
  /* The count, added 23 Sep 2026: an early, animated, inverted-palette moment
     (Rob's feedback — the doors read as too uniformly dark/sombre; Sound Ethics'
     own site uses an early palette break plus real movement to the same end).
     h2.display and .numeral already go dark via the generic invert rules above;
     these two are additional gold-on-cream spots the generic rules don't reach. */
  .plate.invert.rollcall table.census tr.self td{color:#6b5300; background:rgba(138,109,0,.08)}
  .plate.invert.rollcall .mark.guessed{background:#6b5300}
  /* Rob, 23 Sep 2026: "grey on white or cream won't work" — table.census and the
     masked count figure both set an explicit --dim (light warm-grey) colour that
     no generic invert rule reaches, since neither is a bare <p>. */
  .plate.invert.rollcall table.census caption,
  .plate.invert.rollcall table.census th,
  .plate.invert.rollcall table.census td{color:#6b6355}
  .plate.invert #count-figure.masked{color:#6b6355}
  .plate.invert h2.display,.plate.invert .plate-body > p:first-child,.plate.invert p.bridge{color:#111}
  .plate.invert p,.plate.invert li{color:#3a352c}
  .plate.invert .kicker{color:#6b6355}
  .plate.invert .numeral{color:#6b5300}
  .plate.invert .ring-name{color:#111; border-bottom-color:rgba(0,0,0,.3)}
  .plate.invert .ring-name:hover{color:#6b5300}
  .plate.invert ul.ring li{border-top-color:rgba(0,0,0,.14)}
  .plate.invert .stamp{color:#6b5300}
  .plate.invert a{color:#6b5300; border-bottom-color:rgba(138,109,0,.4)}
  .plate.invert a:hover{color:#111}
  .plate.invert .aside{border-left-color:#6b5300}
  .plate.invert .reasons li strong{color:#111}
  /* The guess widget's own text hardcoded var(--ink)/var(--gold) — correct on the
     default dark plates, invisible once the rollcall section became .invert (bone
     background), 24 Sep 2026: Rob read the live page and reported "white on white".
     Missed in the earlier invert conversion because the whole .guess box is
     JS-revealed (hidden until scripted), so it never appears in a static
     (JS-less) render check. */
  .plate.invert .guess-q{color:#111}
  .plate.invert .guess-read output{color:#6b5300}
  .plate.gold{background:var(--gold); color:#000; margin-left:-50vw; margin-right:-50vw; padding-left:50vw; padding-right:50vw}
  .plate.gold h2.display,.plate.gold p,.plate.gold li,.plate.gold .kicker{color:#000}
  .plate.gold .numeral{color:#000}
  .plate.gold a{color:#000; border-bottom-color:rgba(0,0,0,.4)}
  .plate.gold .q-options button{border-color:rgba(0,0,0,.25); color:#000}
  .plate.gold .q-options button.right{background:rgba(0,0,0,.12); border-color:#000}
  .plate.gold .q-reveal{border-left-color:#000}
  .plate.gold .q-score{color:#000}
  .plate.gold .q-n{color:#000}


  /* Flat planes get a wash and a splash so the colour has weather in it.
     Layered background-image over background-color: an engine that ignores
     gradients or SVG still gets the flat brand colour, never a broken surface. */
  .plate.gold{
    background-color:var(--gold);
    background-image:
      radial-gradient(70% 55% at 14% 6%, #FFF0A6 0%, rgba(255,240,166,0) 62%),
      linear-gradient(146deg, #FFE45C 0%, #FFD700 40%, #F0BC06 74%, #D9A303 100%);
  }
  .plate.invert{
    background-color:var(--bone);
    background-image:
      radial-gradient(66% 52% at 86% 8%, #FFFCF4 0%, rgba(255,252,244,0) 60%),
      linear-gradient(146deg, #FBF8F0 0%, #F4F1EA 38%, #E7E0CE 76%, #DAD0B6 100%);
  }
  /* .q-q, .tender and .q-reveal carry !important for the dark ground, so an
     inverted plate must out-shout them or the type goes white-on-gold / white-on-cream.
     This block was lost once in a CSS rewrite — keep it adjacent to the invert rules. */
  .plate.gold .q-q,.plate.gold .tender,.plate.gold .q-reveal,
  .plate.gold .q-score,.plate.gold .q-n{color:#000 !important}
  .plate.invert .q-q,.plate.invert .tender,.plate.invert .q-reveal{color:#111 !important}
  .plate.invert .guess-result,.plate.gold .guess-result{color:#111 !important}
  /* Blurred hard, so it reads as weather in the colour rather than a shape
     sitting on top of it. Sized and pushed off-edge so only part of it lands. */
  /* NOTE: .plate.gold > * is two classes, so it outranks a bare element+class
     selector and was forcing the splash back into normal flow, pushing every
     section down by its own height. Match the parent to win on specificity.
     The svg is wrapped in a div because old engines do not position inline svg. */
  .plate{position:relative}

  /* Photographic ground + scrim. Higher specificity than .plate > * so these are
     not dragged back into normal flow. Scrim is left-heavy because the type
     column sits left; the picture stays readable on the right. */
  .plate.has-bg{position:relative}
  .plate > div.ground{position:absolute; left:0; right:0; top:0; bottom:0; z-index:0;
    background-size:cover; background-repeat:no-repeat; opacity:.30; pointer-events:none}
  .plate > div.scrim{position:absolute; left:0; right:0; top:0; bottom:0; z-index:0;
    pointer-events:none;
    background-image:linear-gradient(90deg, rgba(0,0,0,.92) 0%, rgba(0,0,0,.78) 42%, rgba(0,0,0,.30) 78%, rgba(0,0,0,.12) 100%)}
  @media (max-width:760px){
    .plate > div.ground{opacity:.20}
    .plate > div.scrim{background-image:linear-gradient(180deg, rgba(0,0,0,.80) 0%, rgba(0,0,0,.88) 60%)}
  }

  .plate > *{position:relative; z-index:1}


  /* ---- STICK ----
     Each section's display heading holds at the top of the viewport while its
     body scrolls under it, so a section grips instead of flowing past. Needs a
     higher-specificity selector than .plate > *, and needs the section NOT to
     clip its overflow — overflow:hidden kills position:sticky in a descendant. */
  /* Sticky headings, extended 23 Sep 2026 to invert/gold too (Rob: "the scrolling
     titles are really good, they should be applied consistently") — previously
     dark plates only, because a pinned heading needs a solid-enough background so
     body copy doesn't scroll through it, and only .has-bg (real photo grounds)
     genuinely has no colour that blends. Invert and gold are flat-ish gradients of
     one hue, so a matching solid backing works the same way the black one does. */
  .plate:not(.has-bg) > h2.display{
    position:sticky; position:-webkit-sticky; top:.5rem; z-index:2;
    padding-top:.6rem; padding-bottom:1rem}
  .plate:not(.has-bg) > div.plate-head{
    position:sticky; position:-webkit-sticky; top:0; z-index:3}
  .plate:not(.gold):not(.invert):not(.has-bg) > h2.display{
    background-image:linear-gradient(180deg, rgba(0,0,0,.92) 62%, rgba(0,0,0,0) 100%)}
  .plate:not(.gold):not(.invert):not(.has-bg) > div.plate-head{
    background-color:rgba(0,0,0,.92)}
  .plate.invert > h2.display{
    background-image:linear-gradient(180deg, var(--bone) 62%, rgba(244,241,234,0) 100%)}
  .plate.invert > div.plate-head{background-color:var(--bone)}
  .plate.gold > h2.display{
    background-image:linear-gradient(180deg, var(--gold) 62%, rgba(255,215,0,0) 100%)}
  .plate.gold > div.plate-head{background-color:var(--gold)}

  /* the photographic grounds sit still while the page moves over them */
  .plate > div.ground{background-attachment:fixed}
  @media (max-width:760px){
    /* fixed attachment is unreliable on mobile engines; fall back to normal */
    .plate > div.ground{background-attachment:scroll}
    .plate:not(.has-bg) > h2.display,
    .plate:not(.has-bg) > div.plate-head{position:static}
  }

  /* ---- SILENCE before the peak ---- */
  .silence{height:14rem}

  /* ---- THE COUNT NOBODY KEEPS: census scale, not a tally of us ---- */
  .rollcall{border-bottom:1px solid var(--line)}
  .rollcall h2.display{color:var(--gold); font-size:6rem; font-size:clamp(3rem,11vw,8rem)}
  .rollcall-lede{max-width:60ch}
  .field{display:flex; flex-wrap:wrap; margin:2.2rem 0; max-width:100%}
  .mark{display:block; width:7px; height:7px; margin:0 3px 3px 0; background:#1e1c18; border-radius:50%}
  .mark.guessed{background:var(--gold-deep); opacity:.85}
  .rollcall-cut{font-family:'Work Sans',system-ui,sans-serif; text-transform:uppercase;
    font-size:1.25rem; font-size:clamp(1.05rem,1.9vw,1.4rem); color:var(--ink); letter-spacing:.01em; line-height:1.1; margin:.4rem 0}
  .rollcall-cut strong{color:var(--gold)}
  .rollcall-cut.dim{color:var(--dim)}

  /* ---- quiz ---- */
  .q{border-top:1px solid var(--line); padding:1.6rem 0}
  .q-q{color:var(--ink) !important; font-weight:600}
  .q-n{color:var(--gold); font-family:'Work Sans',system-ui,sans-serif; margin-right:.5rem}
  .q-options{display:flex; flex-direction:column; gap:.5rem; margin:.8rem 0}
  .q-options button{background:transparent; border:1px solid var(--line); color:var(--ink);
    font:inherit; text-align:left; padding:.7rem 1rem; cursor:pointer}
  .q-options button:hover{border-color:var(--gold)}
  .q-options button.right{border-color:var(--gold); background:rgba(255,215,0,.1)}
  .q-options button.wrong{opacity:.45}
  .q-reveal{display:none; border-left:3px solid var(--gold); padding-left:1.2rem}
  .q.done .q-reveal{display:block}
  .q-score{font-family:'Work Sans',system-ui,sans-serif; text-transform:uppercase;
    font-size:1.4rem; color:var(--gold)}

  ul.biblio{list-style:none; padding:0}
  ul.biblio li{color:var(--dim); margin-bottom:.9rem; padding-left:1.2rem; text-indent:-1.2rem}
  ul.biblio li::before{content:'— '; color:var(--gold)}
  ul.biblio em{color:var(--ink); font-family:'Fraunces',Georgia,serif}
  .archive{border:2px solid var(--gold); padding:1.4rem; margin-top:2rem}
  .archive h3{font-family:'Work Sans',system-ui,sans-serif; text-transform:uppercase;
    letter-spacing:.12em; color:var(--gold); margin:0 0 .5rem; font-size:1rem}
  .ghost{display:inline-block; border:1px solid var(--gold); padding:.5rem 1.2rem; margin-top:.6rem}

  details.faq{border-top:1px solid var(--line); padding:.9rem 0}
  details.faq summary{cursor:pointer; font-weight:600; list-style:none}
  details.faq summary::-webkit-details-marker{display:none}
  details.faq summary::before{content:'▸ '; color:var(--gold)}
  details.faq[open] summary::before{content:'▾ '}

  /* A long history's "## era" markers, 24 Sep 2026 — a horizontal scroll-snap
     rail (Rob: "use the scroll skill and generate a horizontal scroll for the
     history section"). scrollcraft's own documented reduced-motion FALLBACK
     shape, used as the primary implementation: native overflow-x:auto, no
     scroll-hijacking JS, so it needs none of that device's span-tuning or
     dead-scroll-zone verification — genuinely click-through via the prev/next
     buttons below, and works with zero JS by trackpad/touch/shift-wheel too. */
  .era-rail-wrap{margin:2.2rem 0 0; max-width:100%; overflow-x:hidden}
  .era-rail{display:flex; gap:1.6rem; overflow-x:auto; scroll-snap-type:x mandatory;
    padding:.3rem .1rem 1.6rem; margin:0 -.1rem;
    -ms-overflow-style:none; scrollbar-width:none}
  .era-rail::-webkit-scrollbar{display:none}
  .era-card{flex:0 0 auto; width:27rem; scroll-snap-align:start;
    border:1px solid var(--line); padding:1.5rem 1.7rem 1.7rem}
  .era-card h3{font-family:'Work Sans',system-ui,sans-serif; text-transform:uppercase;
    letter-spacing:.14em; font-size:.85rem; font-weight:700; color:var(--gold); margin:0 0 1rem}
  .era-card p{max-width:none}
  .era-figure{margin:0 0 1.1rem}
  .era-figure img{width:100%; height:auto; display:block; border:1px solid var(--line)}
  .era-figure figcaption{font-size:.72rem; color:var(--dim); margin-top:.5rem}
  .era-rail-controls{display:flex; align-items:center; justify-content:space-between; gap:1rem; margin:0 0 1.3rem}
  .era-rail-controls:last-child{margin:1.3rem 0 0}
  .era-nav{border:1px solid var(--gold); background:var(--gold); color:#000;
    font-family:'Work Sans',system-ui,sans-serif; text-transform:uppercase; letter-spacing:.08em;
    font-weight:700; font-size:.82rem; padding:.7rem 1.2rem; cursor:pointer; white-space:nowrap}
  .era-nav:hover{background:none; color:var(--gold)}
  .era-dots{display:flex; align-items:center; gap:.55rem}
  .era-dot{width:.6rem; height:.6rem; border-radius:50%; border:1px solid var(--gold);
    background:none; padding:0; cursor:pointer}
  .era-dot.active{background:var(--gold)}
  @media (max-width:760px){
    .era-card{width:88vw}
    .era-nav{padding:.6rem .8rem; font-size:.72rem}
  }

  /* ---- forms ---- */
  form{margin-top:1.4rem; max-width:44rem}
  .option{display:flex; align-items:flex-start; border:1px solid var(--line); padding:.9rem 1.1rem; margin-bottom:.55rem; cursor:pointer}
  .option:hover{border-color:var(--gold)}
  .option input{flex:none; margin:.25rem .8rem 0 0}
  .opt-text{display:block}
  .opt-text strong{display:block; text-transform:uppercase; letter-spacing:.05em; font-size:.9rem}
  .opt-text span{color:var(--dim); font-size:.92rem}
  input[type=radio],input[type=checkbox]{-webkit-appearance:none; appearance:none; width:17px; height:17px;
    border:2px solid var(--dim); background:transparent; cursor:pointer}
  input[type=radio]{border-radius:50%}
  input[type=radio]:checked{border-color:var(--gold); background:var(--gold); box-shadow:inset 0 0 0 3px #000}
  input[type=checkbox]:checked{border-color:var(--gold); background:var(--gold)}
  .field-l{display:block; margin:1.1rem 0 .35rem; text-transform:uppercase; letter-spacing:.1em; font-size:.7rem; color:var(--dim)}
  input[type=text],input[type=email],textarea{width:100%; padding:.75rem .9rem; background:var(--shell);
    border:1px solid var(--line); color:var(--ink); font:inherit}
  input:focus,textarea:focus{outline:2px solid var(--gold)}
  .holder{display:flex; align-items:flex-start; gap:.8rem; margin:1rem 0; color:var(--dim); font-size:.93rem; line-height:1.5; cursor:pointer}
  .holder input{flex:none; margin:.2rem 0 0}
  .holder + .submit{margin-top:1.8rem}
  button.submit{background:var(--gold); color:#000; border:0; padding:.85rem 2.2rem;
    font-family:'Work Sans',system-ui,sans-serif; font-size:1.25rem; text-transform:uppercase;
    letter-spacing:.06em; font-weight:900; cursor:pointer}
  button.submit:hover{background:#fff}
  button.submit:disabled{opacity:.5; cursor:wait}
  .msg{display:none; margin-top:1rem; padding:.9rem 1.1rem}
  .msg.ok{display:block; border-left:4px solid var(--gold); color:var(--ink)}
  .msg.err{display:block; border:1px solid #7a2b2b; color:#f0b9b9}
  .tender{font-family:'Fraunces',Georgia,serif; font-style:italic; font-size:1.25rem; color:var(--ink) !important}


  ul.reasons{list-style:none; padding:0; margin:1.4rem 0}
  ul.reasons li{border-top:1px solid var(--line); padding:.9rem 0; color:var(--dim)}
  ul.reasons li strong{color:var(--ink); display:block}
  .pills{display:flex; flex-wrap:wrap; margin-top:1rem}
  .pill{display:inline-block; margin:0 .5rem .5rem 0; border:1px solid var(--line); padding:.45rem 1rem; font-size:.9rem; color:var(--dim)}
  a.pill:hover{border-color:var(--gold); color:var(--gold)}
  .pill.closed{opacity:.55}
  .aivor{border-top:1px solid var(--line); margin-top:1.6rem; padding-top:1.4rem}
  .aivor video{width:100%; max-width:34rem; height:auto; display:block; margin:1.2rem 0; background:#000}
  .aivor-more{font-size:.9rem}
  nav.index a.home{color:var(--gold); border-bottom:1px solid rgba(255,215,0,.4)}

  .guess{border:1px solid var(--line); padding:1.5rem; margin-bottom:2rem; max-width:38rem}
  .guess-q{display:block; font-family:'Fraunces',Georgia,serif; font-style:italic;
    font-size:1.2rem; color:var(--ink); margin-bottom:1.2rem}

  .guess input[type=range]{-webkit-appearance:none; appearance:none; accent-color:var(--gold);
    width:100%; height:4px; background:#3a352b; border-radius:2px; outline:none; margin:1rem 0}
  .guess input[type=range]::-webkit-slider-thumb{-webkit-appearance:none; appearance:none;
    width:22px; height:22px; border-radius:50%; background:var(--gold); border:0; cursor:pointer}
  .guess input[type=range]::-moz-range-thumb{width:22px; height:22px; border-radius:50%;
    background:var(--gold); border:0; cursor:pointer}
  .guess input[type=range]::-moz-range-track{height:4px; background:#3a352b; border-radius:2px}

  .guess-read{margin:.2rem 0 1rem !important}
  /* Rob, 24 Sep 2026, reading the live page cold: "guess what, which number
     where?" — the readout was a bare number with nothing saying it was the
     slider's current value. */
  .guess-label{display:block; font-family:'Work Sans',system-ui,sans-serif;
    text-transform:uppercase; letter-spacing:.08em; font-size:.78rem; color:var(--dim)}
  .plate.invert .guess-label{color:#6b6355}
  .guess-read output{font-family:'Work Sans',system-ui,sans-serif; font-weight:900;
    font-size:2.4rem; color:var(--gold); letter-spacing:-.02em}
  .guess-note{font-size:.85rem; margin-top:1rem !important}
  .guess-result{border-left:3px solid var(--gold); padding-left:1.2rem;
    font-family:'Work Sans',system-ui,sans-serif; font-weight:600;
    font-size:1.1rem; color:var(--ink) !important; margin-bottom:1.6rem !important}
  #count-figure.masked{color:var(--dim)}

  /* Dots arrive rather than appear — the fill is the animation. */
  .mark{opacity:0; animation:dotin .5s ease forwards}
  @keyframes dotin{from{opacity:0; transform:scale(.4)} to{opacity:1; transform:scale(1)}}
  #count-figure{transition:color .4s ease}
  @media (prefers-reduced-motion:reduce){
    .mark{opacity:1; animation:none}
  }



  .directory{border-top:1px solid var(--line); margin-top:1.8rem; padding-top:1.2rem}
  .directory h3{font-family:'Work Sans',system-ui,sans-serif; text-transform:uppercase;
    letter-spacing:.14em; font-size:.72rem; color:var(--gold); margin:0 0 .8rem}
  .directory ul{list-style:none; padding:0; margin:0}
  .directory li{color:var(--dim); padding:.4rem 0; font-size:.95rem}
  .directory li strong{color:var(--ink)}
  .directory-note{font-size:.85rem; margin-top:.8rem !important}

  /* The restored sections arrive a piece at a time rather than all at once:
     the census table builds row by row, and the borough's own row lights after
     it lands — you appear inside the table you are being shown. */
  .reveal.armed .gallery figure,
  .reveal.armed .recently li,
  .reveal.armed .directory li{opacity:0; transform:translateY(.6rem)}
  .reveal.armed.in .gallery figure,
  .reveal.armed.in .recently li,
  .reveal.armed.in .directory li{opacity:1; transform:none;
    transition:opacity .55s ease, transform .55s ease}
  .reveal.armed.in .gallery figure:nth-child(1){transition-delay:0.07s}
  .reveal.armed.in .gallery figure:nth-child(2){transition-delay:0.14s}
  .reveal.armed.in .gallery figure:nth-child(3){transition-delay:0.21s}
  .reveal.armed.in .gallery figure:nth-child(4){transition-delay:0.28s}
  .reveal.armed.in .gallery figure:nth-child(5){transition-delay:0.35s}
  .reveal.armed.in .gallery figure:nth-child(6){transition-delay:0.42s}
  .reveal.armed.in .gallery figure:nth-child(7){transition-delay:0.49s}
  .reveal.armed.in .gallery figure:nth-child(8){transition-delay:0.56s}
  .reveal.armed.in .recently li:nth-child(1),
  .reveal.armed.in .directory li:nth-child(1){transition-delay:0.05s}
  .reveal.armed.in .recently li:nth-child(2),
  .reveal.armed.in .directory li:nth-child(2){transition-delay:0.10s}
  .reveal.armed.in .recently li:nth-child(3),
  .reveal.armed.in .directory li:nth-child(3){transition-delay:0.15s}
  .reveal.armed.in .recently li:nth-child(4),
  .reveal.armed.in .directory li:nth-child(4){transition-delay:0.20s}
  .reveal.armed.in .recently li:nth-child(5),
  .reveal.armed.in .directory li:nth-child(5){transition-delay:0.25s}
  .reveal.armed.in .recently li:nth-child(6),
  .reveal.armed.in .directory li:nth-child(6){transition-delay:0.30s}
  .reveal.armed.in .recently li:nth-child(7),
  .reveal.armed.in .directory li:nth-child(7){transition-delay:0.35s}
  .reveal.armed.in .recently li:nth-child(8),
  .reveal.armed.in .directory li:nth-child(8){transition-delay:0.40s}
  @media (prefers-reduced-motion:reduce){
      .reveal.armed .gallery figure,
    .reveal.armed .recently li,
    .reveal.armed .directory li{opacity:1; transform:none; transition:none}
  }

  /* Next door: the pills arrive one at a time — doors that exist land and take
     the gold, doors that do not stay dark. The section is about opening them
     borough by borough, so it is the one that should move. */
  .reveal.armed .pills > *{opacity:0; transform:translateY(.5rem) scale(.97)}
  .reveal.armed.in .pills > *{opacity:1; transform:none;
    transition:opacity .5s ease, transform .5s ease, border-color .5s ease, color .5s ease}
  .reveal.armed.in .pills > *:nth-child(1){transition-delay:0.10s}
  .reveal.armed.in .pills > *:nth-child(2){transition-delay:0.20s}
  .reveal.armed.in .pills > *:nth-child(3){transition-delay:0.30s}
  .reveal.armed.in .pills > *:nth-child(4){transition-delay:0.40s}
  .reveal.armed.in .pills > *:nth-child(5){transition-delay:0.50s}
  .reveal.armed.in .pills > *:nth-child(6){transition-delay:0.60s}
  .reveal.armed.in .pills > *:nth-child(7){transition-delay:0.70s}
  .reveal.armed.in .pills > *:nth-child(8){transition-delay:0.80s}
  .reveal.armed.in .pill.open{animation:dooropen 1.1s ease both}
  .reveal.armed.in .pill.open:nth-child(1){animation-delay:0.40s}
  .reveal.armed.in .pill.open:nth-child(2){animation-delay:0.50s}
  .reveal.armed.in .pill.open:nth-child(3){animation-delay:0.60s}
  .reveal.armed.in .pill.open:nth-child(4){animation-delay:0.70s}
  .reveal.armed.in .pill.open:nth-child(5){animation-delay:0.80s}
  .reveal.armed.in .pill.open:nth-child(6){animation-delay:0.90s}
  .reveal.armed.in .pill.open:nth-child(7){animation-delay:1.00s}
  .reveal.armed.in .pill.open:nth-child(8){animation-delay:1.10s}
  @keyframes dooropen{
    0%{border-color:var(--line); color:var(--dim)}
    45%{border-color:var(--gold); color:var(--gold); box-shadow:0 0 12px rgba(255,215,0,.35)}
    100%{border-color:var(--gold); color:var(--gold); box-shadow:0 0 0 rgba(255,215,0,0)}
  }
  @media (prefers-reduced-motion:reduce){
    .reveal.armed .pills > *{opacity:1; transform:none; transition:none}
    .reveal.armed.in .pill.open{animation:none; border-color:var(--gold); color:var(--gold)}
  }

  /* The map holds this section's motion: boroughs settle in, then this one takes
     the gold and its neighbours draw their edges. */
  .boroughmap{margin:1.6rem 0 1.2rem; max-width:44rem}
  .boroughmap svg{width:100%; height:auto; display:block; overflow:visible}
  .boroughmap path.b{fill:#171512; stroke:#39342a; stroke-width:1.4; stroke-linejoin:round}
  .boroughmap a:hover path.b{fill:#8a6c0a}
  .boroughmap path.b.door{fill:#5a4708; stroke:var(--gold); stroke-width:1.8; cursor:pointer}
  .boroughmap path.b.nb{stroke:#b39a4a; stroke-width:1.8}
  .boroughmap path.b.self{fill:var(--gold); stroke:var(--gold-bright, #fff3a8); stroke-width:2}
  .map-note{font-size:.72rem; color:var(--dim); margin-top:.7rem !important; max-width:44rem}
  .reveal.armed .boroughmap path.b{opacity:0}
  .reveal.armed.in .boroughmap path.b{opacity:1; transition:opacity .5s ease, fill .6s ease, stroke .6s ease;
    transition-delay:calc(var(--i) * 14ms)}
  .reveal.armed.in .boroughmap path.b.self{transition-delay:.62s}
  .reveal.armed.in .boroughmap path.b.nb{transition-delay:.82s}
  @media (prefers-reduced-motion:reduce){
    .reveal.armed .boroughmap path.b{opacity:1}
    .reveal.armed.in .boroughmap path.b{transition:none; transition-delay:0s}
  }
  .census-source{font-size:.82rem; margin-top:-1rem !important}
  code.listing{display:block; margin:.6rem 0 0; padding:.7rem .9rem; background:var(--shell);
    border:1px solid var(--line); color:var(--ink); font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
    font-size:.82rem; white-space:pre-wrap; word-break:break-word}
  .plate.invert code.listing{background:rgba(0,0,0,.05); border-color:rgba(0,0,0,.15); color:#111}
  .closing-note{font-size:.9rem; margin-top:1.2rem !important}
  .calendar-card{border:1px solid var(--line); padding:1.1rem 1.3rem; margin-top:1.6rem}
  .calendar-card h3{margin:0 0 .4rem; font-size:1.05rem}
  .calendar-card p{margin:0; font-size:.92rem}
  .recently{border-top:1px solid var(--line); margin-top:1.8rem; padding-top:1.2rem}
  .coming-up .recently-note{font-size:.95rem; color:var(--dim)}
  .recently h3{font-family:'Work Sans',system-ui,sans-serif; text-transform:uppercase;
    letter-spacing:.14em; font-size:.72rem; color:var(--gold); margin:0 0 .8rem}
  .recently ul{list-style:none; padding:0; margin:0}
  .recently li{color:var(--dim); padding:.35rem 0; font-size:.95rem}
  .recently .when{color:var(--gold-deep); text-transform:uppercase; letter-spacing:.08em; font-size:.72rem; margin-right:.6rem}
  .recently-note{font-size:.88rem; margin-top:.8rem !important}
  .recently li a{color:inherit; text-decoration:underline; text-decoration-color:var(--gold-deep); text-underline-offset:3px}
  .recently li a:hover, .recently li a:focus{color:var(--gold)}
  .table-wrap{overflow-x:auto; margin:1.8rem 0}
  table.census{border-collapse:collapse; width:100%; min-width:30rem; font-size:.92rem}
  table.census caption{text-align:left; color:var(--dim); font-size:.82rem; padding-bottom:.7rem}
  table.census th{text-align:left; text-transform:uppercase; letter-spacing:.1em; font-size:.68rem; color:var(--dim); border-bottom:1px solid var(--line); padding:.5rem .8rem .5rem 0}
  table.census td{color:var(--dim); border-bottom:1px solid var(--line); padding:.5rem .8rem .5rem 0}
  table.census tr.self td{color:var(--gold); font-weight:600; background:rgba(255,215,0,.07)}
  .gallery{display:flex; flex-wrap:wrap; margin-top:1.4rem}
  .gallery figure{margin:0 1rem 1rem 0; flex:1 1 15rem; max-width:20rem}
  .gallery img{width:100%; height:auto; display:block; border:1px solid var(--line)}
  .gallery figcaption{color:var(--dim); font-size:.85rem; padding-top:.5rem}
  .rollcall-note{max-width:58ch}
  .rollcall .field{max-height:none}

  .door-end{padding:2.5rem 0 2.75rem; color:var(--dim)}
  .door-end-k{font-family:'IBM Plex Mono',ui-monospace,monospace; font-size:.6875rem; letter-spacing:.3em; text-transform:uppercase; color:var(--gold); margin:0}
  .checked{font-size:.8rem; text-transform:uppercase; letter-spacing:.1em}
  .neighbours{display:flex; flex-wrap:wrap; gap:.5rem; margin-top:1.5rem}
  .neighbours a,.neighbours span{border:1px solid var(--line); padding:.35rem .9rem; font-size:.85rem; color:var(--dim)}

  /* Reveals are armed BY JS, per element, only after the observer is live.
     Nothing is hidden by CSS alone — if the script throws, or the engine lacks
     IntersectionObserver, every .reveal simply stays visible. Hiding content
     that needs working JS to come back is how a page silently ships blank. */
  .reveal.armed{opacity:0; filter:blur(6px); transform:translateY(1.4rem)}
  .reveal.armed.in{opacity:1; filter:blur(0); transform:none;
    transition:opacity .7s ease, filter .7s ease, transform .7s ease}
  @media (prefers-reduced-motion:reduce){
    .reveal.armed{opacity:1; filter:none; transform:none}
    .grain{animation:none}
  }
  /* ==== Lit from within (Rob, 13 Nov 2026: "these should not be dour spaces") ====
     The mental-health page's tokens with the Events lemon accent: obsidian ground, cream
     text, lemon accent, Purple Deep as glow only. Design advice + renders:
     ~/blkout/projects/32-boroughs/design-advice-2026-11-13/ADVICE.md (option 1).
     Deliberately NOT done yet: lifting the background photos to full colour. power-09
     looks AI-photoreal and joy-09 centres a woman; lift .ground only once they are
     real BLKOUT photographs of Black queer men. */
  :root{--bg:#0a0a14; --ink:#f5f1e8; --dim:#ddd6c8; --line:#24223a; --shell:#14141f; --bone:#f5f1e8; --gold:#FFE600; --gold-deep:#d4af37}
  a{color:#FFE600; border-bottom-color:rgba(255,230,0,.4)} a:hover{color:#f5f1e8}
  .plate p.subtitle, .eyebrow, h1.mega .of, .numeral{color:#FFE600}
  .boroughmap path.b.door{fill:#FFE600}
  /* dark plates run edge to edge and carry the glow, alternating corners */
  .plate:not(.invert):not(.gold):not(.has-bg){margin-left:-50vw; margin-right:-50vw; padding-left:50vw; padding-right:50vw;
    background-image:radial-gradient(ellipse 45vw 60% at 85% 0%, rgba(74,25,66,.55), transparent 70%)}
  .plate:not(.invert):not(.gold):not(.has-bg):nth-of-type(even){background-image:radial-gradient(ellipse 45vw 60% at 10% 100%, rgba(74,25,66,.5), transparent 70%)}
  .plate:not(.gold):not(.invert):not(.has-bg) > h2.display{background-image:linear-gradient(180deg, rgba(10,10,20,.92) 62%, rgba(10,10,20,0) 100%)}
  .plate:not(.gold):not(.invert):not(.has-bg) > div.plate-head{background-color:rgba(10,10,20,.92)}
  .plate.has-bg{margin-left:-50vw; margin-right:-50vw; padding-left:50vw; padding-right:50vw}
  /* cream plates: flat cream, obsidian type, lemon rule on top (no khaki, no parchment fade) */
  .plate.invert{background-image:none; background-color:#f5f1e8; border-top:6px solid #FFE600}
  .plate.invert > div.plate-head, .plate.invert > h2.display{background-color:#f5f1e8; background-image:none}
  .plate.invert p.subtitle, .plate.invert .numeral, .plate.invert .stamp, .plate.invert a, .plate.invert .guess-read output, .plate.invert .ring-name:hover{color:#0a0a14}
  .plate.invert a{border-bottom:2px solid #FFE600}
  /* quiz plate: flat lemon */
  .plate.gold{background-image:none; background-color:#FFE600}
  .plate.gold > div.plate-head, .plate.gold > h2.display{background-color:#FFE600; background-image:none}

  /* ---- the local landmark: its own space, never behind type (Rob, 13 Nov) ----
     Desktop: the drawing takes the right 40% of the hero; headline and standfirst keep
     the left 56%, so nothing overlaps and no scrim is needed. Phone: the drawing sits
     in the flow between the headline and the standfirst, at full strength. */
  header.hero::after{background-image:none}
  header.hero .standfirst{max-width:56%}
  img.landmark{left:60%; right:auto; top:2.5rem; bottom:auto; width:40%; height:calc(100% - 5rem);
    object-fit:contain; object-position:center bottom; opacity:1}
  @media (max-width:760px){
    header.hero{min-height:0}
    header.hero .standfirst{max-width:100%; margin-top:1.6rem}
    img.landmark{position:static; display:block; width:min(78%, 20rem); height:auto; margin:1.8rem 0 0; opacity:1}
  }

  /* ---- Lit from within, round 2 fixes (design loop) ---- */
  html{background:#0a0a14}  /* body's glow now paints on the body box, not the first screen only (phone seam) */
  html{overflow-x:clip}  /* full-bleed plates (-50vw margins) must never widen the page: no sideways scroll, no phone zoom-out */
  body{background:radial-gradient(ellipse 75vw 950px at 85% 0, rgba(74,25,66,.8), transparent 70%) no-repeat,
    radial-gradient(ellipse 60vw 700px at 0 900px, rgba(74,25,66,.35), transparent 70%) no-repeat, #0a0a14}
  @media (min-width:761px){ h1.mega{font-size:calc(5.5rem * var(--fit, 1)); font-size:calc(clamp(2.6rem,10vw,7.5rem) * var(--fit, 1))} }
  h1.mega .of{font-size:max(.24em, .8rem)}
  header.hero .standfirst{margin-top:3.5rem}
  .plate.invert .guess input[type=range]::-webkit-slider-thumb{box-shadow:0 0 0 2px #0a0a14}
  .plate.invert .guess input[type=range]::-moz-range-thumb{box-shadow:0 0 0 2px #0a0a14}
  .plate.gold .q-options button{border:2px solid rgba(10,10,20,.6)}

  /* ---- Lit from within, round 3 fixes (design loop) ---- */
  .local-news{background:#14141f}
  .plate.invert p, .plate.invert li{color:#0a0a14}
  p.census-caption{text-align:left; font-size:.82rem; margin:0 0 .7rem}
  .plate.invert .kicker, .plate.invert .stamp, p.census-caption{color:rgba(10,10,20,.72)}
  .plate.invert.rollcall table.census caption, .plate.invert.rollcall table.census th, .plate.invert.rollcall table.census td{color:rgba(10,10,20,.78)}
  .plate.invert.rollcall table.census tr.self td{color:#0a0a14; background:none; font-weight:700; border-top:2px solid #FFE600}
  .plate.invert.rollcall .mark.guessed{background:#0a0a14}
  .plate.invert .mark{background:rgba(10,10,20,.82)}
  @media (max-width:760px){
    /* names fill the phone column: ~0.68em per Work Sans 900 cap, 90vw of column, capped */
    h1.mega{font-size:min(calc(118vw / var(--len, 8)), 4.4rem)}
    img.landmark{width:min(100%, 22rem); margin:.4rem 0 -1.6rem}
    table.census{font-size:.78rem; min-width:0}
    table.census th, table.census td{padding:.45rem .3rem .45rem 0}
    table.census th{letter-spacing:.04em; font-size:.62rem}
  }

  /* ---- Lit from within, round 4 fixes (design loop) ---- */
  h1.mega .of{font-size:calc(clamp(2.6rem,10vw,7.5rem) * .24)}   /* kicker no longer shrinks with long names */
  .plate.invert #count-figure.masked{color:#0a0a14}
  .plate.invert .aside{border-left-color:#0a0a14}
  .plate.invert h2.display, .plate.invert .plate-body > p:first-child, .plate.invert p.bridge,
  .plate.invert .ring-name, .plate.invert .reasons li strong, .plate.invert a:hover, .plate.invert .guess-q{color:#0a0a14}
  .plate.gold, .plate.gold h2.display, .plate.gold p, .plate.gold li, .plate.gold .kicker, .plate.gold .numeral,
  .plate.gold a, .plate.gold .q-options button, .plate.gold .q-score, .plate.gold .q-n{color:#0a0a14}
  .plate.gold .q-options button.right, .plate.gold .q-reveal{border-color:#0a0a14}
  .plate.gold .q-q, .plate.gold .tender, .plate.gold .q-reveal, .plate.gold .q-score, .plate.gold .q-n{color:#0a0a14 !important}
  .plate.invert .q-q, .plate.invert .tender, .plate.invert .q-reveal, .plate.invert .guess-result, .plate.gold .guess-result{color:#0a0a14 !important}
  @media (max-width:760px){
    h1.mega .of{font-size:.85rem}
    header.hero .standfirst{margin-top:1.6rem}
    /* even space above and below the drawing: subtract each image's measured empty padding (data landmark.pad) */
    img.landmark{margin:calc(1.6rem - var(--lpt) * min(100vw - 40px, 22rem) * 1.2408) 0 calc(0rem - var(--lpb) * min(100vw - 40px, 22rem) * 1.2408)}
  }

  /* ---- Lit from within, round 5 fixes (design loop) ---- */
  button.submit{color:#0a0a14} button.submit:hover{background:#f5f1e8}
  .plate.gold p.subtitle{color:#0a0a14}
  .plate.invert a{border-bottom:2px solid rgba(10,10,20,.7)}          /* lemon underline vanished on cream */
  .plate.invert .ring-name{border-bottom-color:rgba(10,10,20,.6)}
  @media (max-width:760px){
    h1.mega .of{font-size:1.05rem}
    header.hero .standfirst{margin-top:.6rem}   /* faded foot of each drawing reads as space: tighten below */
  }

  /* ---- Subtle colourways (13 Nov 2026): colour at the top, the dark-section subtitles, one pale-tint section ---- */
  body{background:radial-gradient(ellipse var(--cw-glow-w, 75vw) var(--cw-glow-h, 950px) at 85% 0, rgba(var(--cw-glow-rgb, 74,25,66), var(--cw-glow, .8)), transparent var(--cw-glow-end, 70%)) no-repeat,
    radial-gradient(ellipse 60vw 700px at 0 900px, rgba(74,25,66,.35), transparent 70%) no-repeat, #0a0a14}
  .eyebrow, h1.mega .of{color:var(--cw, #FFE600)}
  .plate:not(.invert):not(.gold) p.subtitle{color:var(--cw, #FFE600)}
  #the-count.plate.invert{background-color:var(--cw-tint, #f5f1e8); border-top-color:var(--cw, #FFE600)}
  #the-count > div.plate-head, #the-count > h2.display{background-color:var(--cw-tint, #f5f1e8)}
  #the-count .guess{background:rgba(245,241,232,.55)}
  .plate.invert.rollcall table.census tr.self td{border-top-color:var(--cw, #FFE600); background:rgba(var(--cw-rgb, 255,230,0), var(--cw-row, .28))}
  .boroughmap path.b.self{fill:var(--cw, #FFE600)}


  /* Full-colour photo layout HELD (13 Nov 2026): design loop round 4 found photo detail behind text
     on desktop and baked-in black bars in power-05; spec in ~/blkout/projects/32-boroughs/SPEC-photo-layout.md.
     Photos keep the faint treatment above until that lands. */
  /* form controls on dark sections: borders ≥3:1 (was #24223a, ~1.2:1) */
  .plate:not(.invert) .option, .plate:not(.invert) input[type=text], .plate:not(.invert) input[type=email], .plate:not(.invert) textarea{border-color:rgba(245,241,232,.45)}

  /* map chips for boroughs with no page yet: border ≥3:1 (was #24223a, 1.28:1) */
  .pill.closed{opacity:1; color:rgba(221,214,200,.72); border-color:rgba(245,241,232,.4)}
  @media (max-width:760px){ html[style]{--cw-glow-w:130vw !important} }  /* phone: broad glow, not a narrow shaft */
</style>
<!-- Plausible (cookieless, same as every BLKOUT page). The doors had none until 11 Oct 2026, so their visits were never counted. -->
<script defer data-domain="events.blkoutuk.com" src="https://analytics.blkoutuk.cloud/js/script.js"></script>
</head>
<body>
<div class="grain"></div>
<div class="wrap">

<header class="hero">
  <div class="hero-row">
    <div class="hero-type">
      <p class="eyebrow">${esc(d.hero.kicker)}</p>
      <h1 class="mega"${(() => { const L = Math.max(...boroughWord.split(/\s+/).map((w) => w.length)); return ` style="--len:${L}${L > 8 ? `; --fit:${(7.4 / L).toFixed(3)}` : ''}"`; })()}><span class="of">BLKOUT in</span> ${esc(boroughWord)}</h1>
    </div>
${
  d.landmark
    ? `    <img class="landmark" src="${esc(d.landmark.src)}" alt="${esc(d.landmark.alt)}" width="760" height="943" style="--lpt:${Number(d.landmark.pad?.top ?? 0.06)}; --lpb:${Number(d.landmark.pad?.bottom ?? 0.06)}${d.landmark.lift ? `; filter:brightness(${Number(d.landmark.lift)}) contrast(1.05)` : ''}">`
    : ''
}
  </div>
  <p class="standfirst">${esc(d.hero.standfirst)}</p>
</header>

${featureBlock(d)}${membershipBlock(d, boroughWord)}${
  d.hero.standfirstMore
    ? `<p class="standfirst-more">${esc(d.hero.standfirstMore)}</p>\n\n`
    : ''
}${localNews(slug)}<nav class="index">
${indexItems.map(([id, label]) => `  <a href="#${id}">${esc(label)}</a>`).join('\n')}
  <a class="home" href="https://blkoutuk.com" rel="noopener">BLKOUT home &rarr;</a>
</nav>

<main>
${body}
</main>

<section class="door-end" aria-label="Neighbouring boroughs">
${
  d.neighbours?.length
    ? `  <p class="door-end-k">Neighbouring boroughs</p>
  <div class="neighbours">${d.neighbours
        .map((nb) =>
          existingSlugs.has(nb.slug)
            ? `<a href="../${esc(nb.slug)}/">${esc(nb.name)}</a>`
            : `<span>${esc(nb.name)}</span>`
        )
        .join('')}</div>`
    : ''
}
  <p class="checked">Listings checked ${esc(d.lastChecked)}. When it's quiet, we say so — nothing here is padded.</p>
</section>

</div>
${CONSTELLATION}
<script>
(function () {
  var SB_URL = ${JSON.stringify(d.supabase.url)};
  var SB_KEY = ${JSON.stringify(d.supabase.anonKey)};

  // ---- THE COUNT NOBODY KEEPS ----
  // Draws the census estimate as dots, and offers a guess first. Reads no data about
  // real people and writes none: the total comes from _census.json and the guess never
  // leaves the browser. Enhancement only — with JS off, the figure and the whole
  // argument are already in the HTML and simply stay visible.
  var fieldEl = document.getElementById('rollfield');
  var total = fieldEl ? parseInt(fieldEl.getAttribute('data-total'), 10) || 0 : 0;

  var raf = window.requestAnimationFrame
    ? function (f) { window.requestAnimationFrame(f); }
    : function (f) { setTimeout(f, 16); };

  // The field FILLS rather than appearing — the accumulation is the point.
  function paintDots(upTo, cls, done) {
    if (!fieldEl || upTo <= 0) { if (done) done(); return; }
    var placed = 0;
    var batch = Math.max(6, Math.round(upTo / 55));
    function step() {
      var frag = document.createDocumentFragment();
      var end = Math.min(upTo, placed + batch);
      for (; placed < end; placed++) {
        var sp = document.createElement('span');
        sp.className = cls;
        frag.appendChild(sp);
      }
      fieldEl.appendChild(frag);
      if (placed < upTo) raf(step);
      else if (done) done();
    }
    step();
  }

  function countUp(el, to, ms) {
    var t0 = null;
    function frame() {
      if (t0 === null) t0 = Date.now();
      var t = Math.min(1, (Date.now() - t0) / ms);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = group(Math.round(to * eased));
      if (t < 1) raf(frame);
    }
    raf(frame);
  }

  var figure = document.getElementById('count-figure');
  var guessBox = document.getElementById('guess');
  var slider = document.getElementById('guess-input');
  var out = document.getElementById('guess-out');
  var go = document.getElementById('guess-go');
  var result = document.getElementById('guess-result');

  function group(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  if (fieldEl && figure && guessBox && slider && out && go && result) {
    // arm the guess: mask the answer, reveal the question
    figure.textContent = '?';
    figure.className += ' masked';
    // the lede states the range, so it would give the answer away before the guess
    var lede = document.getElementById('count-lede');
    if (lede) lede.hidden = true;
    guessBox.hidden = false;
    out.textContent = group(slider.value);
    slider.addEventListener('input', function () { out.textContent = group(slider.value); });

    go.addEventListener('click', function () {
      var guessed = parseInt(slider.value, 10) || 0;
      guessBox.hidden = true;
      figure.className = figure.className.replace(' masked', '');
      countUp(figure, total, 1100);
      if (lede) lede.hidden = false;
      var mine = Math.min(guessed, total);
      paintDots(mine, 'mark guessed', function () {
        paintDots(Math.max(0, total - guessed), 'mark');
      });
      var diff = total - guessed;
      result.textContent =
        diff > 0
          ? 'You guessed ' + group(guessed) + '. The estimate is up to ' + group(total) +
            ' — ' + group(diff) + ' more of us than you pictured.'
          : diff < 0
            ? 'You guessed ' + group(guessed) + '. The estimate is up to ' + group(total) +
              '. Higher than most people manage — and still nobody counts it.'
            : 'You guessed ' + group(guessed) + '. That is the estimate exactly.';
      result.hidden = false;
    });
  } else {
    paintDots(total, 'mark');
  }

  // ---- ERA RAIL: click-through, with dots tracking whichever card is
  // actually in view — however it got there (button, dot, trackpad, touch,
  // shift+wheel all work; the rail needs none of them to function). Two
  // control bars (top + bottom) share the same buttons/dots by class, so
  // everything below queries ALL of them and keeps both sets in sync. ----
  var eraRail = document.querySelector('.era-rail');
  if (eraRail) {
    var eraCards = Array.prototype.slice.call(eraRail.querySelectorAll('.era-card'));
    var eraDots = Array.prototype.slice.call(document.querySelectorAll('.era-dot'));
    var eraCurrent = 0;
    // scrollIntoView({inline:'start'}) was here originally and is the likely
    // cause of a real bug Rob hit live: it can walk up and scroll ANY
    // scrollable ancestor, not just the rail, leaving the whole page's
    // horizontal alignment stuck. scrollTo() on the rail itself only ever
    // touches the rail's own scroll position — it cannot leak to an ancestor.
    var goToEra = function (i) {
      i = Math.max(0, Math.min(eraCards.length - 1, i));
      eraRail.scrollTo({ left: eraCards[i].offsetLeft, behavior: 'smooth' });
    };
    var setActive = function (i) {
      eraCurrent = i;
      for (var d = 0; d < eraDots.length; d++) {
        eraDots[d].className = 'era-dot' + (parseInt(eraDots[d].getAttribute('data-era-index'), 10) === i ? ' active' : '');
      }
    };
    var eraPrevBtns = document.querySelectorAll('.era-prev');
    var eraNextBtns = document.querySelectorAll('.era-next');
    for (var p = 0; p < eraPrevBtns.length; p++) eraPrevBtns[p].addEventListener('click', function () { goToEra(eraCurrent - 1); });
    for (var nx = 0; nx < eraNextBtns.length; nx++) eraNextBtns[nx].addEventListener('click', function () { goToEra(eraCurrent + 1); });
    for (var dt = 0; dt < eraDots.length; dt++) {
      eraDots[dt].addEventListener('click', function () { goToEra(parseInt(this.getAttribute('data-era-index'), 10)); });
    }
    if ('IntersectionObserver' in window) {
      var eraIo = new IntersectionObserver(
        function (entries) {
          var best = null;
          for (var e = 0; e < entries.length; e++) {
            if (!best || entries[e].intersectionRatio > best.intersectionRatio) best = entries[e];
          }
          if (best && best.intersectionRatio > 0.5) {
            setActive(parseInt(best.target.getAttribute('data-era-index'), 10));
          }
        },
        { root: eraRail, threshold: [0.5, 0.75, 1] }
      );
      for (var c = 0; c < eraCards.length; c++) eraIo.observe(eraCards[c]);
    }
  }

  // ---- coming up (Spec E, 13 Nov 2026) ----
  // Next gatherings in this borough from the same gatherings_live view the calendar reads.
  // Fails quiet: any error leaves the block hidden. Slug logic mirrors src/lib/eventLink.ts.
  try {
    var cu = document.getElementById('coming-up');
    if (cu && window.fetch) {
      var slugOf = function (t) {
        return String(t).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
          .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/g, '');
      };
      var whenOf = function (d, t) {
        var day = new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
        if (!t) return day;
        var hm = t.split(':'), h = +hm[0], m = hm[1];
        return day + ' · ' + ((h % 12) || 12) + (m !== '00' ? '.' + m : '') + (h < 12 ? 'am' : 'pm');
      };
      fetch(SB_URL + '/rest/v1/gatherings_live?select=id,title,date,start_time&borough=eq.' +
        encodeURIComponent(cu.getAttribute('data-borough')) + '&order=date.asc,start_time.asc&limit=5',
        { headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY } })
        .then(function (r) { if (!r.ok) throw new Error('coming-up ' + r.status); return r.json(); })
        .then(function (rows) {
          var ul = cu.querySelector('ul');
          for (var i = 0; i < rows.length; i++) {
            var ev = rows[i], li = document.createElement('li'), w = document.createElement('span'), a = document.createElement('a');
            w.className = 'when'; w.textContent = whenOf(ev.date, ev.start_time);
            var sl = slugOf(ev.title); a.href = '/e/' + ev.id + (sl ? '/' + sl : ''); a.textContent = ev.title;
            li.appendChild(w); li.appendChild(document.createTextNode(' ')); li.appendChild(a); ul.appendChild(li);
          }
          if (!rows.length) cu.querySelector('[data-empty]').hidden = false;
          cu.hidden = false;
        })
        .catch(function () { /* stays hidden */ });
    }
  } catch (err) { /* stays hidden */ }

  // ---- reveals ----
  // Plain index loops throughout: NodeList.prototype.forEach does not exist in
  // older engines, and a throw here used to leave every plate body hidden.
  try {
    if ('IntersectionObserver' in window) {
      var rev = document.querySelectorAll('.reveal');
      var io = new IntersectionObserver(function (es) {
        for (var k = 0; k < es.length; k++) {
          if (es[k].isIntersecting) { es[k].target.className += ' in'; io.unobserve(es[k].target); }
        }
      }, { rootMargin: '0px 0px -12% 0px' });
      for (var r = 0; r < rev.length; r++) { rev[r].className += ' armed'; io.observe(rev[r]); }
      setTimeout(function () {
        for (var q = 0; q < rev.length; q++) { rev[q].className += ' in'; }
      }, 3000);
    }
  } catch (err) { /* nothing was armed, so everything stays visible */ }

  function submitRow(row, form, msg, texts, hideOnSuccess, onOk) {
    var btn = form.querySelector('button.submit');
    btn.disabled = true; msg.className = 'msg';
    fetch(SB_URL + '/rest/v1/event_interest', {
      method: 'POST',
      headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row),
    }).then(function (r) {
      if (r.ok) {
        if (hideOnSuccess) {
          form.querySelectorAll('.option, .field-l, input, textarea, .holder, button').forEach(function (el) { el.style.display = 'none'; });
        } else {
          form.querySelectorAll('input, textarea').forEach(function (el) { el.value = ''; });
          btn.disabled = false;
        }
        msg.textContent = texts.ok; msg.className = 'msg ok';
        if (onOk) onOk();
      } else if (r.status === 409) {
        msg.textContent = texts.dup; msg.className = 'msg ok'; btn.disabled = false;
        if (onOk) onOk();
      } else { throw new Error('insert failed: ' + r.status); }
    }).catch(function () {
      msg.textContent = texts.err; msg.className = 'msg err'; btn.disabled = false;
    });
  }

  var params = new URLSearchParams(location.search);
  var utm = { utm_source: params.get('utm_source'), utm_medium: params.get('utm_medium'), utm_campaign: params.get('utm_campaign') };

  var doorForm = document.getElementById('door-form');
  doorForm.addEventListener('submit', function (e) {
    e.preventDefault();
    submitRow(
      Object.assign({
        event_slug: ${JSON.stringify(d.door.eventSlug)},
        name: document.getElementById('f-name').value.trim(),
        email: document.getElementById('f-email').value.trim().toLowerCase(),
        interest_level: doorForm.querySelector('input[name=interest]:checked').value,
        could_help_organise: document.getElementById('f-holder').checked,
        newsletter_opt_in: document.getElementById('f-news').checked,
        notes: null,
      }, utm),
      doorForm, document.getElementById('door-msg'),
      { ok: ${JSON.stringify(d.door.successMessage)}, dup: ${JSON.stringify(d.door.duplicateMessage)}, err: ${JSON.stringify(d.door.errorMessage)} },
      true
    );
  });

  var truerForm = document.getElementById('truer-form');
  if (truerForm) {
    truerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      submitRow(
        Object.assign({
          event_slug: ${JSON.stringify(d.truer ? d.truer.eventSlug : '')},
          name: document.getElementById('t-name').value.trim(),
          email: document.getElementById('t-email').value.trim().toLowerCase(),
          interest_level: 'keep-informed', could_help_organise: false,
          notes: document.getElementById('t-note').value.trim(),
        }, utm),
        truerForm, document.getElementById('truer-msg'),
        { ok: ${JSON.stringify(d.truer ? d.truer.thanks : '')}, dup: ${JSON.stringify(d.truer ? d.truer.thanks : '')}, err: ${JSON.stringify(d.truer ? d.truer.error : '')} },
        false
      );
    });
  }

  var score = 0, answered = 0;
  var qs = document.querySelectorAll('.q');
  var scores = ${JSON.stringify(d.quiz ? d.quiz.scores : null)};
  qs.forEach(function (q) {
    q.querySelectorAll('.q-options button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (q.classList.contains('done')) return;
        q.classList.add('done');
        answered++;
        var correct = btn.getAttribute('data-correct') === '1';
        if (correct) score++;
        q.querySelectorAll('.q-options button').forEach(function (b) {
          b.className = b.getAttribute('data-correct') === '1' ? 'right' : (b === btn ? 'wrong' : '');
        });
        if (answered === qs.length && scores) {
          var el = document.getElementById('q-score');
          el.textContent = score === qs.length ? scores.three : (score === qs.length - 1 ? scores.two : scores.low);
        }
      });
    });
  });
})();
</script>
</body>
</html>
`;

  const dir = join(OUT, slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  console.log(`built public/${slug}/index.html`);
  if (skipped.length)
    console.log(
      `  ⚠ SKIPPED ${skipped.length} destination entries that don't centre Black queer men: ${skipped
        .map((e) => `${e.name} [${e.centres ?? 'no grade'}]`)
        .join(' · ')}`
    );
  if (unchecked.length)
    console.log(
      `  ⚠ ${unchecked.length} entries NOT currency-checked — do not deploy until verified: ${unchecked
        .map((e) => e.name)
        .join(' · ')}`
    );
}

const existingSlugs = new Set(
  readdirSync(DATA).filter((f) => f.endsWith('.json') && !f.startsWith('_')).map((f) => f.replace(/\.json$/, ''))
);

const targets = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const buildAll = process.argv.includes('--all');
const allSlugs = readdirSync(DATA)
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .map((f) => f.replace(/\.json$/, ''));

// Deliberately NOT build-everything-by-default. Croydon, Lambeth and Enfield were
// opened on the v1 template and their committed HTML is v1 output; a bare run that
// re-rendered them would silently reskin three live pages. Name the slugs, or pass
// --all once the retrofit has actually been agreed.
if (!targets.length && !buildAll) {
  console.error('Usage: node build-borough-doors.mjs <slug> [<slug>…]   |   --all');
  console.error(`Doors with data files: ${allSlugs.join(' · ')}`);
  console.error('Refusing to rebuild every door implicitly — that would reskin live pages.');
  process.exit(1);
}
for (const slug of buildAll ? allSlugs : targets) build(slug);

// Doors as data for AIvor (public/doors.json), refreshed on every build.
const { emitDoorsJson } = await import('./emit-doors-json.mjs');
console.log(`doors.json: ${emitDoorsJson().length} doors`);
