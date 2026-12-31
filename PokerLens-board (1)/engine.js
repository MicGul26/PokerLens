// All monetary values are integer cents. Replay derives state from the event list.
const streets=['Preflop','Flop','Turn','River','Showdown'], ranks='23456789TJQKA', suits='shdc'
const deck=[...suits].flatMap(s=>[...ranks].map(r=>r+s))
function fresh(){return {shown:Array.from({length:9},()=>["",""]),names:Array(9).fill(""),ante:0,mode:"Off",str:0,base:20000,hero:0,d:0,on:Array(9).fill(true),stack:Array(9).fill(null),bb:200,sb:100,cards:Array(7).fill(''),events:[],started:false}}
function order(h,from){return Array.from({length:9},(_,k)=>(from+k+1)%9).filter(i=>h.on[i])}
function state(h){
 let ids=order(h,h.d),n=ids.length,pos=[],sb=n===2?h.d:ids[0],bb=n===2?ids[0]:ids[1]
 ids.forEach((i,k)=>pos[i]=({2:['BB','BTN/SB'],3:['SB','BB','BTN'],4:['SB','BB','CO','BTN'],5:['SB','BB','UTG','CO','BTN'],9:["SB","BB","UTG","UTG+1","MP","LJ","HJ","CO","BTN"],8:["SB","BB","UTG","MP","LJ","HJ","CO","BTN"],7:["SB","BB","UTG","LJ","HJ","CO","BTN"],6:['SB','BB','UTG','HJ','CO','BTN']})[n][k])
 let p=h.stack.map((v,i)=>({left:v??h.base??Infinity,in:0,total:0,out:!h.on[i],last:'',at:null})),s={p,pos,sb,bb,street:0,pot:0,bet:h.bb,min:h.bb,log:[]}
 function put(i,v,label){
 let a=p[i],cost=Math.min(a.left,v-a.in); a.left-=cost;a.in+=cost;a.total+=cost;s.pot+=cost;a.last=label
 s.log.push({i,label,cost,to:a.in,street:s.street,all:!a.left})
 }
 if(h.mode!=='Off')for(let i of ids)if(h.mode==='Everyone'||i===bb){
 put(i,h.ante,'Ante');p[i].in=0
 }
 put(sb,h.sb,'Small blind');put(bb,h.bb,'Big blind')
 function next(from){
 let live=ids.filter(i=>!p[i].out),able=live.filter(i=>p[i].left)
 s.won=live.length===1?live[0]:null
 s.actor=undefined
 if(s.won!=null||s.street===4)return
 if(able.length===1)s.bet=Math.min(s.bet,Math.max(...p.map(a=>a.in)))
 s.actor=order(h,from).find(i=>able.includes(i)&&(p[i].in<s.bet||able.length>1&&p[i].at===null))
 }
 let first=bb
 if(h.str&&n>2){first=order(h,bb)[0];put(first,h.str,'Straddle');s.bet=s.min=h.str}
 next(first)
 for(let e of h.events){
 if(e.type==='next'){
 s.street++;s.bet=0;s.min=h.bb;p.forEach(a=>{a.in=0;a.last='';a.at=null});next(h.d);continue
 }
 let i=e.i,a=p[i]
 if(i!==s.actor)throw Error('Wrong seat')
 if(e.type==='fold')a.out=true
 let t=e.type==='raise'?e.to:e.type==='call'?s.bet:a.in
 put(i,t,e.type==='raise'?(s.bet?'Raise':'Bet'):e.type==='call'?'Call':e.type==='fold'?'Fold':'Check')
 if(a.in>s.bet){s.min=Math.max(s.min,a.in-s.bet);s.bet=a.in}
 a.at=s.bet;next(i)
 }
 let a=p[s.actor]
 if(a){
 s.due=Math.min(a.left,s.bet-a.in);s.max=a.in+a.left
 s.canRaise=s.max>s.bet&&(a.at===null||s.bet-a.at>=s.min)&&ids.some(i=>i!==s.actor&&!p[i].out&&p[i].left)
 s.low=Math.min(s.max,s.bet+s.min)
 }
 return s
}
function legal(s,e){
 return e.i===s.actor&&(e.type==='fold'||e.type==='check'&&!s.due||e.type==='call'&&s.due>0||e.type==='raise'&&s.canRaise&&Number.isSafeInteger(e.to)&&e.to>=s.low&&e.to<=s.max)
}
// Exact best five-card rank from seven cards. Higher encoded ranks win.
function score(cards){
 let groups=[[],[],[],[]],cnt=Array(15).fill(0)
 for(let c of cards){let v=ranks.indexOf(c[0])+2;cnt[v]++;groups[suits.indexOf(c[1])].push(v)}
 let vals=cnt.map((n,i)=>i).filter(i=>cnt[i]).reverse()
 function straight(v){let run=0;for(let i=14;i>=1;i--){run=v.includes(i===1?14:i)?run+1:0;if(run===5)return i+4}return 0}
 function pack(k,v){for(let i=0;i<5;i++)k=k*15+(v[i]||0);return k}
 let f=groups.find(g=>g.length>=5),q=vals.find(v=>cnt[v]===4),t=vals.find(v=>cnt[v]===3),pairs=vals.filter(v=>cnt[v]>=2)
 if(f&&straight(f))return pack(8,[straight(f)])
 if(q)return pack(7,[q,vals.find(v=>v!==q)])
 if(t&&pairs.length>1)return pack(6,[t,pairs.find(v=>v!==t)])
 if(f)return pack(5,f.sort((a,b)=>b-a))
 if(straight(vals))return pack(4,[straight(vals)])
 if(t)return pack(3,[t,...vals.filter(v=>v!==t)])
 if(pairs.length>=2)return pack(2,[...pairs.slice(0,2),vals.find(v=>!pairs.slice(0,2).includes(v))])
 if(pairs.length)return pack(1,[pairs[0],...vals.filter(v=>v!==pairs[0])])
 return pack(0,vals)
}
const cache=new Map()
function recommend(h,s){
 let known=h.cards.slice(0,[2,5,6,7][s.street])
 if(!known.every(Boolean))return {name:'Ungraded',why:'Add your two cards to see a grade.'}
 let count=s.p.filter(a=>!a.out).length-1,key=known.join('')+count
 if(!cache.has(key)){
 let pool=deck.filter(c=>!known.includes(c)),sum=0,seed=1701
 for(let k=0;k<1800;k++){
 let take=7-known.length+count*2
 for(let j=0;j<take;j++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;let x=j+Math.floor(seed/4294967296*(pool.length-j));[pool[x],pool[j]]=[pool[j],pool[x]]}
 let board=known.slice(2).concat(pool.slice(0,7-known.length)),me=score(known.slice(0,2).concat(board)),ties=1
 for(let j=7-known.length;j<take;j+=2){let them=score(board.concat(pool.slice(j,j+2)));if(them>me){ties=0;break}if(them===me)ties++}
 if(ties)sum+=1/ties
 }
 cache.set(key,sum/1800)
 }
 const a=s.p[h.hero],cap=a.total+s.due
 const pot=s.p.reduce((total,b)=>total+Math.min(cap,b.total),0)
 const eq=Math.round(cache.get(key)*100),price=Math.round(100*s.due/(pot+s.due||1))
 const pressure=s.log.filter(l=>l.street===s.street&&l.label==='Raise').length
 const threshold=100/(count+1)+15+Math.min(20,pressure*6)
 const plan=opening(h,s)
 const type=plan||(s.due&&eq<price?'fold':s.canRaise&&eq>=threshold?'raise':s.due?'call':'check')
 const target=Math.min(s.max,Math.max(s.low,Math.round(s.bet+(s.pot+s.due)*.66)))
 let why
 if(plan)why=plan==='raise'?'This hand fits the opening range from '+s.pos[h.hero]+'. Raising can win the blinds or build a pot.':'This hand falls outside the estimated opening range from '+s.pos[h.hero]+'. Folding avoids a marginal spot.'
 else if(type==='fold')why='The call needs '+price+'% equity. Your estimated '+eq+'% falls short, even against random hands.'
 else if(type==='call'){
 why='Your estimated '+eq+'% equity '+(eq===price?'meets':'clears')+' the '+price+'% needed to call.'
 if(!s.canRaise)why+=' Raising is unavailable.'
 else if(pressure>=2)why+=' After '+pressure+' raises, another raise risks isolating you against stronger hands.'
 else why+=' Calling keeps weaker hands in without committing more chips.'
 }else if(type==='check')why='Checking costs nothing. At '+eq+'% estimated equity, there is little reason to build a bigger pot.'
 else why='With '+eq+'% estimated equity against '+count+' random '+(count===1?'hand':'hands')+', you can build the pot when weaker hands call.'
 return {type,target,why,eq,price,count,bet:s.bet,due:s.due,plan}
}

