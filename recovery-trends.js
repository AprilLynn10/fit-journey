// Recovery trend helpers. Dates represent the local day on which sleep ends.
export function preferredRecovery(rows){
 const days=new Map(),rank={samsung:1,oura:2,manual:3};
 for(const row of rows){const d=row.recovery_date;if(!d)continue;const old=days.get(d);if(!old||(rank[row.source]||0)>(rank[old.source]||0))days.set(d,row)}
 return [...days.values()].sort((a,b)=>a.recovery_date.localeCompare(b.recovery_date));
}
export function recoverySeries(rows,key,start,end){
 return preferredRecovery(rows).filter(r=>r.recovery_date>=start&&r.recovery_date<=end).map(r=>({date:r.recovery_date,value:r[key]==null?null:Number(r[key])})).map(r=>({...r,value:Number.isFinite(r.value)?r.value:null}));
}
export function summarizeSeries(rows){const v=rows.map(r=>r.value).filter(Number.isFinite);return {count:v.length,mean:v.length?v.reduce((a,b)=>a+b,0)/v.length:null,min:v.length?Math.min(...v):null,max:v.length?Math.max(...v):null}}
