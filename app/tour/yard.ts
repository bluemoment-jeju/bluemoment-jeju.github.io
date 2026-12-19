// Small ramps for basalt, stucco, the timber pavilion, shopfront, grass and sea.
const colors = [
  0x16182e, 0x282840, 0x3e4056, 0x575b71, 0x77798a, 0x9b9ba5, 0xc0c0c9, 0xdbe1ea, 0xffffff,
  0x493441, 0x705052, 0x96716a, 0xb69484, 0xd3b7a7, 0xe3cdbc, 0xf5e4d4, 0xfff5e6,
  0x341d26, 0x5c301f, 0x8c4921, 0xb46729, 0xd88c35, 0xf4b345, 0xffd26a, 0xffed9a, 0xfff9ca,
  0xa3754c, 0xc89761, 0xeabc7a, 0xffda99, 0xffedbf, 0x932641, 0xda3945, 0xff604d, 0xff9973,
  0x123535, 0x135037, 0x236a32, 0x41852b, 0x68a821, 0x96c923, 0xb5dd23, 0xd3ed3b, 0xf4fa78,
  0x4a561f, 0x797a25, 0x989a2a, 0xbdbc42, 0xded758, 0xffed43, 0x49b444, 0x83d358,
  0x162d56, 0x224977, 0x3b6799, 0x588ec0, 0x81b5e3, 0xacd9f9, 0xdbf4ff,
  0x124bb7, 0x086de0, 0x058cf6, 0x25acff, 0x53ceff, 0x8ceaff, 0xc8fdff,
  0x145772, 0x0d849f, 0x0fb6d5, 0x0edbeb, 0x55f9fc, 0x5463cf, 0x9099ff,
].map(hex => [hex >> 16, hex >> 8 & 255, hex & 255]);

// Cache the nearest shade for each 5-bit RGB sample across stair trips.
const shades = new Uint8Array(32 ** 3);
function shade(r: number, g: number, b: number) {
  const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
  if (!shades[key]) {
    const red = (r & 248) + 4, green = (g & 248) + 4, blue = (b & 248) + 4;
    let best = Infinity;
    for (let i = 0; i < colors.length; i++) {
      const [x, y, z] = colors[i];
      const distance = 3 * (red - x) ** 2 + 4 * (green - y) ** 2 + 2 * (blue - z) ** 2;
      if (distance < best) {
        best = distance;
        shades[key] = i + 1;
      }
    }
  }
  return colors[shades[key] - 1];
}

export function drawYard(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, width, height);
  const frame = ctx.getImageData(0, 0, width, height);
  const pixels = frame.data;
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = shade(pixels[i], pixels[i + 1], pixels[i + 2]);
    pixels[i] = r;
    pixels[i + 1] = g;
    pixels[i + 2] = b;
  }
  ctx.putImageData(frame, 0, 0);
}
