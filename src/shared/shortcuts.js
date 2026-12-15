// Keyboard shortcuts the manifest suggests but Chrome did not assign.
// Chrome skips a suggested key without telling anyone when another extension
// already holds it at install time, and never retries later; the user has to
// set it on chrome://extensions/shortcuts.

// Pure: manifest "commands" + chrome.commands.getAll() -> unassigned commands.
export function unassignedCommands(manifestCommands = {}, registered = []) {
  const shortcutOf = new Map(registered.map((c) => [c.name, c.shortcut]));
  return Object.entries(manifestCommands)
    .filter(([name, spec]) => spec.suggested_key && !shortcutOf.get(name))
    .map(([name]) => name);
}

// -> [{ name, description }], description already in the UI language.
export async function missingShortcuts(api = chrome) {
  if (!api.commands?.getAll) return [];
  try {
    const registered = await api.commands.getAll();
    const names = new Set(unassignedCommands(api.runtime.getManifest().commands, registered));
    return registered.filter((c) => names.has(c.name)).map(({ name, description }) => ({ name, description }));
  } catch {
    return [];
  }
}
