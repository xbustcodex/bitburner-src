// Original personal expansion. All entities are fictional and local to the game.
export const sectors = ["Glass Harbor", "Cinder Relay", "Copper District", "North Vault", "Mirage Yard", "Eclipse Station"] as const;
export const upgrades = ["Compute", "Memory", "Cooling", "Shield", "Training", "Logistics"] as const;
export type Upgrade = (typeof upgrades)[number];
export type MissionKind = "audit" | "repair" | "decode" | "escort";
export interface Mission {
  id: string;
  sector: number;
  kind: MissionKind;
  name: string;
  objective: string;
  options: readonly string[];
  answer: number;
  reward: number;
}
const templates: ReadonlyArray<Omit<Mission, "id" | "sector" | "reward">> = [
  { kind: "audit", name: "Cross-check", objective: "Two fictional transaction records disagree. Which evidence should you trust first?", options: ["The larger number", "The verified audit record", "The newest rumor"], answer: 1 },
  { kind: "repair", name: "Power balance", objective: "An imaginary relay has 8 power units and needs 3 for cooling. How many remain for compute?", options: ["5", "11", "3"], answer: 0 },
  { kind: "decode", name: "Signal pattern", objective: "Complete the synthetic sequence: 2, 6, 12, 20, ...", options: ["24", "28", "30"], answer: 2 },
  { kind: "escort", name: "Safe passage", objective: "Your fictional courier has three routes. One is verified clear, one unknown, one already damaged.", options: ["Unknown", "Verified clear", "Damaged"], answer: 1 },
];
export const missions: Mission[] = sectors.flatMap((_, sector) => templates.map((template, index) => ({
  ...template, id: `s${sector}-m${index}`, sector, reward: 60 + sector * 25 + index * 10,
})));
export interface Campaign {
  version: 1;
  credits: number;
  reputation: number;
  completed: string[];
  captured: number[];
  levels: Record<Upgrade, number>;
  agent: number;
  integrity: number;
  wins: number;
}
export function initialCampaign(): Campaign {
  return { version: 1, credits: 180, reputation: 0, completed: [], captured: [], levels: { Compute: 1, Memory: 1, Cooling: 1, Shield: 1, Training: 1, Logistics: 1 }, agent: 1, integrity: 100, wins: 0 };
}
const whole = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= min && value <= max;
export function restoreCampaign(value: unknown): Campaign {
  if (!value || typeof value !== "object") return initialCampaign();
  const s = value as Campaign;
  if (s.version !== 1 || !whole(s.credits, 0, 100000000) || !whole(s.reputation, 0, 1000000) ||
    !whole(s.agent, 1, 20) || !whole(s.integrity, 0, 100) || !whole(s.wins, 0, sectors.length) ||
    !s.levels || !upgrades.every(k => whole(s.levels[k], 1, 10)) ||
    !Array.isArray(s.completed) || !s.completed.every(id => missions.some(m => m.id === id)) ||
    !Array.isArray(s.captured) || !s.captured.every(i => whole(i, 0, sectors.length - 1)) ||
    new Set(s.completed).size !== s.completed.length || new Set(s.captured).size !== s.captured.length) return initialCampaign();
  return s;
}
export const unlocked = (s: Campaign, sector: number): boolean => sector === 0 || s.captured.includes(sector - 1);
export const upgradeCost = (s: Campaign, key: Upgrade): number => 65 * s.levels[key];
export function buy(s: Campaign, key: Upgrade): Campaign {
  const cost = upgradeCost(s, key);
  if (s.levels[key] >= 10 || s.credits < cost) return s;
  return { ...s, credits: s.credits - cost, levels: { ...s.levels, [key]: s.levels[key] + 1 } };
}
export function solve(s: Campaign, id: string, answer: number): Campaign {
  const m = missions.find(candidate => candidate.id === id);
  if (!m || !unlocked(s, m.sector) || s.completed.includes(id) || !whole(answer, 0, m.options.length - 1)) return s;
  if (answer !== m.answer) return { ...s, integrity: Math.max(0, s.integrity - Math.max(1, 8 - s.levels.Shield)) };
  return { ...s, credits: s.credits + m.reward, reputation: s.reputation + 5, completed: [...s.completed, id] };
}
export const trainCost = (s: Campaign) => 60 * s.agent;
export function train(s: Campaign): Campaign {
  const cost = trainCost(s);
  if (s.agent >= 20 || s.credits < cost) return s;
  return { ...s, credits: s.credits - cost, agent: Math.min(20, s.agent + (s.levels.Training >= 4 ? 2 : 1)) };
}
export const strength = (s: Campaign) => s.agent * 4 + s.levels.Compute * 3 + s.levels.Memory * 2 + s.levels.Cooling + s.levels.Logistics;
export const rivalStrength = (sector: number) => 10 + sector * 9;
export const eligible = (s: Campaign, sector: number) => whole(sector, 0, sectors.length - 1) && unlocked(s, sector) &&
  !s.captured.includes(sector) && missions.filter(m => m.sector === sector).every(m => s.completed.includes(m.id));
export function contest(s: Campaign, sector: number): Campaign {
  if (!eligible(s, sector) || s.integrity < 20) return s;
  if (strength(s) < rivalStrength(sector)) return { ...s, integrity: Math.max(0, s.integrity - Math.max(1, 18 - s.levels.Shield)) };
  return { ...s, captured: [...s.captured, sector], credits: s.credits + 150 + sector * 70, wins: s.wins + 1, reputation: s.reputation + 20 };
}
export function repair(s: Campaign): Campaign {
  if (s.integrity >= 100 || s.credits < 25) return s;
  return { ...s, credits: s.credits - 25, integrity: Math.min(100, s.integrity + 30) };
}
