/**
 * Largest-remainder (Hamilton) integer rounding.
 *
 * Given a list of values, returns integer shares that sum to exactly `total`
 * (100 by default). Used for pie/donut breakdown percentages so the slices
 * never add up to 99 or 101.
 *
 * Accepts raw amounts (it converts them to a share of the sum) or already-
 * normalised percentages — both produce integer shares totalling `total`.
 */
export function largestRemainderRound(values: number[], total = 100): number[] {
  const sum = values.reduce((acc, value) => acc + (Number.isFinite(value) ? value : 0), 0);
  const denominator = sum === 0 ? 1 : sum;
  const exact = values.map((value) =>
    ((Number.isFinite(value) ? value : 0) / denominator) * total,
  );
  const floors = exact.map((value) => Math.floor(value));
  let unassigned = total - floors.reduce((acc, value) => acc + value, 0);
  const order = exact
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction);

  const result = [...floors];
  for (let slot = 0; unassigned > 0 && order.length > 0; slot += 1) {
    result[order[slot % order.length].index] += 1;
    unassigned -= 1;
  }
  return result;
}

export const largestRemainder = largestRemainderRound;
export const hamiltonRound = largestRemainderRound;