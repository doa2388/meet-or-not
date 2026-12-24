import {validChoice} from './animal-art.js?v=20261224-10';
const config=window.APP_CONFIG||{};
export const demoMode=!(config.supabaseUrl&&config.supabaseKey);
const DEMO_KEY='our-promise-demo-v1',SESSION_KEY='our-promise-session-v1';
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const write=(key,v)=>localStorage.setItem(key,JSON.stringify(v));
export function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
export function addDays(date,n){let d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
const uid=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
function initial(){const start=addDays(today(),1);return {profiles:[{id:'admin',nickname:'방장',color:'purple',character_name:'',role:'admin'},{id:'friend',nickname:'친구',color:'green',character_name:'초록이',role:'member'}],rooms:[{id:'demo-room',title:'주말에 만나자!',description:'가능한 날짜를 골라줘.',start_date:start,end_date:addDays(start,29),status:'voting',confirmed_date:null,created_at:new Date().toISOString()}],votes:[{room_id:'demo-room',user_id:'friend',date:addDays(start,3)},{room_id:'demo-room',user_id:'friend',date:addDays(start,9)}],invites:[]}}
const demoDb=()=>{const db=read(DEMO_KEY,initial());if(!Array.isArray(db.room_members))db.room_members=db.rooms.flatMap(r=>db.profiles.map(p=>({room_id:r.id,user_id:p.id})));if(!Array.isArray(db.album_photos))db.album_photos=[];return db};
const validDemoInvite=(db,i)=>!i.used&&i.expires_at>Date.now()&&(!i.room_id||db.rooms.some(r=>r.id===i.room_id&&r.status!=='cancelled'));
function change(fn){const db=demoDb();const result=fn(db);write(DEMO_KEY,db);return result}
function demoUser(){return read(SESSION_KEY,null)?.user?.id}
const requireDemo=(db,admin=false)=>{const p=db.profiles.find(p=>p.id===demoUser());if(!p||admin&&p.role!=='admin')throw Error('권한이 없습니다.');return p};
const demoSession=id=>{write(SESSION_KEY,{user:{id}});return {user:{id}}};
const iDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&!isNaN(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
function checkRoom(r){if(!r.title?.trim()||r.title.trim().length>80||String(r.description||'').length>500)throw Error('약속 이름은 1~80자, 설명은 500자 이내로 입력해 주세요.');if(!iDate(r.start_date)||!iDate(r.end_date)||r.start_date<today()||r.end_date<r.start_date||r.end_date>addDays(r.start_date,92))throw Error('오늘 이후, 최대 93일 범위로 선택해 주세요.')}
const demo={
 async session(){return read(SESSION_KEY,null)},
 async demoLogin(id){if(!demoDb().profiles.some(p=>p.id===id))throw Error('없는 사용자입니다.');write(DEMO_KEY,demoDb());return demoSession(id)},
 accounts(){return demoDb().profiles.map(({id,nickname,role})=>({id,nickname,role}))},
 async checkNickname({invite,nickname}){const db=demoDb();if(!db.invites.some(i=>i.token===invite&&validDemoInvite(db,i)))throw Error('유효하지 않거나 이미 사용한 초대 링크입니다.');if(db.profiles.some(p=>p.nickname.trim().normalize('NFC').toLowerCase()===nickname.trim().normalize('NFC').toLowerCase()))throw Error('이미 사용 중인 닉네임입니다.');return {available:true}},
 async signUp({invite,nickname}){return change(db=>{const i=db.invites.find(x=>x.token===invite&&validDemoInvite(db,x));if(!i)throw Error('유효하지 않거나 이미 사용한 초대 링크입니다.');if(!nickname?.trim()||nickname.trim().length>20)throw Error('닉네임은 1~20자로 입력해 주세요.');const id=uid();i.used=true;db.profiles.push({id,nickname:nickname.trim(),created_at:new Date().toISOString(),color:'purple',character_name:'',role:'member'});if(i.room_id)db.room_members.push({room_id:i.room_id,user_id:id});return demoSession(id)})},
 async logout(){localStorage.removeItem(SESSION_KEY)},
 async snapshot(){const db=demoDb(),me=requireDemo(db),admin=me.role==='admin';const rooms=db.rooms.filter(r=>admin||db.room_members.some(m=>m.room_id===r.id&&m.user_id===me.id)),ids=new Set(rooms.map(r=>r.id)),room_members=db.room_members.filter(m=>ids.has(m.room_id)),profileIds=new Set(room_members.map(m=>m.user_id));return {me,profiles:db.profiles.filter(p=>admin||p.id===me.id||profileIds.has(p.id)),rooms,votes:db.votes.filter(v=>ids.has(v.room_id)),room_members}},
 async saveCharacter({nickname,character_name,color}){if(!nickname.trim()||nickname.trim().length>20||!character_name.trim()||character_name.trim().length>20||!['purple','green','peach','blue'].includes(color))throw Error('닉네임과 캐릭터 이름을 1~20자로 입력해 주세요.');change(db=>Object.assign(requireDemo(db),{nickname:nickname.trim(),character_name:character_name.trim(),color}))},
 async saveProfile({nickname,animal,coat,detail}){const nn=nickname?.trim().normalize('NFC');if(!nn||nn.length>20)throw Error('닉네임은 1~20자로 입력해 주세요.');if(!validChoice(animal,coat,detail))throw Error('캐릭터 옵션을 확인해 주세요.');change(db=>{const p=requireDemo(db);if(db.profiles.some(other=>other.id!==p.id&&other.nickname.trim().normalize('NFC').toLowerCase()===nn.toLowerCase()))throw Error('이미 사용 중인 닉네임입니다.');Object.assign(p,{nickname:nn,character_name:nn,animal_type:animal,animal_coat:coat,animal_detail:detail});if(animal==='cat')Object.assign(p,{cat_coat:coat,cat_eye:detail})})},
 async saveCatCharacter({nickname,coat,eye}){if(!nickname?.trim()||nickname.trim().length>20||!Object.hasOwn({white:'올흰',black:'깜고',tuxedo:'턱시도',orange:'치즈',calico:'삼색',cow:'젖소'},coat)||!Object.hasOwn({amber:'호박색',green:'초록색',blue:'하늘색',copper:'구리색'},eye))throw Error('캐릭터 옵션을 확인해 주세요.');change(db=>{const p=requireDemo(db);if(p.pin_enabled&&nickname.trim()!==p.nickname)throw Error('가입한 닉네임은 변경할 수 없습니다.');Object.assign(p,{nickname:nickname.trim(),character_name:nickname.trim(),cat_coat:coat,cat_eye:eye})})},
 async issueInvite(){return change(db=>{requireDemo(db,true);const token=uid().replaceAll('-','')+uid().replaceAll('-','');db.invites.push({token,expires_at:Date.now()+7*86400000,used:false});return token})},
 async issueRoomInvite(id){return change(db=>{requireDemo(db,true);const r=db.rooms.find(x=>x.id===id);if(!r||r.status==='cancelled')throw Error('초대할 수 없는 약속방입니다.');const token=uid().replaceAll('-','')+uid().replaceAll('-','');db.invites.push({token,room_id:id,expires_at:Date.now()+7*86400000,used:false});return token})},
 async addRoomMembers(id,users){return change(db=>{requireDemo(db,true);const r=db.rooms.find(x=>x.id===id);if(!r||r.status==='cancelled')throw Error('초대할 수 없는 약속방입니다.');if(!Array.isArray(users)||!users.length||users.length>200||users.some(u=>!db.profiles.some(p=>p.id===u)))throw Error('등록된 친구를 선택해 주세요.');let n=0;for(const u of users)if(!db.room_members.some(m=>m.room_id===id&&m.user_id===u)){db.room_members.push({room_id:id,user_id:u});n++}return n})},
 async createRoom(r){checkRoom(r);if(r.scene&&!['park','home'].includes(r.scene))throw Error('미니룸 배경을 선택해 주세요.');return change(db=>{const p=requireDemo(db,true);const id=uid();db.rooms.push({...r,scene:r.scene||'park',title:r.title.trim(),id,status:'voting',confirmed_date:null,confirmed_time:null,created_at:new Date().toISOString()});db.room_members.push({room_id:id,user_id:p.id});return id})},
 async saveVotes(id,dates){return change(db=>{const p=requireDemo(db);const r=db.rooms.find(r=>r.id===id);if(!r||r.status!=='voting'||!db.room_members.some(m=>m.room_id===id&&m.user_id===p.id))throw Error('투표할 수 없는 약속입니다.');if(!Array.isArray(dates)||dates.length>5||new Set(dates).size!==dates.length||dates.some(d=>!iDate(d)||d<r.start_date||d>r.end_date))throw Error('약속 기간 중 최대 5개의 날짜만 선택할 수 있어요.');db.votes=db.votes.filter(v=>v.room_id!==id||v.user_id!==p.id);for(const date of dates)db.votes.push({room_id:id,user_id:p.id,date})})},
 async confirmRoom(id,date,time){return change(db=>{requireDemo(db,true);const r=db.rooms.find(r=>r.id===id);if(!r||r.status!=='voting'||!iDate(date)||date<r.start_date||date>r.end_date)throw Error('확정할 수 없는 날짜입니다.');if(time!==undefined&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('약속 시간을 선택해 주세요.');r.status='confirmed';r.confirmed_date=date;r.confirmed_time=time||null})},
 async setRoomScene(id,scene){return change(db=>{requireDemo(db,true);const r=db.rooms.find(x=>x.id===id);if(!r||r.status==='cancelled'||!['park','home'].includes(scene))throw Error('변경할 수 없는 약속방입니다.');r.scene=scene})},
 async albumList(id,date){const db=demoDb(),me=requireDemo(db),r=db.rooms.find(x=>x.id===id);if(!r||!(me.role==='admin'||db.room_members.some(m=>m.room_id===id&&m.user_id===me.id)))throw Error('접근 권한이 없습니다.');return ['confirmed','cancelled'].includes(r.status)&&r.confirmed_date===date?db.album_photos.filter(p=>p.room_id===id&&p.meeting_date===date&&db.votes.some(v=>v.room_id===id&&v.date===date&&v.user_id===p.user_id)):[]},
 async albumSave(id,date,image){return change(db=>{const me=requireDemo(db),r=db.rooms.find(x=>x.id===id);if(!r||r.status!=='confirmed'||r.confirmed_date!==date||date>today()||!db.room_members.some(x=>x.room_id===id&&x.user_id===me.id)||!db.votes.some(v=>v.room_id===id&&v.user_id===me.id&&v.date===date))throw Error('약속 당일부터 참석한 친구만 자기 사진을 올릴 수 있어요.');if(typeof image!=='string'||image.length>87384||!/^[A-Za-z0-9+/]+={0,2}$/.test(image))throw Error('사진 형식을 확인해 주세요.');db.album_photos=db.album_photos.filter(x=>!(x.room_id===id&&x.meeting_date===date&&x.user_id===me.id));db.album_photos.push({room_id:id,meeting_date:date,user_id:me.id,image,updated_at:new Date().toISOString()})})},
 async albumDelete(id,date){return change(db=>{const me=requireDemo(db);db.album_photos=db.album_photos.filter(x=>!(x.room_id===id&&x.meeting_date===date&&x.user_id===me.id))})},
 async removeMember(id,nickname){return change(db=>{const me=requireDemo(db,true),p=db.profiles.find(x=>x.id===id);if(!p||p.role!=='member'||p.id===me.id||p.nickname!==nickname)throw Error('탈퇴 처리할 수 없는 회원입니다.');db.profiles=db.profiles.filter(x=>x.id!==id);db.room_members=db.room_members.filter(x=>x.user_id!==id);db.votes=db.votes.filter(x=>x.user_id!==id);db.album_photos=db.album_photos.filter(x=>x.user_id!==id)})},
 async manageRoom(id,action,expected){return change(db=>{requireDemo(db,true);const r=db.rooms.find(r=>r.id===id);if(!r)throw Error('이미 삭제되었거나 없는 약속방입니다.');if(r.status!==expected)throw Error('약속 상태가 변경되었어요. 새로고침하고 다시 시도해 주세요.');if(action==='unconfirm'){if(r.status!=='confirmed')throw Error('확정된 약속만 확정 취소할 수 있습니다.');r.status='voting';r.confirmed_date=null;r.confirmed_time=null}else if(action==='cancel'){if(!['voting','confirmed'].includes(r.status))throw Error('이미 취소된 약속입니다.');r.status='cancelled'}else if(action==='delete'){db.rooms=db.rooms.filter(x=>x.id!==id);db.votes=db.votes.filter(x=>x.room_id!==id);db.room_members=db.room_members.filter(x=>x.room_id!==id);db.invites=db.invites.filter(x=>x.room_id!==id);db.album_photos=db.album_photos.filter(x=>x.room_id!==id)}else throw Error('허용되지 않은 작업입니다.')})}
};
const base=String(config.supabaseUrl||'').replace(/\/$/,'');
let refreshing=null;
async function request(path,body,token,method='POST'){
 const res=await fetch(base+path,{method,headers:{apikey:config.supabaseKey,...(token?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json'},...(method==='GET'?{}:{body:JSON.stringify(body??{})})});
 const raw=await res.text();let json;try{json=raw?JSON.parse(raw):null}catch{json=raw}
 if(!res.ok)throw Error(json?.message||json?.msg||json?.error_description||'서버와 연결할 수 없습니다.');return json;
}
function saveSession(session){if(session?.access_token)write(SESSION_KEY,{...session,expires_at:session.expires_at||Math.floor(Date.now()/1000)+session.expires_in});return session}
async function session(){let s=read(SESSION_KEY,null);if(!s?.access_token)return null;if(s.expires_at<=Date.now()/1000+60){if(!refreshing)refreshing=request('/auth/v1/token?grant_type=refresh_token',{refresh_token:s.refresh_token}).then(saveSession).catch(()=>{localStorage.removeItem(SESSION_KEY);return null}).finally(()=>refreshing=null);s=await refreshing}return s}
async function rpc(name,params={}){const s=await session();if(!s)throw Error('다시 로그인해 주세요.');return request('/rest/v1/rpc/'+name,params,s.access_token)}
const live={
 async session(){const hash=new URLSearchParams(location.hash.slice(1));if(hash.has('access_token')){const access_token=hash.get('access_token'),refresh_token=hash.get('refresh_token');const user=await request('/auth/v1/user',null,access_token,'GET');saveSession({access_token,refresh_token,user,expires_in:Number(hash.get('expires_in')||3600)});history.replaceState(null,'',location.pathname+location.search)}return session()},
 async signIn({email,password,nickname,pin}){return saveSession(email?await request('/auth/v1/token?grant_type=password',{email,password}):await request('/functions/v1/nickname-auth',{action:'login',nickname,pin}))},
 async checkNickname({invite,nickname}){return request('/functions/v1/nickname-auth',{action:'check',invite:invite.trim(),nickname})},
 async signUp({invite,nickname,pin}){return saveSession(await request('/functions/v1/nickname-auth',{action:'signup',invite:invite.trim(),nickname,pin}))},
 async logout(){const s=await session();try{if(s)await request('/auth/v1/logout',{},s.access_token)}finally{localStorage.removeItem(SESSION_KEY)}},
 snapshot:()=>rpc('app_snapshot'),
 saveCharacter:({nickname,character_name,color})=>rpc('app_save_character',{p_nickname:nickname,p_character_name:character_name,p_color:color}),
 saveProfile:({nickname,animal,coat,detail})=>rpc('app_save_profile',{p_nickname:nickname,p_animal:animal,p_coat:coat,p_detail:detail}),
 saveCatCharacter:({nickname,coat,eye})=>rpc('app_save_cat_character',{p_nickname:nickname,p_coat:coat,p_eye:eye}),
 issueInvite:()=>rpc('app_issue_invite'),
 issueRoomInvite:id=>rpc('app_issue_room_invite',{p_room:id}),
 addRoomMembers:(id,users)=>rpc('app_add_room_members',{p_room:id,p_users:users}),
 createRoom:r=>rpc('app_create_room_scene',{p_title:r.title,p_description:r.description||'',p_start:r.start_date,p_end:r.end_date,p_scene:r.scene||'park'}),
 saveVotes:(id,dates)=>rpc('app_save_votes',{p_room:id,p_dates:dates}),
 confirmRoom:(id,date,time)=>time?rpc('app_confirm_room_time',{p_room:id,p_date:date,p_time:time}):rpc('app_confirm_room',{p_room:id,p_date:date}),
 setRoomScene:(id,scene)=>rpc('app_set_room_scene',{p_room:id,p_scene:scene}),
 albumList:(id,date)=>rpc('app_album_list',{p_room:id,p_date:date}),
 albumSave:(id,date,image)=>rpc('app_album_save',{p_room:id,p_date:date,p_image:image}),
 albumDelete:(id,date)=>rpc('app_album_delete',{p_room:id,p_date:date}),
 removeMember:(id,nickname)=>rpc('app_remove_member',{p_user:id,p_expected_nickname:nickname}),
 manageRoom:(id,action,expected)=>rpc('app_manage_room',{p_room:id,p_action:action,p_expected_status:expected})
};
export const api=demoMode?demo:live;
