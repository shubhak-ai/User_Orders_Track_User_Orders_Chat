import { PartnerIntelligenceEngine } from '../partner-intelligence.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('PartnerIntelligenceEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new PartnerIntelligenceEngine();
    expect(engine.name).toBe(ENGINE_NAMES.PARTNER_INTELLIGENCE);
  });
});
