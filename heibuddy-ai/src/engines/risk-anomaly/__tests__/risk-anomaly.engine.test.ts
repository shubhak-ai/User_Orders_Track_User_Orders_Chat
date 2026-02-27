import { RiskAnomalyEngine } from '../risk-anomaly.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('RiskAnomalyEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new RiskAnomalyEngine();
    expect(engine.name).toBe(ENGINE_NAMES.RISK_ANOMALY);
  });
});