// Evaluate the recorded action against exactly the same decision as the hint.
function review(h,s,e){
 const r=recommend(h,s)
 if(!r.type)return r
 const best=r.type
 let name='Best',why=r.why
 if(e.type===best){
 if(best==='raise'&&e.to!==r.target){
 const ratio=(e.to-s.bet)/(r.target-s.bet)
 name=ratio>2?'Close':ratio>=.8&&ratio<=1.2?'Great':'Good'
 why+=' Your size was '+(ratio>1?'larger':'smaller')+' than suggested.'
 }
 }else if(e.type==='fold')name=r.eq-r.price>28?'Blunder':'Mistake'
 else if(e.type==='check')name='Good'
 else if(e.type==='call')name=best==='fold'?(r.price-r.eq>15?'Blunder':'Mistake'):r.plan?'Close':'Good'
 else name=best==='fold'||r.plan?'Mistake':'Close'
 return {...r,best,name,why,brilliant:name==='Best'&&best==='raise'&&r.eq>=88}
}

// Approximate first-in ranges. The number of players left determines position.
function opening(h,s){
 if(s.street||h.str||!s.canRaise||s.log.some(l=>['Call','Raise'].includes(l.label)))return null
 let [a,b]=h.cards,hi=Math.max(...[a,b].map(c=>ranks.indexOf(c[0])+2)),lo=ranks.indexOf(a[0])+ranks.indexOf(b[0])+4-hi
 let suited=a[1]===b[1],behind=s.p.filter(x=>!x.out).length-1
 let late=behind<=3,wide=behind<=2
 let ok=hi===lo&&hi>=(late?2:behind<=5?4:6)||
 hi===14&&(lo>=(wide?2:late?8:10)||suited&&(late||lo>=9||lo===5))||
 hi===13&&(lo>=(wide?8:late?10:12)||suited&&lo>=(wide?2:late?7:10))||
 hi>=10&&lo>=10&&(suited||late||hi===12&&behind<=5)||
 suited&&hi>=6&&hi-lo<=(late?2:1)&&(late||hi>=10)||
 wide&&hi>=9&&lo>=8||behind===1&&(hi>=12||hi-lo<=2||suited)
 return ok?'raise':'fold'
}

