[seed, start, length] = document
  .querySelector("pre")
  .firstChild.data.split("\n")
  .filter((x) => x)
  .map((x) => x.split(" ").at(-1))
  .map((x) => {
    y = parseInt(x, 10);
    return isNaN(y) ? x : y;
  });

getLetter = (n) => {
  if (n < seed.length) return seed[n];

  let x = 1;
  while ((x * (x + 1)) / 2 < n - seed.length + 1) x++;

  const next = x + (x * (x + 1)) / 2 + seed.length - n - 2;

  return getLetter(next);
};

solve = (start) =>
  [...new Array(length)]
    .map((_, i) => start + i - 1)
    .map(getLetter)
    .join("");

[solve(start), solve(start + 100000000000000)];
