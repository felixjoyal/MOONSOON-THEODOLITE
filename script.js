const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

const state = { running: false, paused: false, level: 1, phase: 1, score: 0, water: 0 };
state.remaining=300;
const player = { x: 120, y: 552, w: 34, h: 48, vx: 0, vy: 0, grounded: false };
const keys = {};
const platforms = [{x:0,y:600,w:1280,h:120},{x:0,y:600,w:420,h:120},{x:860,y:600,w:420,h:120}];
const instrument = { x: 330, y: 536, horizontal: 0, vertical: 0 };
const instruments=[instrument,{x:920,y:536,horizontal:0,vertical:0}];
let activeInstrument=0;
const receiver = { x: 1030, y: 540 };
const puzzle = { bridge: false, gears: false, gate: false };
const advanced={bridges:[false,false],gearsAligned:false,channels:[false,false,false]};
let gearAngle = 0;
const rocks=[{x:480,y:200,v:1},{x:920,y:150,v:.7}];

function drawEnvironment() {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#63b8d1'); sky.addColorStop(1, '#d9edf0');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#718b96';
  ctx.beginPath(); ctx.moveTo(0, 390);
  ctx.lineTo(150, 210); ctx.lineTo(310, 390); ctx.lineTo(470, 180); ctx.lineTo(670, 390);
  ctx.lineTo(850, 230); ctx.lineTo(1060, 390); ctx.lineTo(1280, 250); ctx.lineTo(1280, 720); ctx.lineTo(0,720); ctx.fill();
  ctx.fillStyle = '#4d8b45';
  ctx.beginPath(); ctx.moveTo(0, 430); ctx.lineTo(1280, 300); ctx.lineTo(1280, 720); ctx.lineTo(0,720); ctx.fill();
  ctx.strokeStyle = '#79b95d'; ctx.lineWidth = 22;
  for (let y = 470; y < 690; y += 58) {
    ctx.beginPath(); ctx.moveTo(-20, y); ctx.bezierCurveTo(280, y-55, 520, y+55, 820, y-15); ctx.bezierCurveTo(980,y-45,1120,y-10,1300,y-40); ctx.stroke();
  }
  ctx.fillStyle='#3a85a3';
  ctx.beginPath(); ctx.moveTo(580,300); ctx.bezierCurveTo(640,330,730,330,800,300); ctx.lineTo(800,720); ctx.lineTo(580,720); ctx.fill();
  ctx.fillStyle='#92d4dd';
  for(let x=600;x<800;x+=24){ctx.fillRect(x,330+((x*7)%55),12,390);}
  if(state.level===2){
    ctx.fillStyle='#3b4a55';
    for(let x=120;x<1100;x+=180){ctx.beginPath();ctx.arc(x,90,50,Math.PI,0);ctx.arc(x+55,90,40,Math.PI,0);ctx.fill();}
    ctx.fillStyle='#5b9aa7';ctx.fillRect(390,300,170,420);ctx.fillRect(830,300,170,420);
  }
}

function render() {
  drawEnvironment();
  if (!state.running) return;
  platforms.forEach(p => { ctx.fillStyle='#d9bc79'; ctx.fillRect(p.x,p.y,p.w,p.h); });
  ctx.fillStyle='#26384a'; ctx.fillRect(player.x, player.y, player.w, player.h);
  ctx.fillStyle='#e6b77e'; ctx.fillRect(player.x+5, player.y+4, 24, 18);
  ctx.fillStyle='#1d4d91'; ctx.fillRect(player.x+4, player.y+22, 26, 26);
  drawTheodolite();
  if(state.level===2)drawSecondTheodolite();
  drawLaser();
  if (puzzle.bridge) { ctx.fillStyle='#c7b889'; ctx.fillRect(420,590,440,18); }
  if(state.level===2){
    ctx.fillStyle='#c7b889';
    if(advanced.bridges[0])ctx.fillRect(390,590,170,18);
    if(advanced.bridges[1])ctx.fillRect(830,590,170,18);
  }
  drawGears();
  drawSluice();
  drawDanger();
  if(state.level===2)drawStorm();
  if(state.level===2)drawAdvancedObstacles();
}

