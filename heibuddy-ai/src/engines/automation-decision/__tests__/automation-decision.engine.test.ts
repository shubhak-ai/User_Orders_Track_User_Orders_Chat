import { AutomationDecisionEngine } from '../automation-decision.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('AutomationDecisionEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new AutomationDecisionEngine();
    expect(engine.name).toBe(ENGINE_NAMES.AUTOMATION_DECISION);
  });
});
