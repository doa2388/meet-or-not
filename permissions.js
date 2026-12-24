export const canCreate=me=>!!me&&(me.role==='admin'||me.can_create_room===true);
export const canManage=(me,room)=>!!(me&&room&&(me.role==='admin'||room.created_by===me.id));
export const myFriendIds=data=>new Set((data?.friendships||[]).filter(f=>f.status==='accepted').map(f=>f.other_id));
export const incomingFriends=data=>(data?.friendships||[]).filter(f=>f.status==='pending'&&f.requested_by!==data.me.id);
export function inviteCandidates(data,profiles){
 const existing=new Set(profiles.map(p=>p.id)),friends=myFriendIds(data);
 return data.profiles.filter(p=>p.id!==data.me.id&&!existing.has(p.id)&&(data.me.role==='admin'||friends.has(p.id)));
}
