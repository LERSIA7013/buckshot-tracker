// 由IRATA开发
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const indexHtml = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const appScript = await readFile(new URL('../app.js', import.meta.url), 'utf8');

test('HTML loads versioned CSS and application script', () => {
  assert.match(indexHtml, /href="\.\/styles\.css\?v=1\.0"/);
  assert.match(indexHtml, /src="\.\/app\.js\?v=1\.0"/);
});

test('application script imports the versioned state engine', () => {
  assert.match(appScript, /from '\.\/src\/state\.js\?v=1\.0'/);
});
