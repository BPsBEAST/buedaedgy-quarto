'use strict';
(() => {
const E=Nexo,$=id=>document.getElementById(id);
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('buedaedgy.nexo.'+key))??fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem('buedaedgy.nexo.'+key,JSON.stringify(value))}catch{}};
let state=null,mode='human',names=['Jogador 1','Jogador 2'],difficulty='normal',startPlayer=0,selected=[],placement=null,botTimer=0,resultTimer=0,toastTimer=0,confirmFn=null,matchId='',lastAnimated=null,active=false;
let stats=read('stats',{games:0,p1:0,p2:0,draws:0,history:[]});if(!stats||!Array.isArray(stats.history))stats={games:0,p1:0,p2:0,draws:0,history:[]};
const busy=()=>mode==='computer'&&state?.turn===1&&state?.phase!=='end';
const token=id=>{const [shape,material,height,core]=E.PIECES[id].traits;const el=document.createElement('span');el.className='token '+(material?'blue':'silver')+' shape-'+shape+' '+(height?'tall':'short')+(core?' core':'');el.setAttribute('aria-hidden','true');return el};
const txt=(tag,value,cls)=>{const el=document.createElement(tag);el.textContent=value;if(cls)el.className=cls;return el};
const freshId=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
function toast(message){clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=message;toastTimer=setTimeout(()=>$('toast').hidden=true,2400)}
function cancelTimers(){clearTimeout(botTimer);clearTimeout(resultTimer);botTimer=resultTimer=0}
function save(){if(state)write('match',{mode,names,difficulty,startPlayer,matchId,history:state.history})}
function restore(){try{const saved=read('match',null);if(!saved||!['human','computer'].includes(saved.mode)||!Array.isArray(saved.names)||saved.names.length!==2||!saved.names.every(n=>typeof n==='string'&&n.length>0&&n.length<=24)||!Array.isArray(saved.history)||saved.history.length>50||typeof saved.matchId!=='string')return null;const restored=E.replay(saved.startPlayer,saved.history);return {...saved,state:restored}}catch{return null}}
function updateResume(){$('resume').hidden=!restore()||restore().state.phase==='end'}
function setMode(m){mode=m;$('human').classList.toggle('active',m==='human');$('computer').classList.toggle('active',m==='computer');$('human').setAttribute('aria-pressed',String(m==='human'));$('computer').setAttribute('aria-pressed',String(m==='computer'));$('name2Label').hidden=m==='computer';$('difficultyLabel').hidden=m!=='computer'}
function begin(again=false){cancelTimers();if(again){startPlayer=1-startPlayer}else{names=[$('name1').value.trim().slice(0,24)||'Jogador 1',mode==='computer'?'Computador':$('name2').value.trim().slice(0,24)||'Jogador 2'];difficulty=$('difficulty').value;startPlayer=0}state=E.create(startPlayer);matchId=freshId();selected=[];placement=null;lastAnimated=null;active=true;save();openGame()}
function openGame(){$('menu').hidden=true;$('game').hidden=false;render();scheduleBot()}
function showMenu(){cancelTimers();active=false;save();$('game').hidden=true;$('menu').hidden=false;$('setup').hidden=true;$('menuNotice').textContent='';updateResume()}
function confirm(title,detail,action){$('confirmTitle').textContent=title;$('confirmText').textContent=detail;confirmFn=action;$('confirmDialog').showModal()}
function playerCard(i){const node=$('player'+i);node.replaceChildren();node.classList.toggle('active',state.phase!=='end'&&state.turn===i);const initial=names[i].split(/\s+/).slice(0,2).map(n=>n[0].toLocaleUpperCase('pt-PT')).join('');const info=document.createElement('div');info.append(txt('strong',names[i]),txt('span',state.phase==='end'?(state.winner===i?'Vencedor':'Fim de jogo'):state.turn===i?(state.phase==='offer'?'Escolhe':'Coloca'):'Em espera','state'));node.append(txt('span',initial,'avatar'),info)}
const boardCells=Array.from({length:25},(_,i)=>{const b=document.createElement('button');b.type='button';b.className='cell';b.addEventListener('click',()=>placeAt(i));$('board').append(b);return b});
const reserveCells=E.PIECES.map(p=>{const b=document.createElement('button');b.type='button';b.className='piece-button';b.append(token(p.id));b.title=E.describe(p.id);b.setAttribute('aria-label',E.describe(p.id));b.addEventListener('click',()=>offerPick(p.id));$('reserve').append(b);return b});
function render(){
 if(!state)return;const end=state.phase==='end',offer=state.phase==='offer',human=!busy()&&!end;
 playerCard(0);playerCard(1);
 const count=24-state.pool.length;$('count').textContent=count+' / 24';$('progressFill').style.width=(count/24*100)+'%';
 $('phase').textContent=end?'PARTIDA TERMINADA':offer?'ESCOLHER OPÇÕES':'COLOCAR PEÇA';$('turnTitle').textContent=end?(state.winner===null?'Empate':names[state.winner]+' venceu'):names[state.turn];$('turnDot').hidden=end;
 const last=[...state.history].reverse().find(a=>a.type==='place');const justPlaced=last&&last!==lastAnimated;
 for(let i=0;i<25;i++){const b=boardCells[i],id=state.board[i];if(b.dataset.piece!==String(id)){b.replaceChildren();if(id!==null)b.append(token(id));b.dataset.piece=String(id)}
 const available=id===null&&!offer&&human&&placement!==null;const wins=state.winning?.line.includes(i);
 b.className='cell'+(id===null?' empty':'')+(available?' available':'')+(last?.cell===i?' last':'')+(wins?' win':'')+(justPlaced&&last.cell===i?' new':'');b.disabled=!available;b.setAttribute('aria-label',String.fromCharCode(65+i%5)+(Math.floor(i/5)+1)+': '+(id===null?'Livre':E.describe(id)))}
 if(justPlaced)lastAnimated=last;
 $('instruction').textContent=end?(state.winning?'Linha válida: '+state.winning.values.join(' · ')+'.':'A reserva terminou sem uma linha válida.'):busy()?'O computador está a pensar…':offer?'Seleciona '+Math.min(2,state.pool.length)+' '+(state.pool.length===1?'peça':'peças')+' para o adversário e confirma.':placement===null?'Escolhe uma das opções recebidas.':'Toca numa casa livre para colocar a peça.';
 $('trayLabel').textContent=end?'RESULTADO':offer?'RESERVA':'PEÇAS RECEBIDAS';$('trayTitle').textContent=end?'Fim da partida':offer?'Escolhe '+(state.pool.length===1?'uma peça':'duas peças'):'Escolhe uma';$('trayCount').textContent=offer?state.pool.length+' disponíveis':end?count+' jogadas':state.offered.length+' opções';
 $('game').querySelector('.tray').className='panel tray '+(end?'end':offer?'offer':'place');
 for(const p of E.PIECES){const b=reserveCells[p.id],spent=!state.pool.includes(p.id);b.className='piece-button'+(spent?' spent':'')+(selected.includes(p.id)&&offer?' selected':'')+(!offer&&state.offered.includes(p.id)?' offered':'');b.disabled=spent||!offer||!human;b.firstChild.hidden=spent;b.setAttribute('aria-pressed',String(offer&&selected.includes(p.id)))}
 $('offerPreview').replaceChildren();$('offerPreview').hidden=offer||end;
 if(!offer&&!end){for(const id of state.offered){const b=document.createElement('button');b.className='piece-button'+(placement===id?' selected':'');b.title=E.describe(id);b.setAttribute('aria-label',E.describe(id));b.setAttribute('aria-pressed',String(placement===id));b.disabled=!human;b.append(token(id));b.addEventListener('click',()=>{placement=id;render();$('pieceInfo').textContent=E.describe(id);const target=$('offerPreview').children[state.offered.indexOf(id)];target?.focus({preventScroll:true})});$('offerPreview').append(b)}}
 $('confirmOffer').hidden=!offer||end;$('confirmOffer').disabled=!human||selected.length!==Math.min(2,state.pool.length);$('confirmOffer').textContent=selected.length?'Entregar opções ('+selected.length+'/'+Math.min(2,state.pool.length)+')':'Entregar opções';
 $('pieceInfo').textContent=end?(state.winning?'Atributos em comum: '+state.winning.traits.map(i=>E.ATTRS[i]).join(' e '):'Nenhuma combinação válida.'):offer&&selected.length?E.describe(selected.at(-1)):!offer&&placement!==null?E.describe(placement):'Seleciona uma peça para ver os atributos.';
 $('resultInline').hidden=!end;
}
function offerPick(id){if(!active||state.phase!=='offer'||busy()||!state.pool.includes(id))return;const limit=Math.min(2,state.pool.length);if(selected.includes(id))selected=selected.filter(x=>x!==id);else if(selected.length===limit){toast('Retira uma seleção antes de escolher outra.');return}else selected.push(id);render()}
function placeAt(cell){if(!active||busy()||state.phase!=='place'||placement===null)return;perform({type:'place',id:placement,cell})}
function perform(action){if(!active)return;try{state=E.apply(state,action)}catch(e){toast(e.message);return}selected=[];placement=state.phase==='place'&&state.offered.length===1?state.offered[0]:null;save();render();if(state.phase==='end'){record();resultTimer=setTimeout(()=>{if(active&&state.phase==='end')showResult()},550)}else scheduleBot()}
function scheduleBot(){clearTimeout(botTimer);if(!active||!busy())return;const before=state;botTimer=setTimeout(()=>{if(!active||state!==before||!busy())return;const action=E.bot(state,difficulty);if(action)perform(action)},520)}
function record(){if(stats.history.some(x=>x.id===matchId))return;stats.games++;if(state.winner===null)stats.draws++;else if(state.winner===0)stats.p1++;else stats.p2++;stats.history.unshift({id:matchId,result:state.winner===null?'Empate':names[state.winner]+' venceu',mode:mode==='computer'?'Computador':'Local'});stats.history=stats.history.slice(0,20);write('stats',stats)}
function showStats(){const node=$('statsDetail');node.replaceChildren();const summary=document.createElement('div');summary.className='statSummary';for(const [v,l] of [[stats.games,'Partidas'],[stats.p1,'Vitórias J1'],[stats.draws,'Empates']]){const d=document.createElement('div');d.append(txt('strong',String(v)),txt('span',l));summary.append(d)}node.append(summary,txt('p','Vitórias do jogador 2: '+stats.p2));if(stats.history.length){node.append(txt('small','ÚLTIMAS PARTIDAS'));for(const item of stats.history.slice(0,5)){const d=document.createElement('div');d.className='history-row';d.append(txt('strong',item.result),txt('span',item.mode));node.append(d)}}$('statsDialog').showModal()}
function showResult(){if(state.phase!=='end')return;record();$('resultTitle').textContent=state.winner===null?'Empate':names[state.winner]+' venceu!';$('resultText').textContent=state.winning?'Quatro peças com '+state.winning.values.join(' e ')+' em comum.':'Todas as peças foram usadas. Nenhuma linha válida.';if(!$('results').open)$('results').showModal()}
$('local').onclick=()=>{$('setup').hidden=!$('setup').hidden;setMode(mode);if(!$('setup').hidden)$('start').scrollIntoView({block:'nearest',behavior:'smooth'})};
$('online').onclick=()=>toast('Online ficará disponível com a integração no OS.');
$('human').onclick=()=>setMode('human');$('computer').onclick=()=>setMode('computer');
$('start').onclick=()=>{const saved=restore();if(saved&&saved.state.phase!=='end')confirm('Nova partida?','A partida guardada será substituída.',()=>begin());else begin()};
$('resume').onclick=()=>{const saved=restore();if(!saved)return;({state,mode,names,difficulty,startPlayer,matchId}=saved);selected=[];placement=state.offered.length===1?state.offered[0]:null;lastAnimated=null;active=true;openGame()};
$('confirmOffer').onclick=()=>{if(!busy())perform({type:'offer',ids:selected})};
$('restart').onclick=()=>confirm('Reiniciar partida?','A partida atual será substituída por uma nova.',()=>begin(true));
$('leave').onclick=()=>showMenu();$('showResult').onclick=showResult;$('next').onclick=()=>{$('results').close();begin(true)};$('resultMenu').onclick=()=>{$('results').close();showMenu()};
$('showStats').onclick=showStats;$('help').onclick=()=>$('rules').showModal();$('accountPreview').onclick=()=>$('accountDialog').showModal();
$('confirmAction').onclick=()=>{$('confirmDialog').close();const fn=confirmFn;confirmFn=null;fn?.()};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
for(const d of document.querySelectorAll('dialog'))d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
if(location.pathname.includes('/modules/'))document.querySelectorAll('a.brand,a.backHub,a.accountReturn').forEach(a=>a.href='../../../#biblioteca');
updateResume();
})();
