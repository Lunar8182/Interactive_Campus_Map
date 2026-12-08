import React, {useEffect, useRef, useState} from 'react';
import {loadMaps, googleConfigured} from './googleRouting.mjs';
export default function ClassLocationMap({locations}) {
  const host=useRef(null);
  const [enabled,setEnabled]=useState(false);
  const [status,setStatus]=useState('');
  const signature=JSON.stringify(locations);
  useEffect(()=>{
    if(!enabled || !googleConfigured || !host.current) return;
    let active=true, markers=[];
    const points=JSON.parse(signature);
    if(!points.length){setStatus('No known building coordinates for this day.');return;}
    setStatus('Loading map…');
    (async()=>{
      try {
        await loadMaps();
        if(!active)return;
        const maps=globalThis.google.maps;
        const position=p=>({lat:p.point[0],lng:p.point[1]});
        const map=new maps.Map(host.current,{center:position(points[0]),zoom:16,mapTypeControl:false,streetViewControl:false});
        const bounds=new maps.LatLngBounds();
        const unique=new Map();
        points.forEach(p=>{const k=p.point.join(',');if(!unique.has(k))unique.set(k,{...p,courses:[]});unique.get(k).courses.push(p.course);});
        for(const p of unique.values()){
          const pos=position(p);bounds.extend(pos);
          markers.push(new maps.Marker({map,position:pos,title:`${p.name}: ${p.courses.join(', ')}`}));
        }
        if(unique.size>1)map.fitBounds(bounds,40);
        setStatus('');
      }catch{if(active)setStatus('Google Map unavailable. Estimates and directions links still work.');}
    })();
    return ()=>{active=false;markers.forEach(m=>m.setMap(null));};
  },[enabled,signature]);
  return <div className="rounded-lg border border-green-200 p-3 space-y-2">
    <div className="flex items-center justify-between gap-2"><h4 className="text-xs font-bold text-emu-dark">Class locations</h4><button type="button" disabled={!googleConfigured || !locations.length} onClick={()=>setEnabled(v=>!v)} className="text-xs font-bold text-emu-green disabled:opacity-50">{enabled?'Hide map':'Show Google Map'}</button></div>
    {!googleConfigured&&<p className="text-xs text-gray-600">Map key not configured. Estimates and directions links remain available.</p>}
    {!locations.length&&<p className="text-xs text-gray-600">No known building coordinates for this day.</p>}
    {enabled&&locations.length>0&&<div ref={host} className="w-full rounded-lg" style={{height:260}} aria-label="Google Map of class building locations"/>}
    {enabled&&status&&<p role="status" className="text-xs text-gray-600">{status}</p>}
    <p className="text-xs text-gray-600">Building pins only; use the directions links for mapped routes.</p>
  </div>;
}
