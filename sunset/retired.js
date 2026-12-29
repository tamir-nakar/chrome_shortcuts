import { CONFIG } from './config.js';
import { buildHiveFile } from './export.js';

const NEW_HIVE_URL =
  'https://chromewebstore.google.com/detail/hive-%E2%80%93-share-bookmarks-al/fllgmaicmkfhifeadoldefiplgpofdid';

const $ = (id) => document.getElementById(id);

function download(file) {
  // octet-stream keeps Chrome from changing the .hive extension
  const url = URL.createObjectURL(new Blob([JSON.stringify(file)], { type: 'application/octet-stream' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = CONFIG.fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function showError() {
  $('status').className = 'error';
  $('status').textContent = 'Could not read your saved data. Reopen this page to try again, or contact us below.';
}

async function readSaved() {
  const areas = await Promise.all([chrome.storage.sync.get(null), chrome.storage.local.get(null)]);
  return buildHiveFile(areas, CONFIG);
}

async function init() {
  $('heading').textContent = CONFIG.heading;
  $('intro').textContent = 'It no longer works. The new Hive replaces it.';
  $('cta').href = `${NEW_HIVE_URL}?utm_source=${CONFIG.utmSource}`;

  let saved;
  try {
    saved = await readSaved();
  } catch (error) {
    console.error(error);
    $('steps').hidden = false;
    $('save').hidden = true;
    $('keep').hidden = false;
    showError();
    return;
  }
  if (saved.count === 0) {
    $('intro').textContent = `It no longer works. The new Hive replaces it. You have no saved ${CONFIG.itemNounPlural} to export.`;
    return;
  }

  const items = `${saved.count} ${saved.count === 1 ? CONFIG.itemNoun : CONFIG.itemNounPlural}`;
  $('intro').textContent = `It no longer works, but you can export your ${items} and import them into the new Hive.`;
  $('saveText').textContent = `Back up all your ${CONFIG.itemNounPlural} to a file.`;
  $('save').textContent = saved.count === 1 ? `Export ${items}` : `Export all ${items}`;
  $('steps').hidden = false;
  $('keep').hidden = false;

  $('save').addEventListener('click', () => {
    download(saved.file);
    $('status').textContent = `Exporting ${CONFIG.fileName} to your downloads.`;
  });
}

init();
