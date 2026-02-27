import { LearningFeedbackEngine } from '../learning-feedback.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('LearningFeedbackEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new LearningFeedbackEngine();
    expect(engine.name).toBe(ENGINE_NAMES.LEARNING_FEEDBACK);
  });
});
