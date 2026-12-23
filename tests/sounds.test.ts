import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const folder = 'src/assets/sounds';
const names = new Set(readdirSync(folder).filter((file) => file.endsWith('.mp3')).map((file) => file.replace(/(-\d+)?\.mp3$/, '')));
const code = readFileSync('src/scripts/sounds.ts', 'utf8');
const recipes = [...code.matchAll(/^ {2}(\w+): \[\[(.*?)\], (.*?)(?=^ {2}(?:\w+: \[\[|\/\*)|^\}\);)/gms)]
  .map(([, name, needs, body]) => ({
    name,
    needs: [...needs.matchAll(/'(\w+)'/g)].map((match) => match[1]).sort(),
    plays: [...new Set([...body.matchAll(/clip\('(\w+)'/g)].map((match) => match[1]))].sort(),
  }));

describe('sounds', () => {
  it('finds the recipes', () => expect(recipes.length).toBeGreaterThan(20));

  it.each(recipes)('$name asks for exactly the recordings it plays', ({ needs, plays }) => {
    expect(needs).toEqual(plays);
    needs.forEach((need) => expect(names).toContain(need));
  });

  it('credits every recording', () => {
    const credits = readFileSync(`${folder}/CREDITS.md`, 'utf8');
    names.forEach((name) => expect(credits).toContain(`\`${name}\``));
  });

  it('uses every recording', () => {
    const used = new Set([...recipes.flatMap(({ plays }) => plays), 'fire', 'crickets']);
    expect([...names].filter((name) => !used.has(name))).toEqual([]);
  });
});
