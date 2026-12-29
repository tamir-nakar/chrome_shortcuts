// Converts what the old extension left in chrome.storage into the new Hive's
// .hive import format. Read-only: stored data is never changed or deleted.

const DEFAULT_COLOR = '#fec03d';

function withScheme(url) {
  return /^[a-z][a-z0-9+.-]*:/i.test(url) ? url : `https://${url}`;
}

function toLink(key, value, { defaultGroup, flatAliases }) {
  // Shortcut Manager: { [alias]: url }
  if (typeof value === 'string') {
    // In old Hive, plain strings are internal state such as authState.
    if (!flatAliases || !key || !value) return null;
    return { group: defaultGroup, link: { displayName: key, url: withScheme(value), alias: key } };
  }
  // Old Hive: { [displayName]: { displayName, url, group, alias, favIconUrl } }
  if (!value || typeof value.url !== 'string' || typeof value.group !== 'string') return null;
  if (!value.url || value.url === '_dummy_') return null; // placeholder for an empty group
  const link = { displayName: value.displayName || key, url: value.url };
  if (value.alias && value.alias !== '_dummy_') link.alias = value.alias;
  if (value.favIconUrl) link.favIconUrl = value.favIconUrl;
  return { group: value.group || defaultGroup, link };
}

/** `areas` are storage dumps; old Hive kept bookmarks in either sync or local. */
export function buildHiveFile(areas, options) {
  const groups = new Map();
  const seen = new Set();
  const colors = Object.assign({}, ...areas.map((area) => area._groupColors_ || {}));
  let count = 0;

  for (const area of areas) {
    for (const [key, value] of Object.entries(area)) {
      if (key === '_settings_' || key === '_groupColors_' || key === 'undefined') continue;
      const entry = toLink(key, value, options);
      if (!entry) continue;

      const id = JSON.stringify([entry.group, entry.link.displayName, entry.link.url]);
      if (seen.has(id)) continue;
      seen.add(id);

      if (!groups.has(entry.group)) {
        groups.set(entry.group, {
          name: entry.group,
          color: colors[entry.group] || DEFAULT_COLOR,
          wasShared: false,
          links: [],
        });
      }
      groups.get(entry.group).links.push(entry.link);
      count += 1;
    }
  }

  return {
    count,
    file: { version: 1, exportedAt: new Date().toISOString(), groups: [...groups.values()] },
  };
}
