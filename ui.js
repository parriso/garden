(() => {
  const modal=document.getElementById('modal'),title=document.getElementById('modalTitle'),eyebrow=document.getElementById('modalEyebrow'),content=document.getElementById('modalContent'),actions=document.getElementById('modalActions');
  function open(which){
    modal.classList.remove('hidden');actions.innerHTML='';
    const s=window.GardenState;
    if(which==='how'){
      eyebrow.textContent='FIELD NOTES · HOW TO PLAY';title.textContent='Your garden, your pace';
      content.innerHTML='<p>Plant a seed in a garden bed, then water it to help it grow. When a flower blooms, harvest it for sunlight and a seed.</p><ul><li><b>WASD</b> — move around your garden</li><li><b>SPACE</b> — use your selected tool</li><li><b>E</b> — interact or harvest</li><li><b>1–5</b> — select a tool</li><li><b>I / J</b> — open your bag or journal</li></ul><p>Visit the pond to refill your watering can. Your progress is saved automatically in this browser.</p>';
    }else if(which==='bag'){
      eyebrow.textContent='GARDENER’S SATCHEL';title.textContent='Your bag';
      content.innerHTML=`<p>Seeds in your satchel:</p><ul><li>Sunpetal seeds: ${s.inventory.sunpetal}</li><li>Moonbell seeds: ${s.inventory.moonbell}</li><li>Clover seeds: ${s.inventory.clover}</li><li>Water: ${s.water} / 5</li></ul><p>Select a seed tool from the toolbar to plant.</p>`;
    }else if(which==='journal'){
      eyebrow.textContent='GARDEN JOURNAL';title.textContent='Species journal';
      const names=[...new Set(s.plants.map(p=>p.type))].map(id=>id[0].toUpperCase()+id.slice(1));
      content.innerHTML=`<p>EVERYTHING IN AN ECOSYSTEM IS CONNECTED.</p><p>Discovered species: ${names.length?names.join(', '):'No species discovered yet.'}</p><p>Keep planting different seeds to build a richer garden.</p>`;
    }else if(which==='pause'){
      eyebrow.textContent='THE GARDEN CAN WAIT';title.textContent='Take a breather';
      content.innerHTML='<p>Your garden is paused. Your progress is safe in this browser.</p>';
      add('BACK TO THE PATCH',close);add('SAVE & RETURN TO MENU',()=>{save();close();});
    }else if(which==='settings'){
      eyebrow.textContent='MAKE YOURSELF AT HOME';title.textContent='Settings';
      content.innerHTML='<p>Graphics: this lightweight version uses simple garden effects to run on older devices.</p><p>Sound effects: <button id="toggleSound" class="inline-btn">Toggle</button></p><p>Your progress is saved locally in this browser.</p>';
      document.getElementById('toggleSound').onclick=()=>{s.sound=!s.sound;};
    }else if(which==='new'){
      eyebrow.textContent='START OVER?';title.textContent='New garden';
      content.innerHTML='<p>Your current garden will be replaced. This cannot be undone.</p>';
      add('YES, START A NEW GARDEN',()=>{localStorage.removeItem('garden-chain-save');location.reload()});add('KEEP MY GARDEN',close,true);
    }
    if(!actions.children.length)add('GOT IT',close);
  }
  function add(label,fn,secondary=false){const b=document.createElement('button');b.textContent=label;if(secondary)b.className='secondary';b.onclick=fn;actions.appendChild(b)}
  function close(){modal.classList.add('hidden')}
  function save(){const s=window.GardenState;localStorage.setItem('garden-chain-save',JSON.stringify({sun:s.sun,day:s.day,plants:s.plants,inventory:s.inventory,water:s.water,goalDone:s.goalDone}))}
  function load(){try{const d=JSON.parse(localStorage.getItem('garden-chain-save'));if(!d)return;Object.assign(window.GardenState,{sun:d.sun||100,day:d.day||1,plants:d.plants||[],inventory:d.inventory||window.GardenState.inventory,water:d.water??5,goalDone:!!d.goalDone});window.GardenUpdate()}catch(e){}}
  document.getElementById('howBtn').onclick=()=>open('how');document.getElementById('bagBtn').onclick=()=>open('bag');document.getElementById('journalBtn').onclick=()=>open('journal');document.getElementById('pauseBtn').onclick=()=>open('pause');document.getElementById('soundBtn').onclick=()=>{window.GardenState.sound=!window.GardenState.sound;document.getElementById('soundBtn').textContent=window.GardenState.sound?'SND':'MUTE'};
  document.getElementById('closeModal').onclick=close;modal.addEventListener('click',e=>{if(e.target===modal)close()});
  window.GardenUI={open,close};load();
  window.addEventListener('beforeunload',save);setInterval(save,5000);
})();