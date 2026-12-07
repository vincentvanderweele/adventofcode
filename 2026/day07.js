input = document
  .querySelector("pre")
  .firstChild.data.split("\n")
  .filter((x) => x)
  .map((s) => {
    if (s.includes("is at")) {
      [id, _is, _at, cs] = s.split(" ");
      [x, y] = cs.split(",").map((x) => parseInt(x, 10));
      return { id, type: "location", x, y, s };
    }

    if (s.includes("between")) {
      [id, _is, _between, a, _and, b] = s.split(" ");
      return { id, type: "between", ids: [a, b], s };
    }

    [id, _is, ds, _from, other] = s.split(" ");
    [dx, dy] = ds.split(",").map((x) => parseInt(x, 10));
    return { id, type: "from", other, dx, dy, s };
  });

add = ({ x: x1, y: y1 }, { x: x2, y: y2 }) => ({ x: x1 + x2, y: y1 + y2 });
between = ({ x: x1, y: y1 }, { x: x2, y: y2 }) => ({
  x: (x1 + x2) / 2,
  y: (y1 + y2) / 2,
});
double = ({ x: x1, y: y1 }, { x: x2, y: y2 }) => ({
  x: 2 * x2 - x1,
  y: 2 * y2 - y1,
});

simple = input.reduce((m, x) => ({ ...m, [x.id]: x }), {});
solve1 = (id) => {
  const x = simple[id];

  switch (x.type) {
    case "location":
      return { x: x.x, y: x.y };
    case "from":
      return add(solve1(x.other), { x: x.dx, y: x.dy });
    case "between":
      return between(...x.ids.map(solve1));
  }
};
shovel = solve1("SHOVEL");
a = `${shovel.x},${shovel.y}`;

inputById = input.reduce((m, rule) => {
  ids = [rule.id, ...(rule.ids ?? []), ...(rule.other ? [rule.other] : [])];
  for (id of ids) {
    (m[id] ??= []).push(rule);
  }
  return m;
});

// Find all inputs that have different names, e.g.
// - A is between B and C
// - D is between B and C
// becomes
// - A is same as D
//
// and
// - A is between B and C
// - A is between D and C
// becomes
// - B is same as D
doubles = input
  .filter((x) => x.type === "between")
  .flatMap(({ id, ids }) =>
    [
      { type: "between", id, target: ids },
      { type: "double", id: ids[0], target: [id, ids[1]] },
      { type: "double", id: ids[1], target: [id, ids[0]] },
    ].map(({ type, id, target }) => ({
      type,
      id,
      target: target.toSorted().join(","),
    })),
  )
  .flatMap(({ type, id, target }, _, a) => {
    same = a.find((x) => x.type === type && x.target === target && x.id !== id);
    return same ? [{ type: "same", id, other: same.id }] : [];
  });

// Combine diamonds:
// - A between B and D
// - D between E and F
// - E x1,y1 from B
// - F x2,y2 from F
// becomes
// - A (x1+x2,y1+y2)/2 from D
diamonds = input
  .filter((x) => x.type === "between")
  .flatMap((x, _, a) => {
    from = inputById[x.ids[0]].filter((x) => x.type === "from");
    to = inputById[x.ids[1]].filter((x) => x.type === "from");

    return from.flatMap((y) => to.map((z) => ({ x, y, z })));
  })
  .flatMap(({ x, y, z }) => {
    yOther = [y.id, y.other].find((xx) => !x.ids.includes(xx));
    zOther = [z.id, z.other].find((xx) => !x.ids.includes(xx));

    q = inputById[yOther].find(
      (r) =>
        r.type === "between" &&
        r.ids.includes(yOther) &&
        r.ids.includes(zOther),
    );
    return q ? [{ x, y, z, q }] : [];
  })
  .map(({ x, y, z, q }) => {
    [dyx, dyy] = x.ids.includes(y.id) ? [y.dx, y.dy] : [-y.dx, -y.dy];
    [dzx, dzy] = x.ids.includes(z.id) ? [z.dx, z.dy] : [-z.dx, -z.dy];

    return {
      type: "from",
      id: x.id,
      other: q.id,
      dx: (dyx + dzx) / 2,
      dy: (dyy + dzy) / 2,
    };
  });

rules = [...input, ...doubles, ...diamonds];

known = new Map();
previous = -1;
while (known.size > previous) {
  previous = known.size;

  for (rule of rules) {
    switch (rule.type) {
      case "location":
        known.set(rule.id, { x: rule.x, y: rule.y });
        break;
      case "from": {
        for ({ id, other, dx, dy } of [
          rule,
          { id: rule.other, other: rule.id, dx: -rule.dx, dy: -rule.dy },
        ]) {
          if (!known.has(id) && known.has(other)) {
            known.set(id, add(known.get(other), { x: dx, y: dy }));
          }
        }

        break;
      }
      case "between": {
        if (!known.has(rule.id) && rule.ids.every((id) => known.has(id))) {
          known.set(
            rule.id,
            between(known.get(rule.ids[0]), known.get(rule.ids[1])),
          );
          break;
        }

        for ({ id, ids } of [
          { id: rule.ids[0], ids: [rule.ids[1], rule.id] },
          { id: rule.ids[1], ids: [rule.ids[0], rule.id] },
        ]) {
          if (!known.has(id) && ids.every((id) => known.has(id))) {
            known.set(id, double(...ids.map((id) => known.get(id))));
          }
        }

        break;
      }
      case "same": {
        if (!known.has(rule.id) && known.has(rule.other)) {
          known.set(rule.id, known.get(rule.other));
        }
        break;
      }
    }
  }
}

X = known.get("X");
b = `${X.x},${X.y}`;

[a, b];