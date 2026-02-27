import { ContextAwarenessEngine } from '../context-awareness.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('ContextAwarenessEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new ContextAwarenessEngine();
    expect(engine.name).toBe(ENGINE_NAMES.CONTEXT_AWARENESS);
  });
});
