type GuestProps = {
  facing: "up" | "down" | "left" | "right";
  step: 0 | 1 | 2 | 3;
  blink: boolean;
};

const colors: Record<string, string> = {
  "#": "#261726", B: "#462133", b: "#723127", c: "#a74a22", h: "#f48b38",
  s: "#d5735d", p: "#ffa46e", f: "#ffe0b7", r: "#f78678",
  e: "#301e29", w: "#fffbdd",
  u: "#1d5697", v: "#1479df", a: "#45c3ff", i: "#fff6e1",
  D: "#233452", d: "#485887",
  l: "#8b4530", o: "#d88032", g: "#ffb441", y: "#ffdc75",
};

// One path per ink, with adjacent pixels joined. Build each reusable layer once.
function pixels(rows: string[]) {
  const paths: Record<string, string> = {};
  rows.forEach((row, y) => {
    const runs = /([^.])\1*/g;
    let run;
    while ((run = runs.exec(row))) {
      const ink = run[1];
      paths[ink] = (paths[ink] ?? "") + `M${run.index} ${y}h${run[0].length}v1H${run.index}Z`;
    }
  });
  return Object.entries(paths).map(([ink, d]) => (
    <path key={ink} fill={colors[ink]} d={d} />
  ));
}

const crown = [
  "............###.............",
  ".........###ccc#..##........",
  "......###hhcccc###cc#.......",
  ".....#chhcccccccccccb##.....",
  "....#ccccbbcccccccccccb#....",
  "...#cccbcccccccccbbcccc#....",
  "...#bccchhcccccbbcccccbb#...",
  "..#bcchhhcchccbbbcchhccb#...",
  "..#ccchccccccbbcbccccccbb#..",
  "..#cccchccbbbbbbccbccbbb#...",
  ".#cbccbbbbbbccbbccbcbbbbb#..",
];

const front = [
  ...crown,
  "..#bbbbbBcccbbbcpfbbbbbbb#..",
  "..#bbbBccbbppbbpffppbbbBb#..",
  "..#BbbBpppffffpffffppBbBB#..",
  "...#BbbffeeffffffeeffbbB#...",
  "..#pBbpffewffffffewffpbBp#..",
  "..#pfBpffeeffffffeeffpBfp#..",
  "..#psppffBBffffffBBffppsp#..",
  "...##sprrrffffffffrrrps##...",
  ".....#pfffffbffbfffffp#.....",
  "......##pffffbbffffp##......",
  "........##ppffffff##........",
  "..........########..........",
];

const back = [
  ...crown,
  "..#bbbbbBcccbbbcbbbbbccbb#..",
  "..#bbBbbccbbbbbbbbccbBbbb#..",
  "..#BbbbccbbbbbbccbbbBbbBb#..",
  "...#BbbbbbbbcbbbbbbbbbBB#...",
  "..#pBbbBbbbbbbbBBbbbBbbBp#..",
  "..#pfBBBBbbBbbbbbbbbBBpfp#..",
  "..#ps#BBBbBBbbbbBBbbBB#sp#..",
  "...##BbbBBBbbbBBBBBBBbb##...",
  "....#bbBBBBBBbbBBBBBBBb#....",
  ".....##BBbBBBBBBBBBbb##.....",
  ".......##BBbBBbBBBB##.......",
  ".........##BB#BB###.........",
];

const side = [
  ...crown,
  "..#bbbbbBcccbbbcbccbbfbbb#..",
  "..#bbBbbccbbbcbcbbffppfb#...",
  "..#Bbbbccbbbbbbcbfffffp#....",
  "...#BbbbbbbbBBBBpfffeef#....",
  "...#BbbBbbbb#ppBbfffewf#....",
  "...#BBBBbbB#pffpBfffeeff#...",
  "...#BBBbBBb#pspppfffBBff#...",
  "..#BbbBBBbbb#pppffrrrff#....",
  "..#bbBBBBBBBb##pffffffb#....",
  "...##BBbBBBBBBBpfffffb#.....",
  ".....##BBbBBbBB#ppfff#......",
  ".......##BB#BB########......",
];

