import { DynamicPricingEngine } from '../dynamic-pricing.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('DynamicPricingEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new DynamicPricingEngine();
    expect(engine.name).toBe(ENGINE_NAMES.DYNAMIC_PRICING);
  });
});
