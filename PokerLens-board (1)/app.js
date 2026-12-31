const $=id=>document.getElementById(id), modal=$('modal'),esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let h=fresh(),s,unit=false,openSeat=null,queue={},hint=false,replay=null,timer,slot=0,logKey='river.hands.1'
function toast(t){if(modal.open){let err=$('err')||document.createElement('p');err.id='err';err.style.color='#ffacaf';err.textContent=t;modal.append(err);return}$('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',3500)}
function dialog(title,html){modal.innerHTML='<h2>'+title+'<button class="bare" aria-label="Close" onclick="modal.close()">'+icon('close')+'</button></h2>'+html;modal.showModal()}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
function num(n){return n==null||n===Infinity?'':+(n/(unit?h.bb:100)).toFixed(3)}
function money(n){return unit?num(n)+' BB':'$'+num(n)}
function parse(v){return Math.round(Number(v)*(unit?h.bb:100))}
function label(i){return i===h.hero?'You':esc(h.names[i]||'Seat '+(i+1))}
function btn(id,t,fn,cls='',title=t){return `<button class="${cls}" title="${title}" aria-label="${title}" onclick="${fn}">${icon(id)}${t}</button>`}
for(let [id,ic,t] of [['analysis','chart','Analyzer'],['historyBtn','clock','Hand history'],['saveBtn','save','Save hand'],['newBtn','plus','New hand']])$(id).innerHTML=icon(ic)+'<span>'+t+'</span>'
function select(i){return h.on.map((v,k)=>v?`<option value="${k}" ${i===k?'selected':''}>Seat ${k+1} · ${s.pos[k]}</option>`:'').join('')}
function futureCard(i){return i>=2&&s.street<(i<5?1:i-3)}
function card(i,inPicker=false){
 const c=h.cards[i],future=!inPicker&&futureCard(i)
 const title=i<2?'Hole card '+(i+1):i<5?'Flop '+(i-1):streets[i-3]
 const label=title+' · '+(c||'Add card')+(future?' · not yet dealt':'')
 return `<button aria-label="${label}" title="${label}" class="card ${future?'future ':''}${c?'face '+c[1]:''}" ${replay?'disabled':''} onclick="picker(${i})">${c?symbol(c):icon('plus',22)}</button>`
}
function symbol(c){return (c[0]==='T'?'10':c[0])+'<span>'+('♠♥♦♣'[suits.indexOf(c[1])])+'</span>'}
function picker(i){
 if(replay)return
 if(hint&&!futureCard(i)){hint=false;render()}
 slot=i
 let start=i<2?0:i<5?2:i,end=i<2?2:i<5?5:i+1
 dialog(i<2?'Your cards':streets[i<5?1:i-3],`${futureCard(i)?'<p>Saved ahead of time. This card only counts once its street is dealt.</p>':''}<div class="pick">${Array.from({length:end-start},(_,k)=>'<div class="'+(k+start===slot?'selected':'')+'">'+card(k+start,true)+'</div>').join('')}</div><div class="deck">${[...suits].map(su=>[...ranks].reverse().map(r=>`<button class="${su}" ${used(r+su)?'disabled':''} onclick="choose('${r+su}',${start},${end})">${symbol(r+su)}</button>`).join('')).join('')}</div><div class="row"><button ${i>=2&&!futureCard(i)?'disabled':''} onclick="h.cards[slot]='';render();picker(slot)">Clear card</button><button class="primary" onclick="modal.close()">Done</button></div>`)
}
function choose(c,start,end){if(used(c)||replay)return;h.cards[slot]=c;render();let i=h.cards.findIndex((v,j)=>j>=start&&j<end&&!v);if(i<0)modal.close();else picker(i)}
function setup(){
 if(replay)return
 let field=(id,t,n)=>`<label>${t}<input type="number" min="0" step="0.01" id="${id}" value="${n==null?'':n/100}"></label>`
 dialog('Game settings',`<p>No-limit Texas Hold’em · amounts in dollars</p><div class="fields">${field('sb','Small blind',h.sb)}${field('bb','Big blind',h.bb)}<label>Ante<select id="mode" onchange="$('ante').disabled=this.value==='Off'">${['Off','Everyone','Big blind'].map(v=>'<option '+(v===h.mode?'selected':'')+'>'+v+'</option>').join('')}</select></label>${field('ante','Ante amount',h.ante)}${field('str','UTG straddle · 0 for off',h.str)}${field('base','Default stack · optional',h.base)}</div><p>Individual stacks override the default. Leave it blank for unknown stacks. A live straddle requires 3+ players and at least 2 BB.</p><button class="primary wide" onclick="applyGame()">Apply settings</button>`)
 $('ante').disabled=h.mode==='Off'
}
function applyGame(){
 let g={mode:$('mode').value}
 for(let k of ['sb','bb','ante','str','base']){let v=$(k).value;g[k]=Math.round(+v*100);if(g[k]<0||!Number.isSafeInteger(g[k]))return toast('Enter valid positive amounts')}
 if(g.mode==='Off')g.ante=0
 if(!g.bb||g.sb>g.bb||g.mode!=='Off'&&!g.ante||g.str&&g.str<2*g.bb)return toast('Check blinds, ante and straddle amounts')
 if(!$('base').value)g.base=null
 else if(!g.base)return toast('Enter a positive stack or leave it blank')
 change(g)
}
function change(g){
 if(replay)return
 if(Object.keys(g).every(k=>g[k]===h[k])){modal.close();return}
 if(h.started&&!confirm('Restart betting with the new setup? Community cards and actions will be cleared.')){render();return}
 if(g.hero!=null&&g.hero!==h.hero){
 let other=h.shown[g.hero]
 if(other.some(Boolean)){h.shown[h.hero]=h.cards.slice(0,2);h.cards.splice(0,2,...other);h.shown[g.hero]=['','']}
 }
 if(g.on)g.on.forEach((v,i)=>{if(!v)h.shown[i]=['','']})
 if(h.started)h.cards.fill('',2);Object.assign(h,g,{events:[],started:false});queue={};openSeat=null;hint=false;modal.close();render()
}
function dealerPicker(){
 if(replay)return
 dialog('Move dealer button','<p>Choose a seat. Blinds and action order will follow the button.</p><div class="fields">'+h.on.map((v,i)=>v?'<button class="'+(i===h.d?'primary':'')+'" onclick="change({d:'+i+'})">'+(i===h.hero?'You · ':'')+'Seat '+(i+1)+(i===h.d?' · D':'')+'</button>':'').join('')+'</div>')
}
function toggle(i){
 let on=h.on.slice();on[i]=!on[i]
 if(on.filter(Boolean).length<2)return toast('Keep at least two players')
 let next=order({...h,on},i)[0];change({on,d:on[h.d]?h.d:next,hero:on[h.hero]?h.hero:next})
}
function edit(i){
 if(replay)return
 dialog('Seat '+(i+1),`<button class="wide" style="margin-bottom:16px" onclick="${i===h.hero?'picker(0)':'opponent('+i+')'}">${icon('cards')} Hole cards ${(i===h.hero?h.cards.slice(0,2):h.shown[i]).map(mini).join('')}</button><label>Player name<input id="player" maxlength="14" value="${esc(h.names[i])}" placeholder="Seat ${i+1}"></label><label>Starting stack (${unit?'BB':'$'})<input id="amount" type="number" step="any" placeholder="${num(h.base)||'Unknown'}" value="${num(h.stack[i])}"></label><div class="row"><button onclick="change({hero:${i}})">Sit here</button><button onclick="change({d:${i}})">Set dealer</button><button class="primary" onclick="updateStack(${i},$('amount').value,$('player').value)">Save</button></div>`)
}
function updateStack(i,v,name){
 let stack=h.stack.slice(),names=h.names.slice()
 if(name!=null)names[i]=name
 stack[i]=v===''?null:parse(v)
 if(v!==''&&(!Number.isSafeInteger(stack[i])||stack[i]<=0)){render();return toast('Enter a positive stack or leave it blank')}
 if(stack[i]===h.stack[i]){h.names=names;modal.close();render()}else change({stack,names})
}
function grades(){
 let list=[],copy={...h,events:[]}
 for(let e of h.events){if(e.i===h.hero){let b=state(copy);list.push({...review(h,b,e),street:b.street,type:e.type==='raise'&&!b.bet?'bet':e.type})}copy.events.push(e)}
 return list
}
function advise(){
 if(replay)return
 if(!h.started||s.actor!==h.hero)return toast('Hints are available on your turn')
 if(!h.cards[0]||!h.cards[1]){hint=false;return picker(!h.cards[0]?0:1)}
 hint=!hint;openSeat=h.hero;render()
 if(hint)$('reviewPanel').scrollIntoView?.({block:'nearest',behavior:'smooth'})
}
function bestLabel(r){
 switch(r.best||r.type){
 case 'call':return 'Call '+money(r.due)
 case 'raise':return (r.bet?'Raise to ':'Bet ')+money(r.target)
 case 'check':return 'Check'
 case 'fold':return 'Fold'
 }
}
function advice(){return recommend(h,s)}
function handReview(g){
 let r=hint?advice():g
 if(!r)return '<div class="empty">'+icon('chart',26)+'</div><p class="center">Your moves will be graded here as you play.</p>'
 let title=hint?'<small>'+streets[s.street]+' · Your turn</small>':'<div class="row"><span>'+streets[r.street]+' · '+r.type+'</span><b class="grade '+r.name+'">'+r.name+'</b></div>'
 if(r.eq==null)return title+'<p>'+r.why+'</p>'
 return title+'<div class="bestMove">Best move · '+bestLabel(r)+(r.brilliant?' · Brilliant':'')+'</div><p>'+r.why+'</p><small>Equity vs. random hands '+r.eq+'%'+(r.due?' · Call price '+r.price+'%':'')+'</small>'
}
function act(i,type,to){
 if(!h.started||i!==s.actor){
 queue[i]={i,type,to};openSeat=h.started?s.actor:null;render();return
 }
 let e={i,type,to}
 if(!legal(s,e))return toast('Choose a legal action or raise size')
 delete queue[i];h.events.push(e);drain()
}
function drain(){
 hint=false;s=state(h)
 while(s.actor!=null&&queue[s.actor]){
 let e=queue[s.actor];delete queue[s.actor]
 if(!legal(s,e)){toast('Queued move unavailable. Choose another action.');break}
 h.events.push(e);s=state(h)
 }
 if(s.actor==null)queue={};openSeat=s.actor;render()
}
function advance(){
 if(replay)return step(1)
 if(!h.started){h.started=true;drain();return}
 if(s.actor!=null){openSeat=s.actor;render();return toast('Waiting for '+(s.actor===h.hero?'you':'seat '+(s.actor+1)))}
 if(s.won!=null||s.street===4)return save()
 if(s.street<3){
 let i=s.street===0?2:s.street+4
 const slots=i===2?[2,3,4]:[i],missing=slots.filter(k=>!h.cards[k])
 if(!missing.length)return next()
 dialog('Deal the '+streets[s.street+1].toLowerCase(),'<p>Fill the remaining slots to start the next street.</p><div class="pick" id="pending"></div><div class="deck" id="deal"></div>')
 let chosen=[]
 function paint(){
 $('pending').innerHTML=slots.map(k=>{
 const j=missing.indexOf(k),c=h.cards[k]||chosen[j]
 return c?'<button class="face card '+c[1]+'" '+(j<0?'disabled':'data-remove="'+j+'"')+'>'+symbol(c)+'</button>':'<span class="card">'+icon('plus')+'</span>'
 }).join('')
 $('pending').onclick=e=>{const j=e.target.closest('button')?.dataset.remove;if(j!=null){chosen.splice(+j,1);paint()}}
 $('deal').innerHTML=[...suits].map(su=>[...ranks].reverse().map(r=>`<button class="${su}" data-card="${r+su}" ${used(r+su)||chosen.includes(r+su)?'disabled':''}>${symbol(r+su)}</button>`).join('')).join('')
 $('deal').onclick=e=>{let c=e.target.closest('button')?.dataset.card;if(!c||chosen.includes(c)||used(c))return;chosen.push(c);if(chosen.length===missing.length){missing.forEach((k,j)=>h.cards[k]=chosen[j]);modal.close();next()}else paint()}
 }paint()
 }else next()
 function next(){h.events.push({type:'next'});queue={};drain()}
}
function undo(){
 if(replay)return step(-1)
 let e=h.events.pop();if(!e)h.started=false
 s=state(h)
 queue={};hint=false;openSeat=h.started?s.actor:null;render()
}
function raiseBox(i){
 let now=h.started&&s.actor===i,min=now?s.low:1,max=s.p[i].left+s.p[i].in
 let val=hint&&now?advice().target:now?min:''
 dialog(now&&!s.bet?'Bet':'Raise to',`<label>Total on this street (${unit?'BB':'$'})<input id="betSize" type="number" step="any" value="${num(val||null)}"></label><p>${now?'Minimum '+money(min)+' · ':''}${max===Infinity?'Unknown stack':'All-in '+money(max)}</p><div class="row">${now?[.5,1].map(f=>`<button onclick="$('betSize').value=${num(Math.min(max,Math.max(min,Math.round(s.bet+(s.pot+s.due)*f))))}">${f===1?'Pot':'½ pot'}</button>`).join(''):''}${max!==Infinity?`<button onclick="$('betSize').value=${num(max)}">All-in</button>`:''}<button class="primary" id="commit">${now?'Confirm':'Queue'}</button></div>`)
 $('commit').onclick=()=>{let v=parse($('betSize').value);if(!Number.isSafeInteger(v)||v<min||v>max)return toast('Amount outside the allowed range');modal.close();act(i,'raise',v)}
}
const loc=[[320,618],[103,509],[84,340],[103,171],[225,58],[415,58],[537,171],[556,340],[537,509]]
function tableHand(i,j){
 if(!h.on[i])return ''
 const hero=i===h.hero,pair=hero?h.cards.slice(0,2):h.shown[i]
 if(!pair.some(Boolean))return ''
 const side=['right','right','up','right','left','right','left','up','left'][j]
 return '<div class="tableHand '+side+'">'+pair.map((c,k)=>'<button class="card '+(c?'face '+c[1]:'unknown')+'" aria-label="Seat '+(i+1)+' hole card '+(k+1)+' '+(c||'unknown')+'" '+(replay?'disabled':'onclick="'+(hero?'picker('+k+')':'opponent('+i+','+k+')')+'"')+'>'+(c?symbol(c):'?')+'</button>').join('')+'</div>'
}
function seat(i){
 let j=(i-h.hero+9)%9
 let [x,y]=loc[j],a=s.p[i],active=h.started&&s.actor===i,hero=i===h.hero,off=!h.on[i],show=openSeat===i&&!replay&&s.won==null&&s.street<4&&!a.out&&a.left>0&&s.actor!=null
 let info=hint&&active&&hero?advice():null
 let pop=show?`<div class="pop ${y>400?'above':''}"><small>${active?(s.due?'Call '+money(s.due):'Your options'):'Queue action'}</small><div class="actions">${(active?['fold',s.due?'call':'check',...(s.canRaise?['raise']:[])]:['fold','check','call','raise']).map(t=>btn(t,t==='raise'&&active&&!s.bet?'Bet':t,t==='raise'?'raiseBox('+i+')':"act("+i+",'"+t+"')",info?.type===t?'gold':t)).join('')}</div>${info?'<small>'+bestLabel(info)+'</small>':''}</div>`:''
 let note=queue[i]?'Queued '+queue[i].type:a.last==='Small blind'||a.last==='Big blind'||a.last==='Straddle'?chips()+money(a.in):a.last+(a.in&&a.last!=='Fold'&&a.last!=='Check'?' '+money(a.last==='Call'?s.log.findLast(l=>l.i===i).cost:a.in):'')
 return `<div class="seat loc${j} ${hero?'hero':''} ${active?'turn':''} ${a.out?'out':''} ${show?'front':''}" style="--anchor:${x<130?130:x>500?30:80}px;left:${x}px;top:${y}px">
 ${tableHand(i,j)}<div class="player">${off?btn('plus','Seat '+(i+1),'toggle('+i+')','bare','Enable seat '+(i+1)):`
 <button class="portrait" title="Edit seat ${i+1}" onclick="edit(${i})">${avatar(i)}</button>
 <div class="details"><button class="name" onclick="edit(${i})"><b>${label(i)}</b><strong class="mobile">${hero?"You":i+1}</strong><em>${s.pos[i]}</em></button>
 <label class="stack">${unit?'':'$'}<input aria-label="Seat ${i+1} stack" type="number" step="any" placeholder="—" value="${num(h.started?a.left:(h.stack[i]??h.base))}" ${h.started||replay?'readonly':''} onclick="this.select()" onchange="updateStack(${i},this.value)">${unit?' BB':''}</label></div>
 ${!replay&&!a.out&&a.left>0&&s.actor!=null?btn('arrow','','menu('+i+')','arrow','Actions for seat '+(i+1)):''}`}</div>
 ${!off&&!h.started&&!replay?btn('minus','','toggle('+i+')','remove','Disable seat '+(i+1)):''}
 ${i===h.d?'<button class="dealer" title="Move dealer button" aria-label="Move dealer button" onclick="dealerPicker()">D</button>':''}
 ${note?`<span class="note" onclick="cancelQ(${i})">${note}${queue[i]?' ×':''}</span>`:''}${pop}</div>`
}
function cancelQ(i){delete queue[i];render()}
function menu(i){openSeat=openSeat===i?null:i;render()}
function mobileMenu(event){
 event.stopPropagation()
 $('hamburger').setAttribute('aria-expanded',$('navigation').classList.toggle('expanded'))
}
document.addEventListener('click',closeMenu)
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()})
function closeMenu(){
 $('navigation').classList.remove('expanded')
 $('hamburger').setAttribute('aria-expanded','false')
}
function render(){
 s=state(h)
 let done=s.won!=null||s.street===4,gs=grades(),g=gs.at(-1),locked=replay?'disabled':''
 $('left').innerHTML=`<article><h3>${icon('settings')} Table setup ${replay?'':btn('edit','','setup()','bare','Game settings')}</h3>
 <div class="settings"><div class="row"><span>Players</span><b>${h.on.filter(Boolean).length} / 9</b></div>
 <button class="row bare" onclick="setup()"><span>Blinds</span><b>${money(h.sb)} / ${money(h.bb)} ${icon('arrow',14)}</b></button>
 <button class="row bare" onclick="setup()"><span>Ante</span><b>${h.ante?money(h.ante)+(h.mode==='Everyone'?' each':' BB ante'):'Off'} ${icon('arrow',14)}</b></button>
 ${h.str?'<div class="row">Straddle<b>'+money(h.str)+'</b></div>':''}
 <div class="row">Display<div class="switch"><button class="${!unit?'on':''}" onclick="unit=false;render()">$</button><button class="${unit?'on':''}" onclick="unit=true;render()">BB</button></div></div>
 <hr><label class="row">Your seat<select ${locked} onchange="change({hero:+this.value})">${select(h.hero)}</select></label>
 <label class="row">Dealer<select ${locked} onchange="change({d:+this.value})">${select(h.d)}</select></label></div></article>
 <article><h3>${icon('cards')} Your cards</h3><div class="hole">${card(0)}${card(1)}</div><p class="center">${replay?'Replay':h.cards[0]&&h.cards[1]?'Click a card to change it':'Select your hole cards'}</p></article>`
 $('stage').innerHTML=`<div id="canvas"><div class="rail"><div class="felt"><div class="stitch"></div><div class="watermark">♠</div></div></div>
 <div class="middle"><div class="pot">${chips()} Pot <b>${money(s.pot)}</b></div>
 <div class="board"><div>${card(2)}${card(3)}${card(4)}<small>Flop</small></div><div>${card(5)}<small>Turn</small></div><div>${card(6)}<small>River</small></div></div>
 <div class="street">${s.won!=null?label(s.won)+' wins':streets[s.street]}</div></div>${h.on.map((_,i)=>seat(i)).join('')}</div>`
 $('controls').innerHTML=btn('undo','','undo()','square','Undo')+btn('play',replay?(h.events.length===replay.events.length?'Replay again':'Next action'):!h.started?'Start hand':done?'Save hand':s.actor!=null?'Next action':s.street===3?'Showdown':'Deal '+streets[s.street+1].toLowerCase(),'advance()','primary go')+btn('spark','','advise()','square tip '+(hint?'gold':''),'Show suggested move')
 $('controls').children[0].disabled=replay?!h.events.length:!h.started
 let log='',idx=0
 for(let k=0;k<=s.street;k++){
 log+='<div class="divider">'+streets[k]+'</div>'
 for(let l of s.log.filter(l=>l.street===k)){
 let gr=l.i===h.hero&&['Call','Check','Raise','Bet','Fold'].includes(l.label)?gs[idx++]:null
 log+=`<div class="entry"><div><b>${label(l.i)}</b> <em>${s.pos[l.i]}</em><small>${l.label}${l.label==='Raise'?' to':''}${l.all?' · All-in':''}</small></div><div>${l.cost?money(l.label==='Raise'?l.to:l.cost):''}${gr?`<small class="grade ${gr.name}">${gr.name}</small>`:''}</div></div>`
 }
 }
 $('right').innerHTML=`${replay?'<article class="row">Replay '+h.events.length+' / '+replay.events.length+'<button onclick="exitReplay()">Exit</button></article>':''}
 <article><h3>${icon('log')} Action log</h3><div id="log">${log}</div><div class="status"><i></i>${!h.started?'Ready to start':done?s.won!=null?label(s.won)+' wins '+money(s.pot):'Showdown · '+money(s.pot):s.actor!=null?s.actor===h.hero?'Your turn':label(s.actor)+' to act':'Round complete'}</div></article>
 <article id="reviewPanel" class="${hint?'hinting':''}"><h3>${icon('spark')} Hand review ${btn('info','','about()','bare','How grading works')}</h3><div aria-live="polite">${handReview(g)}</div><button class="wide reviewLink" onclick="knownView()">${icon('cards')} Known cards${h.shown.flat().filter(Boolean).length?' · '+h.shown.flat().filter(Boolean).length:''}</button></article>`
 $('log').scrollTop=$('log').scrollHeight
 $('saveBtn').disabled=!!replay
 $('tray').innerHTML=''
 if(window.matchMedia?.('(max-width:700px)').matches){
 $('mobileGame').innerHTML=icon('settings',16)+' $'+h.sb/100+' / $'+h.bb/100
 $('phoneBar').innerHTML='<div class="hole">'+card(0)+card(1)+'</div><div class="mobileMeta"><b>'+(replay?'Replay · '+h.events.length+'/'+replay.events.length:!h.started?'Your cards':s.won!=null?label(s.won)+' wins':s.actor==null?streets[s.street]:s.actor===h.hero?'Your turn':label(s.actor)+' to act')+'</b><small>'+h.on.filter(Boolean).length+' players · '+s.pos[h.hero]+'</small></div><div class="switch"><button class="'+(!unit?'on':'')+'" onclick="unit=false;render()">$</button><button class="'+(unit?'on':'')+'" onclick="unit=true;render()">BB</button></div>'
 }
 resize()
 // Keep the seat menu near the actor unless it would cover a hand or the board.
 const pop=document.querySelector?.('.seat .pop')
 if(pop){
 const box=pop.getBoundingClientRect()
 const blocked=Array.from(document.querySelectorAll('.tableHand,.player,.board,.pot,.seat:not(.front) .note')).some(el=>{
 const b=el.getBoundingClientRect()
 return box.left<b.right&&box.right>b.left&&box.top<b.bottom&&box.bottom>b.top
 })
 if(blocked||window.matchMedia('(max-width:700px)').matches){
 pop.querySelector('small').prepend(label(openSeat).replaceAll('&amp;','&')+' · ')
 $('tray').append(pop);resize()
 }
 }
}
function resize(){let el=$('stage');$('canvas').style.transform='translate(-50%,-50%) scale('+Math.min(el.clientWidth/650,el.clientHeight/680)+')'}
window.onresize=resize
window.matchMedia?.('(max-width:700px)').addEventListener('change',render)
function about(){dialog('How grading works',`<p>Grades range from Blunder and Mistake through Close, Good, Great and Best. A Best raise with very high estimated equity can also earn a Brilliant badge. These are coaching heuristics, not solver results.</p><p>Each estimate simulates 1,800 random deals against the remaining opponents using only cards visible on that street. Ties split equity. Call price is the call divided by the eligible pot after calling.</p><p>For unopened preflop pots, a position-based starting-hand rule takes priority over raw equity. Other hints compare equity with price and an aggression threshold based on opponent count and prior raises. Raise sizes start near two thirds of the pot after calling. No opponent ranges, rake, future betting, side-pot strategy or bluff success are modeled. A high grade doesn’t prove optimal play.</p>`)}
function records(){try{return JSON.parse(localStorage.getItem(logKey)||'[]')}catch{return []}}
function save(){
 dialog('Save hand','<label>Hand name<input maxlength="80" id="title"></label><label>Notes<textarea id="notes" maxlength="2000" placeholder="Reads, opponent tendencies, result…"></textarea></label><p>Saved in this browser on this device.</p><button class="primary wide" id="store">Save hand</button>')
 $('title').value=(h.cards.slice(0,2).join(' ')+' · '+streets[s.street]+' · '+new Date().toLocaleString()).trim()
 $('store').onclick=()=>{try{localStorage.setItem(logKey,JSON.stringify([{title:$('title').value||'Untitled',notes:$('notes').value,h},...records()]));modal.close();toast('Saved in Hand history')}catch{toast('Browser storage unavailable or full')}}
}
let previous
function historyView(){
 let data=records()
 dialog('Hand history',data.length?data.map(({title,notes,h:r},i)=>`<div class="record"><b>${esc(title)}</b><p>${r.on.filter(Boolean).length} players · ${streets[state(r).street]} · $${state(r).pot/100} pot</p><p>${esc(notes)}</p><div class="row"><button onclick="removeHand(${i})">Delete</button><button onclick="loadHand(${i},false)">Edit copy</button><button class="primary" onclick="loadHand(${i},true)">Replay</button></div></div>`).join(''):'<p>No saved hands in this browser. Use Save hand to keep a hand for review.</p>')
}
function removeHand(i){if(confirm('Delete this saved hand?')){let a=records();a.splice(i,1);localStorage.setItem(logKey,JSON.stringify(a));historyView()}}
function loadHand(i,play){
 if(!play&&h.started&&!confirm('Replace the current working hand?'))return
 if(!replay)previous=h
 let r=records()[i].h;r.shown??=fresh().shown;modal.close();queue={};hint=false;openSeat=null
 replay=play?r:null
 if(play){h={...r,events:[]};step(0)}else{h=r;openSeat=h.started?state(h).actor:null;render()}
}
function step(delta){
 let k=h.events.length+delta
 h.events=replay.events.slice(0,k>replay.events.length?0:k)
 h.cards=replay.cards.map((c,i)=>i<[2,5,6,7,7][state(h).street]?c:'')
 render()
}
function exitReplay(){h=previous;replay=null;openSeat=h.started?state(h).actor:null;render()}
function reset(){
 if(h.started&&!confirm('Start a new hand with these settings? Save first to keep your actions.'))return
 h={...h,events:[],cards:Array(7).fill(''),shown:fresh().shown,started:false,d:h.started?order(h,h.d)[0]:h.d};queue={};replay=null;hint=false;openSeat=null;render()
}
render()
function used(c){return h.cards.includes(c)||h.shown.some(pair=>pair.includes(c))}
function mini(c){return c?'<span class="mini '+c[1]+'">'+symbol(c)+'</span>':'<span class="mini">?</span>'}
function opponent(i,k=0){
 if(replay)return
 let pair=h.shown[i]
 dialog(label(i)+' · Hole cards',`<p>Only used in Known cards. Grades and gold hints ignore these cards.</p><div class="pick">${pair.map((c,j)=>`<div class="${j===k?'selected':''}"><button class="card ${c?'face '+c[1]:''}" onclick="opponent(${i},${j})">${c?symbol(c):icon('plus')}</button></div>`).join('')}</div>
 <div class="deck">${[...suits].map(su=>[...ranks].reverse().map(r=>`<button class="${su}" ${used(r+su)?'disabled':''} onclick="recordCard(${i},${k},'${r+su}')">${symbol(r+su)}</button>`).join('')).join('')}</div>
 <div class="row"><button onclick="recordCard(${i},${k},'')">Clear card</button><button class="primary" onclick="knownView()">Done</button></div>`)
}
function recordCard(i,k,c){
 h.shown[i][k]=c;render()
 if(!c)opponent(i,k)
 else if(!h.shown[i][1-k])opponent(i,1-k)
 else knownView()
}
function knownView(){
 let list=h.shown.map((pair,i)=>i===h.hero||!h.on[i]?'':`<button class="row known" ${replay?'disabled':''} onclick="opponent(${i})"><span>${label(i)} · ${s.pos[i]}${s.p[i].out?' (folded)':''}</span><b>${pair.map(mini).join('')}</b></button>`).join('')
 let result=''
 if(h.shown.flat().some(Boolean)&&h.cards[0]&&h.cards[1]){
 let before={...h,events:[]}
 for(let e of h.events){
 if(e.i===h.hero){
 let st=state(before)
 result+='<div class="row"><span>'+streets[st.street]+' · '+e.type+'</span><b>'+hindsight(h,st)+'%</b></div>'
 }
 before.events.push(e)
 }
 if(!s.p[h.hero].out)result+='<div class="row"><span>Current equity</span><b>'+hindsight(h,s)+'%</b></div>'
 }
 dialog('Known cards',`<p>Hindsight only. Your grades and gold hints stay unchanged.</p>${result?'<div class="results"><b>Your equity with known cards</b>'+result+'<small>Unknown cards are randomized. Folded cards are removed from the deck. No future board cards are used.</small></div>':'<p>Add your hand and at least one opponent card to compare equity.</p>'}<div class="players">${list}</div>`)
}
