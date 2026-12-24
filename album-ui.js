import {today} from './store.js?v=20261224-15';
import {animalImage,savedChoice} from './animal-art.js?v=20261224-10';
export const albumAllowed=(room,me,votes,members,date=today())=>room?.status==='confirmed'&&!!room.confirmed_date&&room.confirmed_date<=date&&members.some(x=>x.room_id===room.id&&x.user_id===me.id)&&votes.some(v=>v.room_id===room.id&&v.user_id===me.id&&v.date===room.confirmed_date);
export const albumPeople=(room,profiles,votes)=>{const ids=new Set(votes.filter(v=>v.room_id===room.id&&v.date===room.confirmed_date).map(v=>v.user_id));return profiles.filter(p=>ids.has(p.id)).sort((a,b)=>a.id.localeCompare(b.id))};
export const validAlbumImage=s=>typeof s==='string'&&s.length<=87384&&/^[A-Za-z0-9+/]+={0,2}$/.test(s);
const photoSrc=(s,e)=>validAlbumImage(s)?'data:image/jpeg;base64,'+e(s):'';
const blankArt=(p,e)=>{const c=savedChoice(p);return c?animalImage(c.animal,c.coat,c.detail):'<span class="album-initial">'+e((p.nickname||'?').slice(0,1))+'</span>'};
export function photoAlbum(S,room,profiles,e){
 if(!room.confirmed_date||!['confirmed','cancelled'].includes(room.status))return '';
 const people=albumPeople(room,profiles,S.data.votes),complete=photoSrc;
 const key=room.id+'|'+room.confirmed_date+'|'+S.data.me.id,photos=S.album?.key===key?S.album.photos:[],permitted=albumAllowed(room,S.data.me,S.data.votes,S.data.room_members),loading=S.albumLoading===key,own=photos.find(x=>x.user_id===S.data.me.id),uploaded=people.filter(p=>photos.some(x=>x.user_id===p.id&&validAlbumImage(x.image))).length;
 let content=people.map((p,i)=>{
  const photo=photos.find(x=>x.user_id===p.id),src=complete(photo?.image,e),isMe=p.id===S.data.me.id,canPick=isMe&&permitted&&!loading;
  const inner='<span class="album-pin pin-'+(i%4)+'"></span><span class="polaroid-picture '+(src?'filled':'blank')+'">'+(src?'<img class="album-photo" src="'+src+'" alt="'+e(p.nickname)+'의 사진">':'<span class="album-ghost">'+blankArt(p,e)+'</span>')+'</span><span class="polaroid-name">'+e(p.nickname)+'</span>';
  const cls='polaroid tilt-'+(i%5);
  return src?'<button type="button" class="'+cls+'" data-action="album-view" data-id="'+e(p.id)+'" aria-label="'+e(p.nickname)+'의 사진 보기">'+inner+'</button>':canPick?'<button type="button" class="'+cls+' album-own-empty" data-action="album-pick" aria-label="내 사진 올리기">'+inner+'</button>':'<div class="'+cls+'">'+inner+'</div>';
 }).join('');
 if(!people.length)content='<p class="album-empty">확정 날짜에 참석 가능한 친구가 없어요.</p>';
 return '<section class="photo-album"><div class="album-heading"><h2>미니 사진첩</h2><span class="muted">'+uploaded+'/'+people.length+'</span></div><div class="corkboard"><div class="polaroid-grid count-'+Math.min(people.length,5)+'">'+content+'</div></div>'+(loading?'<p class="album-hint" role="status">사진을 불러오는 중…</p>':'')+(S.albumError?'<div class="album-retry"><span>'+e(S.albumError)+'</span><button type="button" class="text-btn" data-action="album-retry">다시 불러오기</button></div>':'')+(!loading&&!S.albumError&&room.status==='confirmed'&&room.confirmed_date>today()?'<p class="album-hint">약속 당일부터 사진을 올릴 수 있어요.</p>':!loading&&permitted&&!own?'<p class="album-hint">내 폴라로이드를 눌러 사진을 채워 보세요.</p>':'')+(permitted?'<input type="file" id="album-file" accept="image/*" hidden>':'')+'</section>';
}
export function albumDialog(S,e){
 const r=S.data?.rooms.find(x=>x.id===S.room);if(!r||!r.confirmed_date||S.screen!=='room')return '';
 const permitted=albumAllowed(r,S.data.me,S.data.votes,S.data.room_members);
 const photo=S.albumPreview?{image:S.albumPreview,user_id:S.data.me.id}:S.album?.photos.find(p=>p.user_id===S.albumView);
 const src=photoSrc(photo?.image,e);if(!src)return '';
 const preview=!!S.albumPreview,isOwn=photo.user_id===S.data.me.id,p=S.data.profiles.find(x=>x.id===photo.user_id);
 return '<div class="album-dialog-shade"><section class="album-dialog" role="dialog" aria-modal="true" aria-label="'+(preview?'도트 사진 미리보기':'사진 보기')+'"><div class="album-dialog-head"><h2>'+ (preview?'도트 사진 미리보기':e(p?.nickname||'사진'))+'</h2><button type="button" class="text-btn" data-action="album-close" aria-label="닫기">✕</button></div><div class="album-dialog-image"><img class="album-photo" src="'+src+'" alt="도트 사진"></div>'+(preview?'<p class="album-hint">이 모습으로 저장돼요. 원본은 업로드되지 않아요.</p><div class="album-dialog-actions"><button type="button" class="btn secondary" data-action="album-close">취소</button><button type="button" class="btn" data-action="album-save">사진 저장</button></div>':isOwn?'<div class="album-dialog-actions">'+(permitted?'<button type="button" class="btn secondary" data-action="album-pick">사진 바꾸기</button>':'')+'<button type="button" class="btn danger" data-action="album-delete">사진 삭제</button></div>':'')+'</section></div>';
}
// Re-rasterize a local file; never upload original file bytes or EXIF metadata.
export async function pixelPhoto(file){
 if(!file||!String(file.type||'').startsWith('image/')||file.size>40*1024*1024)throw Error('40MB 이하의 이미지 파일을 선택해 주세요.');
 let img,objectUrl;
 try{
  if(typeof createImageBitmap==='function'){try{img=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{}}
  if(!img){objectUrl=URL.createObjectURL(file);img=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('사진을 읽을 수 없어요. JPG 또는 PNG 사진으로 다시 선택해 주세요.'));i.src=objectUrl})}
  const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;if(!w||!h||w*h>100000000)throw Error('사진 해상도가 너무 커요. 다른 사진을 선택해 주세요.');
  const scale=Math.min(1,240/Math.max(w,h)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
  const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('이 기기에서 사진을 변환할 수 없어요.');
  ctx.fillStyle='#fff3e4';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);for(let i=0;i<pixels.data.length;i+=4){for(let c=0;c<3;c++)pixels.data[i+c]=Math.round(pixels.data[i+c]/17)*17;pixels.data[i+3]=255}ctx.putImageData(pixels,0,0);
  for(const quality of [.82,.68,.5,.35]){const result=canvas.toDataURL('image/jpeg',quality);if(result.startsWith('data:image/jpeg;base64,')){const b=result.split(',')[1];if(validAlbumImage(b)&&b.length<=87000)return b}}
  throw Error('사진을 작은 용량으로 변환하지 못했어요.');
 }finally{if(img?.close)img.close();if(objectUrl)URL.revokeObjectURL(objectUrl)}
}
