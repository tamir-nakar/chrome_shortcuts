// The extension is retired. All that is left is pointing people to the new Hive.

async function markRetired() {
  await chrome.action.setBadgeText({ text: '!' });
  await chrome.action.setBadgeBackgroundColor({ color: '#dc2626' });
}

chrome.runtime.onStartup.addListener(markRetired);

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  await markRetired();
  // Open the page once, so people who only used the address bar keyword
  // find out why it stopped working. Skipped for Chrome's own updates.
  if (reason === 'install' || reason === 'update') {
    await chrome.tabs.create({ url: chrome.runtime.getURL('retired.html') });
  }
});
