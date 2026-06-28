/**
 * HotAC v0.7 validation rules
 * Source: HotAC v0.7 rulebook (weapon compatibility, skill limits, upgrade slots)
 */

import type { CreateLoadoutInput } from './schemas.ts';
import { validationError } from '../middleware/error-handler.ts';

/** Chassis types that support Missiles */
const MISSILE_CHASSIS = new Set([
  'X-wing', 'Y-wing', 'A-wing', 'B-wing', 'HWK-290',
]);

/** Chassis types that support Torpedoes */
const TORPEDO_CHASSIS = new Set([
  'X-wing', 'Y-wing', 'B-wing',
]);

/** Maximum upgrade slots per chassis */
const MAX_UPGRADE_SLOTS: Record<string, number> = {
  'TIE/ln (x1)': 1,
  'TIE/In (Interceptor)': 2,
  'TIE/sa (Bomber)': 3,
  'X-wing': 3,
  'Y-wing': 3,
  'A-wing': 2,
  'B-wing': 4,
  'HWK-290': 2,
};

const DEFAULT_MAX_SLOTS = 2;

/**
 * Validates a loadout against HotAC v0.7 rules.
 * Throws a VALIDATION-coded error if any rule is violated.
 */
export function validateLoadout(input: Pick<CreateLoadoutInput, 'weapons' | 'upgrades'>): void {
  // Rule: Missiles and Torpedoes require a launch tube upgrade slot
  for (const weapon of input.weapons) {
    if (weapon.type === 'Missile') {
      const hasLaunchTube = input.upgrades.some(u => u.type.toLowerCase().includes('missile'));
      if (!hasLaunchTube) {
        throw validationError('Missiles require a Missile Launcher upgrade slot');
      }
    }
    if (weapon.type === 'Torpedo') {
      const hasTorpedoTube = input.upgrades.some(u => u.type.toLowerCase().includes('torpedo'));
      if (!hasTorpedoTube) {
        throw validationError('Torpedoes require a Torpedo Launcher upgrade slot');
      }
    }
  }
}

/**
 * Validates chassis-specific weapon compatibility.
 * Called with the chassis name when a ship is created with a loadout.
 */
export function validateChassisWeapons(chassis: string, input: Pick<CreateLoadoutInput, 'weapons'>): void {
  for (const weapon of input.weapons) {
    if (weapon.type === 'Missile' && !MISSILE_CHASSIS.has(chassis)) {
      throw validationError(`Chassis "${chassis}" cannot carry Missiles`);
    }
    if (weapon.type === 'Torpedo' && !TORPEDO_CHASSIS.has(chassis)) {
      throw validationError(`Chassis "${chassis}" cannot carry Torpedoes`);
    }
  }
}

export function getMaxUpgradeSlots(chassis: string): number {
  return MAX_UPGRADE_SLOTS[chassis] ?? DEFAULT_MAX_SLOTS;
}

export function validateUpgradeSlotCount(chassis: string, upgradeCount: number): void {
  const max = getMaxUpgradeSlots(chassis);
  if (upgradeCount > max) {
    throw validationError(`Chassis "${chassis}" supports at most ${max} upgrade slots (${upgradeCount} provided)`);
  }
}
