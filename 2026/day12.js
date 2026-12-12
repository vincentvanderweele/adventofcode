rooms = document
  .querySelector("pre")
  .firstChild.data.split("\n\n\n")
  .map((x) => x.split("\n\n"))
  .map(([x, y, z]) => [
    x[6],
    [y, z].map((x) => x.split("\n").map((x) => x.split(""))),
  ])
  .map(([name, [recursive, mundane]]) => ({ name, recursive, mundane }));

n = rooms[0].mundane.length;

neighbors = [
  [0, -1],
  [-1, 0],
  [1, 0],
  [0, 1],
];
directions = neighbors.map((_, i) => i);
openings = neighbors.map((x) => x.map((x) => [0, (n - 1) / 2, n - 1][x + 1]));
opposite = (x) => directions.length - x - 1;

toKey = ({ i, j, d }) => `${i},${j},${d}`;

solveRoom = (room, stepCost, startDirection) => {
  const dists = {};

  const [i, j] = openings[startDirection];
  let frontier = [{ i, j, d: startDirection, x: 0 }];

  while (frontier.length) {
    const nextFrontier = [];
    for (const current of frontier) {
      const { i, j, d: dIn, x } = current;

      dists[toKey(current)] = x;

      for (const { d: dOut, c } of stepCost[room[i][j]][dIn] ?? []) {
        const [di, dj] = neighbors[dOut];
        const next = { i: i + di, j: j + dj, d: opposite(dOut), x: x + c };
        if (room[next.i]?.[next.j]) {
          nextFrontier.push(next);
        }
      }
    }
    frontier = nextFrontier;
  }

  return directions
    .filter((d) => d !== startDirection)
    .map((dOut) => {
      const [i, j] = openings[dOut];

      const cost = stepCost[room[i][j]][dOut]
        .map(({ d: dIn, c }) => c + dists[toKey({ i, j, d: dIn })])
        .find((x) => x >= 0);

      return cost && { d: dOut, c: cost };
    })
    .filter((x) => x);
};

solveRooms = (rooms, roomType, stepCost) =>
  Object.fromEntries(
    rooms.map((room) => [
      room.name,
      Object.fromEntries(
        directions
          .map((startDirection) => [
            startDirection,
            solveRoom(room[roomType], stepCost, startDirection),
          ])
          .filter((x) => x[1].length),
      ),
    ]),
  );

stepCostBase = {
  ".": Object.fromEntries(
    directions.map((s) => [
      s,
      directions.filter((e) => s !== e).map((e) => ({ d: e, c: 1 })),
    ]),
  ),
  "#": {},
};

nextStepCost = solveRooms(rooms, "mundane", stepCostBase);

for (let k = 0; k < 9; k++) {
  nextStepCost = solveRooms(rooms, "recursive", nextStepCost);
}

nextStepCost.T[0][0].c - 1;
