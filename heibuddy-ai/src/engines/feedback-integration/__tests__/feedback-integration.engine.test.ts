import { FeedbackIntegrationEngine } from '../feedback-integration.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('FeedbackIntegrationEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new FeedbackIntegrationEngine();
    expect(engine.name).toBe(ENGINE_NAMES.FEEDBACK_INTEGRATION);
  });
});
