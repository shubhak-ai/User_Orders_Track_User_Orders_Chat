import { DisputePredictionEngine } from '../dispute-prediction.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('DisputePredictionEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new DisputePredictionEngine();
    expect(engine.name).toBe(ENGINE_NAMES.DISPUTE_PREDICTION);
  });
});
