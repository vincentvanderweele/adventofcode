input = document.querySelector("pre").firstChild.data.split("\n")[0].split("");

index = Object.fromEntries("roygbv".split("").map((x, i) => [x, i]));
dist = (x, y) => ((index[y] - index[x] - 1 + 6) % 6) + 1;

solve = (ar) =>
  ar.reduce(({ s, p }, x) => ({ s: s + dist(p, x), p: x }), { s: 0, p: "r" }).s;

a = solve(input);

order = (x) => (index[x] - 1 + 6) % 6;
b = solve(input.sort((a, b) => order(b) - order(a)));

[a, b];
