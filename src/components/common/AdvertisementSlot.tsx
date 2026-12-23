import React, { useEffect, useState } from 'react';
import { adsService, type DbAd } from '../../services/advertisements';
import { RichText } from '../news/RichText';

interface AdvertisementSlotProps {
  type?: 'banner' | 'billboard' | 'sidebar' | 'inline';
  className?: string;
}
const positions={banner:'header',billboard:'top_banner',sidebar:'sidebar',inline:'article_middle'} as const;

function todayInIndia() {
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const part=(name:string)=>parts.find(p=>p.type===name)?.value || '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export const AdvertisementSlot: React.FC<AdvertisementSlotProps> = ({ type='banner', className='' }) => {
  const [ad,setAd]=useState<DbAd|null>(null);
  useEffect(()=>{
    let active=true;
    setAd(null);
    adsService.listActive(positions[type]).then(rows=>{
      const today=todayInIndia();
      const match=rows.find(row=>row.is_active && (!row.start_date || row.start_date.slice(0,10)<=today) &&
        (!row.end_date || row.end_date.slice(0,10)>=today) && (row.image_url || row.html_content));
      if(active) setAd(match || null);
    }).catch(()=>{if(active) setAd(null);});
    return ()=>{active=false;};
  },[type]);
  if(!ad) return null;
  const image=ad.image_url ? <img src={ad.image_url} alt={ad.name} loading="lazy" onError={e=>{e.currentTarget.style.display='none';}}
    className="mx-auto max-h-72 w-full object-contain"/> : null;
  return <aside aria-label="विज्ञापन" className={`my-6 no-print ${className}`}>
    <p className="mb-1 text-center text-xs text-slate-500">विज्ञापन</p>
    <div className="overflow-hidden rounded-lg">
      {image ? (ad.link_url ? <a href={ad.link_url} target="_blank" rel="noopener noreferrer">{image}</a> : image)
        : ad.html_content ? <RichText text={ad.html_content}/> : null}
    </div>
  </aside>;
};
