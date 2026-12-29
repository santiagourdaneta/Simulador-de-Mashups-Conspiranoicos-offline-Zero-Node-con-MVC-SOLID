import { CryptoDeck, secureRandomInt } from './crypto-deck.js';
import { clampBpmRange, sanitizePlainText } from './sanitizer.js';
import { BpmInRangeSpec, getStrategy, NotInHistorySpec } from './specifications.js';

const DEFAULT_DECKS = Object.freeze({
  subjects: [
    'Los gatos del malecón',
    'Operadores de satélites retirados',
    'Panaderos cuánticos',
    'Fareros de medianoche'
  ],
  places: [
    'la Isla de Margarita',
    'un búnker bajo el metro',
    'la cara oculta de la luna',
    'una cabina telefónica de 1998'
  ],
  theories: [
    'ocultan el mapa de la Atlántida',
    'modulan el clima con afinaciones bajas',
    'transmiten códigos en compases de 7/8',
    'reemplazaron las señales horarias'
  ],
  genres: [
    'Mathcore',
    'Djent',
    'Progressive Metal',
    'Blackened Death',
    'Dark Synth',
    'Grindcore',
    'Synthwave',
    'Noir Jazz',
    'Gothic Doom',
    'Post-Punk',
    'Math Rock',
    'Cumbia Cósmica'
  ],
  tunings: ['Drop C', 'Drop G', 'Drop F#', 'Standard E', '7-string Drop A'],
  themes: [
    'paranoia analógica',
    'ciudades sumergidas',
    'relojes que corren hacia atrás',
    'ecos de radio pirata'
  ]
});

export class MashupModel {
  constructor(customDecks = null, maxHistory = 30) {
    const source = customDecks || DEFAULT_DECKS;
    this.decks = {
      subjects: new CryptoDeck(source.subjects),
      places: new CryptoDeck(source.places),
      theories: new CryptoDeck(source.theories),
      genres: new CryptoDeck(source.genres),
      tunings: new CryptoDeck(source.tunings),
      themes: new CryptoDeck(source.themes)
    };
    this.maxHistory = maxHistory;
    this.history = [];
    this.current = null;
  }

  addCustomEntry(deckName, rawValue) {
    const deck = this.decks[deckName];
    if (!deck) {
      return { ok: false, reason: 'Mazo inválido.' };
    }
    const clean = sanitizePlainText(rawValue, 80);
    if (!clean) {
      return { ok: false, reason: 'Entrada vacía o no válida tras sanear.' };
    }
    deck.addItem(clean);
    return { ok: true, value: clean };
  }

  generate({ mode = 'chaos', minBpm = 90, maxBpm = 210, locks = {} } = {}) {
    const strategy = getStrategy(mode);
    const range = clampBpmRange(minBpm, maxBpm);
    const signatures = new Set(this.history.map((item) => item.signature));
    const spec = new NotInHistorySpec(signatures).and(
      new BpmInRangeSpec(range.minBpm, range.maxBpm)
    );

    const prev = this.current;
    let candidate = null;
    let deduplicated = false;

    const maxAttempts = 20;
    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const subject = locks.subject && prev ? prev.subject : this.decks.subjects.draw();
      const place = locks.place && prev ? prev.place : this.decks.places.draw();
      const theory = locks.theory && prev ? prev.theory : this.decks.theories.draw();
      const genre = locks.genre && prev ? prev.genre : this.decks.genres.draw();
      const tuning = locks.tuning && prev ? prev.tuning : this.decks.tunings.draw();
      const theme = locks.theme && prev ? prev.theme : this.decks.themes.draw();

      const span = range.maxBpm - range.minBpm;
      const bpm = range.minBpm + secureRandomInt(span + 1);
      const signature = `${subject}|${place}|${theory}|${genre}|${tuning}|${theme}|${bpm}`;

      candidate = {
        mode: strategy.label,
        subject,
        place,
        theory,
        genre,
        tuning,
        theme,
        bpm,
        signature,
        pitch: `${subject} en ${place} ${theory} — ${genre} (${tuning}, ${bpm} BPM, ${theme})`
      };

      if (spec.isSatisfiedBy(candidate)) {
        deduplicated = true;
        break;
      }
    }

    this.current = candidate;
    this.history.unshift(candidate);
    if (this.history.length > this.maxHistory) {
      this.history.pop();
    }

    return {
      current: candidate,
      deduplicated,
      history: this.history.slice()
    };
  }

  reset() {
    Object.values(this.decks).forEach((deck) => deck.reset());
    this.history = [];
    this.current = null;
  }
}