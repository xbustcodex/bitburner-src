// Original personal expansion; all devices, places, agents and credits are simulated.
export const sectors = ["Glass Harbor","Cinder Relay","Copper District","North Vault","Mirage Yard","Eclipse Station","Lattice Marsh","Orchid Crossing","Iron Meridian","Aurora Basin","Vesper Array","Quiet Zenith"] as const;
export const factions = ["Independent","Harbor Union","Aurora Collective","Meridian Pact"] as const;
export const upgrades = ["Compute","Memory","Cooling","Shield","Training","Logistics"] as const;
export type Upgrade = typeof upgrades[number];
export const skillNames = ["Analysis","Engineering","Cryptology","Diagnostics","Routing","Strategy","Resilience","Diplomacy","Research","Commerce"] as const;
export type Skill = typeof skillNames[number];
export const roles = ["Analyst","Guardian","Navigator","Tactician"] as const;
export type Role = typeof roles[number];
export const tools = [
  ["Ledger Lens","Analysis",2],["Signal Atlas","Routing",2],["Thermal Gauge","Engineering",2],
  ["Integrity Beacon","Resilience",2],["Circuit Mapper","Diagnostics",2],["Archive Reader","Cryptology",2],
  ["Route Optimizer","Routing",3],["Field Notebook","Research",3],["Supply Broker","Commerce",3],
  ["Shield Matrix","Resilience",4],["Consensus Panel","Diplomacy",4],["Tactic Planner","Strategy",4],
  ["Relay Monitor","Diagnostics",4],["Pattern Prism","Cryptology",4],["Cooling Assistant","Engineering",5],
  ["Trace Journal","Analysis",5],["Lab Workbench","Research",5],["Market Ledger","Commerce",5],
  ["Alliance Link","Diplomacy",6],["Arena Forecast","Strategy",6],["Computation Scheduler","Engineering",6],
  ["Archive Vault","Cryptology",6],["Route Beacon","Routing",7],["Recovery Console","Resilience",7],
] as const;
export const hardware = upgrades.flatMap((category, index) => Array.from({ length: 9 }, (_, tier) => ({
  id: category + "-" + (tier+2), category, level: tier+2,
  name: ["Quartz","Slate","Copper","Indigo","Opal","Titan","Nimbus","Eon","Zenith"][tier] + " " +
    ["processor","memory bank","heat exchanger","gateway shield","training module","supply controller"][index],
  price: (tier+1)*65,
})));
export const sectorInfo = [
  ["A flood-damaged dock terminal","Harbor Union"],["A remote weather relay","Meridian Pact"],["A recycler's parts depot","Aurora Collective"],
  ["An abandoned research archive","Meridian Pact"],["A drifting communications yard","Harbor Union"],["An orbital transit control room","Aurora Collective"],
  ["A wetland sensor grid","Harbor Union"],["A courier exchange","Meridian Pact"],["An industrial energy hub","Aurora Collective"],
  ["A polar observatory","Harbor Union"],["A telescope telemetry array","Meridian Pact"],["A secluded science enclave","Aurora Collective"],
] as const;
export type MissionKind = "audit"|"repair"|"decode"|"escort"|"lab"|"defense"|"trade"|"research"|"training"|"logistics";
export interface Mission {id:string;sector:number;kind:MissionKind;name:string;objective:string;options:readonly string[];answer:number;reward:number;skill:Skill;hint:string}
type Template = Omit<Mission,"id"|"sector"|"reward">;
function templates(sector:number):Template[] {
  const site=sectorInfo[sector][0], n=sector+2, total=16+3*n, reserve=3+n, units=4+n, rate=8+n;
  return [
    {kind:"audit",name:"Record reconciliation",objective:site+" reports "+total+" completed jobs, but "+reserve+" were cancelled. How many valid jobs remain?",options:[String(total-reserve),String(total+reserve),String(reserve)],answer:0,skill:"Analysis",hint:"Subtract cancelled jobs from all jobs."},
    {kind:"repair",name:"Thermal balance",objective:site+" has "+total+" energy units and reserves "+reserve+" for cooling. What can compute use?",options:[String(total+reserve),String(total-reserve),String(total)],answer:1,skill:"Engineering",hint:"Cooling is a reservation, not extra energy."},
    {kind:"decode",name:"Signal sequence",objective:"A fictional beacon at "+site.toLowerCase()+" emits "+[n,n+2,n+6,n+12].join(", ")+". The increments grow by two. Next value?",options:[String(n+18),String(n+16),String(n+20)],answer:2,skill:"Cryptology",hint:"The next increment is eight."},
    {kind:"escort",name:"Courier decision",objective:"One courier route at "+site.toLowerCase()+" is verified clear. A shorter one has an unverified obstruction. The third is closed. Choose.",options:["Verified clear","Unverified shortcut","Closed path"],answer:0,skill:"Routing",hint:"Use verified availability rather than distance alone."},
    {kind:"lab",name:"Mobile lab • consent",objective:"A fictional device requests "+units+" permissions; only camera access is needed for the sample task. Choose the safest configuration.",options:["Grant everything","Grant only the required camera access","Disable the device's protections"],answer:1,skill:"Diagnostics",hint:"Give only the necessary permission."},
    {kind:"defense",name:"Recovery drill",objective:"A virtual relay reports integrity loss. The verified clean checkpoint is "+n+" cycles old. What should its caretaker do?",options:["Ignore the alert","Replace the audit record","Isolate the simulated relay and restore its clean checkpoint"],answer:2,skill:"Resilience",hint:"Contain the fault, then restore from verified data."},
    {kind:"trade",name:"Supply order",objective:"The client at "+site.toLowerCase()+" orders "+units+" virtual components worth "+rate+" credits each. What is the gross total?",options:[String(units*rate),String(units+rate),String(units*rate+rate)],answer:0,skill:"Commerce",hint:"Quantity multiplied by price."},
    {kind:"research",name:"Experiment review",objective:"One synthetic trial changes "+n+" settings at once; another changes a single setting while keeping conditions fixed. Which better isolates cause?",options:["The multi-setting trial","The single-setting trial","Neither; discard both records"],answer:1,skill:"Research",hint:"Control other variables."},
    {kind:"training",name:"Arena preparation",objective:"An imaginary rival has "+rate+" shield and "+units+" speed. Your agent can specialize in endurance, reckless speed, or do nothing. Which balances this matchup?",options:["Do nothing","Reckless speed","Endurance and resource planning"],answer:2,skill:"Strategy",hint:"Plan for resource endurance."},
    {kind:"logistics",name:"Alliance allocation",objective:"Divide "+units*3+" fictional supply crates equally among three allied teams. How many per team?",options:[String(units),String(units*3),String(units+3)],answer:0,skill:"Diplomacy",hint:"Divide the total by three."},
  ];
}
export const missions: Mission[] = sectors.flatMap((_,sector)=>templates(sector).map((t,i)=>({...t,id:"s"+sector+"-m"+i,sector,reward:60+sector*25+i*10})));
export interface Duel {sector:number;turn:number;playerHp:number;rivalHp:number;energy:number;log:string[]}
export interface Campaign {
  version:2; credits:number; reputation:number; completed:string[]; captured:number[]; levels:Record<Upgrade,number>;
  agent:number; integrity:number; wins:number; skills:Record<Skill,number>; ownedTools:number[];
  faction:typeof factions[number]; role:Role; lastTick:number; allocation:number; duel:Duel|null; practiceWins:number;
}
function oneLevels<T extends string>(keys:readonly T[]):Record<T,number> {
  return Object.fromEntries(keys.map(k=>[k,1])) as Record<T,number>;
}
export function initialCampaign(now=Date.now()):Campaign {
  return {version:2,credits:180,reputation:0,completed:[],captured:[],levels:oneLevels(upgrades),agent:1,integrity:100,wins:0,
    skills:oneLevels(skillNames),ownedTools:[],faction:"Independent",role:"Analyst",lastTick:now,allocation:50,duel:null,practiceWins:0};
}
const whole=(v:unknown,min:number,max:number):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const validList=(v:unknown,check:(a:unknown)=>boolean):boolean=>Array.isArray(v)&&v.every(check)&&new Set(v).size===v.length;
const credits=(n:number)=>Math.min(100000000,Math.max(0,n));
function validDuel(d:unknown):d is Duel|null {
  if(d===null)return true;
  if(!d||typeof d!=="object")return false;
  const x=d as Duel;
  return whole(x.sector,0,sectors.length-1)&&whole(x.turn,0,100)&&whole(x.playerHp,1,500)&&whole(x.rivalHp,1,500)&&whole(x.energy,0,20)&&
    Array.isArray(x.log)&&x.log.length<=12&&x.log.every(l=>typeof l==="string"&&l.length<200);
}
export function parseCampaign(value:unknown,now=Date.now()):Campaign|null {
  if(!value||typeof value!=="object")return null;
  const old=value as Omit<Campaign,"version"> & {version:number};
  if(old.version!==1&&old.version!==2)return null;
  const s:Campaign=old.version===1?{...initialCampaign(now),credits:old.credits,reputation:old.reputation,completed:old.completed,captured:old.captured,levels:old.levels,agent:old.agent,integrity:old.integrity,wins:old.wins}:old as Campaign;
  if(!whole(s.credits,0,100000000)||!whole(s.reputation,0,1000000)||!whole(s.agent,1,20)||!whole(s.integrity,0,100)||
    !whole(s.wins,0,sectors.length)||!s.levels||!upgrades.every(k=>whole(s.levels[k],1,10))||
    !validList(s.completed,id=>typeof id==="string"&&missions.some(m=>m.id===id))||
    !validList(s.captured,i=>whole(i,0,sectors.length-1))||s.captured.some((_,i)=>!s.captured.includes(i))||
    s.wins!==s.captured.length||!s.skills||!skillNames.every(k=>whole(s.skills[k],1,10))||
    !validList(s.ownedTools,i=>whole(i,0,tools.length-1))||!factions.includes(s.faction)||!roles.includes(s.role)||
    !whole(s.lastTick,0,Number.MAX_SAFE_INTEGER)||!whole(s.allocation,0,100)||!whole(s.practiceWins,0,1000000)||!validDuel(s.duel))return null;
  return {...s,lastTick:Math.min(s.lastTick,now)};
}
export function restoreCampaign(v:unknown,now=Date.now()):Campaign {return parseCampaign(v,now)??initialCampaign(now);}
export const unlocked=(s:Campaign,sector:number)=>whole(sector,0,sectors.length-1)&&(sector===0||s.captured.includes(sector-1));
export const upgradeCost=(s:Campaign,key:Upgrade)=>65*s.levels[key];
export function buy(s:Campaign,key:Upgrade):Campaign {
  if(!upgrades.includes(key))return s;const cost=upgradeCost(s,key);
  return s.levels[key]>=10||s.credits<cost?s:{...s,credits:s.credits-cost,levels:{...s.levels,[key]:s.levels[key]+1}};
}
export const skillCost=(s:Campaign,key:Skill)=>50*s.skills[key];
export function learn(s:Campaign,key:Skill):Campaign {
  if(!skillNames.includes(key))return s;const cost=skillCost(s,key);
  return s.skills[key]>=10||s.credits<cost?s:{...s,credits:s.credits-cost,skills:{...s.skills,[key]:s.skills[key]+1}};
}
export const toolCost=(id:number)=>100+id*22;
export function purchaseTool(s:Campaign,id:number):Campaign {
  return !whole(id,0,tools.length-1)||s.ownedTools.includes(id)||s.credits<toolCost(id)||s.skills[tools[id][1]]<tools[id][2]?s:
    {...s,credits:s.credits-toolCost(id),ownedTools:[...s.ownedTools,id]};
}
export const toolBonus=(s:Campaign,skill:Skill)=>s.ownedTools.filter(i=>tools[i][1]===skill).length;
export function solve(s:Campaign,id:string,answer:number):Campaign {
  const m=missions.find(x=>x.id===id);
  if(!m||!unlocked(s,m.sector)||s.completed.includes(id)||!whole(answer,0,m.options.length-1))return s;
  if(answer!==m.answer)return {...s,integrity:Math.max(0,s.integrity-Math.max(1,8-s.levels.Shield-toolBonus(s,"Resilience")))};
  const bonus=Math.floor(m.reward*(s.skills[m.skill]-1+toolBonus(s,m.skill)+(s.role==="Analyst"&&m.skill==="Analysis"?1:0)+(s.role==="Navigator"&&m.skill==="Routing"?1:0))*0.03);
  return {...s,credits:credits(s.credits+m.reward+bonus),reputation:Math.min(1000000,s.reputation+5),completed:[...s.completed,id]};
}
export const trainCost=(s:Campaign)=>60*s.agent;
export function train(s:Campaign):Campaign {const cost=trainCost(s);return s.agent>=20||s.credits<cost?s:{...s,credits:s.credits-cost,agent:Math.min(20,s.agent+(s.levels.Training>=4?2:1))};}
type Kernel=(agent:number,compute:number,memory:number,cooling:number,logistics:number,strategy:number,toolsCount:number)=>number;
let wasmKernel:Kernel|null=null;
export function setSimulationKernel(kernel:Kernel|null):void {wasmKernel=kernel;}
export function baseStrength(agent:number,compute:number,memory:number,cooling:number,logistics:number,strategy:number,toolsCount:number):number {
  return agent*4+compute*3+memory*2+cooling+logistics+(strategy-1)*2+toolsCount;
}
export const strength=(s:Campaign)=>(wasmKernel??baseStrength)(s.agent,s.levels.Compute,s.levels.Memory,s.levels.Cooling,s.levels.Logistics,s.skills.Strategy,s.ownedTools.length);
export const rivalStrength=(sector:number)=>10+sector*9;
export const eligible=(s:Campaign,sector:number)=>unlocked(s,sector)&&!s.captured.includes(sector)&&missions.filter(m=>m.sector===sector).every(m=>s.completed.includes(m.id));
function capture(s:Campaign,sector:number):Campaign {return {...s,captured:[...s.captured,sector],credits:credits(s.credits+150+sector*70),wins:s.wins+1,reputation:Math.min(1000000,s.reputation+20),duel:null};}
export function contest(s:Campaign,sector:number):Campaign {
  if(!eligible(s,sector)||s.integrity<20||s.duel)return s;
  return strength(s)<rivalStrength(sector)?{...s,integrity:Math.max(0,s.integrity-Math.max(1,18-s.levels.Shield))}:capture(s,sector);
}
export function repair(s:Campaign):Campaign {return s.integrity>=100||s.credits<25?s:{...s,credits:s.credits-25,integrity:Math.min(100,s.integrity+30)};}
export function emergencyRecovery(s:Campaign):Campaign {return s.integrity>=20||s.credits>=25?s:{...s,integrity:20};}
export function chooseFaction(s:Campaign,faction:typeof factions[number]):Campaign {
  return !factions.includes(faction)||faction!=="Independent"&&s.reputation<30?s:{...s,faction};
}
export function chooseRole(s:Campaign,role:Role):Campaign {return roles.includes(role)&&!s.duel?{...s,role}:s;}
export const incomePerMinute=(s:Campaign)=>s.captured.length*(2+s.levels.Logistics+toolBonus(s,"Commerce"))+(s.faction==="Independent"?0:s.captured.length);
export function accrue(s:Campaign,now:number):Campaign {
  if(!whole(now,0,Number.MAX_SAFE_INTEGER)||now-s.lastTick<60000)return s;
  const mins=Math.min(480,Math.floor((now-s.lastTick)/60000));
  return {...s,credits:credits(s.credits+mins*incomePerMinute(s)),lastTick:now};
}
export function setAllocation(s:Campaign,value:number):Campaign {return whole(value,0,100)?{...s,allocation:value}:s;}
export const allocationStats=(s:Campaign)=>({research:Math.floor((s.levels.Compute*6+s.levels.Cooling*2)*s.allocation/100),production:Math.floor((s.levels.Compute*6+s.levels.Cooling*2)*(100-s.allocation)/100)});
export function researchCycle(s:Campaign):Campaign {const x=allocationStats(s);return s.credits<30||x.research<3?s:{...s,credits:credits(s.credits-30+Math.min(20,x.production)),reputation:Math.min(1000000,s.reputation+x.research)};}
export function startDuel(s:Campaign,sector:number):Campaign {
  if(s.duel||!eligible(s,sector)||s.integrity<20)return s;
  return {...s,duel:{sector,turn:0,playerHp:60+s.levels.Shield*5+(s.role==="Guardian"?15:0),rivalHp:45+sector*9,energy:4,log:["Contest initiated. Choose an arena action."]}};
}
export type Action="focus"|"strike"|"guard"|"recover";
export const actions:readonly Action[]=["focus","strike","guard","recover"];
export function duelTurn(s:Campaign,action:Action):Campaign {
  const d=s.duel;if(!d||!actions.includes(action))return s;
  const rivalAction=(d.turn+d.sector)%3;let energy=d.energy,hp=d.playerHp,rival=d.rivalHp;
  let detail="";
  if(action==="focus"){energy=Math.min(8,energy+3);detail="Focused: +3 energy.";}
  if(action==="strike"){
    if(energy<2)return s;energy-=2;
    const damage=Math.max(4,Math.floor(strength(s)/3)+ (s.role==="Tactician"?5:0) -(rivalAction===1?5:0));
    rival-=damage;detail="Strike: "+damage+" damage.";
  }
  if(action==="guard"){energy=Math.min(8,energy+1);detail="Guarded: +1 energy.";}
  if(action==="recover"){if(energy<2)return s;energy-=2;hp=Math.min(60+s.levels.Shield*5+(s.role==="Guardian"?15:0),hp+12);detail="Recovered integrity.";}
  if(rival<=0)return capture(s,d.sector);
  const damage=Math.max(0,5+d.sector*2+(rivalAction===0?4:0)-(action==="guard"?12:0)-(s.role==="Guardian"?2:0));
  hp-=damage;
  if(hp<=0||d.turn>=99)return {...s,duel:null,integrity:Math.max(0,s.integrity-15)};
  return {...s,duel:{...d,turn:d.turn+1,energy,playerHp:hp,rivalHp:rival,log:[...d.log,detail+" Rival replied: "+damage+" damage."].slice(-12)}};
}
export function withdraw(s:Campaign):Campaign {return s.duel?{...s,duel:null,integrity:Math.max(0,s.integrity-5)}:s;}
export const rank=(s:Campaign)=>s.reputation+40*s.captured.length+5*s.agent;
export function exportCampaign(s:Campaign):string{return JSON.stringify(s,null,2);}
export function importCampaign(raw:string,now=Date.now()):Campaign|null {
  if(raw.length>100000)return null;
  try{return parseCampaign(JSON.parse(raw),now);}catch{return null;}
}
