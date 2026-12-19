export type Scene = "room" | "yard";
export type Direction = "left" | "up" | "right" | "down";
export type Point = { x: number; y: number };
type Rect = [left: number, top: number, right: number, bottom: number];

export const WIDTH = 1672;
export const HEIGHT = 941;

// Only pan the part of the map outside the viewport. Snap once in device
// pixels so a moving camera never resamples the pixel art between pixels.
export function cameraOffset(playerX: number, viewportWidth: number, worldWidth: number, pixelRatio: number) {
  const overflow = worldWidth - viewportWidth;
  if (overflow <= 0) return 0;
  const progress = Math.max(0, Math.min(1, (playerX / WIDTH - 0.14) / 0.72));
  const pixels = Math.round(overflow * progress * pixelRatio);
  return pixels === 0 ? 0 : -pixels / pixelRatio;
}

export const START = { room: { x: 836, y: 615 }, yard: { x: 731, y: 625 } };
export const scenes = { room: "2층 객실", yard: "1층 마당" };
export const booking = "https://m.place.naver.com/accommodation/1766550967/room";
export const locationLink = "https://map.naver.com/p/entry/place/1766550967";

type Spot = {
  scene: Scene;
  name: string;
  marker: [number, number];
  stand: Point;
  face: Direction;
  zone: Rect;
  title: string;
  description: string;
  photos: [file: string, caption: string][];
};

