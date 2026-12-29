import { MashupModel } from './model.js';
import { MashupView } from './view.js';

export class MashupController {
  constructor(model = new MashupModel(), view = new MashupView()) {
    this.model = model;
    this.view = view;
  }

  init(doc = document) {
    this.view.render({ current: null, history: [], deduplicated: true });

    doc.getElementById('generate-btn').addEventListener('click', () => {
      const controls = this.view.readControls();
      const state = this.model.generate(controls);
      this.view.render(state);
    });

    doc.getElementById('add-custom-btn').addEventListener('click', () => {
      const controls = this.view.readControls();
      const rSubject = this.model.addCustomEntry('subjects', controls.customSubject);
      const rTheory = this.model.addCustomEntry('theories', controls.customTheory);

      if (!rSubject.ok && !rTheory.ok) {
        this.view.showFeedback('Ingresa un sujeto o teoría válida sin etiquetas peligrosas.');
        return;
      }
      this.view.clearCustomInputs();
      this.view.showFeedback('Entradas saneadas añadidas a los mazos criptográficos.');
    });

    doc.getElementById('reset-btn').addEventListener('click', () => {
      this.model.reset();
      this.view.render({ current: null, history: [], deduplicated: true });
    });
  }
}

const app = new MashupController();
app.init();