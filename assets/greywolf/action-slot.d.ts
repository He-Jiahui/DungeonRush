export interface SourceActionSlot {
  node: HTMLDivElement;
  face: HTMLDivElement;
  art: HTMLImageElement;
  sweep: HTMLElement;
  bind: HTMLElement;
  seconds: HTMLElement;
  badge: HTMLElement;
  label: HTMLElement;
}
export function createActionSlot(parent: HTMLElement, kind: string, key: string): SourceActionSlot;
export function updateCooldown(chip: SourceActionSlot, ratio: number, duration: number, id: string): void;
