input = document
  .querySelector("pre")
  .firstChild.data.split("\n")
  .filter((x) => x)
  .map((x) => x.split("-"))
  .flatMap(([x, y]) =>
    y.split(",").flatMap((y) => [
      [x, y],
      [y, x],
    ]),
  );

neighbors = input.reduce((m, [x, y]) => {
  (m[x] ??= []).push(y);
  return m;
}, {});

row = [Object.entries(neighbors).find(([, y]) => y.length === 2)[0]];
do {
  row.push(
    neighbors[row.at(-1)].find(
      (x) => !row.includes(x) && neighbors[x].length < 4,
    ),
  );
} while (neighbors[row.at(-1)].length > 2);

grid = [row];
for (i = 1; i < grid[0].length; i++) {
  grid.push([]);
  for (j = 0; j < grid[0].length; j++) {
    grid[i].push(
      neighbors[grid[i - 1][j]].find(
        (x) => !grid[i - 1].includes(x) && !grid[i - 2]?.includes(x),
      ),
    );
  }
}

a = grid[(grid.length - 1) / 2][(grid.length - 1) / 2];

b = grid
  .flatMap((r, y) => r.map((v, x) => [v, x, y]))
  .filter(([x]) => x === "2026")
  .map(([, x, y]) => `${60 - x},${y + 26}`)[0];

[a, b];
