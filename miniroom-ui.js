import {animalImage,savedChoice} from './animal-art.js?v=20261224-10';
import {today} from './store.js?v=20261224-20';
import {photoAlbum} from './album-ui.js?v=20261224-20';
import {canCreate,canManage,incomingFriends} from './permissions.js?v=20261224-20';
import {creatorControl} from './friends-ui.js?v=20261224-20';
export const scenes={park:'공원',home:'집 안'};
export function roomState(r,date=today()){return r.status==='cancelled'?'cancelled':r.status==='confirmed'&&r.confirmed_date<date?'finished':r.status==='confirmed'?'confirmed':'voting'}
export const stateLabels={voting:'투표 중',confirmed:'확정! 그때 만나요',finished:'약속 종료',cancelled:'취소된 약속'};
export function roomPeople(r,profiles,votes){const ids=new Set(votes.filter(v=>v.room_id===r.id&&(!r.confirmed_date||r.status==='voting'||v.date===r.confirmed_date)).map(v=>v.user_id));return profiles.filter(p=>ids.has(p.id))}
export const timeText=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d/.test(t)?t.slice(0,5):'';
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
// Assign the entire roster to stable seeded slots, even before anyone votes.
// Voting unlocks an existing slot; refreshing never reshuffles it.
export function seatPlan(roomId,profiles){
 const n=profiles.length,cols=n<=6?3:n<=12?6:Math.min(12,Math.max(6,Math.ceil(Math.sqrt(n*2.3)))),rows=Math.max(2,Math.ceil(n/cols));
 const slots=Array.from({length:cols*rows},(_,i)=>({x:8+84*((i%cols)+.5)/cols,y:63+28*Math.floor(i/cols)/(rows-1)}));
 let seed=hash(roomId)||1;for(let i=slots.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[slots[i],slots[j]]=[slots[j],slots[i]]}
 const size=Math.min(13,82/cols,31/rows);
 return Object.fromEntries([...profiles].sort((a,b)=>a.id.localeCompare(b.id)).map((p,i)=>[p.id,{...slots[i],size}]));
}
function clock(r,scene){
 const time=r.status==='voting'?'':timeText(r.confirmed_time);
 if(scene==='home')return '<div class="mini-clock digital-clock"><img src="./assets/minirooms/digital-clock.png" alt=""><span class="digital-time">'+(time||'--:--')+'</span></div>';
 let hands='';if(time){const [h,m]=time.split(':').map(Number);hands='<i class="clock-hand hour" style="--angle:'+((h%12)*30+m*.5)+'deg"></i><i class="clock-hand minute" style="--angle:'+(m*6)+'deg"></i><i class="clock-pin"></i>'}
 return '<div class="mini-clock park-clock"><img src="./assets/minirooms/park-clock.png" alt="">'+hands+'</div>';
}
export function miniroom(r,profiles,votes,e,compact=false,viewerId=null){
 const scene=Object.hasOwn(scenes,r.scene)?r.scene:'park',state=roomState(r),seats=seatPlan(r.id,profiles),people=roomPeople(r,profiles,votes);
 const actors=people.map(p=>{const seat=seats[p.id],c=savedChoice(p),art=c?animalImage(c.animal,c.coat,c.detail):'<span class="mini-fallback">'+e((p.nickname||'?').slice(0,1))+'</span>';const clickable=!compact&&viewerId&&p.id!==viewerId,tag=clickable?'button':'div';return '<'+tag+' class="mini-actor'+(clickable?' mini-actor-click':'')+'" '+(clickable?'type="button" data-action="room-person" data-id="'+e(p.id)+'" ':'')+'style="--x:'+seat.x+'%;--y:'+seat.y+'%;--size:'+seat.size+'%" data-member="'+e(p.id)+'" aria-label="'+e(p.nickname)+(clickable?' · 친구 정보':'')+'"><span class="mini-pet">'+art+'</span>'+(!compact?'<span class="mini-name">'+e(p.nickname)+'</span>':'')+'</'+tag+'>'}).join('');
 return '<div class="mini-scene '+scene+' '+(state==='confirmed'?'color':'desaturated')+(compact?' compact':'')+'" aria-label="'+scenes[scene]+' 미니룸"><img class="scene-background" src="./assets/minirooms/'+scene+'.png" alt="">'+clock(r,scene)+actors+'</div>';
}
export function userMenu(S,e){
 if(!S.data)return '';
 const admin=S.data.me.role==='admin',pending=S.friendNoticeCount??incomingFriends(S.data).length,count=pending>99?'99+':pending;
 return '<div class="user-controls"><div class="user-menu-wrap"><button type="button" class="user-menu-trigger" data-action="toggle-user-menu" aria-expanded="'+S.userMenu+'" aria-label="사용자 메뉴">'+e(S.data.me.nickname)+' <span aria-hidden="true">⌄</span></button>'+(S.userMenu?'<div class="user-menu" role="group" aria-label="계정 메뉴"><button data-action="character" type="button">개인 설정</button><button class="friend-menu-item" data-action="friends" type="button">친구 관리<span class="friend-request-dot friend-menu-count" '+(pending?'':'hidden')+'>'+ (pending?count:'') +'</span></button>'+(admin?'<button data-action="admin" type="button">관리자 메뉴</button>':'')+(S.install?'<button data-action="install" type="button">앱 설치</button>':'')+'<button class="logout-item" data-action="logout" type="button">로그아웃</button></div>':'')+'</div><button class="friend-bell" type="button" data-action="open-notifications" aria-label="친구 알림'+(pending?' '+pending+'개':'')+'"><span class="bell-glyph" aria-hidden="true">🔔</span><span class="friend-bell-count" '+(pending?'':'hidden')+'>'+ (pending?count:'') +'</span></button></div>';
}
export function roomList(S,{e,profilesFor}){
 const {rooms,me,votes}=S.data,admin=me.role==='admin',sorted=[...rooms].sort((a,b)=>b.created_at.localeCompare(a.created_at));
 return (canCreate(me)?'<div class="room-list-actions">'+(admin?'<button class="btn secondary" data-action="refresh">새로고침</button>':'')+'<button class="btn" data-action="new-room">＋ 약속 만들기</button></div>':'')+'<div class="mini-room-list">'+(sorted.length?sorted.map(r=>{const p=profilesFor(r),state=roomState(r),names=(r.confirmed_date?roomPeople(r,p,votes):p).map(x=>e(x.nickname)).join(' · ');return '<button class="mini-room-card" data-action="open-room" data-id="'+e(r.id)+'" aria-label="'+e(r.title)+' · '+stateLabels[state]+'">'+miniroom(r,p,votes,e,true)+'<span class="room-card-wash"></span><span class="room-card-info"><strong>'+e(r.title)+'</strong><span>'+ (names||'참여 친구 없음')+'</span></span><span class="room-state-dot '+state+'" title="'+stateLabels[state]+'" aria-label="'+stateLabels[state]+'"></span></button>'}).join(''):'<div class="empty"><strong>아직 약속이 없어요</strong><p>'+(canCreate(me)?'약속을 만들어 친구를 불러 보세요.':'초대된 약속방이 여기에 나타나요.')+'</p></div>')+'</div>';
}
export function scenePicker(selected='park',name='scene'){
 return '<div class="scene-picker">'+Object.entries(scenes).map(([key,label])=>'<label class="scene-choice"><input type="radio" name="'+name+'" value="'+key+'" '+(key===selected?'checked':'')+' required><img src="./assets/minirooms/'+key+'.png" alt=""><span>'+label+'</span></label>').join('')+'</div>';
}
export function adminPanel(S,{e,avatar}){
 if(S.data.me.role!=='admin')return '<div class="empty">관리자만 접근할 수 있어요.</div>';
 const {profiles,rooms,room_members}=S.data;
 return '<button class="text-btn back-link" data-action="rooms">‹ 약속방</button><section class="card admin-members"><div class="section-title"><h2>멤버 관리</h2><span class="muted">'+profiles.length+'명</span></div>'+profiles.map(p=>{const joined=p.created_at?new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'numeric',day:'numeric'}).format(new Date(p.created_at)):'',ids=new Set(room_members.filter(m=>m.user_id===p.id).map(m=>m.room_id)),names=rooms.filter(r=>ids.has(r.id)).map(r=>e(r.title)).join(' · ');return '<div class="member-admin-row">'+avatar(p,true)+'<div class="member-admin-info"><strong>'+e(p.nickname)+'</strong>'+(joined?'<span>가입 '+joined+'</span>':'')+'<span>'+ (names||'참여 약속 없음')+'</span></div>'+creatorControl(p,e)+'</div>'}).join('')+'</section>';
}
export function roomDetail(S,{e,shortDate,calendar,countDates,profilesFor,friendControls,avatar}){
 const r=S.data.rooms.find(x=>x.id===S.room);if(!r)return '';
 const {me,votes}=S.data,profiles=profilesFor(r),admin=canManage(me,r),state=roomState(r),counts=countDates(r),rank=Object.entries(counts).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])),saved=votes.filter(v=>v.room_id===r.id&&v.user_id===me.id).map(v=>v.date).sort(),dirty=JSON.stringify([...S.draft].sort())!==JSON.stringify(saved);
 const voted=roomPeople(r,profiles,votes),date=r.confirmed_date?new Intl.DateTimeFormat('ko-KR',{timeZone:'UTC',year:'numeric',month:'long',day:'numeric',weekday:'short'}).format(new Date(r.confirmed_date+'T12:00:00Z'))+(timeText(r.confirmed_time)?' '+timeText(r.confirmed_time):''):'';
 const manage=admin?'<details class="card room-management"><summary>약속 관리</summary>'+(state!=='cancelled'?'<form id="scene-form" class="form"><label>미니룸 배경</label>'+scenePicker(r.scene||'park')+'<button class="btn secondary full" type="submit">배경 변경</button></form>':'')+'<div class="manage-actions">'+(r.status==='confirmed'?'<button type="button" class="btn secondary" data-action="unconfirm-room">확정 취소</button>':'')+(r.status!=='cancelled'?'<button type="button" class="btn secondary" data-action="cancel-room">약속 취소</button>':'')+'<button type="button" class="btn danger" data-action="delete-room">약속방 삭제</button></div></details>':'';
 const heading='<button class="text-btn back-link" data-action="rooms">‹ 약속방</button><div class="room-heading"><h1>'+e(r.title)+'</h1><span class="room-pill '+state+'">'+stateLabels[state]+'</span>'+(date?'<strong class="confirmed-meeting-date">'+date+'</strong>':'')+'</div>';
 const mini='<section class="room-scene-wrap">'+miniroom(r,profiles,votes,e,false,me.id)+'</section>';
 if(r.status!=='voting')return heading+mini+photoAlbum(S,r,profiles,e)+manage;
 const overLimit=S.draft.length>3;
 const calendarCard='<section class="card vote-calendar">'+calendar(r,counts)+'<div class="summary"><span>'+(S.draft.length?S.draft.map(shortDate).join(' · '):'가능한 날짜를 선택해 주세요.')+'</span><strong>'+(overLimit?'기존 '+S.draft.length+'개':S.draft.length+'/3')+'</strong></div>'+(overLimit?'<p class="hint vote-limit-note">기존 투표는 유지돼요. 수정하려면 날짜를 3개 이하로 줄여 주세요.</p>':'')+'<button class="btn full" data-action="save-votes" '+(!dirty||overLimit?'disabled':'')+'>'+(dirty?'투표 저장':'저장된 투표')+'</button></section>';
 const results='<section class="card results-card"><button type="button" class="results-toggle" data-action="toggle-results" aria-expanded="'+S.resultsOpen+'">날짜별 투표 현황 <span>'+(S.resultsOpen?'접기 ⌃':'더보기 ⌄')+'</span></button>'+(S.resultsOpen?'<p class="hint">'+voted.length+'명 투표 · 참여 친구 '+profiles.length+'명</p>'+(rank.length?'<div class="rank">'+rank.map(([d,n])=>'<div class="rank-row"><span class="rank-date">'+shortDate(d)+'</span><div class="bar" aria-hidden="true"><span style="width:'+(100*n/Math.max(1,profiles.length))+'%"></span></div><span class="count">'+n+'명'+(n===profiles.length?' · 모두 가능':'')+'</span></div>').join('')+'</div>':'<div class="empty">아직 투표한 날짜가 없어요.</div>'):'')+'</section>';
 const participants=admin?'<section class="card"><div class="section-title"><h2>참여 친구</h2><span class="muted">'+profiles.length+'명</span></div>'+friendControls(r,profiles)+'<div class="participant-list">'+profiles.map(p=>{const ds=votes.filter(v=>v.room_id===r.id&&v.user_id===p.id).map(v=>v.date).sort();return '<div class="participant">'+avatar(p,true)+'<div class="detail"><b>'+e(p.nickname)+(p.id===me.id?' (나)':'')+'</b><p>'+(ds.length?ds.map(shortDate).join(' · '):'아직 선택하지 않음')+'</p></div><span class="status '+(ds.length?'done':'')+'">'+(ds.length?'투표함':'대기')+'</span></div>'}).join('')+'</div></section><section class="card form"><h2>날짜 및 시간 확정</h2><form id="confirm-form" class="form"><div class="grid-2"><div class="field"><label>최종 날짜</label><input type="date" name="date" min="'+r.start_date+'" max="'+r.end_date+'" value="'+(rank[0]?.[0]||r.start_date)+'" required></div><div class="field"><label>약속 시간</label><input type="time" name="time" required></div></div><button class="btn full" type="submit">약속 확정</button></form></section>':'';
 return heading+mini+calendarCard+results+participants+manage;
}
