import { bootConnection } from '../objects/connection';
import { WebGPUStartupError } from '../view/renderCanvas';
// Locale data imports gameplay registries. Load those only after the project has been selected.
await bootConnection();
try {
  await import('./editor');
} catch (error) {
  if (!(error instanceof WebGPUStartupError)) throw error;
  const { t } = await import('../i18n');
  const dialog = document.createElement('dialog');
  dialog.setAttribute('role', 'alertdialog');
  dialog.setAttribute('aria-labelledby', 'gpu-title');
  dialog.dataset.webgpuError = error.reason;
  const title = document.createElement('h2');
  title.id = 'gpu-title';
  title.textContent = t('boot.webgpuRequired');
  const reason = document.createElement('p');
  reason.textContent = t(`boot.webgpu.${error.reason}`) + ' ' + t('boot.webglWarning');
  const retry = document.createElement('button');
  retry.textContent = t('boot.retry');
  retry.onclick = () => location.reload();
  dialog.addEventListener('cancel', event => event.preventDefault());
  dialog.append(title, reason, retry);
  document.body.append(dialog);
  dialog.showModal();
}
