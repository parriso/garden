(() => {
  const canvas=document.getElementById('world'),ctx=canvas.getContext('2d');
  const W=canvas.width,H=canvas.height;
  const state={player:{x:450,y:465},sun:100,day:1,tool:0,water:5,plants:[],inventory:{sunpetal:8,moonbell:4,clover:5},journal:[],goalDone:false,last:0,keys:{},sound:true};
  const beds=[{x:145,y:170,w:170,h:105},{x:365,y:170,w:170,h:105},{x:585,y:170,w:170,h:105},{x:255,y:330,w:170,h:95},{x:475,y:330,w:170,h:95}];
  const species=[{id:'sunpetal',name:'Sunpetal',color:'#f2c85d',petal:'#fff0a6',cost:10},{id:'moonbell',name:'Moonbell',color:'#9a91c8',petal:'#d8d1f1',cost:15},{id:'clover',name:'Clover',color:'#6d9e68',petal:'#d9e8bd',cost:8}];
  const tools=['Sunpetal Seeds','Watering Can','Harvest','Meadow Seeds','Inspect'];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function draw(){
    ctx.clearRect(0,0,W,H);
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#c8d5a9');g.addColorStop(1,'#a9bf8d');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // soft grass pattern
    for(let i=0;i<160;i++){let x=(i*97)%W,y=(i*53)%H;ctx.strokeStyle='rgba(65,105,62,.15)';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+3,y-5);ctx.stroke()}
    // pond
    ctx.fillStyle='#8eb9ad';ctx.beginPath();ctx.ellipse(770,485,78,48,-.1,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d1e3c9';ctx.lineWidth=5;ctx.stroke();
    ctx.fillStyle='#e3ead2';ctx.font='11px monospace';ctx.fillText('POND · REFILL WATER',710,548);
    // beds
    beds.forEach((b,i)=>{ctx.fillStyle='#8b6748';roundRect(b.x,b.y,b.w,b.h,12);ctx.fill();ctx.fillStyle='#6f5039';roundRect(b.x+7,b.y+7,b.w-14,b.h-14,9);ctx.fill();ctx.fillStyle='rgba(209,173,124,.22)';for(let k=0;k<5;k++){ctx.fillRect(b.x+15+k*29,b.y+15,2,b.h-30)}});
    // stepping stones
    for(let i=0;i<8;i++){ctx.fillStyle='#d8d8bd';ctx.beginPath();ctx.ellipse(450+(i-4)*35,510+(i%2)*9,13,7,.1,0,Math.PI*2);ctx.fill()}
    state.plants.forEach(p=>drawPlant(p));
    // player
    ctx.fillStyle='#385c45';ctx.beginPath();ctx.arc(state.player.x,state.player.y,12,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f3d5ae';ctx.beginPath();ctx.arc(state.player.x,state.player.y-3,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f4efe0';ctx.fillRect(state.player.x-8,state.player.y+7,16,8);
    // overlay labels
    ctx.fillStyle='rgba(38,56,45,.7)';ctx.font='12px monospace';ctx.fillText('HOME GARDEN',24,30);
    ctx.fillStyle='rgba(255,255,255,.65)';ctx.font='10px monospace';ctx.fillText('WASD TO MOVE · SPACE TO USE',24,49);
  }
  function roundRect(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
  function drawPlant(p){
    const s=species.find(x=>x.id===p.type)||species[0],x=p.x,y=p.y;
    ctx.strokeStyle='#426d48';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y+10);ctx.quadraticCurveTo(x-3,y-6,x,y-18);ctx.stroke();
    ctx.fillStyle='#5f945e';ctx.beginPath();ctx.ellipse(x-8,y+2,8,4,-.5,0,Math.PI*2);ctx.ellipse(x+8,y-5,8,4,.5,0,Math.PI*2);ctx.fill();
    if(p.growth>=2){for(let i=0;i<6;i++){let a=i*Math.PI/3;ctx.fillStyle=s.petal;ctx.beginPath();ctx.ellipse(x+Math.cos(a)*9,y-21+Math.sin(a)*9,6,9,a,0,Math.PI*2);ctx.fill()}ctx.fillStyle=s.color;ctx.beginPath();ctx.arc(x,y-21,6,0,Math.PI*2);ctx.fill()}
    if(p.watered){ctx.fillStyle='#8ec6cf';ctx.beginPath();ctx.arc(x+13,y-24,3,0,Math.PI*2);ctx.fill()}
  }
  function nearestPlant(){return state.plants.map(p=>({...p,d:Math.hypot(p.x-state.player.x,p.y-state.player.y)})).sort((a,b)=>a.d-b.d)[0]}
  function inBed(){return beds.find(b=>state.player.x>b.x&&state.player.x<b.x+b.w&&state.player.y>b.y&&state.player.y<b.y+b.h)}
  function useTool(){
    if(state.tool===0||state.tool===3){
      const bed=inBed();if(!bed){status('Stand inside a garden bed to plant.');return}
      const type=state.tool===3?'moonbell':'sunpetal';
      if(state.inventory[type]<=0){status('You are out of seeds.');return}
      if(state.plants.some(p=>Math.hypot(p.x-state.player.x,p.y-state.player.y)<25)){status('Give each plant a little room.');return}
      state.inventory[type]--;state.plants.push({x:state.player.x,y:state.player.y,type,growth:0,watered:false});
      status('A little seed is in the soil. Water it to help it grow.');updateUI();return;
    }
    if(state.tool===1){const p=nearestPlant();if(p&&p.d<60&&state.water>0){const plant=state.plants.find(x=>x===p||x.x===p.x&&x.y===p.y);plant.watered=true;plant.growth=Math.min(2,plant.growth+1);state.water--;status('Watered! Your plant is growing.');}else if(state.water<=0)status('Your watering can is empty. Refill at the pond.');else status('Move closer to a plant to water it.');updateUI();return}
    if(state.tool===2){harvest();return}
    if(state.tool===4){const p=nearestPlant();status(p&&p.d<70?`${species.find(s=>s.id===p.type).name} · ${p.growth>=2?'Blooming':'Growing'}`:'Look around your garden.');}
  }
  function harvest(){const p=nearestPlant();if(!p||p.d>65||p.growth<2){status('Find a blooming plant to harvest.');return}state.sun+=12;state.inventory[p.type]=(state.inventory[p.type]||0)+1;state.plants=state.plants.filter(x=>x!==p);status('Harvested! +12 sunlight and one seed returned.');updateUI()}
  function interact(){if(Math.hypot(state.player.x-770,state.player.y-485)<95){state.water=5;status('Watering can refilled.');return}harvest()}
  function status(s){document.getElementById('statusText').textContent=s}
  function updateUI(){
    document.getElementById('sunlight').textContent=state.sun;document.getElementById('dayLabel').textContent=`${state.day} · MORNING`;document.getElementById('weather').textContent=`DAY ${state.day} · MORNING`;
    document.getElementById('speciesCount').textContent=new Set(state.plants.map(p=>p.type)).size;
    document.getElementById('health').textContent='100%';
    const done=state.plants.length>0;document.getElementById('goalTitle').textContent=done?'Your garden is growing':'Plant your first seed';
    document.getElementById('goalText').textContent=done?'1 / 1 · COMPLETE':'0 / 1 · +10 SUNLIGHT';
    document.getElementById('goalProgress').style.width=done?'100%':'0%';
    if(done&&!state.goalDone){state.sun+=10;state.goalDone=true;document.getElementById('sunlight').textContent=state.sun;status('Garden goal complete! +10 sunlight.')}
    document.getElementById('toolName').textContent=tools[state.tool];document.getElementById('toolbarName').textContent=tools[state.tool].toUpperCase();
    document.getElementById('toolHint').textContent=state.tool===0||state.tool===3?'SPACE / CLICK · PLANT':state.tool===1?'SPACE / CLICK · WATER':state.tool===2?'E / SPACE · HARVEST':'SPACE · INSPECT';
    document.querySelectorAll('.tool-slot').forEach(b=>b.classList.toggle('active',Number(b.dataset.tool)===state.tool));
  }
  function setTool(n){state.tool=clamp(n,0,4);updateUI()}
  function tick(t){let dt=Math.min((t-state.last)/1000||0,.05);state.last=t;let dx=0,dy=0;if(state.keys.w||state.keys.ArrowUp)dy--;if(state.keys.s||state.keys.ArrowDown)dy++;if(state.keys.a||state.keys.ArrowLeft)dx--;if(state.keys.d||state.keys.ArrowRight)dx++;let len=Math.hypot(dx,dy)||1;state.player.x=clamp(state.player.x+dx/len*170*dt,25,W-25);state.player.y=clamp(state.player.y+dy/len*170*dt,70,H-25);draw();requestAnimationFrame(tick)}
  window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();state.keys[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(k===' ')useTool();if(k==='e')interact();if(k>='1'&&k<='5')setTool(Number(k)-1);if(k==='i')window.GardenUI.open('bag');if(k==='j')window.GardenUI.open('journal');if(k==='escape')window.GardenUI.close()});
  window.addEventListener('keyup',e=>state.keys[e.key.toLowerCase()]=false);
  canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect();const x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;state.player.x=x;state.player.y=y;useTool()});
  document.querySelectorAll('.tool-slot').forEach(b=>b.addEventListener('click',()=>setTool(Number(b.dataset.tool))));
  window.GardenState=state;window.GardenUpdate=updateUI;window.GardenStatus=status;
  updateUI();requestAnimationFrame(tick);
})();