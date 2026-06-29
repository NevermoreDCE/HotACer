import { describe, expect, it } from 'vitest';
import { validateChassisWeapons, validateLoadout, validateUpgradeSlotCount } from '../../validation/hotac-rules.ts';

describe('hotac-rules', () => {
  it('rejects missiles when no launcher upgrade exists', () => {
    expect(() =>
      validateLoadout({
        weapons: [{ type: 'Missile', quantity: 1, modifications: [], fired_this_round: 0 }],
        upgrades: [],
      })
    ).toThrow(/Missiles require a Missile Launcher/i);
  });

  it('rejects incompatible torpedoes for chassis', () => {
    expect(() =>
      validateChassisWeapons('A-wing', {
        weapons: [{ type: 'Torpedo', quantity: 1, modifications: [], fired_this_round: 0 }],
      })
    ).toThrow(/cannot carry Torpedoes/i);
  });

  it('rejects upgrade counts that exceed chassis max slots', () => {
    expect(() => validateUpgradeSlotCount('TIE/ln (x1)', 3)).toThrow(/at most 1 upgrade slots/i);
  });
});
