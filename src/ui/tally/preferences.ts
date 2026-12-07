import type { ControlState, IApp, ISessionView, TallyPreferences } from '../../core/types';
import { defaultTally } from '../../meta/profile';
import { cycleMode, cycleView, defaultMode } from './model';

// A locale change rebuilds the HUD but keeps the session and its manual mode override.
const runMode = new WeakMap<ISessionView, TallyPreferences['mode']>();
export function preferences(app: IApp, session: ISessionView): TallyPreferences {
  const saved = app.profile.settings.tally ?? defaultTally();
  const mode =
    runMode.get(session) ?? (saved.roleView ? defaultMode(session.player.role ?? session.options.role) : saved.mode);
  const view =
    !session.tally && saved.view !== 'hidden'
      ? 'party'
      : session.options.partyMode === 'solo' && saved.view === 'party'
        ? 'mine'
        : saved.view;
  return {
    ...saved,
    mode: !session.tally && mode === 'cleanses' ? 'damage' : mode,
    view,
    span: session.tally ? saved.span : 'run',
  };
}
export function setTallyPreferences(app: IApp, session: ISessionView, patch: Partial<TallyPreferences>) {
  if (patch.mode !== undefined) runMode.set(session, patch.mode);
  app.updateSettings({ tally: { ...(app.profile.settings.tally ?? defaultTally()), ...patch } });
}
export function tallyCommand(app: IApp, session: ISessionView, action: NonNullable<ControlState['tallyAction']>) {
  const p = preferences(app, session);
  if (!p.show) return;
  if (action === 'view')
    setTallyPreferences(app, session, {
      view: session.tally
        ? cycleView(p.view, session.options.partyMode === 'solo')
        : p.view === 'hidden'
          ? 'party'
          : 'hidden',
    });
  else if (action === 'span') {
    if (session.tally) setTallyPreferences(app, session, { span: p.span === 'fight' ? 'run' : 'fight' });
  } else
    setTallyPreferences(app, session, { mode: cycleMode(p.mode, action === 'previous' ? -1 : 1, !!session.tally) });
}
