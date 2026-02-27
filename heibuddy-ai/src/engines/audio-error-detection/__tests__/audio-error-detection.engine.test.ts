import { AudioErrorDetectionEngine } from '../audio-error-detection.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('AudioErrorDetectionEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new AudioErrorDetectionEngine();
    expect(engine.name).toBe(ENGINE_NAMES.AUDIO_ERROR_DETECTION);
  });
});
