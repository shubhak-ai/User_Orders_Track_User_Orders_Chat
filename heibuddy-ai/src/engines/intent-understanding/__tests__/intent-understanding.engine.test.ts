import { IntentUnderstandingEngine } from '../intent-understanding.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('IntentUnderstandingEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new IntentUnderstandingEngine();
    expect(engine.name).toBe(ENGINE_NAMES.INTENT_UNDERSTANDING);
  });
});
