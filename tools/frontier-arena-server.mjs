// Original two-player fictional arena, separate optional local/LAN server.
// No real network discovery, targets, external services, or use of Bitburner save credentials.
import http from "node:http";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import os from "node:os";

const ACTIONS=["focus","strike","guard","recover"];
const newPlayer=()=>({hp:100,energy:4,action:null});
const id=()=>randomBytes(8).toString("hex");
const secret=()=>randomBytes(24).toString("hex");
const exact=(a,b)=>typeof a==="string"&&typeof b==="string"&&/^[a-f0-9]{48}$/.test(a)&&a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
export function createArena({now=Date.now,roomLimit=64}={}) {
  const rooms=new Map();
  const sweep=()=>{for(const [code,room] of rooms) if(now()-room.touched>60*60*1000)rooms.delete(code);};
  function lookup(code){sweep();return rooms.get(code);}
  function view(r,pos){return {code:r.code,seat:pos+1,ready:!!r.tokens[1],turn:r.turn,winner:r.winner,players:r.players.map(({hp,energy,action},i)=>({hp,energy,submitted:action!==null,action:i===pos?action:null})),last:r.last};}
  function auth(r,token){if(!r)return -1;return r.tokens.findIndex(t=>t&&exact(t,token));}
  function create(){
    sweep();if(rooms.size>=roomLimit)throw Error("Arena capacity reached.");
    let code;do{code=id();}while(rooms.has(code));
    const token=secret(),r={code,tokens:[token,null],players:[newPlayer(),newPlayer()],turn:1,winner:null,last:"Waiting for a second player.",touched:now()};
    rooms.set(code,r);return {token,state:view(r,0)};
  }
  function join(code){
    const r=lookup(code);if(!r||r.tokens[1])throw Error("Room unavailable or full.");
    const token=secret();r.tokens[1]=token;r.last="Both players ready.";r.touched=now();return {token,state:view(r,1)};
  }
  function state(code,token){const r=lookup(code),p=auth(r,token);if(p<0)throw Error("Invalid room or seat token.");return view(r,p);}
  function act(code,token,turn,action){
    const r=lookup(code),p=auth(r,token);if(p<0)throw Error("Invalid room or seat token.");
    if(!r.tokens[1]||r.winner!==null||turn!==r.turn||!ACTIONS.includes(action))throw Error("Round is unavailable.");
    const me=r.players[p];
    if(me.action!==null)throw Error("Action already submitted this round.");
    if((action==="strike"||action==="recover")&&me.energy<2)throw Error("Insufficient energy.");
    me.action=action;r.touched=now();
    if(r.players.every(x=>x.action!==null)){
      const [a,b]=r.players;
      for(const x of [a,b]){
        if(x.action==="focus")x.energy=Math.min(8,x.energy+3);
        if(x.action==="guard")x.energy=Math.min(8,x.energy+1);
        if(x.action==="strike"||x.action==="recover")x.energy-=2;
        if(x.action==="recover")x.hp=Math.min(100,x.hp+12);
      }
      const damage=(x,y)=>x.action==="strike"?(y.action==="guard"?7:20):0;
      const da=damage(a,b),db=damage(b,a);
      a.hp=Math.max(0,a.hp-db);b.hp=Math.max(0,b.hp-da);
      r.last="Player 1 chose "+a.action+"; player 2 chose "+b.action+".";
      if(a.hp===0&&b.hp===0)r.winner=0;
      else if(a.hp===0)r.winner=2;
      else if(b.hp===0)r.winner=1;
      else if(r.turn>=50)r.winner=a.hp===b.hp?0:a.hp>b.hp?1:2;
      a.action=null;b.action=null;r.turn++;
    }
    return view(r,p);
  }
  return {create,join,state,act};
}
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Relay Frontier | Private Arena</title><style>
*{box-sizing:border-box}body{margin:0;background:#0b1420;color:#dce8f2;font:16px system-ui,sans-serif}main{max-width:820px;margin:auto;padding:28px}h1{font-size:2.1rem;color:#68dfd7;margin:0 0 8px}h2{font-size:1.1rem;color:#f2bc73}p{line-height:1.5}section{background:#142333;border:1px solid #294558;padding:18px;border-radius:12px;margin:16px 0}button,input{font:inherit;border:1px solid #41627b;border-radius:7px;padding:10px;background:#1a303f;color:#e3f0f6;margin:3px}button{cursor:pointer}button:hover:not(:disabled){border-color:#68dfd7}button:disabled{opacity:.4;cursor:default}input{width:min(100%,340px)}.row{display:flex;flex-wrap:wrap;gap:8px}.col{flex:1;min-width:130px}progress{width:100%;accent-color:#68dfd7}#status{color:#f2bc73;min-height:24px}code{word-break:break-all}.small{color:#a3b9cb;font-size:.9rem}
</style><main><h1>Relay Frontier</h1><p class="small">PRIVATE ARENA · two-player fictional strategy match</p><section><h2>Match access</h2><button id="create">Create match</button><div class="row"><input id="code" placeholder="Room invite code" maxlength="16" aria-label="Room invite code"><button id="join">Join match</button></div><p id="invite"></p><p class="small">Share only the room code with a trusted player. Seat tokens are kept in this browser session.</p></section><section id="battle" hidden><h2 id="turn"></h2><div class="row"><div class="col"><h3 id="p1"></h3><progress id="hp1" max="100" value="100"></progress><p id="energy1"></p></div><div class="col"><h3 id="p2"></h3><progress id="hp2" max="100" value="100"></progress><p id="energy2"></p></div></div><p id="last"></p><div class="row" id="actions"></div><p class="small">Focus restores energy. Strike spends two. Guard reduces incoming damage; recover spends two to restore health. Actions resolve simultaneously.</p></section><p role="status" id="status"></p></main><script src="/arena.js"></script></html>`;
const js=`"use strict";
const el=id=>document.getElementById(id);
let code="",token="",state=null,busy=false;
async function request(route,data){const response=await fetch(route,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const result=await response.json();if(!response.ok)throw Error(result.error||"Request failed");return result;}
function render(s){state=s;code=s.code;el("battle").hidden=false;el("invite").textContent="Room code: "+code+" · your seat: "+s.seat;el("turn").textContent=s.winner!==null?(s.winner===0?"Draw":s.winner===s.seat?"Victory":"Defeat"):"Round "+s.turn+(s.ready?"":" · waiting for opponent");for(let i=0;i<2;i++){const p=s.players[i];el("p"+(i+1)).textContent="Player "+(i+1)+(s.seat===i+1?" (you)":"");el("hp"+(i+1)).value=p.hp;el("energy"+(i+1)).textContent=p.hp+" HP · "+p.energy+" energy"+(p.submitted?" · ready":"");}el("last").textContent=s.last;const current=s.players[s.seat-1];for(const b of el("actions").children)b.disabled=!s.ready||s.winner!==null||current.submitted||busy||(["strike","recover"].includes(b.dataset.action)&&current.energy<2);}
async function begin(route,data){if(busy)return;busy=true;try{const r=await request(route,data);token=r.token;render(r.state);el("status").textContent="Match joined.";}catch(e){el("status").textContent=e.message;}finally{busy=false;if(state)render(state);}}
el("create").onclick=()=>begin("/create",{});el("join").onclick=()=>begin("/join",{code:el("code").value.trim()});
for(const action of ["focus","strike","guard","recover"]){const b=document.createElement("button");b.textContent=action;b.dataset.action=action;b.onclick=async()=>{if(busy||!state)return;busy=true;render(state);try{render(await request("/act",{code,token,turn:state.turn,action}));el("status").textContent="Action submitted.";}catch(e){el("status").textContent=e.message;}finally{busy=false;render(state);}};el("actions").append(b);}
setInterval(async()=>{if(!token||busy)return;busy=true;try{render(await request("/state",{code,token}));}catch(e){el("status").textContent=e.message;}finally{busy=false;if(state)render(state);}},1500);
`;
export function makeServer(arena=createArena()) {
  const server = http.createServer(async(req,res)=>{
    res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("Cache-Control","no-store");
    res.setHeader("Content-Security-Policy","default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'");
    const send=(status,obj)=>{res.writeHead(status,{"Content-Type":"application/json"});res.end(JSON.stringify(obj));};
    const addr=server.address();
    const allowed=typeof addr==="object"&&addr? [addr.address+":"+addr.port,...(addr.address==="127.0.0.1"?["localhost:"+addr.port]:[])]:[];
    if(!allowed.includes(req.headers.host)){send(403,{error:"Invalid host."});return;}
    const method=req.method,url=req.url;
    if(method==="GET"&&(url==="/"||url==="/arena.js")){
      res.writeHead(200,{"Content-Type":url==="/"?"text/html; charset=utf-8":"text/javascript; charset=utf-8"});res.end(url==="/"?html:js);return;
    }
    if(method!=="POST"||!["/create","/join","/state","/act"].includes(url)){send(404,{error:"Not found."});return;}
    if(req.headers["content-type"]!=="application/json"||req.headers.origin&&req.headers.origin!=="http://"+req.headers.host){send(403,{error:"Same-origin JSON only."});return;}
    let size=0;const chunks=[];
    try{
      for await(const part of req){size+=part.length;if(size>4096){send(413,{error:"Request too large."});return;}chunks.push(part);}
      const b=JSON.parse(Buffer.concat(chunks).toString("utf8"));
      if(!b||typeof b!=="object")throw Error("Invalid request.");
      const result=url==="/create"?arena.create():url==="/join"?arena.join(b.code):url==="/state"?arena.state(b.code,b.token):arena.act(b.code,b.token,b.turn,b.action);
      send(200,result);
    }catch(e){send(400,{error:e instanceof Error?e.message:"Invalid request."});}
  });
  return server;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const bindArg=process.argv.find(x=>x.startsWith("--bind=")), portArg=process.argv.find(x=>x.startsWith("--port="));
  const bind=bindArg?.slice(7)??"127.0.0.1",port=Number(portArg?.slice(7)??48820);
  const localAddresses=Object.values(os.networkInterfaces()).flat().filter(Boolean).map(x=>x.address);
  if(!Number.isInteger(port)||port<1024||port>65535||!localAddresses.includes(bind)||
    bind!=="127.0.0.1"&&!/^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(bind))throw Error("Bind must be loopback or an assigned private IPv4 address, port 1024-65535.");
  const server=makeServer();server.requestTimeout=10000;server.headersTimeout=5000;server.maxConnections=32;
  server.listen(port,bind,()=>console.log("Private Relay Arena: http://"+bind+":"+port+" (stop with Ctrl+C; rooms expire after one hour)"));
}
