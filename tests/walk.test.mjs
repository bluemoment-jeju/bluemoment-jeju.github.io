import test from "node:test";
import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { floor, ids, nearby, spots, START, walk, walkable } from "../app/tour/world.ts";
import { canTraverse, findPath } from "../app/tour/path.ts";

test("all interaction points lead to their own action and available photos", async () => {
  for (const id of ids) {
    const { scene, stand, photos } = spots[id];
    assert.equal(nearby(scene, stand), id);
    assert.ok(walkable(scene, stand));
    for (const [file] of photos) await access("public/images/" + file + ".jpg");
  }
});

test("the 1F landing offers immediate return and the shop has a separate interaction", () => {
  let guest = START.yard;
  assert.equal(nearby("yard", guest), "upstairs");
  for (let step = 0; step < 60; step++) guest = walk("yard", guest, 5, 0);
  assert.equal(nearby("yard", guest), undefined);
  for (let step = 0; step < 70; step++) guest = walk("yard", guest, 5, 0);
  assert.equal(nearby("yard", guest), "shop");
  assert.ok(!walkable("yard", { x: guest.x, y: 800 }));
  for (let step = 0; step < 130; step++) guest = walk("yard", guest, -5, 0);
  assert.equal(nearby("yard", guest), "upstairs");
});

test("every automatic trip from spawn or another spot stays inside the walkable floor", () => {
  for (const [area, rectangles] of Object.entries(floor)) {
    const targets = ids.filter(id => spots[id].scene === area).map(id => spots[id].stand);
    for (const from of [START[area], ...targets]) {
      for (const to of targets) {
        const route = findPath(from, to, rectangles);
        assert.deepEqual(route.at(-1), to);
        let last = from;
        for (const step of route) {
          assert.ok(canTraverse(last, step, rectangles));
          last = step;
        }
      }
    }
  }
});

test("a walk between suites goes via the corridor, with no exit in the south wall", () => {
  const route = findPath(spots.window.stand, spots.balcony.stand, floor.room);
  assert.ok(route.some(p => p.y >= 540));
  assert.ok(!walkable("room", { x: 836, y: 845 }));
  assert.ok(!walkable("room", { x: 1189, y: 425 }));
  assert.ok(!walkable("room", { x: 482, y: 290 }));
  assert.ok(!walkable("room", { x: 1300, y: 450 }));
});

test("keyboard movement can reach both windows through the entrance gaps", () => {
  function move(point, dx, dy, steps) {
    for (let i = 0; i < steps; i++) {
      const next = walk("room", point, dx, dy);
      assert.ok(walkable("room", next));
      point = next;
    }
    return point;
  }
  let guest = move(START.room, 5, 0, 62);
  guest = move(guest, 0, -5, 47);
  guest = move(guest, 5, 0, 30);
  assert.equal(nearby("room", move(guest, 0, -5, 30)), "window");
  guest = move(START.room, -5, 0, 48);
  guest = move(guest, 0, -5, 46);
  guest = move(guest, -5, 0, 33);
  assert.equal(nearby("room", move(guest, 0, -5, 38)), "balcony");
});
