input = document
  .querySelector("pre")
  .firstChild.data.split("\n")
  .filter((x) => x);

solve = (code) => {
  for (length = 1; length <= code.length; length++) {
    seen = {};
    for (i = 0; i < code.length; i++) {
      if (code[i] === "?") continue;
      seen[i % length] ??= code[i];
      if (seen[i % length] !== code[i]) break;
    }
    if (i === code.length) return length;
  }
};

a = input.map(solve).reduce((s, x) => s + x);

b = solve(input.join(""));

[a, b];
