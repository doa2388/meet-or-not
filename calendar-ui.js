// Keep only the weeks intersecting the voting range, with a heading at each month boundary.
const date = s => new Date(s+'T12:00:00Z');
const iso = d => d.toISOString().slice(0,10);
const offset = (s,n) => {const d=date(s);d.setUTCDate(d.getUTCDate()+n);return iso(d)};
const later=(a,b)=>a>b?a:b, earlier=(a,b)=>a<b?a:b;
export function weekSections(start,end){
 if(!start||!end||start>end)return [];
 const firstWeek=offset(start,-date(start).getUTCDay());
 const lastWeek=offset(end,6-date(end).getUTCDay());
 const sections=[];
 for(let m=start.slice(0,7)+'-01';m<=end;){
  const next=date(m);next.setUTCMonth(next.getUTCMonth()+1);
  const nextMonth=iso(next),last=offset(nextMonth,-1);
  const first=later(m,firstWeek),finish=earlier(last,lastWeek);
  const cells=Array(date(first).getUTCDay()).fill(null);
  for(let d=first;d<=finish;d=offset(d,1))cells.push(d);
  while(cells.length%7)cells.push(null);
  sections.push({month:m.slice(0,7),label:Number(m.slice(0,4))+'년 '+Number(m.slice(5,7))+'월',cells});
  m=nextMonth;
 }
 return sections;
}
export function compactCalendar(r,counts,draft,shortDate){
 return '<div class="compact-calendar">'+weekSections(r.start_date,r.end_date).map(({label,cells})=>{
  const days=cells.map(d=>{
   if(!d)return '<div class="calendar-blank" aria-hidden="true"></div>';
   const out=d<r.start_date||d>r.end_date,selected=draft.includes(d),confirmed=r.status==='confirmed'&&r.confirmed_date===d;
   return '<button class="day '+(out?'out ':'')+(selected?'selected ':'')+(confirmed?'confirmed':'')+'" data-action="date" data-date="'+d+'" '+(out||r.status!=='voting'?'disabled':'')+' aria-pressed="'+selected+'" aria-label="'+shortDate(d)+(counts[d]?', '+counts[d]+'명 가능':'')+'">'+Number(d.slice(8))+(out||!counts[d]?'':'<small>'+counts[d]+'명</small>')+'</button>';
  }).join('');
  return '<section class="calendar-month" aria-label="'+label+'"><h3 class="calendar-month-title">'+label+'</h3><div class="calendar">'+['일','월','화','수','목','금','토'].map(d=>'<div class="weekday">'+d+'</div>').join('')+days+'</div></section>';
 }).join('')+'</div>';
}
