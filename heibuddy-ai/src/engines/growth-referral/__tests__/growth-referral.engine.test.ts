import { GrowthReferralEngine } from '../growth-referral.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('GrowthReferralEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new GrowthReferralEngine();
    expect(engine.name).toBe(ENGINE_NAMES.GROWTH_REFERRAL);
  });
});
