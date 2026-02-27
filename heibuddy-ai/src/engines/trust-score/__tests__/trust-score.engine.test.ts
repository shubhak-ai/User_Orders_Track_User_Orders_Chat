import { TrustScoreEngine } from '../trust-score.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('TrustScoreEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new TrustScoreEngine();
    expect(engine.name).toBe(ENGINE_NAMES.TRUST_SCORE);
  });
});
