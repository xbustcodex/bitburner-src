// Original Relay Frontier dashboard. No external services or real networks are contacted.
import React, { useEffect, useState } from "react";
import { Box, Button, LinearProgress, Paper, Stack, Typography, Slider, Tabs, Tab, TextField, Chip } from "@mui/material";
import * as E from "./engine";
import { loadKernel } from "./kernel";
const storageKey="bitburner.personal-expansion.campaign.v2";
const legacyKey="bitburner.personal-expansion.campaign.v1";
function readCampaign():E.Campaign {
  try{return E.accrue(E.restoreCampaign(JSON.parse(localStorage.getItem(storageKey)??localStorage.getItem(legacyKey)??"null")),Date.now());}
  catch{return E.initialCampaign();}
}
const panel={p:2,bgcolor:"#101c26",color:"#dce8f2",border:"1px solid #294558",borderRadius:2};
const muted="#a3b9cb", accent="#68dfd7", gold="#f2bc73";
const grid={display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,245px),1fr))",gap:1.5};
const tabs=["Territories","Contracts","Rig workshop","Agent lab","Alliance desk","Archive"];
function Panel({title,children}:{title:string;children:React.ReactNode}):React.ReactElement {
  return <Paper sx={panel}><Typography variant="h6" sx={{color:accent,mb:1,fontWeight:700}}>{title}</Typography>{children}</Paper>;
}
export function ExpansionRoot():React.ReactElement {
  const [s,setS]=useState(readCampaign);
  const [sector,setSector]=useState(0);
  const [tab,setTab]=useState(0);
  const [notice,setNotice]=useState("");
  const [hint,setHint]=useState<string|null>(null);
  const [kernel,setKernel]=useState("JavaScript");
  const [saveText,setSaveText]=useState("");
  const [confirm,setConfirm]=useState(false);
  const [storageError,setStorageError]=useState(false);
  useEffect(()=>{let active=true;loadKernel().then(ok=>{if(active)setKernel(ok?"Rust / WebAssembly":"JavaScript");});return()=>{active=false;};},[]);
  useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(s));setStorageError(false);}catch{setStorageError(true);}},[s]);
  useEffect(()=>{const id=window.setInterval(()=>setS(x=>E.accrue(x,Date.now())),15000);return()=>window.clearInterval(id);},[]);
  const status=(message:string)=>setNotice(message);
  function change(fn:(x:E.Campaign)=>E.Campaign,message:string):void {setS(fn);status(message);}
  const active=E.missions.filter(m=>m.sector===sector);
  const available=E.unlocked(s,sector);
  const owned=s.captured.includes(sector);
  const done=active.filter(m=>s.completed.includes(m.id)).length;
  const alloc=E.allocationStats(s);
  const duel=s.duel;
  const bar=(label:string,value:number,max:number,color:string)=><Box sx={{mb:1}}><Typography variant="body2">{label}: {value}/{max}</Typography><LinearProgress variant="determinate" value={Math.min(100,value/max*100)} sx={{height:7,borderRadius:2,bgcolor:"#263745","& .MuiLinearProgress-bar":{bgcolor:color}}}/></Box>;
  return <Box sx={{p:{xs:1,sm:2.5},color:"#dce8f2",bgcolor:"#0a121c",minHeight:"100vh",maxWidth:1600}}>
    <Stack direction={{xs:"column",sm:"row"}} justifyContent="space-between" alignItems={{xs:"flex-start",sm:"center"}} spacing={1}>
      <Box><Typography variant="overline" sx={{color:gold,letterSpacing:2}}>BITBURNER • PERSONAL EXPANSION</Typography><Typography variant="h4" sx={{color:accent,fontWeight:800}}>Relay Frontier</Typography></Box>
      <Chip label={kernel+" simulation"} size="small" sx={{color:accent,border:"1px solid #294558"}}/>
    </Stack>
    <Box sx={{...grid,gridTemplateColumns:"repeat(auto-fit,minmax(135px,1fr))",my:2}}>
      {[["CREDITS",s.credits.toLocaleString()],["REPUTATION",s.reputation.toLocaleString()],["TERRITORY",s.captured.length+"/"+E.sectors.length],["AGENT POWER",E.strength(s)],["INCOME / MIN",E.incomePerMinute(s)],["INTEGRITY",s.integrity+"%"]].map(([k,v])=>
        <Paper key={k} sx={{...panel,p:1.5}}><Typography variant="caption" sx={{color:muted,letterSpacing:1}}>{k}</Typography><Typography variant="h5" sx={{color:accent,fontWeight:700}}>{v}</Typography></Paper>)}
    </Box>
    {storageError&&<Typography color="error">Local storage unavailable. Export progress before leaving.</Typography>}
    {bar("Gateway integrity",s.integrity,100,accent)}
    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
      <Button size="small" disabled={s.integrity===100||s.credits<25} onClick={()=>change(E.repair,"Gateway repaired.")}>Repair • 25</Button>
      {s.integrity<20&&s.credits<25&&<Button color="warning" onClick={()=>change(E.emergencyRecovery,"Emergency recovery restored basic operations.")}>Emergency recovery</Button>}
      <Typography role="status" sx={{color:gold}}>{notice}</Typography>
    </Stack>
    <Tabs value={tab} onChange={(_,v:number)=>{setTab(v);setHint(null);}} variant="scrollable" scrollButtons="auto" sx={{my:2,borderBottom:"1px solid #294558","& .MuiTab-root":{color:muted},"& .Mui-selected":{color:accent},"& .MuiTabs-indicator":{bgcolor:accent}}}>
      {tabs.map(t=><Tab key={t} label={t}/>)}
    </Tabs>
    {tab===0&&<Box sx={{display:"grid",gridTemplateColumns:{xs:"1fr",lg:"2fr 1fr"},gap:2}}>
      <Panel title="Frontier route map">
        <Box sx={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:1.5}}>
          {E.sectors.map((name,i)=><Button key={name} onClick={()=>{setSector(i);setHint(null);}} variant="outlined" sx={{display:"block",textAlign:"left",minHeight:92,p:1.5,borderColor:sector===i?gold:E.unlocked(s,i)?accent:"#294558",bgcolor:sector===i?"#233445":"#101c26",color:E.unlocked(s,i)?accent:muted,textTransform:"none"}}>
            <Typography variant="caption" sx={{color:muted}}>RELAY {String(i+1).padStart(2,"0")}</Typography><Typography sx={{fontWeight:700}}>{name}</Typography><Typography variant="caption">{s.captured.includes(i)?"CONTROLLED":E.unlocked(s,i)?"OPEN":"LOCKED"}</Typography>
          </Button>)}
        </Box>
      </Panel>
      <Stack spacing={2}>
        <Panel title={E.sectors[sector]}><Typography sx={{color:muted}}>{E.sectorInfo[sector][0]}</Typography><Typography sx={{my:1}}>Operated by {E.sectorInfo[sector][1]}</Typography>{bar("Contracts",done,active.length,gold)}<Typography>Rival strength {E.rivalStrength(sector)} · Your strength {E.strength(s)}</Typography><Stack spacing={1} sx={{mt:2}}>
          <Button variant="contained" disabled={!available} onClick={()=>setTab(1)}>View contracts</Button>
          <Button variant="outlined" disabled={!E.eligible(s,sector)||s.integrity<20||!!duel} onClick={()=>{change(x=>E.startDuel(x,sector),"Arena ready.");setTab(3);}}>Tactical contest</Button>
          <Button disabled={!E.eligible(s,sector)||s.integrity<20||!!duel} onClick={()=>change(x=>E.contest(x,sector),E.strength(s)>=E.rivalStrength(sector)?"Relay secured.":"Rival resisted; improve your rig.")}>Resolve automatically</Button>
          {owned&&<Typography sx={{color:accent}}>Controlled territory</Typography>}
        </Stack></Panel><Panel title="Campaign status">{bar("Contracts",s.completed.length,E.missions.length,accent)}{bar("Territories",s.captured.length,E.sectors.length,gold)}{s.captured.length===E.sectors.length&&<Typography sx={{color:gold}}>Frontier secured. Continue improving your network.</Typography>}</Panel>
      </Stack>
    </Box>}
    {tab===1&&<Panel title={"Contracts · "+E.sectors[sector]}>
      <Stack direction="row" spacing={1} sx={{flexWrap:"wrap",mb:2}}>{E.sectors.map((name,i)=><Button key={name} size="small" variant={i===sector?"contained":"outlined"} onClick={()=>{setSector(i);setHint(null);}}>{name}</Button>)}</Stack>
      {!available&&<Typography sx={{color:gold}}>Complete and control the preceding territory to unlock.</Typography>}
      <Box sx={grid}>{active.map(m=><Paper key={m.id} sx={{...panel,bgcolor:"#132330"}}>
        <Typography variant="caption" sx={{color:gold}}>{m.kind.toUpperCase()} · {m.reward} CR</Typography><Typography variant="h6" sx={{color:accent}}>{m.name}</Typography><Typography sx={{my:1}}>{m.objective}</Typography>
        {s.completed.includes(m.id)?<Chip label="Completed" color="success" size="small"/>:<Stack spacing={0.6}>{m.options.map((opt,i)=><Button key={opt} disabled={!available} variant="outlined" sx={{textTransform:"none",justifyContent:"flex-start"}} onClick={()=>change(x=>E.solve(x,m.id,i),i===m.answer?"Contract verified.":"Incorrect response. Integrity reduced.")}>{opt}</Button>)}<Button size="small" onClick={()=>setHint(hint===m.id?null:m.id)}>Hint</Button>{hint===m.id&&<Typography sx={{color:muted}}>{m.hint}</Typography>}</Stack>}
      </Paper>)}</Box></Panel>}
    {tab===2&&<Stack spacing={2}>
      <Panel title="Compute allocation"><Typography>Research {alloc.research} points · Production {alloc.production} units</Typography><Slider value={s.allocation} onChange={(_,v)=>{if(typeof v==="number")setS(x=>E.setAllocation(x,v));}} aria-label="Research allocation" valueLabelDisplay="auto"/><Button disabled={s.credits<30||alloc.research<3} onClick={()=>change(E.researchCycle,"Research cycle complete.")}>Run research cycle • 30 credits</Button></Panel>
      <Panel title="Hardware workshop"><Box sx={grid}>{E.upgrades.map(k=>{const level=s.levels[k],next=E.hardware.find(h=>h.category===k&&h.level===level+1);return <Paper key={k} sx={{...panel,bgcolor:"#132330"}}><Typography sx={{color:accent}}>{k}</Typography>{bar("Tier",level,10,gold)}<Typography sx={{color:muted}}>{next?.name??"Top tier installed"}</Typography><Button disabled={!next||s.credits<E.upgradeCost(s,k)} onClick={()=>change(x=>E.buy(x,k),k+" upgraded.")}>{next?"Upgrade • "+next.price:"Max tier"}</Button></Paper>;})}</Box></Panel>
      <Panel title="Software exchange"><Box sx={grid}>{E.tools.map(([name,skill,min],i)=><Paper key={name} sx={{...panel,bgcolor:"#132330"}}><Typography sx={{color:accent}}>{name}</Typography><Typography variant="body2" sx={{color:muted}}>{skill} level {min} required · +1 skill bonus</Typography><Button disabled={s.ownedTools.includes(i)||s.credits<E.toolCost(i)||s.skills[skill]<min} onClick={()=>change(x=>E.purchaseTool(x,i),name+" acquired.")}>{s.ownedTools.includes(i)?"Installed":"Buy • "+E.toolCost(i)}</Button></Paper>)}</Box></Panel>
    </Stack>}
    {tab===3&&<Stack spacing={2}>
      <Panel title="Agent configuration"><Typography>Level {s.agent}/20 · Power {E.strength(s)} · {s.role}</Typography><Stack direction="row" sx={{flexWrap:"wrap",my:1}} spacing={1}>{E.roles.map(role=><Button key={role} disabled={!!duel} variant={s.role===role?"contained":"outlined"} onClick={()=>change(x=>E.chooseRole(x,role),"Role selected.")}>{role}</Button>)}</Stack><Button disabled={s.agent>=20||s.credits<E.trainCost(s)} onClick={()=>change(E.train,"Agent trained.")}>Train • {E.trainCost(s)} credits</Button></Panel>
      <Panel title="Tactical arena">{duel?<><Typography>Contesting {E.sectors[duel.sector]} · Turn {duel.turn+1}</Typography>{bar("Agent",duel.playerHp,60+s.levels.Shield*5+(s.role==="Guardian"?15:0),accent)}{bar("Rival",duel.rivalHp,45+duel.sector*9,gold)}{bar("Energy",duel.energy,8,accent)}<Stack direction="row" spacing={1} sx={{flexWrap:"wrap"}}>{E.actions.map(action=><Button key={action} variant="outlined" disabled={(action==="strike"||action==="recover")&&duel.energy<2} onClick={()=>change(x=>E.duelTurn(x,action),"Arena turn resolved.")}>{action}</Button>)}<Button color="warning" onClick={()=>change(E.withdraw,"Contest withdrawn.")}>Withdraw</Button></Stack><Box sx={{mt:1}}>{duel.log.map((line,i)=><Typography key={i} variant="body2" sx={{color:muted}}>{line}</Typography>)}</Box></>:<Typography sx={{color:muted}}>Choose an eligible territory on the map to begin a contest. Focus builds energy; strike spends it; guard reduces damage; recover restores agent health.</Typography>}</Panel>
      <Panel title="Specialist skills"><Box sx={grid}>{E.skillNames.map(k=><Paper key={k} sx={{...panel,bgcolor:"#132330"}}><Typography sx={{color:accent}}>{k}</Typography>{bar("Level",s.skills[k],10,gold)}<Button disabled={s.skills[k]>=10||s.credits<E.skillCost(s,k)} onClick={()=>change(x=>E.learn(x,k),k+" advanced.")}>Study • {E.skillCost(s,k)}</Button></Paper>)}</Box></Panel>
    </Stack>}
    {tab===4&&<Stack spacing={2}><Panel title="Alliance desk"><Typography>Current alliance: {s.faction} · Rank score {E.rank(s)}</Typography><Typography sx={{color:muted}}>Alliances are simulated NPC organizations. Join after earning 30 reputation; allied controlled territories earn extra income.</Typography><Box sx={{...grid,mt:2}}>{E.factions.map(f=><Paper key={f} sx={{...panel,bgcolor:"#132330"}}><Typography sx={{color:accent}}>{f}</Typography><Button disabled={s.faction===f||f!=="Independent"&&s.reputation<30} onClick={()=>change(x=>E.chooseFaction(x,f),"Alliance changed.")}>{s.faction===f?"Current":"Join"}</Button></Paper>)}</Box></Panel><Panel title="Territorial ledger">{E.sectors.map((name,i)=><Stack key={name} direction="row" justifyContent="space-between" sx={{p:1,borderBottom:"1px solid #294558"}}><Typography>{name}</Typography><Typography sx={{color:s.captured.includes(i)?accent:muted}}>{s.captured.includes(i)?"Your faction":E.sectorInfo[i][1]}</Typography></Stack>)}</Panel></Stack>}
    {tab===5&&<Stack spacing={2}><Panel title="Campaign archive"><Typography sx={{color:muted}}>Local progress is independent from the original Bitburner save. Export the JSON to retain a portable backup; importing replaces only this campaign.</Typography><Stack direction="row" spacing={1} sx={{my:1,flexWrap:"wrap"}}><Button variant="outlined" onClick={()=>setSaveText(E.exportCampaign(s))}>Export JSON</Button><Button variant="outlined" onClick={()=>{const v=E.importCampaign(saveText);if(v){setS(v);status("Campaign imported.");}else status("Invalid campaign data; existing progress kept.");}}>Import JSON</Button></Stack><TextField multiline minRows={6} maxRows={12} fullWidth value={saveText} onChange={e=>setSaveText(e.target.value)} placeholder="Copy exported JSON or paste a campaign backup" inputProps={{maxLength:100000}}/></Panel><Panel title="Restart campaign">{confirm?<Stack direction="row" spacing={1}><Button color="error" onClick={()=>{setS(E.initialCampaign());setConfirm(false);setSector(0);status("New campaign created.");}}>Confirm reset</Button><Button onClick={()=>setConfirm(false)}>Cancel</Button></Stack>:<Button color="warning" onClick={()=>setConfirm(true)}>Reset frontier progress</Button>}</Panel></Stack>}
  </Box>;
}
