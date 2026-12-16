export function canUseStudyShortcut(event: KeyboardEvent): boolean {
  if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return false
  const target = event.target
  return !(target instanceof Element && target.closest(
    'input, textarea, select, button, a, [contenteditable], [role="textbox"], [role="dialog"]',
  ))
}
