import { AgentOrchestrationEngine } from '../agent-orchestration.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('AgentOrchestrationEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new AgentOrchestrationEngine();
    expect(engine.name).toBe(ENGINE_NAMES.AGENT_ORCHESTRATION);
  });
});
