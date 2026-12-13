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

// this order is chosen so that opposite below works
neighbors = [
  [0, -1],
  [-1, 0],
  [1, 0],
  [0, 1],
];
opposite = (x) => directions.length - x - 1;
directions = neighbors.map((_, i) => i);
openings = neighbors.map((x) => x.map((x) => ((x + 1) * (n - 1)) / 2));

solveRoom = (room, stepCost, startDirection) => {
  const dists = {};

  const [i, j] = openings[startDirection];
  let frontier = [{ i, j, d: startDirection, pathCost: 0 }];

  // floodfill the room
  while (frontier.length) {
    const nextFrontier = [];
    for (const { i, j, d: dIn, pathCost } of frontier) {
      const char = room[i]?.[j];

      if (!char) {
        // store path costs one step outside the room too
        (dists[i] ??= {})[j] = pathCost;
        continue;
      }

      const outgoing = Object.entries(stepCost[char][dIn] ?? {});
      // this is ignoring the case that a room connects left-top and bottom-right
      // (or similar) but my input has none of those anyway
      if (outgoing.length) (dists[i] ??= {})[j] = pathCost;

      for (const [dOut, cost] of outgoing) {
        const [di, dj] = neighbors[dOut];
        nextFrontier.push({
          i: i + di,
          j: j + dj,
          d: opposite(dOut),
          pathCost: pathCost + cost,
        });
      }
    }
    frontier = nextFrontier;
  }

  // gather paths lenghts to other exists
  const result = {};
  for (const dOut of directions) {
    if (dOut === startDirection) continue;

    const [i, j] = openings[dOut];
    const [di, dj] = neighbors[dOut];

    const cost = dists[i + di]?.[j + dj];

    if (cost) result[dOut] = cost;
  }
  return result;
};

solveRooms = (rooms, roomType, stepCost) =>
  Object.fromEntries(
    rooms.map((room) => [
      room.name,
      Object.fromEntries(
        directions.map((startDirection) => [
          startDirection,
          solveRoom(room[roomType], stepCost, startDirection),
        ]),
      ),
    ]),
  );

stepCostBase = {
  ".": Object.fromEntries(
    directions.map((s) => [
      s,
      Object.fromEntries(directions.filter((e) => s !== e).map((e) => [e, 1])),
    ]),
  ),
  "#": {},
};

nextStepCost = solveRooms(rooms, "mundane", stepCostBase);

for (let k = 0; k < 9; k++) {
  nextStepCost = solveRooms(rooms, "recursive", nextStepCost);
}

nextStepCost.T[0][opposite(0)] - 1;
