import { PersonaPreferenceEngine } from '../persona-preference.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('PersonaPreferenceEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new PersonaPreferenceEngine();
    expect(engine.name).toBe(ENGINE_NAMES.PERSONA_PREFERENCE);
  });
});
