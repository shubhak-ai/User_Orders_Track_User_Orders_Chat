import { ServiceRecommendationEngine } from '../service-recommendation.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('ServiceRecommendationEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new ServiceRecommendationEngine();
    expect(engine.name).toBe(ENGINE_NAMES.SERVICE_RECOMMENDATION);
  });
});
