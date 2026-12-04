/* Hand-drawn 16x16 pixel sprites, stored as text so they're easy to edit.
   Legend:  . empty   # outline/eyes   w cream   b tan   a accent   g green   r red   y yellow
   Rendered as inline SVG <rect> runs, so they stay crisp at any size. */
(function () {
  const COLORS = {
    "#": "#1a140d",
    w: "#f4ead6",
    b: "#c79a5b",
    a: "var(--accent)",
    g: "#7fd48a",
    r: "#e0654f",
    y: "#f6d04d",
  };

  const S = {
    puppy: [
      "................",
      "..####....####..",
      ".#bbbb####bbbb#.",
      ".#bbb#wwww#bbb#.",
      ".#bb#wwwwww#bb#.",
      ".#bb#w#ww#w#bb#.",
      "..##.#wwww#.##..",
      "....#ww##ww#....",
      "....#wwwwww#....",
      ".....#waaw#.....",
      ".....######.....",
      "....#wwwwww#....",
      "...#wwwwwwww#...",
      "...#ww#ww#ww#...",
      "...####..####...",
      "................",
    ],
    kestrel: [
      "................",
      "......####......",
      ".....#bbbb#.....",
      "....#bbw#bb#....",
      "..a##bbbbbbb#...",
      ".aaa#bbbbbbbb#..",
      "..a.#wbbbbbbbb#.",
      ".....#wwbbbbbb#.",
      ".....#wwwbbbbb#.",
      "......#wwwbbb#..",
      ".......#bbbb#...",
      "........####a...",
      ".......#a#.#a...",
      ".......##..##...",
      "................",
      "................",
    ],
    beacon: [
      ".......aa.......",
      "......aaaa......",
      "..yy.########.yy",
      "..y..#yyyyyy#..y",
      "......######....",
      ".......#ww#.....",
      ".......#rr#.....",
      "......#wwww#....",
      "......#rrrr#....",
      "......#wwww#....",
      ".....#rrrrrr#...",
      ".....#wwwwww#...",
      "....#rrrrrrrr#..",
      "....#wwwwwwww#..",
      "...##########...",
      "................",
    ],
    octopus: [
      "................",
      "....########....",
      "...#bbbbbbbb#...",
      "..#bbbbbbbbbb#..",
      "..#bbwwbbwwbb#..",
      "..#bbw#bbw#bb#..",
      "..#bbbbbbbbbb#..",
      "..#bbbbbbbbbb#..",
      "...#b#bbbb#b#...",
      "..#b#b#bb#b#b#..",
      "..#b#.#bb#.#b#..",
      ".#b#..#bb#..#b#.",
      ".##....##....##.",
      "................",
      "................",
      "................",
    ],
    bun: [
      "...##....##.....",
      "..#ww#..#ww#....",
      "..#wa#..#aw#....",
      "..#ww#..#ww#....",
      "..#ww####ww#....",
      "...#wwwwww#.....",
      "..#ww#ww#ww#....",
      "..#wwwwwwww#....",
      "..#www##www#....",
      "...#waaaaw#.....",
      "....######......",
      "...#wwwwww#.....",
      "..#wwwwwwww#....",
      "..#ww####ww#....",
      "...##....##.....",
      "................",
    ],
    deskpost: [
      "................",
      "................",
      "..############..",
      "..#wwwwwwwwww#..",
      "..#w#wwwwww#w#..",
      "..#ww#wwww#ww#..",
      "..#www#ww#www#..",
      "..#wwww##wwww#..",
      "..#wwwwwwwwww#..",
      "..#wwwwwwwwww#..",
      "..############..",
      "..........r.....",
      "..........r.....",
      "..........rrr...",
      "................",
      "................",
    ],
    imagehub: [
      "................",
      "................",
      ".##############.",
      ".#bbbbbbbbbbbb#.",
      ".#bbbbbbyybbbb#.",
      ".#bbbbbbyybbbb#.",
      ".#bbbbbbbbbbbb#.",
      ".#bbbb#bbbbbbb#.",
      ".#bbb###bb#bbb#.",
      ".#bb########bb#.",
      ".#b#########bb#.",
      ".#gggggggggggg#.",
      ".##############.",
      "................",
      "................",
      "................",
    ],
    octopushub: null, // alias of octopus, below
    monkey: [
      "................",
      "....########....",
      "...#bbbbbbbb#...",
      ".###bbbbbbbb###.",
      "#bb#bwwwwwwb#bb#",
      "#bb#wwwwwwww#bb#",
      "#bb#w#wwww#w#bb#",
      ".###wwwwwwww###.",
      "...#wwwwwwww#...",
      "...#ww####ww#...",
      "....#wwwwww#....",
      ".....######.....",
      "................",
      "................",
      "................",
      "................",
    ],
    banana: [
      "................",
      "................",
      "..........#y....",
      ".........#yy#...",
      "........#yyy#...",
      ".......#yyyy#...",
      "......#yyyyy#...",
      ".....#yyyyyy#...",
      "...##yyyyyy#....",
      "..#yyyyyy##.....",
      "...######.......",
      "................",
      "................",
      "................",
      "................",
      "................",
    ],
    heart: [
      "................",
      "................",
      "...###...###....",
      "..#rrr#.#rrr#...",
      ".#rrrrr#rrrrr#..",
      ".#rrrrrrrrrrr#..",
      ".#rrrrrrrrrrr#..",
      "..#rrrrrrrrr#...",
      "...#rrrrrrr#....",
      "....#rrrrr#.....",
      ".....#rrr#......",
      "......#r#.......",
      ".......#........",
      "................",
      "................",
      "................",
    ],
  };
  S.octopushub = S.octopus;

  function svg(name, size, label) {
    const rows = S[name] || S.monkey;
    let rects = "";
    rows.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        const c = row[x];
        if (c === ".") { x++; continue; }
        let n = 1;
        while (row[x + n] === c) n++;
        rects += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${COLORS[c] || "#000"}"/>`;
        x += n;
      }
    });
    const a11y = label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`;
    return `<svg class="sprite" viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges" ${a11y}>${rects}</svg>`;
  }

  /* Tiny helper for the shared icon sprite (icons.svg). */
  const base = document.currentScript && document.currentScript.dataset.base || "";
  function ico(name, cls) {
    return `<svg class="ico ${cls || ""}" aria-hidden="true"><use href="${base}icons.svg#i-${name}"/></svg>`;
  }

  window.PX = { svg, ico, base, names: Object.keys(S) };

  /* Fill any static placeholders: <span data-sprite="puppy" data-size="32"></span> and <i data-ico="mail"></i> */
  function hydrate(scope) {
    (scope || document).querySelectorAll("[data-sprite]").forEach((el) => {
      el.innerHTML = svg(el.dataset.sprite, +el.dataset.size || 32, el.dataset.label);
    });
    (scope || document).querySelectorAll("[data-ico]").forEach((el) => {
      el.outerHTML = ico(el.dataset.ico, el.className);
    });
  }
  window.PX.hydrate = hydrate;
  hydrate();
})();
