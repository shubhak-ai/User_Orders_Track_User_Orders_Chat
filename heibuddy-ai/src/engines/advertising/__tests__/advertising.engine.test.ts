import { AdvertisingEngine } from '../advertising.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('AdvertisingEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new AdvertisingEngine();
    expect(engine.name).toBe(ENGINE_NAMES.ADVERTISING);
  });
});