function drawAdvancedObstacles(){
  const mx=560+Math.sin(performance.now()/800)*90;
  ctx.fillStyle='#b39a68';ctx.fillRect(mx,540,120,16);
  ctx.save();ctx.translate(720,430);ctx.rotate(performance.now()/1200);ctx.fillStyle='#8b3d32';ctx.fillRect(-70,-8,140,16);ctx.restore();
}

function drawStorm(){
  ctx.strokeStyle='rgba(220,240,255,.7)';ctx.lineWidth=2;
  for(let i=0;i<70;i++){const x=(i*97+performance.now()/20)%W,y=(i*53+performance.now()/8)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-8,y+18);ctx.stroke();}
  if(Math.floor(performance.now()/900)%7===0){ctx.strokeStyle='#fff6a3';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(640,100);ctx.lineTo(610,190);ctx.lineTo(650,170);ctx.stroke();}
}

function drawSecondTheodolite(){
  const i=instruments[1]; ctx.save();ctx.translate(i.x,i.y);ctx.fillStyle='#d7a326';ctx.fillRect(-24,0,48,18);ctx.rotate(i.horizontal*Math.PI/180);ctx.fillStyle='#f1ca45';ctx.fillRect(-30,-6,60,12);ctx.restore();
}

canvas.addEventListener('click',e=>{
  if(state.level!==2)return;
  const rect=canvas.getBoundingClientRect(), x=(e.clientX-rect.left)*W/rect.width;
  activeInstrument=x<W/2?0:1;
});

function activateAdvancedBridges(){
  if(state.level!==2)return;
  advanced.bridges=[true,true]; state.score+=400;
  document.getElementById('score').textContent=state.score;
}

function drawDanger() {
  rocks.forEach(r=>{ r.y+=r.v; if(r.y>570){r.y=120;r.v+=.05;} ctx.fillStyle='#776e64'; ctx.beginPath(); ctx.arc(r.x,r.y,12,0,Math.PI*2); ctx.fill();
    if(Math.abs(r.x-player.x)<25 && Math.abs(r.y-(player.y+20))<25) gameOver('Hit by falling debris');
  });
  if(state.water>=95) gameOver('Flood warning - channel overflow');
  if(state.water>=80){ctx.fillStyle='#ffcf33';ctx.font='28px sans-serif';ctx.fillText('FLOOD WARNING',500,110);}
}

function gameOver(reason) {
  if(state.paused) return;
  state.paused=true;
  const msg=document.getElementById('message'); msg.hidden=false; msg.innerHTML=`<h2>GAME OVER</h2><p>${reason}</p><button onclick="location.reload()">Restart</button>`;
}

function drawSluice() {
  ctx.fillStyle='#2d6f91'; ctx.fillRect(520,620,120,state.water ? 70 : 25);
  ctx.fillStyle='#6d5540'; ctx.fillRect(575,puzzle.gate?590:550,12,70);
  if(state.level===2){
    ctx.fillStyle='#2d6f91';ctx.fillRect(70,650,260,50);ctx.fillRect(950,650,260,50);
    advanced.channels.forEach((open,i)=>{ctx.fillStyle=open?'#77c36b':'#6d5540';ctx.fillRect(180+i*380,puzzle.gate?590:550,14,70);});
  }
  ctx.fillStyle='#bde5ed'; for(let x=520;x<640;x+=18) ctx.fillRect(x,650+(x%36)/4,10,4);
  document.getElementById('water-status').textContent=`${state.water}%`;
}

