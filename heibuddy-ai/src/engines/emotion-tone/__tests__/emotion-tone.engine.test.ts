import { EmotionToneEngine } from '../emotion-tone.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('EmotionToneEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new EmotionToneEngine();
    expect(engine.name).toBe(ENGINE_NAMES.EMOTION_TONE);
  });
});
