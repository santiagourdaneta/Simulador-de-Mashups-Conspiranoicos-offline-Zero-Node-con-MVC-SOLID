# Simulador de Mashups Conspiranoicos

Aplicación web **HTML-first, Zero-Node, 100% offline** con arquitectura **MVC sin recarga de página**, principios **SOLID**, patrones **Strategy / Specification**, sorteo criptográfico con `crypto.getRandomValues()` + **Fisher-Yates sin sesgo de módulo**, renderizado seguro mediante `createElement` y `textContent` (sin `eval()`, sin `innerHTML`), auditoría local con hook `.git/hooks/pre-commit` y suite de pruebas en navegador (`tests/test-runner.html`) con `<iframe>` aislado.

## Características principales

- **100% Offline y Zero-Node:** No requiere `npm`, `node_modules`, bundlers ni conexión a internet para ejecutarse.
- **Sorteo criptográfico sin sesgo:** `src/crypto-deck.js` implementa `secureRandomInt()` con rechazo de muestras sobre `Uint32Array` y `CryptoDeck` (ciclo sin repetición hasta agotar el mazo, con rehidratación automática).
- **Reglas componibles (SOLID + Strategy/Specification):**
  - `src/specifications.js`: `Specification`, `AndSpecification`, `NotSpecification`, `NotInHistorySpec`, `BpmInRangeSpec` y perfiles de estrategia (`chaos`, `technical`, `nocturnal`).
  - `src/sanitizer.js`: saneamiento de texto plano y acotación defensiva de rangos de BPM (`clampBpmRange`).
  - `src/model.js`: estado del mazo, historial deduplicado y *locks* por pieza.
  - `src/view.js`: manipulación DOM exclusiva vía `createElement`, `DocumentFragment` y `textContent`.
  - `src/controller.js`: orquestación de eventos sin recarga de página.
- **Defensa OWASP en cliente:** CSP declarada en `<meta http-equiv="Content-Security-Policy">` (sin `frame-ancestors` en `<meta>`), bloqueo de *sinks* HTML y validación de rangos.
- **Suite en navegador:** `tests/test-runner.html` con pruebas unitarias, chi-cuadrado de Pearson para distribución uniforme, límites/XSS, integración MVC, estrés de 1.000 generaciones con `performance.now()` y E2E en `<iframe>`.

## Estructura del proyecto

```text
Simulador-de-Mashups-Conspiranoicos/
├── index.html
├── styles.css
├── .gitignore
├── .prettierrc.json
├── eslint.config.js
├── README.md
├── .git/hooks/pre-commit
├── src/
│   ├── controller.js
│   ├── crypto-deck.js
│   ├── model.js
│   ├── sanitizer.js
│   ├── specifications.js
│   └── view.js
└── tests/
    └── test-runner.html

Ejecución local

Sirve la carpeta desde un servidor estático local (recomendado para type="module", fetch en la auditoría de view.js y <iframe> E2E):

Bash
# Ejemplo con Python (si está disponible)
python3 -m http.server 4173

Abre en el navegador:

App principal: http://127.0.0.1:4173/index.html

Suite de pruebas: http://127.0.0.1:4173/tests/test-runner.html

Calidad, Git Hook y Seguridad

El hook .git/hooks/pre-commit (ejecutable con chmod +x .git/hooks/pre-commit) bloquea commits si detecta:

BOM UTF-8 o caracteres de control / invisibles fuera del rango permitido.

Uso de eval, new Function, innerHTML, outerHTML, insertAdjacentHTML o document.write en src/.

Directiva frame-ancestors dentro de etiquetas <meta> CSP.

Archivos sensibles en staging (.env, *.pem, *.key, *.p12, *.pfx).

Verificación rápida en Git Bash

Bash
chmod +x .git/hooks/pre-commit
git status
git commit --dry-run

Notas sobre cabeceras HTTP
Las directivas como frame-ancestors 'none' o X-Frame-Options: DENY deben configurarse en las cabeceras HTTP del servidor o plataforma de despliegue (no dentro de <meta http-equiv="Content-Security-Policy">).
