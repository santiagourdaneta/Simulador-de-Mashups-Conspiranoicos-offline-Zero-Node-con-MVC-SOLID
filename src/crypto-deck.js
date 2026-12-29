/**
 * Genera un entero uniforme en [0, maxExclusive) usando crypto.getRandomValues()
 * con rechazo de muestras para eliminar el sesgo de módulo.
 */
export function secureRandomInt(maxExclusive) {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new RangeError('maxExclusive debe ser un entero positivo.');
  }
  if (maxExclusive === 1) {
    return 0;
  }

  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - (maxUint32 % maxExclusive);
  const buffer = new Uint32Array(1);

  let value = 0;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);

  return value % maxExclusive;
}

/**
 * Baraja un arreglo in-place o devuelve una copia barajada con Fisher-Yates criptográfico.
 */
export function shuffleCrypto(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = secureRandomInt(i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Mazo sin repetición hasta agotarse; al vaciarse se rehidrata y re-baraja.
 */
export class CryptoDeck {
  constructor(items) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('CryptoDeck requiere al menos un elemento.');
    }
    this.source = items.slice();
    this.pool = [];
    this.cycleCount = 0;
    this.refill();
  }

  refill() {
    this.pool = shuffleCrypto(this.source);
    this.cycleCount += 1;
  }

  draw() {
    if (this.pool.length === 0) {
      this.refill();
    }
    return this.pool.pop();
  }

  addItem(item) {
    const normalized = String(item).trim();
    if (!normalized) {
      return false;
    }
    if (!this.source.includes(normalized)) {
      this.source.push(normalized);
      this.pool.push(normalized);
      this.pool = shuffleCrypto(this.pool);
    }
    return true;
  }

  reset() {
    this.cycleCount = 0;
    this.refill();
  }

  get remaining() {
    return this.pool.length;
  }
}