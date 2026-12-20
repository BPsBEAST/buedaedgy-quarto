const assert=require('node:assert/strict'),E=require('../engine.js');
const s=E.create();
assert.equal(E.PIECES.length,24);
assert.equal(new Set(E.PIECES.map(p=>p.traits.join(','))).size,24);
assert.equal(E.LINES.length,28);
assert.throws(()=>E.apply(s,{type:'offer',ids:[0,0]}));
assert.throws(()=>E.apply(s,{type:'offer',ids:[0,24]}));
assert.throws(()=>E.apply(s,{type:'offer',ids:[0,1]},1));
const p=E.apply(s,{type:'offer',ids:[0,1]});
assert.equal(p.turn,1);assert.equal(p.phase,'place');
assert.throws(()=>E.apply(p,{type:'place',id:2,cell:0}));
assert.throws(()=>E.apply(p,{type:'place',id:0,cell:25}));
const n=E.apply(p,{type:'place',id:0,cell:0});assert.equal(n.phase,'offer');assert.equal(n.turn,1);assert.equal(n.pool.length,23);assert.ok(n.pool.includes(1));assert.equal(s.board[0],null);
let board=Array(25).fill(null);[0,1,2,3].forEach((id,i)=>board[i]=id);assert.deepEqual(E.outcome(board).traits,[0,1]);
board=Array(25).fill(null);[0,5,10,15].forEach((id,i)=>board[i]=id);assert.equal(E.outcome(board),null);
board=Array(25).fill(null);[0,1,2,3].forEach((id,i)=>board[i*6]=id);assert.deepEqual(E.outcome(board).line,[0,6,12,18]);
board=Array(25).fill(null);[0,1,2,3].forEach((id,i)=>board[4+i*4]=id);assert.deepEqual(E.outcome(board).line,[4,8,12,16]);
for(const level of ['easy','normal','hard']){for(let game=0;game<4;game++){let cur=E.create(game%2);for(let turn=0;turn<48&&cur.phase!=='end';turn++){const m=E.bot(cur,level);cur=E.apply(cur,m);assert.equal(new Set(cur.board.filter(x=>x!==null)).size,24-cur.pool.length)}assert.equal(cur.phase,'end');assert.deepEqual(E.replay(game%2,cur.history),cur);if(cur.winning)assert.ok(cur.winning.traits.length>=2);else assert.equal(cur.pool.length,0);assert.throws(()=>E.apply(cur,{type:'offer',ids:[0,1]}));}}
console.log('PASS: attributes, 28 lines, invalid actions, turn ownership, all 3 bot levels, 12 complete games and replay.');
