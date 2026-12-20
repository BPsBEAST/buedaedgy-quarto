/* Nexo — independent, deterministic rules, shared by local play and future server. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Nexo=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const SIZE=5, ATTRS=['forma','material','altura','núcleo'];
const VALUES=[['Circular','Quadrangular','Triangular'],['Prata','Azul'],['Baixa','Alta'],['Cheio','Vazio']];
const PIECES=Array.from({length:24},(_,id)=>Object.freeze({id,traits:Object.freeze([Math.floor(id/8),Math.floor(id/4)%2,Math.floor(id/2)%2,id%2])}));
const LINES=[];for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){const endR=r+3*dr,endC=c+3*dc;if(endR>=0&&endR<SIZE&&endC>=0&&endC<SIZE)LINES.push(Array.from({length:4},(_,i)=>(r+dr*i)*SIZE+c+dc*i))}
const BY_CELL=Array.from({length:25},(_,i)=>LINES.filter(l=>l.includes(i)));
function create(start=0){if(start!==0&&start!==1)throw Error('Jogador inválido');return {board:Array(25).fill(null),pool:PIECES.map(p=>p.id),offered:[],turn:start,phase:'offer',winner:null,winning:null,history:[]}}
function describe(id){return PIECES[id].traits.map((v,i)=>VALUES[i][v]).join(' · ')}
function outcome(board,lines=LINES){for(const line of lines){const ids=line.map(i=>board[i]);if(ids.some(id=>id===null))continue;const traits=ATTRS.map((_,i)=>i).filter(i=>ids.every(id=>PIECES[id].traits[i]===PIECES[ids[0]].traits[i]));if(traits.length>=2)return {line,traits,values:traits.map(i=>VALUES[i][PIECES[ids[0]].traits[i]])}}return null}
function apply(state,action,actor=state.turn){
 if(actor!==state.turn||state.phase==='end'||!action)throw Error('Não é a tua vez');
 if(action.type==='offer'&&state.phase==='offer'){
 const ids=action.ids;if(!Array.isArray(ids)||ids.length!==Math.min(2,state.pool.length)||new Set(ids).size!==ids.length||ids.some(id=>!state.pool.includes(id)))throw Error('Escolha inválida');
 return {...state,offered:[...ids],turn:1-state.turn,phase:'place',history:[...state.history,{actor,type:'offer',ids:[...ids]}]};
 }
 if(action.type==='place'&&state.phase==='place'){
 const {id,cell}=action;if(!state.offered.includes(id)||!Number.isInteger(cell)||cell<0||cell>=25||state.board[cell]!==null)throw Error('Peça ou posição inválida');
 const board=[...state.board];board[cell]=id;const pool=state.pool.filter(x=>x!==id);const winning=outcome(board);
 const end=!!winning||pool.length===0;return {...state,board,pool,offered:[],phase:end?'end':'offer',winner:winning?actor:null,winning,history:[...state.history,{actor,type:'place',id,cell}]}
 }throw Error('Ação inválida');
}
function placements(state){return state.board.flatMap((id,cell)=>id===null?[cell]:[])}
function winningCells(board,id){return board.flatMap((p,c)=>{if(p!==null)return [];const b=[...board];b[c]=id;return outcome(b,BY_CELL[c])?[c]:[]})}
function offerScore(state,id){return winningCells(state.board,id).length}
function bestOffer(state,level='normal',random=Math.random){const pool=[...state.pool];if(level==='easy'){for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}}else{pool.sort((a,b)=>offerScore(state,a)-offerScore(state,b)||a-b)}return {type:'offer',ids:pool.slice(0,Math.min(2,pool.length))}}
function positionScore(board,cell,id){const b=[...board];b[cell]=id;let score=0;for(const line of BY_CELL[cell]){const ids=line.map(i=>b[i]).filter(x=>x!==null);if(ids.length<2)continue;const n=ATTRS.filter((_,k)=>ids.every(x=>PIECES[x].traits[k]===PIECES[id].traits[k])).length;if(n>=2)score+=ids.length===3?4:1}return score}
function bot(state,level='normal',random=Math.random){
 if(state.phase==='offer')return bestOffer(state,level,random);
 if(state.phase!=='place')return null;
 const moves=state.offered.flatMap(id=>placements(state).map(cell=>({type:'place',id,cell})));
 const winning=new Map(state.offered.map(id=>[id,winningCells(state.board,id)]));const wins=moves.filter(m=>winning.get(m.id).includes(m.cell));if(wins.length)return wins[Math.floor(random()*wins.length)];
 if(level==='easy')return moves[Math.floor(random()*moves.length)];
 let best=-Infinity,chosen=moves[0];for(const m of moves){const next=apply(state,m);const safe=next.pool.filter(id=>!offerScore(next,id)).length;const score=(safe>=Math.min(2,next.pool.length)?100:0)+safe*2+positionScore(state.board,m.cell,m.id)*(level==='hard'?2:1)+(4-Math.abs(2-Math.floor(m.cell/5))-Math.abs(2-m.cell%5))*.15+random()*.1;if(score>best){best=score;chosen=m}}return chosen
}
function replay(start,history){return history.reduce((s,a)=>apply(s,a,a.actor),create(start))}
return Object.freeze({SIZE,ATTRS,VALUES,PIECES,LINES,create,describe,outcome,apply,bot,replay,winningCells});
});
