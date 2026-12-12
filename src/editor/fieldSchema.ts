import type { AbilityDef, EffectDef } from '../core/types';
import type { SkillMontage, Section, Segment, Notify, SlotTrack, NotifyTrack, NotifyClass, Trigger, CurveTrack,
  VariableDecl, Action, Expr, Payload } from '../montage/model';
import type { UnitObject, FxObject } from '../objects/catalog';
import type { StatusAsset } from '../objects/statusAsset';
import type { SkillFlow } from '../timeline/flows';

/** Named roots for the schema generator. Runtime code only uses the generated indexes. */
export interface FieldSchema {
  montage: SkillMontage; defaults: SkillMontage['defaults']; section: Section; segment: Segment;
  slot: SlotTrack; track: NotifyTrack; notify: Notify; payload: Payload; effect: EffectDef;
  notifyClass: NotifyClass; trigger: Trigger; variable: VariableDecl; expression: Expr; action: Action;
  unit: UnitObject; fx: FxObject; status: StatusAsset; curve: CurveTrack; flow: SkillFlow; look: AbilityDef['vfx'];
}
