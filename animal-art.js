import {catImage} from './cat-art.js?v=20261224-10';
const option=(label,icon)=>({label,icon});
const white=option('흰색','cloud'),black=option('검정','heart'),tan=option('갈색','bread');
export const animals={
 cat:{label:'고양이',coatLabel:'털색',detailLabel:'눈색',coat:{white:option('올흰','cloud'),black:option('깜고','heart'),tuxedo:option('턱시도','bow'),orange:option('치즈','cheese'),calico:option('삼색','calico'),cow:option('젖소','cow-black')},detail:{amber:option('호박색','amber'),green:option('초록색','green'),blue:option('하늘색','blue'),copper:option('구리색','copper')}},
 dog:{label:'강아지',coatLabel:'털색',detailLabel:'외형',coat:{white,black,tan:option('연갈색','bread'),'brown-patch':option('갈색 얼룩','cow-brown'),'black-patch':option('검정 얼룩','cow-black')},detail:{'smooth-flop':option('매끈털 처진귀','smooth-flop'),'smooth-up':option('매끈털 쫑긋귀','smooth-up'),'fluffy-flop':option('복실털 처진귀','fluffy-flop'),'fluffy-up':option('복실털 쫑긋귀','fluffy-up')}},
 rabbit:{label:'토끼',coatLabel:'털색',detailLabel:'귀 모양',coat:{white,black,tan},detail:{up:option('쫑긋귀','smooth-up'),lop:option('롭이어','smooth-flop')}},
 gecko:{label:'도마뱀',coatLabel:'무늬',detailLabel:null,coat:{normal:option('노멀','banana'),'high-yellow':option('하이옐로','lemon'),tangerine:option('탠저린','orange'),'black-night':option('블랙나이트','coconut'),'mack-snow':option('맥스노우','dragonfruit')},detail:{none:option('기본','')}}
};
export function defaultChoice(animal){const a=animals[animal];return {coat:Object.keys(a.coat)[0],detail:Object.keys(a.detail)[0]}}
export function validChoice(animal,coat,detail){return Object.hasOwn(animals,animal)&&Object.hasOwn(animals[animal].coat,coat)&&Object.hasOwn(animals[animal].detail,detail)}
export function savedChoice(p){if(validChoice(p?.animal_type,p?.animal_coat,p?.animal_detail))return {animal:p.animal_type,coat:p.animal_coat,detail:p.animal_detail};if(validChoice('cat',p?.cat_coat,p?.cat_eye))return {animal:'cat',coat:p.cat_coat,detail:p.cat_eye};return null}
export function animalImage(animal,coat,detail){if(!validChoice(animal,coat,detail))return '';if(animal==='cat')return catImage(coat,detail);const folder={dog:'dogs',rabbit:'rabbits',gecko:'geckos'}[animal],file=animal==='gecko'?coat:detail+'-'+coat;return '<span class="animal-sprite" data-animal="'+animal+'" data-coat="'+coat+'" data-detail="'+detail+'"><img draggable="false" src="./assets/characters/'+folder+'/'+file+'.png'+(animal==='dog'?'?v=20261224-10':'')+'" alt=""></span>'}
export function iconImage(icon){return '<img class="option-icon" draggable="false" src="./assets/characters/icons/'+icon+'.png" alt="">'}
