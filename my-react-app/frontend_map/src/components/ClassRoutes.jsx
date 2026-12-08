import React, { useMemo, useState } from "react";
import { ArrowLeft, Navigation, Footprints, Car } from "lucide-react";
import { DAYS, buildTimelineSchedule } from "./ClassScheduleTimeline";

import ClassLocationMap from "./ClassLocationMap";

const clock = n => `${Math.floor(n / 60) % 12 || 12}:${String(n % 60).padStart(2, "0")} ${n < 720 ? "AM" : "PM"}`;
const campus = b => !b.isOnline && b.building && !/^(TBA|Online|Unknown|Asynchronous)$/i.test(b.building.trim());
const same = (a,b) => a.building.trim().toLowerCase() === b.building.trim().toLowerCase();
function point(b) {
  const c = b.cls;
  if (String(c.building).toLowerCase() !== b.building.toLowerCase() || c.lat == null || c.lng == null || c.lat === "" || c.lng === "") return null;
  const lat = Number(c.lat), lng = Number(c.lng);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat)<=90 && Math.abs(lng)<=180 && (lat || lng) ? [lat,lng] : null;
}
function estimate(a,b,mode) {
  if (!campus(a) || !campus(b)) return null;
  if (same(a,b)) return { minutes: 0, miles: 0 };
  const p=point(a), q=point(b); if (!p || !q) return null;
  const rad=x=>x*Math.PI/180;
  const h=Math.sin(rad(q[0]-p[0])/2)**2+Math.cos(rad(p[0]))*Math.cos(rad(q[0]))*Math.sin(rad(q[1]-p[1])/2)**2;
  const miles=3958.8*2*Math.asin(Math.sqrt(Math.min(1,h)))*(mode==='walking'?1.25:1.5);
  return { miles, minutes: Math.ceil(miles/(mode==='walking'?3:15)*60) };
}
function maps(a,b,mode) {
  const location=x=>point(x)?.join(',') || `${x.building}, Eastern Michigan University, Ypsilanti, MI`;
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(location(a))}&destination=${encodeURIComponent(location(b))}&travelmode=${mode}`;
}
export default function ClassRoutes({savedClasses,termLabel,onBack}) {
  const {blocksByDay,unscheduled}=useMemo(()=>buildTimelineSchedule(savedClasses),[savedClasses]);
  const [day,setDay]=useState(()=>DAYS.find(d=>blocksByDay[d.code]?.length)?.code || 'M');
  const [mode,setMode]=useState('walking');
  const blocks=[...(blocksByDay[day]||[])].sort((a,b)=>a.startMin-b.startMin||a.endMin-b.endMin);
  return <section aria-label="Class Routes" className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-extrabold text-emu-dark text-lg">Class Routes</h3><p className="text-xs text-gray-600">{termLabel} · Your saved class schedule</p></div><button type="button" onClick={onBack} className="flex items-center gap-1 text-xs font-bold text-emu-green"><ArrowLeft className="w-4 h-4"/> Back to schedule</button></div>
    <div className="flex flex-wrap gap-2" aria-label="Day">{DAYS.map(d=><button type="button" key={d.code} aria-pressed={day===d.code} onClick={()=>setDay(d.code)} className={`px-3 py-2 rounded-lg text-xs font-bold ${day===d.code?'bg-emu-green text-white':'bg-gray-100 text-gray-700'}`}>{d.short}</button>)}</div>
    <div className="flex gap-2">{[['walking',Footprints,'Walk'],['driving',Car,'Drive']].map(([value,Icon,label])=><button type="button" key={value} aria-pressed={mode===value} onClick={()=>setMode(value)} className={`flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-bold ${mode===value?'bg-emu-green text-white':'bg-gray-100 text-gray-700'}`}><Icon className="w-4 h-4"/>{label}</button>)}</div>
    <p className="text-xs text-gray-600">Approximate outdoor estimates use straight-line distance, an assumed detour factor and travel speed. No road or pedestrian routing is calculated. Indoor travel and parking are excluded.</p>
    <ClassLocationMap locations={blocks.filter(campus).map(b=>({key:b.key, name:b.building, course:b.course, point:point(b)})).filter(b=>b.point)} />
    {!blocks.length && <p className="text-sm text-gray-600">No timed classes on this day.</p>}
    {blocks.map((b,i)=>{const next=blocks[i+1];const e=next?estimate(b,next,mode):null;const gap=next?next.startMin-b.endMin:0;return <div key={b.key} className="space-y-2"><div className="rounded-lg bg-emu-light p-3"><div className="font-bold text-emu-dark">{b.course}</div><div className="text-xs text-gray-700">{b.building}{b.room?` · ${b.room}`:''} · {clock(b.startMin)} – {clock(b.endMin)}</div></div>{next&&<div className="border border-green-200 rounded-lg p-3 space-y-2"><div className="text-xs font-bold text-emu-dark">To {next.course} · {next.building}</div><div className="text-sm">{e?`${e.minutes} min · ${e.miles.toFixed(2)} mi`:'Travel estimate unavailable'}{e&&same(b,next)?' · Same building (outdoor only)':e?' · Approximate':''}</div><div className={`text-xs font-bold ${gap<0||(e&&gap<e.minutes)?'text-red-700':'text-gray-700'}`}>{gap<0?`Classes overlap by ${-gap} minutes`:e?gap<e.minutes?`Potential late arrival: ${e.minutes-gap} min`:`${gap-e.minutes} min to spare (outdoor estimate)`:`${gap} min between classes`}</div>{campus(b)&&campus(next)&&!same(b,next)&&<a href={maps(b,next,mode)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-emu-green"><Navigation className="w-4 h-4"/> View directions in Google Maps</a>}</div>}</div>})}
    {!!unscheduled?.length&&<p className="text-xs text-gray-600">{unscheduled.length} unscheduled or TBA class(es) excluded from timed routes.</p>}
  </section>;
}