const heads = {
  up: pixels(back),
  down: pixels(front),
  right: pixels(side),
};

const blinking = {
  up: heads.up,
  down: pixels([
    ...front.slice(0, 14),
    "...#BbbffffffffffffffbbB#...",
    "..#pBbpffffffffffffffpbBp#..",
    "..#pfBpffeebffffbeeffpBfp#..",
    "..#psppfeffffffffffefppsp#..",
    ...front.slice(18),
  ]),
  right: pixels([
    ...side.slice(0, 14),
    "...#BbbbbbbbBBBBpffffff#....",
    "...#BbbBbbbb#ppBbffffff#....",
    "...#BBBBbbB#pffpBfffeebf#...",
    "...#BBBbBBb#pspppffeffff#...",
    ...side.slice(18),
  ]),
};

const downStand = pixels([
  "......#aogliippiilgoa#......",
  ".....#aagglviiiivlggaa#.....",
  ".....#avlylvaaaavlylva#.....",
  "....#aavlglvaaaavlglvaa#....",
  "....#vviilliiiiiilliivv#....",
  "....#iii#oovvvvvvoo#iii#....",
  "....#upp#uvvvvvvvvu#ppu#....",
  "....#pff#iiiiiiiiii#ffp#....",
  ".....#fp#uvvvvvvvvu#pf#.....",
  "......################......",
  "........#DdDDDDDDdD#........",
  "........#DDD#..#DDD#........",
  "........#ppp#..#ppp#........",
  "........#ccc#..#ccc#........",
  ".......#ggoc#..#cogg#.......",
  ".......#occB#..#Bcco#.......",
  ".......######..######.......",
]);

const downWalk = pixels([
  "......#aogliippiilgoa#......",
  ".....#aagglviiiivlggaa#.....",
  "....#avvlylvaaaavlylvva#....",
  "....#vvvlglvaaaavlglava#....",
  "....#iiillliiiiiillliii#....",
  "....#psp#oovvvvvvoo#pff#....",
  ".....#p#uuvvvvvvvv#pffp#....",
  "......##iiiiiiiiii#pff#.....",
  ".......#uvvvvvvvvvv###......",
  "........############........",
  "........#dddddDdddd#........",
  "........#DdDDDDDDDD#........",
  "........#DDDD#.#ppp#........",
  "........#pppp#.#ccc#........",
  ".......#ccccc#.#goc#........",
  ".......#ggggc#.#ccb#........",
  ".......#ccccb#.#####........",
  ".......#######..............",
]);

const upStand = pixels([
  "......#ao##########oa#......",
  ".....#aa#yggggggggg#aa#.....",
  ".....#av#ggggggggoo#va#.....",
  "....#aav#ggooiiooog#vaa#....",
  "....#vvu#oooooooooo#uvv#....",
  "....#iii#olllgglllo#iii#....",
  "....#upp#oggggggggo#ppu#....",
  "....#pff#ogoooooogo#ffp#....",
  ".....#fp#oooooooooo#pf#.....",
  "......################......",
  "........#ddDDDDDDdd#........",
  "........#DDD#..#DDD#........",
  "........#ppp#..#ppp#........",
  "........#ccc#..#ccc#........",
  "........#oco#..#oco#........",
  "........#bbB#..#Bbb#........",
  "........#####..#####........",
]);

const upWalk = pixels([
  "......#ao##########oa#......",
  ".....#aa#yggggggggg#aa#.....",
  "....#aav#ggggggggoo#vaa#....",
  "....#avv#ggooiiooog#vvv#....",
  "....#vvi#oooooooooo#iii#....",
  "....#iii#olllgglllo#spp#....",
  "....#ppp#oggggggggo#pp#.....",
  "....#pff#ogoooooogo###......",
  ".....#fp#oooooooooo#........",
  "......##############........",
  "........#DDDDDDDDDD#........",
  "........#ddDDDDDDdd#........",
  "........#ppp#.#DDDD#........",
  "........#ccc#.#pppp#........",
  "........#oco#.#cccc#........",
  "........#bbB#.#occo#........",
  "........#####.#bBBb#........",
  "..............######........",
]);

