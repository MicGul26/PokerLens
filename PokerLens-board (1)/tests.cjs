const fs=require('node:fs'),assert=require('node:assert/strict')
const path=fs.existsSync('dist/engine.js')?'dist/':''
const nodes={},document={addEventListener(){},getElementById:id=>nodes[id]??={style:{},children:[{},{},{}],showModal(){},close(){}}},window={},localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
eval(['engine','art','app'].map(n=>fs.readFileSync(path+n+'.js','utf8')).join('\n')+`
assert.equal(s.actor,3)
for(let n=2;n<=9;n++){
 for(let d=0;d<n;d++){
 let game=fresh();game.on=game.on.map((_,i)=>i<n);game.d=d
 let z=state(game)
 assert.equal(z.actor,n===2?d:(d+3)%n)
 for(let street=0;street<4;street++){
 if(street)assert.equal(z.actor,(d+1)%n)
 for(let i=0;i<n;i++){
 let e={i:z.actor,type:z.due?'call':'check'}
 assert(legal(z,e));game.events.push(e);z=state(game)
 }
 assert.equal(z.actor,undefined)
 game.events.push({type:'next'});z=state(game)
 }
 assert.equal(z.street,4);assert.equal(z.pot,200*n)
 }
}
let g=fresh();g.str=400;g.mode='Everyone';g.ante=25
assert.equal(state(g).pot,925);assert.equal(state(g).actor,4)
g.mode='Big blind';assert.equal(state(g).pot,725)
g=fresh();g.stack[4]=700;g.events.push({type:'raise',to:600,i:3})
assert.equal(state(g).low,700)
g.events.push({type:'raise',to:700,i:4})
for(let i of [5,6,7,8,0,1,2])g.events.push({type:'fold',i})
assert.equal(state(g).canRaise,false);assert.equal(state(g).due,100)
h.cards=['As','Ah','','','','','']
act(4,'call');advance();advance();assert.equal(s.street,0);assert.equal(s.actor,3)
act(3,'raise',600);assert.equal(s.actor,5)
for(let i of [5,6,7,8])act(i,'fold')
advise();assert.equal(advice().type,'raise');assert($('stage').innerHTML.includes('class="gold"'))
act(0,'call');assert.equal(grades().length,1);undo();assert.equal(grades().length,0);assert.equal(s.actor,0)
act(0,'call');act(1,'fold');act(2,'fold')
for(let cards of [['2d','3c','5h'],['9c'],['Ac']]){
 advance()
 for(let card of cards)$('deal').onclick({target:{closest:()=>({dataset:{card}})}})
 for(let i of [3,4,0])act(i,'check')
}
advance();assert.equal(s.street,4)
save();$('store').onclick();let end=h.events.length
loadHand(0,true);assert.equal(h.cards[2],'');for(let i=0;i<end;i++)step(1)
assert.equal(s.street,4);assert.equal(h.cards[6],'Ac');assert.equal(grades().length,4)
exitReplay();undo();assert.equal(s.street,3)
assert(score(['As','2s','3s','4s','5s','Ah','Ac'])>score(['As','Ad','Ac','Ah','5s','6s','7s']))
let test=fresh();test.hero=3;test.cards=["As","Ah","Ac","Ad","Ks","Qs","2d"];let st=state(test);let first=review(test,st,{type:"raise",i:3,to:600});test.shown[4]=["Kh","Kd"];assert.deepEqual(review(test,st,{type:"raise",i:3,to:600}),first);st.street=4;assert.equal(hindsight(test,st),100);test.cards=["As","Ah","Ac","Kc","Ks","Qs","2d"];assert.equal(hindsight(test,st),0);
// Three-way AK suited regression
h=fresh();h.on=h.on.map((_,i)=>[0,1,8].includes(i))
h.cards[0]='As';h.cards[1]='Ks';h.shown[1]=['Ah','Jh'];h.shown[8]=['Qh','Qd']
render();advance()
act(0,'raise',1200);act(1,'raise',2200);act(8,'raise',7800)
assert.equal(s.due,6600);assert.equal(s.pot,11200)
const rec=advice()
assert.equal(rec.type,'call')
assert.equal(rec.price,37)
assert.equal(review(h,s,{i:0,type:'raise',to:20000}).name,'Close')
advise()
assert($('right').innerHTML.includes('class="hinting"'))
assert($('right').innerHTML.includes('Best move · Call $66'))
assert(!$('controls').innerHTML.includes('Flip'))
assert.equal(($('stage').innerHTML.match(/class="tableHand/g)||[]).length,3)
assert($('stage').innerHTML.includes('Seat 2 hole card 2 Jh'))
assert($('stage').innerHTML.includes('Seat 1 hole card 1 As'))
unit=true;render();assert($('right').innerHTML.includes('Best move · Call 33 BB'))
unit=false;act(0,'call')
assert.equal(s.pot,17800);assert.equal(grades().at(-1).name,'Best')
assert.equal(grades().at(-1).why,rec.why)
assert($('stage').innerHTML.includes('Call $66'))
assert(!$('right').innerHTML.includes('class="hinting"'))
assert($('right').innerHTML.includes('Best move · Call $66'))
save();$('store').onclick();loadHand(0,true);step(4)
assert.equal(grades().at(-1).name,'Best')
assert($('stage').innerHTML.includes('Seat 2 hole card 2 Jh'))
exitReplay();undo();assert.deepEqual(advice(),rec)
console.log(rec)
// Enter a river, a partial flop and a turn while facing the same preflop raise.
assert.equal(($('stage').innerHTML.match(/class="card future/g)||[]).length,5)
const initialGrades=grades(),initialKnown=hindsight(h,s)
advise()
for(const [k,c] of [[6,'2s'],[3,'Qs'],[5,'Ts']]){
 picker(k);choose(c,k<5?2:k,k<5?5:k+1)
 assert(hint);assert.deepEqual(advice(),rec);assert.deepEqual(grades(),initialGrades)
 assert.equal(hindsight(h,s),initialKnown)
 assert(card(k).includes('future face'));assert(!card(k).includes('disabled'))
}
advance();assert.equal(s.street,0)
act(0,'call');act(1,'call')
const beforeFlop=grades()
advance()
function dealClick(c){$('deal').onclick({target:{closest:()=>({dataset:{card:c}})}})}
dealClick('2s');dealClick('Js');assert.equal(s.street,0)
dealClick('3h');assert.equal(s.street,1)
assert.deepEqual(h.cards.slice(2),['Js','Qs','3h','Ts','2s'])
assert.deepEqual(grades(),beforeFlop)
assert(!card(2).includes('future'));assert(card(5).includes('future'))
act(1,'check');act(8,'check')
const onFlop=advice()
picker(6);choose('9s',6,7);assert.deepEqual(advice(),onFlop)
act(0,'check');let past=grades()
advance();assert.equal(s.street,2);assert(!card(5).includes('future'))
assert.deepEqual(grades(),past)
undo();assert(card(5).includes('future face'));assert.equal(h.cards[5],'Ts')
advance();act(1,'check');act(8,'check')
assert.equal(advice().eq,100)
act(0,'check');advance();assert.equal(s.street,3)
assert(!card(6).includes('future'));assert.equal(h.cards[6],'9s')
console.log('Passed early board entry, incomplete flop, duplicates, reveal, undo and review isolation')
console.log('Passed rotation, heads-up, all streets, straddle, antes, short raises, queue, hint, grades, undo, save and replay')
`)