const locations = {
  window: {
    scene: "room", name: "201호 창밖 보기", marker: [1285, 210],
    stand: { x: 1284, y: 301 }, face: "up", zone: [1190, 250, 1345, 350],
    title: "201호 · 오각형 창 너머",
    description: "지붕을 따라 뾰족하게 솟은 창이 201호의 상징이에요. 아침에는 침대에 누운 채로 월령리 바다를 바라볼 수 있어요.",
    photos: [["room201-01", "오각형 통창"]],
  },
  bed: {
    scene: "room", name: "201호 침대", marker: [1301, 427],
    stand: { x: 1295, y: 381 }, face: "down", zone: [1214, 351, 1364, 400],
    title: "201호 · 바다를 향한 침대",
    description: "높은 박공지붕 아래 침대와 주방이 한 공간에 있어요. 기준 2인, 최대 4인이 머물 수 있는 원룸형 객실이에요.",
    photos: [["room201-02", "201호 침대"]],
  },
  comfort201: {
    scene: "room", name: "201호 행거와 제습기", marker: [1447, 426],
    stand: { x: 1396, y: 405 }, face: "right", zone: [1365, 345, 1410, 433],
    title: "201호 · 행거와 제습기",
    description: "소파 옆에는 긴 옷을 걸 수 있는 행거와 제습기가 있어요.",
    photos: [["amenity-comfort", "행거와 제습기"]],
  },
  kitchen201: {
    scene: "room", name: "201호 주방", marker: [989, 288],
    stand: { x: 1052, y: 305 }, face: "left", zone: [1020, 265, 1108, 344],
    title: "201호 · 주방",
    description: "발코니 옆 주방에 냉장고와 전자레인지, 싱크대가 있어요.",
    photos: [["room201-03", "201호 주방"]],
  },
  bath: {
    scene: "room", name: "201호 욕실", marker: [1025, 449],
    stand: { x: 1043, y: 421 }, face: "down", zone: [952, 345, 1080, 500],
    title: "201호 · 욕실",
    description: "샴푸와 컨디셔너, 바디워시를 준비했어요. 칫솔과 치약은 인원에 맞게, 수건은 한 분당 하루 두 장씩 드려요.",
    photos: [["amenity-bath", "욕실"]],
  },
  terrace: {
    scene: "room", name: "201호 발코니", marker: [1055, 129],
    stand: { x: 1052, y: 225 }, face: "up", zone: [1000, 186, 1110, 264],
    title: "201호 · 발코니",
    description: "아침에는 둥근 테이블에 커피를 올려두고 월령리 바다를 바라보세요. 유리창이 바닷바람을 막아 줘요.",
    photos: [["amenity-terrace", "창가 테이블"]],
  },
  balcony: {
    scene: "room", name: "202호 창밖 보기", marker: [396, 143],
    stand: { x: 405, y: 213 }, face: "up", zone: [335, 150, 478, 241],
    title: "202호 · 발코니의 저녁",
    description: "해가 질 때쯤이면 거실과 다이닝 공간까지 주황빛이 길게 들어와요. 창가에 앉아 해가 수평선 아래로 사라지는 순간을 지켜보세요.",
    photos: [["moment-sunset", "월령리의 노을"]],
  },
  dining: {
    scene: "room", name: "202호 다이닝", marker: [675, 209],
    stand: { x: 653, y: 357 }, face: "up", zone: [522, 170, 762, 385],
    title: "202호 · 바다가 보이는 식탁",
    description: "거실과 식탁 사이에 가벽이 있어 식사 공간이 아늑해요. 창 너머 바다를 보면서 여유롭게 아침을 즐겨 보세요.",
    photos: [["room202-01", "바다가 보이는 식탁"]],
  },
  sofa: {
    scene: "room", name: "202호 거실", marker: [225, 236],
    stand: { x: 305, y: 281 }, face: "left", zone: [253, 195, 381, 351],
    title: "202호 · 바다 앞 거실",
    description: "거실과 식탁, 침실이 분리되어 있어 여럿이 함께 쉬기 좋아요. 기준 2인, 최대 6인이 머물 수 있어요.",
    photos: [["room202-03", "소파와 창가"]],
  },
  bedroom: {
    scene: "room", name: "202호 침실", marker: [297, 437],
    stand: { x: 378, y: 443 }, face: "left", zone: [250, 365, 452, 494],
    title: "202호 · 독립 침실",
    description: "거실에서 조금 떨어진 침실은 먼저 잠자리에 들고 싶을 때 편안하게 쉴 수 있는 공간이에요.",
    photos: [["room202-05", "침실"]],
  },
  kitchen: {
    scene: "room", name: "202호 주방", marker: [886, 273],
    stand: { x: 816, y: 302 }, face: "right", zone: [763, 156, 937, 341],
    title: "202호 · 주방",
    description: "매일 세척한 커피머신과 전기포트, 식기와 조리도구를 준비해 두었어요. 창가에서 따뜻한 커피 한 잔 어때요?",
    photos: [["room202-04", "202호 주방"]],
  },
  bath202: {
    scene: "room", name: "202호 욕실", marker: [855, 449],
    stand: { x: 842, y: 421 }, face: "down", zone: [782, 345, 922, 500],
    title: "202호 · 샤워 공간",
    description: "세면대와 변기 옆에 유리로 분리된 샤워 공간이 있어요. 수건과 드라이어, 목욕 용품도 준비해 두었어요.",
    photos: [["amenity-bath", "욕실"]],
  },
  desk: {
    scene: "room", name: "여행 노트 쓰기", marker: [1230, 743],
    stand: { x: 1119, y: 799 }, face: "right", zone: [1022, 744, 1400, 835],
    title: "나의 여행 노트", description: "오늘의 바다를 한 줄로 남겨 보세요.",
    photos: [],
  },
  stairs: {
    scene: "room", name: "1층 내려가기", marker: [531, 711],
    stand: { x: 617, y: 717 }, face: "left", zone: [580, 684, 676, 767],
    title: "1층으로 내려가기", description: "", photos: [],
  },
  shore: {
    scene: "yard", name: "해변 바라보기", marker: [488, 332],
    stand: { x: 473, y: 497 }, face: "up", zone: [393, 425, 600, 552],
    title: "펜션 앞 작은 해변",
    description: "잔디밭 끝에 서면 검은 현무암 사이로 하얀 모래사장이 보여요. 바다 건너편까지 시원하게 트인 풍경을 감상해 보세요.",
    photos: [["moment-seaside-lawn", "작은 해변과 잔디밭"]],
  },
  pavilion: {
    scene: "yard", name: "정자에서 쉬기", marker: [219, 293],
    stand: { x: 291, y: 497 }, face: "up", zone: [0, 410, 392, 556],
    title: "바닷바람이 드는 정자",
    description: "파도 소리를 들으며 잠시 쉬어 가세요. 월령리 바다와 잔디밭 사이에 작은 정자가 있어요.",
    photos: [["moment-seaside-lawn", "잔디밭 옆 정자"]],
  },
  trail: {
    scene: "yard", name: "산책로 찾기", marker: [144, 503],
    stand: { x: 292, y: 600 }, face: "left", zone: [0, 557, 416, 710],
    title: "월령리 선인장 산책로",
    description: "바다를 따라 걷다 보면 검은 돌담 사이로 손바닥처럼 넓적한 선인장이 보여요. 사진을 넘기면 산책 지도가 나와요.",
    photos: [["moment-cactus-trail", "선인장 자생지"], ["wolryeong-illustrated-map", "월령리 산책 지도"]],
  },
  upstairs: {
    scene: "yard", name: "2층 올라가기", marker: [742, 436],
    stand: { x: 731, y: 625 }, face: "up", zone: [606, 550, 886, 686],
    title: "2층으로 올라가기", description: "", photos: [],
  },
  shop: {
    scene: "yard", name: "편의점 들르기", marker: [1422, 414],
    stand: { x: 1380, y: 607 }, face: "up", zone: [1200, 500, 1672, 682],
    title: "1층 무인편의점 달시",
    description: "24시간 열려 있는 달시에서 간식과 음료를 골라 보세요. 직접 끓인 라면을 바다 앞 테이블에서 먹을 수도 있어요.",
    photos: [["dalsi-06", "바다 앞 라면 한 끼"], ["dalsi-03", "편의점 내부"], ["dalsi-05", "라면 조리기"], ["dalsi-01", "펜션과 달시 입구"]],
  },
} satisfies Record<string, Spot>;