const rightStand = pixels([
  "......#ggog#goivvvuv#.......",
  ".....#ggooo#golvaaav#.......",
  ".....#ggooo#aaagoaav#.......",
  ".....#ogool#aavllvaav#......",
  ".....#ogool#aavu#iiii#......",
  ".....#lblol#iiiu#vvvv#......",
  ".....#ogoob#uppp#vvvu#......",
  ".....#ogoob#pfff#iii#.......",
  "......#oooob#fp#vvvu#.......",
  ".......#############........",
  "..........#DDdddDd#.........",
  "..........#DDDDDD#..........",
  "...........#fpppp#..........",
  "...........#ccccc#..........",
  "...........#occggg#.........",
  "...........#bboocco#........",
  "...........#########........",
]);

const rightForward = pixels([
  "......#ggog#goivvvuv#.......",
  ".....#ggooo#golvaaav#.......",
  ".....#ggooo#aavllvaa#.......",
  ".....#ogoo#aavalavvva#......",
  ".....#ogo#aaviilliiii#......",
  ".....#lbl#viipp#vvvvv#......",
  ".....#og#ppiip#vvvvvu#......",
  ".....#og#pffp#iiiiii#.......",
  "......#oo#pp#vvvvvvu#.......",
  ".......#############........",
  "........#DDDDddddddD#.......",
  "......##pDDD#DDddddd#.......",
  ".....#ocpDD#.#DDDDDD#.......",
  ".....#occp#...#ppppp#.......",
  ".....#bbo#....#ccccc##......",
  "......#ob#.....#occggg#.....",
  ".......##......#bboocco#....",
  "...............#########....",
]);

const rightBack = pixels([
  "......#ggog#goivvvuv#.......",
  ".....#ggooo#golvaaav#.......",
  ".....#ggooo#aaagoaav#.......",
  ".....#ogool#vaavlvaav#......",
  ".....#ogool#uvaaviivi#......",
  ".....#lbloll#uiiippfv#......",
  ".....#ogoobuu#ippffpf#......",
  ".....#ogoobiiv##pffp#.......",
  "......#oooobvvvv###u#.......",
  ".......#############........",
  ".........#DdddddDDD#........",
  ".......##pdddddDDDDD#.......",
  "......#ogpDDDD#DDDDD#.......",
  "......#oocpp##.#sppps#......",
  "......#bbco#...#bbcbb##.....",
  ".......#ob#.....#bccoco#....",
  "........##......#Bbbbccb#...",
  "................#########...",
]);

const poses = {
  down: [downStand, downWalk, downStand, downWalk],
  up: [upStand, upWalk, upStand, upWalk],
  right: [rightStand, rightForward, rightStand, rightBack],
};

const mirrored = "translate(28 0) scale(-1 1)";

export function Guest({ facing, step, blink }: GuestProps) {
  const view = facing === "left" ? "right" : facing;
  const rise = step % 2;
  // Front and back swap the leading leg without reversing the fringe.
  const swapLegs = view !== "right" && step === 3;

  return (
    <svg
      aria-hidden="true"
      width="100%"
      height="100%"
      viewBox="0 0 28 40"
      shapeRendering="crispEdges"
      style={{ display: "block" }}
    >
      <g transform={facing === "left" ? mirrored : undefined}>
        <g transform={`translate(0 ${23 - rise})`}>
          <g transform={swapLegs ? mirrored : undefined}>{poses[view][step]}</g>
        </g>
        <g transform={`translate(0 ${1 - rise})`}>
          {(blink ? blinking : heads)[view]}
        </g>
      </g>
    </svg>
  );
}
