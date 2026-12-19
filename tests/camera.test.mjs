import assert from "node:assert/strict";
import test from "node:test";
import { cameraOffset, WIDTH as width } from "../app/tour/world.ts";

test("a fitting world stays still at Full HD, 4K and fractional display scales", () => {
  for (const [pixels, height, scale] of [
    [1920, 1080, 1], [3840, 2160, 1], [3840, 2160, 1.5], [1920, 1080, 1.25], [1920, 1080, 1.75],
  ]) {
    const viewport = pixels / scale;
    for (const world of [viewport, 1.54 * height / scale]) {
      for (let x = 0; x <= width; x += 0.25) {
        assert.equal(cameraOffset(x, viewport, world, scale), 0);
      }
    }
  }
});

test("portrait panning starts at 14%, centers at 50% and stops at 86%", () => {
  for (const [fraction, expected] of [
    [0, 0], [0.14, 0], [0.32, -210], [0.5, -420], [0.68, -630], [0.86, -840], [1, -840],
  ]) {
    assert.ok(cameraOffset(width * fraction, 390, 1230, 3) === expected);
  }
});

test("a narrow portrait camera never oscillates or lands between physical pixels", () => {
  const world = 844 * 1.45;
  for (const scale of [1.25, 2.625, 3]) {
    let previous = 0;
    for (let x = 0; x <= width; x += 0.25) {
      const offset = cameraOffset(x, 390, world, scale);
      const pixels = offset * scale;
      assert.ok(offset <= previous);
      assert.equal(cameraOffset(x, 390, world, scale), offset);
      assert.ok(Math.abs(pixels - Math.round(pixels)) < 1e-9);
      const progress = Math.min(1, Math.max(0, (x / width - 0.14) / 0.72));
      assert.ok(Math.abs(pixels - (390 - world) * progress * scale) <= 0.5 + 1e-9);
      previous = offset;
    }
  }
});
