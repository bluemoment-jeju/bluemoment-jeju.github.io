import assert from "node:assert/strict";
import test from "node:test";
import { findPath } from "../app/tour/path.ts";
import { floor, ids, nearby, spots, START, WIDTH } from "../app/tour/world.ts";

const photos = id => spots[id].photos.map(([file]) => file);
const owners = file => ids.filter(id => photos(id).includes(file));

test("room photos appear only at the corresponding feature", () => {
  assert.deepEqual(owners("amenity-terrace"), ["terrace"]);
  for (const [id, file] of Object.entries({
    sofa: "room202-03", bedroom: "room202-05",
    comfort201: "amenity-comfort", kitchen201: "room201-03",
  })) {
    assert.deepEqual(photos(id), [file], id);
    assert.deepEqual(owners(file), [id], file);
  }
});

test("bathroom photos and bathroom interactions stay together", () => {
  const bathroom = new Set(["amenity-bath", "amenity-dental", "amenity-dryer"]);
  for (const id of ids) {
    const isBath = id === "bath" || id === "bath202";
    if (isBath) assert.ok(photos(id).length, id);
    for (const file of photos(id)) assert.equal(bathroom.has(file), isBath, id + " " + file);
  }
});

test("201 has distinct reachable interactions by the sink and sofa", () => {
  for (const id of ["kitchen201", "comfort201"]) {
    const { scene, stand, marker } = spots[id];
    assert.equal(scene, "room");
    assert.ok(stand.x > WIDTH / 2 && marker[0] > WIDTH / 2);
    if (id === "kitchen201") assert.ok(stand.x < 1130 && marker[0] < 1130);
    else assert.ok(stand.x > 1340 && stand.y >= 350 && stand.y <= 430);
    assert.deepEqual(findPath(START.room, stand, floor.room).at(-1), stand);
    assert.equal(nearby(scene, stand), id);
    const matches = ids.filter(key => {
      const [l, t, r, b] = spots[key].zone;
      return spots[key].scene === scene && stand.x >= l && stand.x <= r && stand.y >= t && stand.y <= b;
    });
    assert.deepEqual(matches, [id]);
  }
});
