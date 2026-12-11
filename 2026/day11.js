rules = document
  .querySelector("pre")
  .firstChild.data.split("\n")
  .filter((x) => x)
  .map((x) => x.slice(6).split(" if "))
  .map(([o, c]) => {
    const isPlus = o.includes("+");
    const v = parseInt(isPlus ? o.slice(6) : o.slice(0, -6), 10);
    const op = isPlus ? (x) => x + v : (x) => v - x;
    if (!c) return { op, isPlus };

    const isSmaller = c.includes("<");
    const compareTo = parseInt(c.slice(6), 10);
    const compare = isSmaller ? (x) => x < compareTo : (x) => x > compareTo;
    return { op, isPlus, compare, compareTo, isSmaller };
  });

a = rules.reduce(
  (x, { op, compare }) => (compare && !compare(x) ? x : op(x)),
  2026,
);

apply = ({ op, isPlus }, { min, max, count }) =>
  isPlus
    ? { min: op(min), max: op(max), count }
    : { min: op(max), max: op(min), count };

mergeRanges = (ranges) => {
  const events = ranges
    .flatMap(({ min, max, count }) => [
      { x: min, diff: count },
      { x: max + 1, diff: -count },
    ])
		// sort by location, then ends before starts
    .sort((a, b) => a.x - b.x || b.diff - a.diff);

  const result = [];
  let currentStart = undefined;
  let currentCount = 0;
  for ({ x, diff } of events) {
    if (currentStart && x > currentStart)
      result.push({ min: currentStart, max: x - 1, count: currentCount });

    currentCount += diff;
    currentStart = currentCount > 0 ? x : undefined;
  }
  return result;
};

b = rules
  .reduce(
    (ranges, rule) => {
      const applyRule = (range) => apply(rule, range);

      if (!rule.compare) return ranges.map(applyRule);

      return mergeRanges(
        ranges.flatMap((range) => {
          const { min, max, count } = range;
          const { isSmaller, compareTo, compare } = rule;

          if (compare(min) === compare(max))
            return [compare(min) ? applyRule(range) : range];

          return isSmaller
            ? [
                applyRule({ min, max: compareTo - 1, count }),
                { min: compareTo, max, count },
              ]
            : [
                { min, max: compareTo, count },
                applyRule({ min: compareTo + 1, max, count }),
              ];
        }),
      );
    },
    [{ min: -Infinity, max: Infinity, count: 1 }],
  )
  .find(({ min, max }) => min <= 2026 && max >= 2026).count;

[a, b];
