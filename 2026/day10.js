input = document
  .querySelector("pre")
  .firstChild.data.split("\n\n")
  .filter((x) => x)
  .map((x) => x.split("\n").map((x) => x.split("")));

neighbors = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

toS = ([i, j]) => `${i},${j}`;
fromS = (s) => s.split(",").map((x) => parseInt(x, 10));

findBy = (grid, char) =>
  grid
    .flatMap((x, i) => x.map((y, j) => [i, j, y]))
    .filter(([, , y]) => y === char)
    .map(toS);

score = (grid, s) =>
  s
    .map(fromS)
    .map(([i, j]) => grid[i][j])
    .reduce((s, x) => s + x);

heap = (comp) => {
  const queue = [];

  const compare = (i, j) => comp(queue[i], queue[j]);
  const swap = (i, j) => ([queue[i], queue[j]] = [queue[j], queue[i]]);

  const moveUp = () => {
    i = queue.length - 1;
    while (i > 0 && compare(i, (parent = (i - 1) >> 1)) < 0) {
      swap(i, parent);
      i = parent;
    }
  };

  const moveDown = () => {
    i = 0;
    while ((child = 2 * i + 1) < queue.length) {
      if (child + 1 < queue.length && compare(child, child + 1) > 0) child++;

      if (compare(i, child) <= 0) break;

      swap(i, child);
      i = child;
    }
  };

  return {
    add: (x) => {
      queue.push(x);
      moveUp();
    },
    min: () => {
      if (queue.length <= 1) return queue.pop();
      [result, queue[0]] = [queue[0], queue.pop()];
      moveDown();
      return result;
    },
    size: () => queue.length,
  };
};

solve = (grid) => {
  goals = findBy(grid, "S");
  starts = findBy(grid, "@");

  // part 1: find shortest route per robot and mark distances in grid
  frontier = goals;
  dist = 0;
  while (frontier.length) {
    frontier.map(fromS).forEach(([i, j]) => (grid[i][j] = dist));
    dist++;

    frontier = [
      ...new Set(
        frontier
          .map(fromS)
          .flatMap(([i, j]) => neighbors.map(([di, dj]) => [i + di, j + dj]))
          .filter(([i, j]) => [".", "@"].includes(grid[i]?.[j]))
          .map(toS),
      ),
    ];
  }

  // part 2: probably something like A*?
  // add all valid options to a heap and constantly pop the most promising candidate
  h = heap((a, b) => a.remaining - b.remaining || a.dist - b.dist);
  h.add({
    s: starts.join(","),
    dist: 0,
    remaining: score(grid, starts),
    max: Math.max(...starts.map((y) => score(grid, [y]))),
  });

  dist = 0;
  seen = { [starts.join(",")]: 0 };
  best = Infinity;
  while (h.size()) {
    m = h.min();
    // prune the path if it can no longer be optimal
    if (m.dist + m.max > best) continue;

    if (m.remaining === 0) best = m.dist;

    next = neighbors
      .map(([di, dj]) =>
        fromS(m.s)
          .flatMap((_, i, a) => (i % 2 ? [] : [[a[i], a[i + 1]]]))
          .map(([i, j]) =>
            grid[i + di][j + dj] === "#" ? [i, j] : [i + di, j + dj],
          )
          .map(toS),
      )
      .map((x) => ({
        s: x.join(","),
        dist: m.dist + 1,
        remaining: score(grid, x),
        max: Math.max(...x.map((y) => score(grid, [y]))),
      }))
      .filter(({ s, dist }) => seen[s] === undefined || seen[s] > dist);

    for (n of next) {
      h.add(n);
      seen[n.s] = n.dist;
    }
  }

  return [
    starts
      .map(fromS)
      .map(([i, j]) => grid[i][j])
      .reduce((s, x) => s + x),
    best,
  ];
};

input.map(solve).reduce(([px, py], [x, y]) => [px * x, py * y], [1, 1]);
