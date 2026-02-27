import { CustomizableCommandsEngine } from '../customizable-commands.engine';
import { ENGINE_NAMES } from '../../../shared/constants/engine-names';

describe('CustomizableCommandsEngine', () => {
  it('should have the correct engine name', () => {
    const engine = new CustomizableCommandsEngine();
    expect(engine.name).toBe(ENGINE_NAMES.CUSTOMIZABLE_COMMANDS);
  });
});
