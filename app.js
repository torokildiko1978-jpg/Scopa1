const io_=io(),$=document.getElementById('app'),err=document.getElementById('err');
let me,room,sel=null,link=new URLSearchParams(location.search).get('room');
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const SU=['◉','♥','⚔','♣'],SN=['Érme','Kupa','Kard','Bot'],SP={30:'Vihar',14:'Híd',26:'Tolvaj'},name=c=>SN[c/10|0]+' '+(c%10+1);
const card=(c,x='')=>`<button class="card ${c<20?'red':''} ${x}" data-a="sel" data-v="${c}" aria-label="${name(c)}"><b>${c%10+1}</b><span>${SU[c/10|0]}</span><small>${SP[c]||''}</small></button>`;
const btn=(a,t,v='')=>`<button data-a="${a}" data-v="${esc(v)}">${t}</button>`;
function act(a,d={}){io_.emit('act',a,d,r=>{err.textContent=r.error||'';if(r.me){me=r.me;if(!room)draw()}})}
function auth(d){io_.emit('auth',d,r=>{if(r.error){err.textContent=r.error;localStorage.removeItem('t');return form()}localStorage.setItem('t',r.token);me=r.me;err.textContent='';draw();if(link){act('join',{code:link});link=null}})}
io_.on('connect',()=>{const t=localStorage.getItem('t');t?auth({token:t}):form()});
io_.on('disconnect',()=>err.textContent='Megszakadt a kapcsolat, újracsatlakozás…');
io_.on('room',r=>{if(!r){room=null;return act('refresh')}if(room&&room.code!==r.code)return;if(!room&&r.code!==want)return;if(room&&room.ver!==r.ver)sel=null;room=r;draw()});
io_.on('invite',i=>{if(confirm(i.from+' meghív játszani. Csatlakozol?'))open_(i.code)});
let want=link&&link.toUpperCase();
function open_(c){want=String(c).trim().toUpperCase();room=null;act('join',{code:want})}
function form(){$.innerHTML=`<div class="row"><input id="n" placeholder="Játékosnév"><input id="p" type="password" placeholder="Jelszó (min. 6)"><input id="av" placeholder="Profilkép (emoji)" value="🙂"></div><div class="row">${btn('login','Bejelentkezés')}${btn('reg','Regisztráció')}</div>`}
function draw(){const r=room;if(!r){$.innerHTML=`<h2>${esc(me.avatar+' '+me.name)}</h2><div class="row">${btn('new','Új szoba: gyors meccs')}${btn('new','Új szoba: bajnokság','1')}</div><div class="row"><input id="c" placeholder="Meghívókód">${btn('code','Csatlakozás')}</div><div class="row">${me.rooms.map(c=>btn('open','Vissza: '+c,c)).join('')}</div>
<h3>Barátok</h3><div class="row">${me.friends.map(f=>`<span>${f.on?'🟢':'⚪'} ${esc(f.name)}</span>`).join('')}<input id="f" placeholder="Barát neve">${btn('friend','Hozzáadás')}${btn('refresh','Frissítés')}</div>
<h3>Ranglista</h3>${me.rank.map(x=>`<div>${esc(x.name)}: ${x.w} győzelem, ${x.l} nem nyert</div>`).join('')}<h3>Korábbi meccsek</h3>${me.history.map(h=>`<div>${new Date(h.at).toLocaleDateString('hu')}: ${esc(h.res)}</div>`).join('')}<div class="row">${btn('out','Kijelentkezés')}</div>`;return}
const g=r.game,P=r.players;
$.innerHTML=`<p>Szoba: <b>${r.code}</b></p>${P.map((p,i)=>`<div>${g&&r.status==='playing'&&g.turn===i?'▶ ':''}${p.on?'🟢':'⚪'} <b>${esc(p.name)}</b> ${r.total?r.total[i]+' pont':''}${g?`, scopa ${g.scope[i]}, lap ${g.piles[i]}, pecsét ${g.seals[i]}`:''} ${r.owner&&r.status!=='playing'&&i!==r.me?btn('kick','Eltávolítás',p.id):''}</div>`).join('')}
<div class="ev">${g&&g.event?'Esemény: '+g.event+'. ':''}${esc(r.msg)} ${r.last?name(r.last.card)+(r.last.take.length?' elvitte: '+r.last.take.map(name).join(', '):' az asztalra került'):''}</div>
${r.status==='playing'?`<div class="row tbl">${g.table.map(c=>card(c,c===g.sealed?'hi':'new')).join('')}</div><p class="ev">${g.turn===r.me?'Te jössz':esc(P[g.turn].name)+' következik'} · pakli: ${g.deck}</p><div class="row">${g.hand.map(c=>card(c,c===sel?'hi':'')).join('')}</div>
<div class="row">${g.moves.map((m,i)=>sel===null||sel===m.card?btn('move',name(m.card)+': '+(m.storm?'Vihar, mindent visz':m.take.length?'elviszi: '+m.take.map(name).join(' + '):m.seal?'letesz pecséttel':'letesz'),i):'').join('')}</div>`:
`${r.rows?`<h2>Meccs vége</h2>${r.rows.map(x=>`<div>${x[0]}: ${x[1].join(' / ')}</div>`).join('')}`:`<div class="row">${btn('copy','Meghívólink küldése')}${me.friends.map(f=>btn('inv','Meghívom: '+esc(f.name.split(' ').slice(1).join(' ')),f.name.split(' ').slice(1).join(' '))).join('')}</div>`}
<div class="row">${r.owner?btn('start',r.rows?'Visszavágó':'Játék indítása'):'Várakozás a tulajdonosra…'}</div>`}<div class="row">${btn('back','Vissza a főmenübe')}</div>`}
$.onclick=e=>{const b=e.target.closest('button');if(!b)return;const{a,v}=b.dataset,val=i=>document.getElementById(i).value,code=room?.code;
if(a==='login'||a==='reg')auth({name:val('n'),pass:val('p'),avatar:val('av'),register:a==='reg'});
else if(a==='new'){io_.once('room',r=>{want=r.code;room=r;draw()});act('create',{target:!!v})}
else if(a==='code')open_(val('c'));else if(a==='open')open_(v);
else if(a==='friend')act('friend',{name:val('f')});else if(a==='refresh')act('refresh');
else if(a==='out'){localStorage.removeItem('t');location.reload()}
else if(a==='back'){room=null;want=null;sel=null;draw();act('refresh')}
else if(a==='copy'){const u=location.origin+'/?room='+code;navigator.share?navigator.share({url:u}):prompt('Meghívólink:',u)}
else if(a==='sel'){sel=+v;draw()}
else if(a==='move')act('move',{code,i:+v,ver:room.ver});
else if(a==='kick')act('kick',{code,who:v});else if(a==='inv')act('invite',{code,name:v});else if(a==='start')act('start',{code})};
