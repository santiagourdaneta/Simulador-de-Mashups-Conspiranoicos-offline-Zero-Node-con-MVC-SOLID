/**
 * Vista MVC: manipula el DOM exclusivamente con createElement y textContent.
 */
export class MashupView {
  constructor(doc = document) {
    this.doc = doc;
    this.pitchEl = doc.getElementById('pitch-output');
    this.metaEl = doc.getElementById('meta-output');
    this.statusEl = doc.getElementById('status-output');
    this.historyEl = doc.getElementById('history-list');
  }

  render(state) {
    if (!state || !state.current) {
      this.pitchEl.textContent = 'Pulsa "Generar Mashup" para iniciar.';
      this.metaEl.replaceChildren();
      this.statusEl.textContent = '';
      this.historyEl.replaceChildren();
      return;
    }

    const { current, history, deduplicated } = state;
    this.pitchEl.textContent = current.pitch;

    const entries = [
      ['Estrategia', current.mode],
      ['Subgénero', current.genre],
      ['Afinación', current.tuning],
      ['Tempo', `${current.bpm} BPM`],
      ['Temática', current.theme]
    ];

    const fragment = this.doc.createDocumentFragment();
    for (const [label, value] of entries) {
      const wrapper = this.doc.createElement('div');
      const dt = this.doc.createElement('dt');
      const dd = this.doc.createElement('dd');
      dt.textContent = label;
      dd.textContent = value;
      wrapper.append(dt, dd);
      fragment.appendChild(wrapper);
    }
    this.metaEl.replaceChildren(fragment);

    this.statusEl.textContent = deduplicated
      ? 'Combinación nueva verificada por Specification.'
      : 'Mazo saturado: se reutilizó una combinación previa.';

    const historyFrag = this.doc.createDocumentFragment();
    for (const item of history) {
      const li = this.doc.createElement('li');
      li.textContent = item.pitch;
      historyFrag.appendChild(li);
    }
    this.historyEl.replaceChildren(historyFrag);
  }

  showFeedback(message) {
    this.statusEl.textContent = String(message);
  }

  readControls() {
    const d = this.doc;
    return {
      mode: d.getElementById('mode-select').value,
      minBpm: d.getElementById('min-bpm').value,
      maxBpm: d.getElementById('max-bpm').value,
      locks: {
        subject: d.getElementById('lock-subject').checked,
        place: d.getElementById('lock-place').checked,
        theory: d.getElementById('lock-theory').checked,
        genre: d.getElementById('lock-genre').checked,
        tuning: d.getElementById('lock-tuning').checked,
        theme: d.getElementById('lock-theme').checked
      },
      customSubject: d.getElementById('custom-subject').value,
      customTheory: d.getElementById('custom-theory').value
    };
  }

  clearCustomInputs() {
    this.doc.getElementById('custom-subject').value = '';
    this.doc.getElementById('custom-theory').value = '';
  }
}