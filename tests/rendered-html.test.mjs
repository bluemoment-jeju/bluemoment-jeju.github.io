import assert from "node:assert/strict";
import test from "node:test";

async function render(path = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost" + path, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("the pixel tour offers booking, both rooms and a visible return to the homepage", async () => {
  const response = await render("/tour");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /블루모먼트 펜션 투어/);
  assert.match(html, /pixel-room\.png/);
  assert.match(html, /pixel-yard\.png/);
  assert.match(html, /<canvas[^>]*width="432"[^>]*height="243"/);
  assert.match(html, /201호 창밖 보기/);
  assert.match(html, /202호 거실/);
  assert.match(html, /1766550967\/room/);
  assert.match(html, /201호 주방/);
  assert.match(html, /201호 행거와 제습기/);
  assert.match(html, /href="\/"[^>]*aria-label="홈페이지로"/);
});

test("the homepage keeps its original content and links to the tour", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /두 개의 푸른 방/);
  assert.match(html, /월령1길 30-1/);
  assert.match(html, /tour-guest\.svg/);
  assert.equal(html.match(/href="\/tour\/?"/g)?.length, 2);
  assert.match(html, /analytics\.js/);
  assert.match(html, /privacy\.html/);
});
