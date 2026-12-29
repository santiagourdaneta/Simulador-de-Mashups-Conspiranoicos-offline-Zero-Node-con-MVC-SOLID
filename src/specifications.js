/**
 * Patrón Specification: reglas componibles para validar candidatos de mashup.
 */
export class Specification {
  and(other) {
    return new AndSpecification(this, other);
  }

  not() {
    return new NotSpecification(this);
  }

  isSatisfiedBy(_candidate) {
    throw new Error('isSatisfiedBy debe implementarse.');
  }
}

class AndSpecification extends Specification {
  constructor(left, right) {
    super();
    this.left = left;
    this.right = right;
  }

  isSatisfiedBy(candidate) {
    return this.left.isSatisfiedBy(candidate) && this.right.isSatisfiedBy(candidate);
  }
}

class NotSpecification extends Specification {
  constructor(spec) {
    super();
    this.spec = spec;
  }

  isSatisfiedBy(candidate) {
    return !this.spec.isSatisfiedBy(candidate);
  }
}

export class NotInHistorySpec extends Specification {
  constructor(historySignatures) {
    super();
    this.historySignatures = historySignatures;
  }

  isSatisfiedBy(candidate) {
    return !this.historySignatures.has(candidate.signature);
  }
}

export class BpmInRangeSpec extends Specification {
  constructor(minBpm, maxBpm) {
    super();
    this.minBpm = minBpm;
    this.maxBpm = maxBpm;
  }

  isSatisfiedBy(candidate) {
    return candidate.bpm >= this.minBpm && candidate.bpm <= this.maxBpm;
  }
}

/**
 * Patrón Strategy: perfiles de generación por modo.
 */
export const GenerationStrategies = Object.freeze({
  chaos: {
    id: 'chaos',
    label: 'Caos Total',
    preferredGenres: ['Mathcore', 'Grindcore', 'Synthwave', 'Cumbia Cósmica']
  },
  technical: {
    id: 'technical',
    label: 'Técnico / Prog',
    preferredGenres: ['Djent', 'Progressive Metal', 'Math Rock', 'Noir Jazz']
  },
  nocturnal: {
    id: 'nocturnal',
    label: 'Nocturno / Oscuro',
    preferredGenres: ['Blackened Death', 'Dark Synth', 'Gothic Doom', 'Post-Punk']
  }
});

export function getStrategy(mode) {
  return GenerationStrategies[mode] || GenerationStrategies.chaos;
}