export type SpotId = keyof typeof locations;
export const spots: Record<SpotId, Spot> = locations;
export const ids = Object.keys(spots) as SpotId[];

// Coordinates are in the original 1672 × 941 artwork. Rectangles describe
// the walkable area at shoe level. Keep the two suites separated by the
// party wall, with access only from the shared corridor.
export const floor: Record<Scene, Rect[]> = {
  room: [
    // Corridor, landing, stairs and host desk. No outdoor door on 2F.
    [357, 549, 1450, 573], [445, 553, 1394, 649], [361, 640, 1450, 648],
    [724, 627, 946, 760], [785, 748, 888, 818],
    [605, 699, 790, 761], [605, 745, 690, 817],
    [879, 744, 1073, 765], [981, 747, 1073, 823], [1050, 782, 1135, 822],
    // 202 · vestibule, bedroom, living room and dining on either side of the partition.
    [568, 479, 624, 570], [422, 357, 756, 493], [370, 427, 447, 457],
    [364, 392, 385, 475], [415, 318, 462, 389], [279, 188, 450, 346],
    [295, 317, 459, 348], [512, 337, 845, 374], [517, 188, 599, 361],
    [764, 207, 838, 367], [516, 184, 811, 199], [827, 344, 851, 429], [805, 402, 902, 439],
    // 201 · window alcove between TV and sofa, bed, bath and balcony.
    [1134, 461, 1169, 570], [1126, 371, 1168, 493], [1031, 243, 1129, 377],
    [1040, 206, 1070, 269], [1031, 360, 1054, 431], [979, 404, 1074, 437],
    [1100, 374, 1400, 387], [1190, 288, 1398, 384], [1384, 367, 1408, 428],
  ],
  yard: [[248, 476, 557, 630], [268, 582, 1414, 646], [418, 618, 1221, 713], [500, 685, 1070, 745]],
};

function contains({ x, y }: Point, [l, t, r, b]: Rect) {
  return x >= l && x <= r && y >= t && y <= b;
}

export function nearby(scene: Scene, pos: Point) {
  return ids.find(id => spots[id].scene === scene && contains(pos, spots[id].zone));
}

export function walkable(scene: Scene, pos: Point) {
  return floor[scene].some(rect => contains(pos, rect));
}

export function walk(scene: Scene, pos: Point, dx: number, dy: number) {
  const x = walkable(scene, { x: pos.x + dx, y: pos.y }) ? pos.x + dx : pos.x;
  const y = walkable(scene, { x, y: pos.y + dy }) ? pos.y + dy : pos.y;
  if (x !== pos.x || y !== pos.y || (dx === 0) === (dy === 0)) return { x, y };

  // Ease a straight keypress into a nearby doorway. The short lateral
  // slide and the next forward step must both stay entirely on the floor.
  for (let i = 1; i <= 29; i++) {
    for (const sign of [-1, 1]) {
      const offset = sign * i;
      const side = dx ? { x, y: y + offset } : { x: x + offset, y };
      if (walkable(scene, side) && walkable(scene, { x: side.x + dx, y: side.y + dy })) {
        const shift = sign * Math.min(i, Math.abs(dx || dy));
        const step = dx ? { x, y: y + shift } : { x: x + shift, y };
        if (walkable(scene, step)) return step;
      }
    }
  }
  return { x, y };
}
