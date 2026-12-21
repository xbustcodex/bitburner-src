// Original personal expansion; uses only synthetic game state.
import React, { useEffect, useState } from "react";
import { Box, Button, LinearProgress, Paper, Stack, Typography } from "@mui/material";
import {
  Campaign, initialCampaign, restoreCampaign, sectors, missions, upgrades, unlocked, upgradeCost, buy,
  solve, trainCost, train, strength, rivalStrength, eligible, contest, repair,
} from "./engine";

const storageKey = "bitburner.personal-expansion.campaign.v1";
function readCampaign(): Campaign {
  try {
    return restoreCampaign(JSON.parse(localStorage.getItem(storageKey) ?? "null"));
  } catch {
    return initialCampaign();
  }
}

export function ExpansionRoot(): React.ReactElement {
  const [campaign, setCampaign] = useState(readCampaign);
  const [sector, setSector] = useState(0);
  const [notice, setNotice] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(campaign));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [campaign]);
  const active = missions.filter(m => m.sector === sector);
  const owned = campaign.captured.includes(sector);
  const available = unlocked(campaign, sector);
  const tile = { p: 2, border: "1px solid", borderColor: "divider", borderRadius: 1 };
  return (
    <Box sx={{ p: 2, maxWidth: 1400 }}>
      <Typography variant="h4" color="primary">Relay Frontier</Typography>
      <Typography color="text.secondary">Campaign / independent simulation</Typography>
      {storageError && <Typography color="error">Campaign storage unavailable. Progress may be lost when leaving.</Typography>}
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 1, my: 2 }}>
        {[
          ["Credits", campaign.credits], ["Reputation", campaign.reputation], ["Controlled sectors", campaign.captured.length + "/" + sectors.length],
          ["Agent strength", strength(campaign)], ["Integrity", campaign.integrity + "%"],
        ].map(([label, value]) => (
          <Paper key={label} sx={tile}><Typography color="text.secondary">{label}</Typography><Typography variant="h5">{value}</Typography></Paper>
        ))}
      </Box>
      <LinearProgress variant="determinate" value={campaign.integrity} aria-label="Gateway integrity" />
      <Stack direction="row" alignItems="center" spacing={1} sx={{ my: 1 }}>
        <Button disabled={campaign.integrity === 100 || campaign.credits < 25} onClick={() => setCampaign(s => repair(s))}>Repair • 25 credits</Button>
        <Typography role="status" color="secondary">{notice}</Typography>
      </Stack>
      <Typography variant="h5" sx={{ mt: 2 }}>Territory routes</Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 1, my: 1 }}>
        {sectors.map((name, i) => (
          <Button key={name} variant={sector === i ? "contained" : "outlined"} onClick={() => { setSector(i); setNotice(""); }}
            sx={{ minHeight: 76, flexDirection: "column", textTransform: "none" }}>
            {name}<Typography variant="caption">{campaign.captured.includes(i) ? "Controlled" : unlocked(campaign, i) ? "Available" : "Locked"}</Typography>
          </Button>
        ))}
      </Box>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,360px),1fr))", gap: 2 }}>
        <Paper sx={tile}>
          <Typography variant="h5">{sectors[sector]}</Typography>
          {!available && <Typography color="text.secondary">Control the preceding sector to unlock this route.</Typography>}
          {active.map(m => (
            <Box key={m.id} sx={{ borderBottom: "1px solid", borderColor: "divider", py: 2 }}>
              <Typography variant="h6">{m.name} · {m.reward} credits</Typography>
              <Typography>{m.objective}</Typography>
              {campaign.completed.includes(m.id) ? <Typography color="primary">Completed</Typography> :
                <Stack spacing={0.5} sx={{ mt: 1 }}>
                  {m.options.map((option, i) => <Button key={option} variant="outlined" disabled={!available}
                    onClick={() => {
                      setCampaign(s => solve(s, m.id, i));
                      setNotice(i === m.answer ? "Objective verified. Reward credited." : "Incorrect response. Gateway integrity reduced.");
                    }}>{option}</Button>)}
                </Stack>}
            </Box>
          ))}
          <Typography sx={{ mt: 2 }}>Rival strength: {rivalStrength(sector)} / Your strength: {strength(campaign)}</Typography>
          <Button variant="contained" disabled={!eligible(campaign, sector) || campaign.integrity < 20}
            onClick={() => {
              setNotice(strength(campaign) >= rivalStrength(sector) ? "Sector secured." : "Rival resisted. Upgrade your rig and agent.");
              setCampaign(s => contest(s, sector));
            }}>{owned ? "Sector controlled" : "Contest territory"}</Button>
        </Paper>
        <Stack spacing={2}>
          <Paper sx={tile}>
            <Typography variant="h5">Rig workshop</Typography>
            {upgrades.map(key => (
              <Stack key={key} direction="row" spacing={1} justifyContent="space-between" alignItems="center" sx={{ py: 0.75 }}>
                <Typography>{key} · Lv {campaign.levels[key]}</Typography>
                <Button variant="outlined" disabled={campaign.levels[key] >= 10 || campaign.credits < upgradeCost(campaign, key)}
                  onClick={() => setCampaign(s => buy(s, key))}>{campaign.levels[key] >= 10 ? "Max" : "Upgrade " + upgradeCost(campaign, key)}</Button>
              </Stack>
            ))}
          </Paper>
          <Paper sx={tile}>
            <Typography variant="h5">Agent lab</Typography>
            <Typography>Agent level {campaign.agent} · Strength {strength(campaign)}</Typography>
            <Button variant="outlined" disabled={campaign.agent >= 20 || campaign.credits < trainCost(campaign)}
              onClick={() => setCampaign(s => train(s))}>{campaign.agent >= 20 ? "Max level" : "Train " + trainCost(campaign)}</Button>
          </Paper>
          <Paper sx={tile}>
            <Typography variant="h6">Campaign progress</Typography>
            <Typography>{campaign.completed.length} / {missions.length} objectives</Typography>
            <LinearProgress variant="determinate" value={campaign.completed.length / missions.length * 100} sx={{ my: 1 }} />
            {campaign.captured.length === sectors.length && <Typography color="primary">All frontier sectors secured.</Typography>}
            {confirmReset ? <Stack direction="row" spacing={1}>
              <Button color="error" onClick={() => { setCampaign(initialCampaign()); setSector(0); setNotice("Campaign restarted."); setConfirmReset(false); }}>Confirm campaign reset</Button>
              <Button onClick={() => setConfirmReset(false)}>Cancel</Button>
            </Stack> : <Button color="secondary" onClick={() => setConfirmReset(true)}>Restart frontier campaign</Button>}
            <Typography variant="caption" display="block">Separate local progress. Base Bitburner saves and currency are unchanged.</Typography>
          </Paper>
        </Stack>
      </Box>
    </Box>
  );
}
