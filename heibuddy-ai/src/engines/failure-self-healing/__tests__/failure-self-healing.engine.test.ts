import { FailureSelfHealingEngine } from '../failure-self-healing.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('FailureSelfHealingEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new FailureSelfHealingEngine();
    expect(engine.name).toBe(ENGINE_NAMES.FAILURE_SELF_HEALING);
  });
});
