import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveCompanion } from '../../src/core/party';
import { registerClasses, registerStatuses } from '../../src/core/registry';
import { VESPERBLADE_KIT } from '../../src/data';

// This test process deliberately installs no Mage or Rogue kit.
test('an unregistered saved class and seat default fall back to a registered DPS', () => {
  registerStatuses([...VESPERBLADE_KIT.statuses]);
  registerClasses([VESPERBLADE_KIT.def]);
  assert.equal(resolveCompanion('dps2', 'priest', 'rogue'), 'dps');
});