function drawGears() {
  gearAngle += puzzle.gears ? 2 : 0;
  const gearSet=state.level===2?[[620,46,1],[710,34,-1],[800,46,1],[890,30,-1]]:[[700,38,1],[790,28,-1]];
  for (const [x,r,dir] of gearSet) {
    ctx.save(); ctx.translate(x,560); ctx.rotate(gearAngle*dir*Math.PI/180);
    ctx.fillStyle='#a9a9a0'; ctx.beginPath();
    for(let i=0;i<32;i++){const a=i*Math.PI/16, rr=i%2?r:r*.78; ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);} ctx.closePath(); ctx.fill(); ctx.restore();
  }
  if(state.level===2){ctx.save();ctx.translate(755,430);ctx.rotate(-gearAngle*Math.PI/180);ctx.fillStyle='#8c8c82';ctx.beginPath();ctx.arc(0,0,70,0,Math.PI*2);ctx.fill();ctx.restore();}
}

function activateBridge() {
  const tx=receiver.x-instrument.x, ty=receiver.y-instrument.y;
  if (Math.abs(instrument.horizontal-Math.atan2(ty,tx)*180/Math.PI)<7 && !puzzle.bridge) {
    puzzle.bridge=true; state.score+=200; document.getElementById('score').textContent=state.score;
  }
}

function drawLaser() {
  const angle = (instrument.horizontal + instrument.vertical*.15)*Math.PI/180;
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const tx = receiver.x-instrument.x, ty = receiver.y-instrument.y;
  const targetAngle = Math.atan2(ty,tx)*180/Math.PI;
  const aligned = Math.abs(instrument.horizontal-targetAngle) < 7;
  ctx.strokeStyle = aligned ? '#58ff62' : '#ff3b47';
  ctx.lineWidth=4; ctx.setLineDash([12,8]);
  ctx.beginPath(); ctx.moveTo(instrument.x+dx*35,instrument.y+dy*35); ctx.lineTo(receiver.x,receiver.y); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle='#dff'; ctx.fillRect(receiver.x-8,receiver.y-25,16,50);
  ctx.fillStyle=aligned?'#58ff62':'#ff3b47'; ctx.beginPath(); ctx.arc(receiver.x,receiver.y,7,0,Math.PI*2); ctx.fill();
}

function drawTheodolite() {
  ctx.save(); ctx.translate(instrument.x, instrument.y);
  ctx.strokeStyle='#29323a'; ctx.lineWidth=6;
  ctx.beginPath(); ctx.moveTo(-18,64); ctx.lineTo(-6,8); ctx.moveTo(18,64); ctx.lineTo(6,8); ctx.moveTo(0,64); ctx.lineTo(0,8); ctx.stroke();
  ctx.fillStyle='#d7a326'; ctx.fillRect(-24,0,48,18);
  ctx.translate(0,-2); ctx.rotate(instrument.horizontal*Math.PI/180);
  ctx.fillStyle='#f1ca45'; ctx.fillRect(-30,-6,60,12); ctx.fillStyle='#334'; ctx.fillRect(24,-4,18,8); ctx.restore();
}

function updateInstrument() {
  if (!state.running || state.paused) return;
  const target=state.level===2?instruments[activeInstrument]:instrument;
  if (keys.KeyA) target.horizontal -= 1;
  if (keys.KeyD) target.horizontal += 1;
  if (keys.KeyW) target.vertical = Math.min(45, target.vertical+1);
  if (keys.KeyS) target.vertical = Math.max(-45, target.vertical-1);
  document.getElementById('angle').textContent = `${activeInstrument+1}: ${Math.round(target.horizontal)}° / ${Math.round(target.vertical)}°`;
  render();
}
setInterval(updateInstrument, 1000/60);

