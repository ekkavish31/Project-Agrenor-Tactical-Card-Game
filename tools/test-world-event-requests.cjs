/* v98.1482 · WE4/WE5: importing world-event requests never promotes a proposal (js/world-event-requests.js) and the repo file is valid */
const assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const W = require('../js/world-event-requests.js');
const cur = { schemaVersion: 1, requests: [{ id: 'a', status: 'accepted', lore: 'pending', event: 'A', needs: [{ key: 'k', words: ['x'] }] }, { id: 'b', status: 'proposed', lore: 'ok', event: 'B', needs: [{ key: 'k', words: ['y'] }] }] };
const snap = JSON.stringify(cur);
const r = W.merge(cur, { requests: [
  { id: 'a', status: 'rejected', lore: 'ok', event: 'A2', needs: [{ key: 'k', words: ['x'] }] },
  { id: 'b', status: 'accepted', lore: 'pending', event: 'B', needs: [{ key: 'k', words: ['y'] }] },
  { id: 'c', status: 'accepted', lore: 'ok', event: 'C', needs: [{ key: 'k', words: ['z'] }] },
  { id: 'd', status: 'proposed', needs: [] }, { needs: [{ key: 'k', words: [] }] }] });
const by = id => r.doc.requests.find(x => x.id === id);
assert.equal(JSON.stringify(cur), snap, 'merge never changes its input');
assert.equal(by('a').status, 'accepted', 'an import cannot change the status of a request already in the file');
assert.equal(by('a').lore, 'pending', 'lore never gets looser through an import'); assert.equal(by('a').event, 'A2');
assert.equal(by('b').status, 'proposed'); assert.equal(by('b').lore, 'pending', 'lore may get stricter');
assert.equal(by('c').status, 'proposed', 'a new request always comes in as proposed'); assert.deepEqual(r.demoted, ['c']);
assert.deepEqual(r.added, ['c']); assert.deepEqual(r.changed.sort(), ['a', 'b']); assert.equal(r.skipped.length, 2);
assert.equal(W.setStatus(r.doc, 'c', 'accepted').requests.find(x => x.id === 'c').status, 'accepted', 'the creator decides the status');
/* the repo file itself */
const file = JSON.parse(fs.readFileSync(path.join(__dirname, '..', W.PATH), 'utf8'));
for (const q of file.requests) { assert.equal(W.check(q), '', 'request ' + q.id + ' is valid'); assert.ok(W.STATUS.includes(q.status), q.id + ' status'); assert.ok(W.LORE.includes(q.lore), q.id + ' lore') }
assert.equal(W.merge(file, file).changed.length, 0, 'importing the same file changes nothing (round trip)');
console.log('world-event-requests: ok (' + file.requests.length + ' requests in the repo file)');
