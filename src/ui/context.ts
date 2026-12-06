import type { IApp } from '../core/types';
import type { Tooltip } from './tooltip';
import type { Modal } from './modal';

/** UI sound names understood by IAudio.ui */
export type UiSound = 'click' | 'hover' | 'confirm' | 'deny' | 'equip' | 'upgrade' | 'talent';

/** shared services every screen receives */
export interface UiCtx {
  readonly app: IApp;
  readonly tip: Tooltip;
  readonly modal: Modal;
  sfx(name: UiSound): void;
  /** OS-level reduced motion or the in-game reduce-flashing setting */
  calm(): boolean;
  reduceFlash(): boolean;
}
