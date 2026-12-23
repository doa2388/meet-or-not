import {animals,animalImage,iconImage,defaultChoice,savedChoice} from './animal-art.js?v=20261224-10';
export function newDraft(p){
 const choices=Object.fromEntries(Object.keys(animals).map(a=>[a,defaultChoice(a)]));
 const saved=savedChoice(p);if(saved)choices[saved.animal]={coat:saved.coat,detail:saved.detail};
 return {animal:saved?.animal||'cat',choices};
}
export function profileEditor(S,e){
 const p=S.data.me,a=S.animal,d=S.animalDrafts[a],config=animals[a];
 const group=(field,label,opts,selected)=>'<div class="profile-options-section"><h3>'+label+'</h3><div class="character-options profile-options" style="--option-count:'+Object.keys(opts).length+'" role="group" aria-label="'+label+' 선택">'+Object.entries(opts).map(([key,o])=>'<button type="button" class="character-option '+(selected===key?'selected':'')+'" data-action="animal-option" data-field="'+field+'" data-value="'+key+'" title="'+e(o.label)+'" aria-label="'+e(o.label)+'" aria-pressed="'+(selected===key)+'">'+(o.glyph?'<span class="custom-glyph glyph-'+o.glyph+'" aria-hidden="true"></span>':iconImage(o.icon))+'</button>').join('')+'</div></div>';
 const ears={up:{label:'쫑긋귀',glyph:'arrow-up'},flop:{label:'처진귀',glyph:'arrow-down'}};
 const dogFur={smooth:{label:'매끈털',glyph:'smooth'},fluffy:{label:'복실털',glyph:'fluffy'}};
 const sections=[group('coat',a==='gecko'?'무늬':a==='dog'?'털색':'털',config.coat,d.coat)];
 if(a==='cat')sections.push(group('detail','눈동자',config.detail,d.detail));
 if(a==='dog'){const [fur,ear]=d.detail.split('-');sections.push(group('ear','귀',ears,ear),group('fur','털 모양',dogFur,fur))}
 if(a==='rabbit')sections.push(group('detail','귀',{up:ears.up,lop:{label:'롭이어',glyph:'arrow-down'}},d.detail));
 return '<section class="card character-editor"><form id="character-form" class="form"><div class="animal-tabs" role="group" aria-label="동물 선택">'+Object.entries(animals).map(([id,x])=>'<button type="button" class="'+(a===id?'current':'')+'" data-action="animal-tab" data-animal="'+id+'" title="'+x.label+'" aria-label="'+x.label+'" aria-pressed="'+(a===id)+'"><img class="species-icon" src="./assets/characters/icons/silhouette-'+id+'.png" alt="" draggable="false"></button>').join('')+'</div><div class="character-stage"><div class="character-art">'+animalImage(a,d.coat,d.detail)+'</div></div><div class="customization"><h2>커스터마이징</h2>'+sections.join('<hr class="profile-divider">')+'</div><hr class="profile-divider"><div class="field"><label for="character-nickname">닉네임</label><input id="character-nickname" name="nickname" required maxlength="20" value="'+e(S.characterNickname)+'">'+(p.pin_enabled?'<p class="hint">닉네임을 변경하면 다음 로그인부터 새 닉네임과 기존 PIN을 사용해요.</p>':'')+'</div><button type="submit" class="btn full">저장하기</button></form></section>';
}
