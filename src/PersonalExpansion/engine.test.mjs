import { test } from "node:test";
import assert from "node:assert/strict";
import * as e from "./engine.ts";
const fresh=()=>e.initialCampaign(1000);
function finish(s,i){for(const m of e.missions.filter(m=>m.sector===i))s=e.solve(s,m.id,m.answer);return s;}
test("catalog has 120 distinct encounter IDs, 54 hardware components, 24 tools, 10 skills",()=>{
  assert.equal(e.missions.length,120);assert.equal(new Set(e.missions.map(m=>m.id)).size,120);
  assert.equal(e.hardware.length,54);assert.equal(e.tools.length,24);assert.equal(e.skillNames.length,10);
  for(const m of e.missions){assert.ok(m.options[m.answer]);assert.equal(new Set(m.options).size,m.options.length);}
});
test("invalid saves rejected and version one migrated",()=>{
  assert.equal(e.parseCampaign({version:99}),null);
  const s=fresh();assert.deepEqual(e.restoreCampaign(s,1000),s);
  const v1={version:1,credits:300,reputation:20,completed:[],captured:[],levels:s.levels,agent:3,integrity:90,wins:0};
  const migrated=e.parseCampaign(v1,1000);assert.equal(migrated.version,2);assert.equal(migrated.credits,300);
  assert.equal(e.parseCampaign({...s,ownedTools:[999]},1000),null);
  assert.equal(e.importCampaign("bad"),null);
  assert.deepEqual(e.importCampaign(e.exportCampaign(s),1000),s);
});
test("rewards cannot repeat; locked missions rejected; wrong answer damages integrity",()=>{
  const s=fresh(),m=e.missions[0];
  assert.equal(e.solve(s,e.missions[10].id,0),s);
  const correct=e.solve(s,m.id,m.answer);assert.ok(correct.credits>s.credits);assert.equal(e.solve(correct,m.id,m.answer),correct);
  const wrong=e.solve(s,m.id,1);assert.equal(wrong.credits,s.credits);assert.ok(wrong.integrity<s.integrity);assert.equal(e.repair(wrong).integrity,100);
});
test("purchases have affordability, skill and level limits",()=>{
  const s=fresh();assert.equal(e.buy(s,"Compute").levels.Compute,2);
  assert.equal(e.purchaseTool(s,0),s);
  let t=e.learn(s,"Analysis");assert.equal(t.skills.Analysis,2);
  t=e.purchaseTool(t,0);assert.deepEqual(t.ownedTools,[0]);assert.equal(e.purchaseTool(t,0),t);
  assert.equal(e.train(s).agent,2);
});
test("all twelve territories are reachable with normal earned rewards",()=>{
  let s=fresh();
  for(let i=0;i<12;i++){
    assert.ok(e.unlocked(s,i));s=finish(s,i);assert.ok(e.eligible(s,i));
    while(e.strength(s)<e.rivalStrength(i)){
      const t=s.agent<20?e.train(s):e.buy(s,"Compute");assert.notEqual(t,s,"must afford progression");s=t;
    }
    s=e.contest(s,i);assert.ok(s.captured.includes(i));assert.equal(e.contest(s,i),s);
  }
  assert.equal(s.wins,12);assert.equal(s.completed.length,120);assert.deepEqual(e.parseCampaign(s,1000),s);
});
test("offline income capped and cannot repeat at same time",()=>{
  let s=e.contest(finish(fresh(),0),0);const rate=e.incomePerMinute(s);let t=e.accrue(s,1000+24*60*60000);
  assert.equal(t.credits,s.credits+480*rate);assert.equal(e.accrue(t,t.lastTick),t);
});
test("arena battle executes legal actions and can win with upgraded agent",()=>{
  let s=finish(fresh(),0);s=e.chooseRole(s,"Tactician");s=e.train(s);s=e.train(s);s=e.train(s);s=e.startDuel(s,0);assert.ok(s.duel);
  for(let i=0;i<50&&s.duel;i++)s=e.duelTurn(s,s.duel.energy>=2?"strike":"focus");
  assert.ok(s.captured.includes(0));assert.equal(s.duel,null);
});
test("emergency recovery avoids unaffordable repairs and other controls validate",()=>{
  const s={...fresh(),credits:0,integrity:0};assert.equal(e.emergencyRecovery(s).integrity,20);
  assert.equal(e.setAllocation(s,-1),s);assert.equal(e.chooseFaction(s,"Harbor Union"),s);
  assert.equal(e.chooseRole(s,"Guardian").role,"Guardian");
});
test("kernel computation matches fallback",()=>{
  const s=fresh(),base=e.strength(s);e.setSimulationKernel(e.baseStrength);assert.equal(e.strength(s),base);e.setSimulationKernel(null);
});
