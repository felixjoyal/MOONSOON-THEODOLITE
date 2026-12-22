const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

const state = { running: false, paused: false, level: 1, phase: 1, score: 0, water: 0 };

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
}

function render() {
  drawEnvironment();
  if (!state.running) return;
  ctx.fillStyle='#d9bc79'; ctx.fillRect(0,600,1280,120);
}

document.getElementById('start-button').addEventListener('click', () => {
  document.getElementById('start-screen').hidden = true;
  document.getElementById('hud').hidden = false;
  document.getElementById('controls').hidden = false;
  state.running = true; state.phase = 1; render();
});

render();
