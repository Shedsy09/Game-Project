
    // Sample data. Replace / integrate with your backend as needed.
    const SAMPLE_GAMES = [
  {id:'GTA 5', title:' City Chase', genre:'Action / Open-World', hours:42, progress:78, installed:true, last:'2025-09-22', badge:'Not Installed', color:['#ff416c','#ff4b2b'], image:"https://pxfuel.com/en/free-photo-jpqzb"},
  {id:'apex-outlaws', title:' Outlaws', genre:'Shooter / Online', hours:34, progress:40, installed:false, last:'2025-07-11', badge:'Not Installed', color:['#00c6ff','#0072ff'], image:"https://cdn.cloudflare.steamstatic.com/images/pxfuel5.jpg"},
  {id:'island-reckoning', title:'Island Reckoning', genre:'Adventure / RPG', hours:9, progress:3, installed:false, last:'2025-08-02', badge:'Owned', color:['#f7971e','#ffd200'], image:"https://via.placeholder.com/600x120.png?text=Island+Reckoning.jpg"},
  {id:'merc-line', title:'Mercenary Line', genre:'Strategy / Tactics', hours:61, progress:44, installed:true, last:'2025-10-01', badge:'Installed', color:['#7b4397','#dc2430'], image:"https://via.placeholder.com/600x120.png?text=Merc+Line"},
  {id:'circuit-drift', title:'Circuit Drift', genre:'Racing / Sports', hours:7, progress:24, installed:false, last:'2025-06-19', badge:'Owned', color:['#11998e','#38ef7d'], image:"https://via.placeholder.com/600x120.png?text=Circuit+Drift"},
  {id:'skyline-heist', title:'Skyline Heist', genre:'Heist / Multiplayer', hours:61, progress:92, installed:true, last:'2025-09-29', badge:'Installed',  color:['#11998e','#38ef7d'], image:"https://via.placeholder.com/600x120.png?text=Skyline+Heist"},
  {id:'skyline-heist', title:'Skyline Heist', genre:'Heist / Multiplayer', hours:51, progress:92, installed:true, last:'2025-09-29', badge:'Installed',  color:['#11998e','#38ef7d'], image:"https://via.placeholder.com/600x120.png?text=Skyline+Heist"},
  {id:'god of war', title:'God of War', genre:'Action / Adventure/ Open world', hours:30, progress:100, installed:true, last:'2025-09-22', badge:'Installed', color:['#ff416c','#ff4b2b'], image:"https://pxfuel.com/en/free-photo-jpqzb"},
    ];

    // Persist installed state for demo convenience
    const STORAGE_KEY = 'gamehub.library.demo.v1';
    function loadState(){
      try{
        const raw = localStorage.getItem(STORAGE_KEY);
        if(!raw) return null;
        return JSON.parse(raw);
      }catch(e){console.warn(e);return null}
    }
    function saveState(state){
      try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}catch(e){console.warn(e)}
    }

    // Merge sample games with saved installed flags
    const saved = loadState();
    const GAMES = SAMPLE_GAMES.map(g=>({
      ...g,
      installed: saved && saved[g.id] !== undefined ? saved[g.id] : g.installed
    }));

    // DOM refs
    const grid = document.getElementById('grid');
    const tpl = document.getElementById('card-tpl').innerHTML;
    const q = document.getElementById('q');
    const filter = document.getElementById('filter');
    const sort = document.getElementById('sort');
    const empty = document.getElementById('empty');
    const installUpdatesBtn = document.getElementById('install-updates');
    const addGameBtn = document.getElementById('add-game');

    // Render function
    function render(list){
      grid.innerHTML = '';
      if(!list.length){
        empty.classList.add('show');
        return;
      } else {
        empty.classList.remove('show');
      }

      list.forEach(game=>{
        const html = tpl
          .replace('%id%',escapeHtml(game.id))
          .replace('%title%',escapeHtml(game.title))
          .replace('%genre%',escapeHtml(game.genre))
          .replace('%hours%',escapeHtml(game.hours))
          .replace('%progress%',escapeHtml(game.progress) + '%')
          .replace('%last%',escapeHtml(game.last))
          .replace('%badge%',escapeHtml(game.installed? 'Installed' : game.badge))
          .replace('%image%', escapeHtml(game.image || ''))
          .replace('%primaryBtn%', game.installed ? 'Play' : 'Install')
          .replace('%secondaryBtn%', game.installed ? 'Update' : 'Details')
          .replace('%statusText%', game.installed ? 'Ready' : 'Not installed')
        ;

        const wrapper = document.createElement('div');
        wrapper.innerHTML = html;
        const card = wrapper.firstElementChild;

        // style cover: set gradient (as subtle overlay) and populate the <img> element
        const cover = card.querySelector('.cover');
        const colors = game.color || ['#222','#444'];
        cover.style.background = `linear-gradient(135deg, ${colors[0]} 0%, ${colors[1]} 100%)`;
        const imgEl = cover.querySelector('.cover-img');
        if (imgEl) {
          const dbg = document.getElementById('debug-log');
          if (game.image) {
            // normalize protocol-relative URLs so they load whether page is file://, http:// or https://
            let imgSrc = String(game.image).trim();
            if (imgSrc.startsWith('//')) imgSrc = 'https:' + imgSrc;
            // set src and attach load/error handlers to surface network issues
            imgEl.src = imgSrc;
            imgEl.alt = game.title || '';
            imgEl.style.display = '';
            imgEl.classList.add('debug-outline');
            imgEl.onload = function(){
              try{ console.log('Store: image loaded', game.id, imgEl.src); }catch(e){}
              if(dbg){ const d=document.createElement('div'); d.className='entry'; d.textContent = `loaded ${game.id} → ${imgEl.src}`; dbg.appendChild(d); dbg.style.display='block'; }
            };
            imgEl.onerror = function(){
              try{ console.warn('Store: image failed', game.id, imgEl.src); }catch(e){}
              // fallback to inline SVG already declared in template's onerror; also log to panel
              if(dbg){ const d=document.createElement('div'); d.className='entry'; d.textContent = `failed ${game.id} → ${imgEl.src}`; dbg.appendChild(d); dbg.style.display='block'; }
            };
            try { console.log('Store: set image for', game.id, imgEl.src); } catch(e) {}
          } else {
            imgEl.style.display = 'none';
            try { console.log('Store: no image for', game.id); } catch(e) {}
            if (dbg) { const d=document.createElement('div'); d.className='entry'; d.textContent = `no image for ${game.id}`; dbg.appendChild(d); dbg.style.display='block'; }
          }
        }
        const badgeEl = cover.querySelector('.badge');
        if (badgeEl) {
          badgeEl.style.background = 'rgba(0,0,0,0.25)';
          badgeEl.textContent = game.installed ? 'Installed' : game.badge;
        }

        // apply progress width from data attribute (set during template replacement)
        const progressEl = card.querySelector('.progress');
        if(progressEl){
          progressEl.style.width = progressEl.dataset.progress || '0%';
        }

        // wire up actions
        const playBtn = card.querySelector('.action-play');
        const secBtn = card.querySelector('.action-secondary');

        playBtn.addEventListener('click', ()=>handlePrimary(game, card, playBtn, secBtn));
        secBtn.addEventListener('click', ()=>handleSecondary(game, card, playBtn, secBtn));

        grid.appendChild(card);
      });
    }

    function handlePrimary(game, card, playBtn, secBtn){
      if(game.installed){
        // Simulate launch
        const prev = playBtn.textContent;
        playBtn.disabled = true;
        playBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Launching...';
        setTimeout(()=>{
          playBtn.disabled = false;
          playBtn.textContent = prev;
          alert(`Launching ${game.title} — (demo)`);
        }, 900);
      } else {
        // Start install simulation
        simulateInstall(game, card, playBtn, secBtn);
      }
    }

    function handleSecondary(game, card, playBtn, secBtn){
      if(game.installed){
        // Simulate update
        simulateUpdate(game, card, playBtn, secBtn);
      } else {
        alert(
          game.title + "\n\n" +
          game.genre + "\n" +
          "Playtime: " + game.hours + " hrs\n" +
          "Progress: " + game.progress + "%"
        );
      }
    }

    function simulateInstall(game, card, playBtn, secBtn){
      playBtn.disabled = true;
      secBtn.disabled = true;
      const progressEl = card.querySelector('.progress');
      let fake = 0;
      playBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Installing...';
      const t = setInterval(()=>{
        fake += Math.floor(Math.random()*10)+6;
        if(fake>100) fake=100;
        progressEl.style.width = fake+'%';
        if(fake>=100){
          clearInterval(t);
          game.installed = true;
          saveInstallState(game.id, true);
          playBtn.disabled=false; secBtn.disabled=false;
          playBtn.textContent = 'Play';
          secBtn.textContent = 'Update';
          card.querySelector('.badge').textContent = 'Installed';
          card.querySelector('.muted').textContent = 'Ready';
        }
      },220);
    }

    function simulateUpdate(game, card, playBtn, secBtn){
      playBtn.disabled = true; secBtn.disabled = true;
      const progressEl = card.querySelector('.progress');
      let fake = parseInt(game.progress || 0,10);
      secBtn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Updating...';
      const t = setInterval(()=>{
        fake += Math.floor(Math.random()*12)+4;
        if(fake>100) fake=100;
        progressEl.style.width = fake+'%';
        if(fake>=100){
          clearInterval(t);
          game.progress = 100;
          secBtn.disabled=false; playBtn.disabled=false;
          secBtn.textContent = 'Update';
          alert(game.title + ' updated (demo)');
        }
      },200);
    }

    function saveInstallState(id, installed){
      const cur = loadState() || {};
      cur[id] = installed;
      saveState(cur);
    }

    // filtering
    function getFiltered(){
      const qv = q.value.trim().toLowerCase();
      const fv = filter.value;
      const sv = sort.value;

      let list = GAMES.slice();
      if(fv==='installed') list = list.filter(g=>g.installed);
      if(fv==='not_installed') list = list.filter(g=>!g.installed);

      if(qv){
        list = list.filter(g=> (g.title||'').toLowerCase().includes(qv) || (g.genre||'').toLowerCase().includes(qv));
      }

      if(sv==='playtime') list.sort((a,b)=>b.hours-a.hours);
      else if(sv==='alpha') list.sort((a,b)=>a.title.localeCompare(b.title));
      else list.sort((a,b)=> new Date(b.last) - new Date(a.last));

      return list;
    }

    // events
    q.addEventListener('input', ()=>render(getFiltered()));
    filter.addEventListener('change', ()=>render(getFiltered()));
    sort.addEventListener('change', ()=>render(getFiltered()));

    installUpdatesBtn.addEventListener('click', ()=>{
      // naive demo: update all installed games that have progress < 100
      const toUpdate = GAMES.filter(g=>g.installed && g.progress < 100);
      if(!toUpdate.length){alert('No updates available.');return}
      toUpdate.forEach(g=>{
        const card = Array.from(document.querySelectorAll('.card')).find(c=>c.querySelector('.action-play').dataset.id===g.id);
        if(card){ simulateUpdate(g, card, card.querySelector('.action-play'), card.querySelector('.action-secondary')) }
      });
    });

    addGameBtn.addEventListener('click', ()=>{
      const title = prompt('Add a game to your library — enter title');
      if(!title) return;
      const id = title.toLowerCase().replace(/[^a-z0-9]+/g,'-');
      const g = {id, title, genre:'Unknown', hours:0, progress:0, installed:false, last:(new Date()).toISOString().slice(0,10), badge:'Owned', color:['#333','#666']};
      GAMES.unshift(g);
      render(getFiltered());
    });

    // utilities
    function escapeHtml(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[c]})}

    // initial render
    render(getFiltered());