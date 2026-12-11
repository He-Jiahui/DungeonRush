import { bindGameplay } from '../objects/gameplayData';
export const growth = bindGameplay('rules', 'progression', {
  talentPointCap: 20,
  healthPerLevel: 0.04,
  powerPerLevel: 0.03,
  companionGearFraction: 0.9,
  xpBase: 150,
  xpFactor: 60,
  xpExponent: 1.4,
});
