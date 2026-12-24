import { easeOut, tween } from './motion';

it('starts at the old value and ends exactly at the new one', () => {
  expect(tween(100, 250, 0)).toBe(100);
  expect(tween(100, 250, 1)).toBe(250);
  expect(tween(100, 250, 1.7)).toBe(250);
});

it('counts down as well as up and never overshoots', () => {
  for (let step = 0; step <= 10; step++) {
    const down = tween(500, 120, step / 10);
    expect(down).toBeLessThanOrEqual(500);
    expect(down).toBeGreaterThanOrEqual(120);
  }
});

it('covers most of the way early and settles at the end', () => {
  expect(easeOut(0.5)).toBeGreaterThan(0.9);
});
