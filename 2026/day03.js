input = document
  .querySelector("pre")
  .firstChild.data.split("\n")
  .filter((x) => x)
  .map((x) => x.split(""))
  .flatMap((a, y) => a.map((v, x) => ({ v, x, y })))
  .filter(({ v }) => v === "#");

trees = new Set(input.map(({ x, y }) => `${x},${y}`));

solve = (isSquare) =>
  input
    .flatMap(({ x: x0, y: y0 }) =>
      input.map(({ x: x1, y: y1 }) => (isSquare({ x0, y0, x1, y1 }) ? 1 : 0)),
    )
    .reduce((s, x) => s + x);

a = solve(
  ({ x0, y0, x1, y1 }) =>
    x1 > x0 &&
    y1 > y0 &&
    x1 - x0 === y1 - y0 &&
    trees.has(`${x0},${y1}`) &&
    trees.has(`${x1},${y0}`),
);

b = solve(
  ({ x0, y0, x1, y1 }) =>
    x1 > x0 &&
    y1 >= y0 &&
    trees.has(`${x1 + y0 - y1},${y1 + x1 - x0}`) &&
    trees.has(`${x0 + y0 - y1},${y0 + x1 - x0}`),
);

[a, b];
