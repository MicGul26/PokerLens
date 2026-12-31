const paths={
chart:'M4 19v-6m6 6V5m6 14V9m5 10v-4',clock:'M3 10a9 9 0 1 1 1 7M3 4v6h6m3-3v6l4 2',
save:'M5 3h14v18l-7-5-7 5z',plus:'M5 12h14M12 5v14',minus:'M6 12h12',
settings:'M3 6h5m4 0h9M3 18h10m4 0h4M8 3v6m9 6v6M3 12h10m4 0h4m-8-3v6',
cards:'M10 6h11v15H10zM7 17l-4-13 11-2 .5 2M14 13l1.5-2 1.5 2-1.5 2z',
log:'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
spark:'M10 4Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 4M19 2v6m-3-3h6',
undo:'M9 5l-7 6 7 6M3 11h11q7 0 7 8',play:'M6 3l14 9-14 9z',close:'M5 5l14 14M5 19L19 5',arrow:'M9 5l7 7-7 7',edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',check:'M4 12l5 5L20 6',call:'M4 9h16m-16 6h16',raise:'M5 12l7-7 7 7M12 6v14',fold:'M5 5l14 14M5 19L19 5',info:'M12 8h.1M12 11v6M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0',user:'M4 21a8 7 0 0 1 16 0M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0'}
function icon(id,size=18){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(id==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>'}
function avatar(i){
 let [bg,fur,light,ears,mark]=[
 ['#89dfbf','#ed8035','#fff0cf',0,0],['#adc4ee','#535980','#e7e5ff',0,1],['#efb074','#92512c','#f9ce94',1,0],['#d2aded','#eee6de','#fff',1,1],['#f5d679','#ef8d28','#fff4d2',0,2],['#8dcbd7','#577489','#e1f8fa',0,0],['#fcaa96','#fae4c5','#fff',0,2],['#a6b4ed','#493342','#dfb099',1,0],['#b1d684','#92999d','#fff',0,1]][i]
 return `<svg class="avatar" viewBox="0 0 60 60"><circle cx="30" cy="30" r="30" fill="${bg}"/><path fill="${fur}" d="M10 62Q12 46 30 46T50 62"/>${[0,1].map(j=>`<g transform="${j?'translate(60 0) scale(-1 1)':''}"><path fill="${mark===1?'#282537':fur}" d="${ears?'M9 25C-3 6 22 1 24 17Z':'M8 30L6 6Q18 9 26 17Z'}"/><path fill="#472635" opacity=".6" d="M11 22L10 12 20 19Z"/></g>`).join('')}<path fill="${fur}" d="M6 35Q8 12 30 12T54 35Q48 51 30 52T6 35"/><path fill="${light}" d="M6 34Q19 28 30 39Q42 28 54 34Q45 52 30 52T6 34"/>${mark===2?'<path fill="#693521" d="M26 12h8l-4 11zM9 25l9 3-10 2M51 25l-9 3 10 2"/>':''}
 ${[19,41].map(x=>`<circle cx="${x}" cy="31" r="8" fill="#292633" opacity="${mark===1?1:0}"/><circle cx="${x}" cy="31" r="3.6" fill="#14141b"/><circle cx="${x-1}" cy="30" r="1.2" fill="white"/>`).join('')}<path fill="#221d28" d="M25 38Q30 36 35 38Q30 48 25 38"/><path stroke="#332331" fill="none" stroke-width="1.5" d="M30 41v2q-3 4-6 0m6 0q3 4 6 0"/></svg>`
}
function chips(){return '<span class="chips"><i></i><i></i><i></i></span>'}
