input = document
  .querySelector("pre")
  .firstChild.data.split("\n")
  .filter((x) => x);

solve = (comp) =>
  Object.entries(
    input.reduce((cs, x) => {
      cs[x] = (cs[x] ?? 0) + 1;
      return cs;
    }, {}),
  )
    .sort(([, x], [, y]) => comp(x, y))
    .slice(0, 3)
    .reduce((p, [x]) => p * x, 1);

[solve((a, b) => b - a), solve((a, b) => a - b)];
