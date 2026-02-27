import { CustomerSupportEngine } from '../customer-support.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('CustomerSupportEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new CustomerSupportEngine();
    expect(engine.name).toBe(ENGINE_NAMES.CUSTOMER_SUPPORT);
  });
});
