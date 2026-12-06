import { describe, expect, test } from "bun:test";
import en from "./messages/en";
import lo from "./messages/lo";

type MessageTree = { [key: string]: string | MessageTree };

function flatten(tree: MessageTree, prefix = ""): Map<string, string> {
  return Object.entries(tree).reduce((acc, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    const entries = typeof value === "string" ? [[path, value] as const] : [...flatten(value, path)];
    return new Map([...acc, ...entries]);
  }, new Map<string, string>());
}

/** ICU argument names used in a message, e.g. "{count, plural, ...}" -> ["count"]. */
function argumentNames(message: string): string[] {
  const names = [...message.matchAll(/\{\s*([A-Za-z_][\w]*)\s*[,}]/g)].map((m) => m[1]);
  return [...new Set(names)].sort();
}

const enFlat = flatten(en as MessageTree);
const loFlat = flatten(lo as MessageTree);

describe("translation catalogs", () => {
  test("Lao has exactly the same keys as English", () => {
    const missingInLao = [...enFlat.keys()].filter((key) => !loFlat.has(key));
    const extraInLao = [...loFlat.keys()].filter((key) => !enFlat.has(key));
    expect({ missingInLao, extraInLao }).toEqual({ missingInLao: [], extraInLao: [] });
  });

  test("no message is empty", () => {
    const empty = [...enFlat, ...loFlat]
      .filter(([, value]) => value.trim() === "")
      .map(([key]) => key);
    expect(empty).toEqual([]);
  });

  test("Lao messages use the same placeholders as English", () => {
    const mismatched = [...enFlat]
      .filter(([key]) => loFlat.has(key))
      .filter(([key, value]) => argumentNames(value).join() !== argumentNames(loFlat.get(key)!).join())
      .map(([key]) => key);
    expect(mismatched).toEqual([]);
  });
});
