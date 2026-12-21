import {test} from "node:test";
import assert from "node:assert/strict";
import {createArena,makeServer} from "./frontier-arena-server.mjs";
test("private rooms enforce tokens and seat count",()=>{
  const arena=createArena();const a=arena.create(),b=arena.join(a.state.code);
  assert.throws(()=>arena.join(a.state.code));assert.throws(()=>arena.state(a.state.code,"bad"));
  assert.equal(arena.state(a.state.code,b.token).seat,2);
});
test("simultaneous actions hidden and replay rejected",()=>{
  const arena=createArena(),a=arena.create(),b=arena.join(a.state.code),code=a.state.code;
  let s=arena.act(code,a.token,1,"strike");assert.equal(s.players[0].submitted,true);
  assert.equal(arena.state(code,b.token).players[0].action,null);
  assert.throws(()=>arena.act(code,a.token,1,"strike"));
  s=arena.act(code,b.token,1,"guard");assert.equal(s.turn,2);assert.equal(s.players[1].hp,93);
  assert.throws(()=>arena.act(code,a.token,1,"strike"));
});
test("energy limit and deterministic match result",()=>{
  const arena=createArena(),a=arena.create(),b=arena.join(a.state.code),code=a.state.code;
  let s=a.state;for(let i=0;i<50&&s.winner===null;i++){const me=arena.state(code,a.token);arena.act(code,a.token,me.turn,me.players[0].energy>=2?"strike":"focus");s=arena.act(code,b.token,me.turn,"focus");}
  assert.equal(s.winner,1);assert.throws(()=>arena.act(code,a.token,s.turn,"focus"));
});
test("room expiry and capacity",()=>{
  let now=0;const arena=createArena({now:()=>now,roomLimit:1}),a=arena.create();assert.throws(()=>arena.create());now=3600001;assert.throws(()=>arena.state(a.state.code,a.token));assert.ok(arena.create());
});
test("loopback HTTP serves original UI and validates CORS",async()=>{
  const server=makeServer();await new Promise(r=>server.listen(0,"127.0.0.1",r));
  try{const url="http://127.0.0.1:"+server.address().port;
    const home=await fetch(url);assert.equal(home.status,200);assert.match(await home.text(),/Relay Frontier/);
    const r=await fetch(url+"/create",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});assert.equal(r.status,200);
    const state=await r.json();assert.equal(state.token.length,48);
    const denied=await fetch(url+"/create",{method:"POST",headers:{"Content-Type":"application/json",Origin:"http://example.invalid"},body:"{}"});assert.equal(denied.status,403);
  }finally{await new Promise(r=>server.close(r));}
});
