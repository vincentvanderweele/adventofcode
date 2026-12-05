ops = document
  .querySelector("pre")
  .firstChild.data.split("\n")[0]
  .split(" ")
  .map((x) => x.slice(1, -1))
  .map((x) => {
    if (x.length === 1) return (y) => y * 10 + parseInt(x, 10);
    if (x.startsWith("*")) return (y) => y * parseInt(x[1], 10);
    if (x.startsWith("/")) return (y) => Math.floor(y / parseInt(x[1], 10));
    if (x.includes("->"))
      return (y) => parseInt(`${y}`.replaceAll(x[0], x[3]), 10);
    if (x === "oct") return (x) => parseInt(x.toString(8), 10);
    if (x === "bksp") return (x) => Math.floor(x / 10);
  });

solve = (maxRounds) => {
  current = new Set([0]);
  i = 0;
  while (true) {
    next = new Set(
      ops.flatMap((op) =>
        [...current].map((x) => {
          y = op(x);
          return y < 10000 ? y : x;
        }),
      ),
    );
    if (++i === maxRounds || next.intersection(current).size === next.size)
      break;
    current = next;
  }
  return [...next].reduce((s, x) => s + x);
};

[solve(3), solve(Number.POSITIVE_INFINITY)];