function updatePlayer() {
  if (!state.running || state.paused) return;
  player.vx = 0;
  if (keys.KeyA) player.vx = -4;
  if (keys.KeyD) player.vx = 4;
  if (keys.Space && player.grounded) { player.vy = -13; player.grounded = false; }
  player.vy += .65;
  player.x += player.vx; player.y += player.vy;
  player.grounded = false;
  for (const p of platforms) {
    if (player.x+player.w > p.x && player.x < p.x+p.w &&
        player.y+player.h >= p.y && player.y+player.h <= p.y+24 && player.vy >= 0) {
      player.y = p.y-player.h; player.vy = 0; player.grounded = true;
    }
  }
  player.x = Math.max(0, Math.min(W-player.w, player.x));
  if (player.y > H) { player.x=120; player.y=552; player.vy=0; }
  render();
}

setInterval(updatePlayer, 1000/60);
window.addEventListener('keydown', e => {
  keys[e.code]=true;
  if(['Space','ArrowUp','ArrowDown'].includes(e.code)) e.preventDefault();
  if (e.code==='KeyE') {
    if(state.level===2){activateAdvancedBridges();advanced.gearsAligned=!advanced.gearsAligned;puzzle.gears=advanced.gearsAligned;}
    else {activateBridge(); puzzle.gears=!puzzle.gears;}
    document.getElementById('gear-status').textContent=(state.level===2?advanced.gearsAligned:puzzle.gears)?'ALIGNED':'LOCKED';
  }
  if (e.code==='KeyG') {
    puzzle.gate=!puzzle.gate; state.water=puzzle.gate?65:30;
    if(state.level===2){advanced.channels=advanced.channels.map((v,i)=>i===((advanced.channels.findIndex(v=>!v)+1)%3)?!v:v);}
  }
});
window.addEventListener('keyup', e => { keys[e.code]=false; });

document.getElementById('start-button').addEventListener('click', () => {
  document.getElementById('start-screen').hidden = true;
  document.getElementById('hud').hidden = false;
  document.getElementById('controls').hidden = false;
  state.running = true; state.phase = 2; document.getElementById('phase').textContent='2'; render();
  try {
    const audio=new AudioContext(), oscillator=audio.createOscillator(), gain=audio.createGain();
    oscillator.type='sine'; oscillator.frequency.value=440; gain.gain.value=.04;
    oscillator.connect(gain).connect(audio.destination); oscillator.start(); oscillator.stop(audio.currentTime+.12);
  } catch (_) {}
});

document.getElementById('pause-button').addEventListener('click',()=>{
  state.paused=!state.paused; document.getElementById('pause-button').textContent=state.paused?'Resume':'Pause';
});
document.getElementById('restart-button').addEventListener('click',()=>location.reload());
setInterval(()=>{
  if(!state.running||state.paused)return;
  state.remaining=Math.max(0,state.remaining-1);
  if(state.level===2)state.water=Math.min(100,state.water+1);
  document.getElementById('timer').textContent=`${Math.floor(state.remaining/60)}:${String(state.remaining%60).padStart(2,'0')}`;
  if(state.remaining===0)gameOver('Time expired');
},1000);

setInterval(()=>{
  if(state.running&&!state.paused&&puzzle.bridge&&puzzle.gears&&puzzle.gate&&state.level===1){
    state.paused=true;
    const msg=document.getElementById('message'); msg.hidden=false;
    msg.innerHTML='<h2>LEVEL 1 COMPLETE</h2><p>Terrace systems secured.</p><button id="level2">Unlock Level 2</button>';
    document.getElementById('level2').onclick=()=>{
      state.level=2; state.remaining=120; state.paused=false; msg.hidden=true;
      document.getElementById('level').textContent='2'; document.getElementById('phase').textContent='11';
      document.getElementById('timer').textContent='2:00';
    };
  }
},500);

setInterval(()=>{
  if(state.running&&!state.paused&&state.level===2&&advanced.bridges.every(Boolean)&&advanced.gearsAligned&&state.water<95){
    state.paused=true; const msg=document.getElementById('message');msg.hidden=false;
    msg.innerHTML='<h2>MASTER ENGINEER</h2><p>Both bridges, gears and channels secured.</p><button onclick="location.reload()">Play Again</button>';
  }
},500);

render();
