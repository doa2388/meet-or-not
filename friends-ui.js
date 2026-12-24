import {incomingFriends} from './permissions.js?v=20261224-17';
export function creatorControl(p,e){
 if(p.role==='admin')return '<span class="status">관리자</span>';
 return '<div class="member-permissions"><button type="button" class="creator-switch" role="switch" aria-checked="'+(p.can_create_room===true)+'" aria-label="'+e(p.nickname)+' 약속 만들기 권한" data-action="toggle-room-creator" data-id="'+e(p.id)+'"><span class="creator-label">약속 만들기</span><span class="switch-track" aria-hidden="true"><i></i></span></button><button type="button" class="btn danger" data-action="remove-member" data-id="'+e(p.id)+'">탈퇴</button></div>';
}
export function friendsPanel(S,{e,avatar}){
 const d=S.data,all=d.friendships||[],incoming=incomingFriends(d),outgoing=all.filter(x=>x.status==='pending'&&x.requested_by===d.me.id),friends=all.filter(x=>x.status==='accepted'),byId=new Map(d.profiles.map(p=>[p.id,p]));
 const button=(action,id,label,extra='secondary')=>'<button type="button" class="btn '+extra+'" data-action="friend-'+action+'" data-id="'+e(id)+'">'+label+'</button>';
 const member=(f,kind)=>{const p=byId.get(f.other_id);if(!p)return '';return '<div class="friend-list-row">'+avatar(p,true)+'<strong>'+e(p.nickname)+'</strong><div class="friend-row-actions">'+(kind==='incoming'?button('accept',p.id,'수락','')+button('decline',p.id,'거절'):kind==='outgoing'?button('cancel',p.id,'취소'):button('remove',p.id,'삭제','danger'))+'</div></div>'};
 return '<button class="text-btn back-link" data-action="rooms">‹ 약속방</button><section class="card form"><div class="section-title"><h2>친구 관리</h2><button type="button" class="text-btn" data-action="friends-refresh">새로고침</button></div><form id="friend-request-form" class="form"><label for="friend-name">닉네임으로 친구 찾기</label><div class="friend-search"><input type="text" id="friend-name" name="nickname" value="'+e(S.friendName||'')+'" maxlength="20" placeholder="친구의 정확한 닉네임" required autocomplete="off"><button class="btn" type="submit">친구 신청</button></div></form></section>'+
 (incoming.length?'<section class="card"><div class="section-title"><h2>받은 신청</h2><span class="muted">'+incoming.length+'명</span></div>'+incoming.map(f=>member(f,'incoming')).join('')+'</section>':'')+
 (outgoing.length?'<section class="card"><div class="section-title"><h2>보낸 신청</h2><span class="muted">'+outgoing.length+'명</span></div>'+outgoing.map(f=>member(f,'outgoing')).join('')+'</section>':'')+
 '<section class="card"><div class="section-title"><h2>내 친구</h2><span class="muted">'+friends.length+'명</span></div>'+(friends.length?friends.map(f=>member(f,'accepted')).join(''):'<p class="hint">서로 신청을 수락하면 여기에 친구가 나타나요.</p>')+'</section>';
}

export function roomPersonDialog(S,person,e,avatar){
 if(!person||person.id===S.data.me.id)return '';
 const relation=(S.data.friendships||[]).find(f=>f.other_id===person.id),id=e(person.id);
 let action='';
 if(!relation)action='<button type="button" class="btn full" data-action="room-friend-add">친구 추가</button>';
 else if(relation.status==='accepted')action='<span class="person-status accepted">✓ 이미 친구예요</span>';
 else if(relation.requested_by===S.data.me.id)action='<span class="person-status pending">친구 신청을 보냈어요</span>';
 else action='<p class="hint">이 친구가 먼저 친구 신청을 보냈어요.</p><div class="person-actions"><button type="button" class="btn secondary" data-action="friend-decline" data-id="'+id+'">거절</button><button type="button" class="btn" data-action="friend-accept" data-id="'+id+'">수락</button></div>';
 return '<div class="album-dialog-shade"><section class="album-dialog room-person-dialog" role="dialog" aria-modal="true" aria-label="'+e(person.nickname)+'의 친구 정보"><button class="text-btn person-close" type="button" data-action="room-person-close" aria-label="닫기">✕</button><div class="person-avatar">'+avatar(person)+'</div><h2>'+e(person.nickname)+'</h2>'+action+'</section></div>';
}
