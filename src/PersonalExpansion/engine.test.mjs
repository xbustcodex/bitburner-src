import { test } from "node:test";
import assert from "node:assert/strict";
import { initialCampaign, missions, solve, buy, train, contest, repair, restoreCampaign, eligible, unlocked, strength, rivalStrength } from "./engine.ts";
test("fresh campaign and invalid persisted data", () => {
  assert.deepEqual(restoreCampaign({ version: 99 }), initialCampaign());
  assert.deepEqual(restoreCampaign(initialCampaign()), initialCampaign());
});
test("locked missions and repeated rewards are rejected", () => {
  const s = initialCampaign();
  assert.equal(solve(s, missions[4].id, missions[4].answer), s);
  const won = solve(s, missions[0].id, missions[0].answer);
  assert.equal(won.credits, s.credits + missions[0].reward);
  assert.equal(solve(won, missions[0].id, missions[0].answer), won);
});
test("incorrect choice reduces integrity without awarding credits", () => {
  const s = initialCampaign();
  const wrong = solve(s, missions[0].id, 0);
  assert.equal(wrong.credits, s.credits);
  assert.ok(wrong.integrity < s.integrity);
  assert.equal(repair(wrong).integrity, 100);
});
test("shop enforces credits and levels", () => {
  const s = initialCampaign();
  const upgraded = buy(s, "Compute");
  assert.equal(upgraded.levels.Compute, 2);
  assert.equal(upgraded.credits, 115);
  assert.equal(buy(upgraded, "Compute"), upgraded);
  assert.equal(train(s).agent, 2);
});
test("territory campaign is completable and sectors unlock in order", () => {
  let s = initialCampaign();
  assert.equal(contest(s, 0), s);
  for (let sector = 0; sector < 6; sector++) {
    assert.ok(unlocked(s, sector));
    for (const m of missions.filter(m => m.sector === sector)) s = solve(s, m.id, m.answer);
    assert.ok(eligible(s, sector));
    while (strength(s) < rivalStrength(sector)) {
      const next = train(s);
      assert.notEqual(next, s);
      s = next;
    }
    s = contest(s, sector);
    assert.ok(s.captured.includes(sector));
    assert.equal(contest(s, sector), s);
  }
  assert.equal(s.wins, 6);
  assert.equal(s.completed.length, 24);
  assert.deepEqual(restoreCampaign(s), s);
});
