import { CapacityPredictionEngine } from '../capacity-prediction.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('CapacityPredictionEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new CapacityPredictionEngine();
    expect(engine.name).toBe(ENGINE_NAMES.CAPACITY_PREDICTION);
  });
});
