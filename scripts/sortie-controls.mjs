/** A compact camp shows one preparation pane at a time. Drive its real controls at either width. */
export async function sortiePane(page, pane) {
  const tab = page.locator(`[data-k="sortie-pane"] [data-value="${pane}"]`);
  if (await tab.isVisible() && await tab.getAttribute('aria-checked') !== 'true') await tab.click();
}

export async function skillsPane(page, pane) {
  const tab = page.locator(`[data-k="skills-pane"] [data-value="${pane}"]`);
  if (await tab.isVisible() && await tab.getAttribute('aria-checked') !== 'true') await tab.click();
}

export async function openSeat(page, seat) {
  await sortiePane(page, 'party');
  const toggle = page.locator(`[data-k="seat-${seat}"]`);
  if (await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click();
}