// Hindsight only. Grades and recommendations never read the opponent cards.
function hindsight(h,s){
 const hero=h.cards.slice(0,2),board=h.cards.slice(2,[2,5,6,7,7][s.street])
 if(!hero.every(Boolean))return null
 const rivals=h.shown.filter((_,i)=>i!==h.hero&&!s.p[i].out)
 const dead=h.shown.flat().filter(Boolean),pool=deck.filter(c=>![...hero,...board,...dead].includes(c))
 const missing=5-board.length+rivals.flat().filter(c=>!c).length
 const trials=missing?1800:1
 let seed=2027,equity=0
 for(let n=0;n<trials;n++){
 for(let j=0;j<missing;j++){
 seed=(Math.imul(1664525,seed)+1013904223)>>>0
 let x=j+Math.floor(seed/4294967296*(pool.length-j));[pool[x],pool[j]]=[pool[j],pool[x]]
 }
 let k=5-board.length,b=board.concat(pool.slice(0,k)),me=score(hero.concat(b)),tie=1
 for(let hand of rivals){
 let v=score(hand.map(c=>c||pool[k++]).concat(b))
 if(v>me){tie=0;break}
 if(v===me)tie++
 }
 if(tie)equity+=1/tie
 }
 return +(equity*100/trials).toFixed(1)
}
