import { PartnerDiscoveryEngine } from '../partner-discovery.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('PartnerDiscoveryEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new PartnerDiscoveryEngine();
    expect(engine.name).toBe(ENGINE_NAMES.PARTNER_DISCOVERY);
  });
});
