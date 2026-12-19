const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const context = {window: {}};
vm.createContext(context);
for (const file of ['game/content.js', 'game/world.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context);
}
const {GAME_DATA: data, World, WorldSize} = context.window;
test('content covers all maps, creatures, routes and subjects', () => {
  assert.equal(data.maps.length, 10);
  assert.equal(data.creatures.length, 500);
  assert.equal(data.questions.length, 1000);
  assert.equal(new Set(data.questions.map(q => q.id)).size, 1000);
  for (const subject of ['國語', '數學']) {
    assert.equal(data.questions.filter(q => q.subject === subject).length, 500);
  }
  for (const map of data.maps) assert.equal(data.creatures.filter(c => c.map === map.name).length, 50);
  for (const [i, c] of data.creatures.entries()) {
    assert.equal(c.id, i + 1);
    for (const file of [c.art.sprite, c.art.atlas]) assert.ok(fs.existsSync(path.join(root, file)), file);
    if (c.evolution) assert.ok(data.creatures[c.evolution.next_id - 1]);
  }
  assert.equal(data.creatures.filter(c => c.evolution).length, 20);
});
test('questions have one valid answer and complete pronunciation data', () => {
  for (const q of data.questions) {
    assert.equal(q.options.length, 4, q.id);
    assert.equal(new Set(q.options).size, 4, q.id);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, q.id);
  }
  for (const [word, reading] of Object.entries(data.readings)) {
    assert.equal(reading.length, [...word].length, word);
    assert.ok(reading.every(Boolean), word);
  }
});
test('every map connects its landmarks and encounter areas', () => {
  for (let i = 0; i < 10; i++) {
    const w = new World(i);
    assert.ok(w.canStand(w.player.x, w.player.y));
    for (const o of [...w.buildings.map(b => b.door), w.npc, w.portal]) {
      assert.ok(w.route(o.x, o.y), 'map ' + i + ' landmark ' + JSON.stringify(o));
      for (let step = 0; step < 5000 && w.path.length; step++) w.update(.02, 0, 0);
      assert.equal(w.path.length, 0);
      assert.ok(w.nearby());
    }
    let wild = false;
    for (let y = 1; y < WorldSize.H - 1 && !wild; y++) {
      for (let x = 1; x < WorldSize.W - 1; x++) {
        if (w.tiles[y][x] === 'wild' && w.route(x, y)) { wild = true; break; }
      }
    }
    assert.ok(wild, 'map ' + i + ' needs reachable encounters');
  }
});
