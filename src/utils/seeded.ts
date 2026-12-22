/** Random numbers from a fixed seed, so hand-drawn scenery looks the same on every build. */
export function seeded(seed: number) {
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const between = (min: number, max: number) => min + random() * (max - min);
  return { random, between };
}
