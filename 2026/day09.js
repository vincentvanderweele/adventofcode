input = document
  .querySelector("pre")
  .firstChild.data.split("\n")
  .filter((x) => x)
  .map((x) => x.split(""));

connections = {
  "|": [
    [-1, 0],
    [1, 0],
  ],
  "-": [
    [0, -1],
    [0, 1],
  ],
  F: [
    [0, 1],
    [1, 0],
  ],
  7: [
    [0, -1],
    [1, 0],
  ],
  L: [
    [-1, 0],
    [0, 1],
  ],
  J: [
    [-1, 0],
    [0, -1],
  ],
};

reverseConnections = Object.fromEntries(
  Object.entries(connections).map(([k, v]) => [v.flat().join(","), k]),
);

// these are in lexicographic order, so we can sort them later and match reverseConnections
neighbors = [
  [-1, 0],
  [0, -1],
  [0, 1],
  [1, 0],
];

scores = {
  "|": 2,
  "-": 3,
  F: 5,
  7: 7,
  L: 11,
  J: 13,
};

step = (grid) => {
  grid = grid.map((x) => [...x]);

  do {
    changed = 0;

    for (i = 0; i < grid.length; i++) {
      for (j = 0; j < grid[i].length; j++) {
        if (grid[i][j] !== ".") continue;

        links = neighbors
          .map(([di, dj]) => [grid[i + di]?.[j + dj], -di, -dj, di, dj])
          .filter(([char, di, dj]) => {
            if (!char || char === "#") return false;
            if (char === ".") return true;

            return connections[char].find(([x, y]) => di === x && dj === y);
          });

        links = links.length > 2 ? links.filter(([n]) => n !== ".") : links;

        if (links.length !== 2) continue;

        grid[i][j] =
          reverseConnections[links.flatMap((x) => x.slice(-2)).join(",")];
        changed++;
      }
    }
  } while (changed > 0);

  return grid;
};

score = (grid) => {
  result = 0;
  for (i = 0; i < grid.length; i++) {
    for (j = 0; j < grid[i].length; j++) {
      result += (scores[grid[i][j]] ?? 0) * (1 + i + 1000 * j);
    }
  }
  return result;
};

a = score(step(input));

findCycles = (grid) => {
  target =
    grid.length * grid[0].length -
    grid.map((x) => x.filter((x) => x === "#").length).reduce((s, x) => s + x);

  seen = new Set();

  findCycle = (si, sj) => {
    let [i, j, di, dj, pi, pj, l] = [si, sj, -1, -1, -1, -1, 0];

    do {
      seen.add(`${i},${j}`);
      [di, dj] = connections[grid[i][j]].find(
        ([di, dj]) => !(i + di === pi && j + dj === pj),
      );
      [i, j, pi, pj] = [i + di, j + dj, i, j];
      l++;
    } while (grid[i][j] !== "." && !(i === si && j === sj));

    return i === si && j === sj ? l : undefined;
  };

  for (let i = 0; i < grid.length; i++) {
    for (let j = 0; j < grid[0].length; j++) {
      if (!connections[grid[i][j]] || seen.has(`${i},${j}`)) continue;

      length = findCycle(i, j);
      if (length) return length === target ? "done" : "invalid";
    }
  }
  return "incomplete";
};

findFirstOpenSpot = (grid) => {
  for (i = 0; i < grid.length; i++) {
    for (j = 0; j < grid[i].length; j++) {
      if (grid[i][j] === ".") {
        return [i, j];
      }
    }
  }
};

findAllOptions = (grid, i, j) => {
  const must = neighbors.filter(([di, dj]) => {
    const other = grid[i + di]?.[j + dj];
    if (!other || !connections[other]) return false;
    return connections[other].some(([odi, odj]) => odi === -di && odj === -dj);
  });

  if (must.length > 2) return [];
  if (must.length === 2) return [reverseConnections[must.flat().join(",")]];

  const may = neighbors.filter(([di, dj]) => grid[i + di]?.[j + dj] === ".");

  if (must.length === 0)
    return may
      .flatMap((x, i) =>
        may.map((y, j) => (i < j ? [[...x, ...y].join(",")] : [])),
      )
      .map((x) => reverseConnections[x]);

  // must.length === 1
  return may
    .map((x) =>
      [x, must[0]]
        .map((x) => x.join(","))
        .toSorted()
        .join(","),
    )
    .map((x) => reverseConnections[x]);
};

solve = (grid) => {
  const g = step(grid);

  const cycle = findCycles(g);

  switch (cycle) {
    case "done":
      return g;
    case "invalid":
      return undefined;
    case "incomplete": {
      const [i, j] = findFirstOpenSpot(g);
      const options = findAllOptions(g, i, j);

      for (const option of options) {
        const updated = g.map((x, ii) =>
          i === ii ? x.map((y, jj) => (j === jj ? option : y)) : x,
        );

        const result = solve(updated);
        if (result) return result;
      }
      return undefined;
    }
  }
};

b = score(solve(input));

[a, b];
