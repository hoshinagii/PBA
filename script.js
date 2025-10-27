(function(){
    // ---------- Sakura petals canvas effect ----------
    const canvas = document.getElementById('sakuraCanvas');
    if(canvas){
      const ctx = canvas.getContext('2d');
      let W, H, petals=[];
      function resize(){ W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
      window.addEventListener('resize', resize); resize();
  
      function rand(a,b){return a + Math.random()*(b-a)}
      function makePetal(){
        return {
          x: rand(0,W), y: rand(-H,0), r: rand(6,18),
          s: rand(0.5,1.1), vx: rand(-0.6,0.6), vy: rand(0.3,1.0),
          rot: rand(0,Math.PI*2), vro: rand(-0.02,0.02), alpha: rand(0.5,1)
        }
      }
      for(let i=0;i<90;i++) petals.push(makePetal());
  
      function draw(){
        ctx.clearRect(0,0,W,H);
        for(let p of petals){
          ctx.save();
          ctx.translate(p.x,p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.moveTo(0,0);
          ctx.quadraticCurveTo(p.r, -p.r/2, p.r, p.r/1.8);
          ctx.quadraticCurveTo(0, p.r*1.4, -p.r, p.r/1.8);
          ctx.quadraticCurveTo(-p.r, -p.r/2, 0,0);
          ctx.fillStyle = 'rgba(255,220,235,0.95)';
          ctx.fill();
          ctx.restore();
  
          p.x += p.vx * p.s; p.y += p.vy * p.s; p.rot += p.vro;
          if(p.y > H + 40 || p.x < -60 || p.x > W + 60){
            Object.assign(p, makePetal()); p.y = -20; p.x = rand(0,W);
          }
        }
        requestAnimationFrame(draw);
      }
      requestAnimationFrame(draw);
    }
  
    // ---------- small UI helpers ----------
    const yel = document.getElementById('yearHome'); if(yel) yel.textContent = new Date().getFullYear();
  
    // Vocab data shared by games
    const vocab = [
      ['ちち','chichi','ayah'],
      ['はは','haha','ibu'],
      ['あに','ani','kakak laki-laki'],
      ['あね','ane','kakak perempuan'],
      ['おとうと','otouto','adik laki-laki'],
      ['いもうと','imouto','adik perempuan'],
      ['そふ','sofu','kakek'],
      ['そぼ','sobo','nenek'],
      ['かぞく','kazoku','keluarga'],
      ['りょうしん','ryoushin','orang tua'],
    ];
  
    // ---------- Game1: Matching ----------
    if(document.getElementById('leftList')){
      const leftList = document.getElementById('leftList');
      const rightList = document.getElementById('rightList');
      const correctEl = document.getElementById('match-correct');
      const wrongEl = document.getElementById('match-wrong');
      const resetBtn = document.getElementById('match-reset');
      let correct=0, wrong=0, pending=null;
  
      function updateScore(){ if(correctEl) correctEl.textContent = correct; if(wrongEl) wrongEl.textContent = wrong; }
  
      function initMatch(){
        correct=0; wrong=0; pending=null; updateScore();
        leftList.innerHTML=''; rightList.innerHTML='';
        // left: romaji, right: arti (meanings). shuffle both
        const leftArr = vocab.map(v=>v[0]).sort(()=>Math.random()-0.5);
        const rightArr = vocab.map(v=>v[2]).sort(()=>Math.random()-0.5);
        for(let t of leftArr){
          const d = document.createElement('div'); d.className='pair'; d.tabIndex=0; d.textContent = t; d.dataset.type='left'; d.dataset.key = t;
          d.addEventListener('click', ()=>onClickItem(d));
          leftList.appendChild(d);
        }
        for(let t of rightArr){
          const d = document.createElement('div'); d.className='pair'; d.tabIndex=0; d.textContent = t; d.dataset.type='right'; d.dataset.key = t;
          d.addEventListener('click', ()=>onClickItem(d));
          rightList.appendChild(d);
        }
      }
  
      function onClickItem(el){
        if(el.classList.contains('disabled')) return;
        const type = el.dataset.type;
        if(type === 'left'){
          // select left (pending)
          clearSelected(leftList);
          el.classList.add('selected');
          pending = el.dataset.key;
        } else {
          // clicked right
          if(!pending) {
            // allow selecting right first: mark it as pending right (then expect left)
            clearSelected(rightList);
            el.classList.add('selected');
            pending = {right: el.dataset.key};
            return;
          }
          // if pending is left (string)
          if(typeof pending === 'string'){
            const leftKey = pending;
            const rightKey = el.dataset.key;
            checkPair(leftKey, rightKey, el);
          } else if(typeof pending === 'object' && pending.right){
            // pending right first; treat now left click expected -- we handled above only right clicks
            // ignore
          }
        }
      }
  
      function checkPair(leftKey, rightKey, rightEl){
        // find if leftKey's meaning equals rightKey
        const found = vocab.find(v => v[0] === leftKey && v[2] === rightKey);
        const leftEls = Array.from(leftList.querySelectorAll('.pair')).filter(x=>x.dataset.key===leftKey);
        const rightEls = Array.from(rightList.querySelectorAll('.pair')).filter(x=>x.dataset.key===rightKey);
        if(found){
          // correct
          correct++;
          leftEls.forEach(e=>{ e.classList.add('correct','disabled'); e.classList.remove('selected'); e.style.borderStyle='solid'; });
          rightEls.forEach(e=>{ e.classList.add('correct','disabled'); e.style.borderStyle='solid'; });
        } else {
          // wrong
          wrong++;
          leftEls.forEach(e=>{ e.classList.add('wrong'); setTimeout(()=>e.classList.remove('wrong'),700); e.classList.remove('selected'); });
          rightEls.forEach(e=>{ e.classList.add('wrong'); setTimeout(()=>e.classList.remove('wrong'),700); });
        }
        pending = null;
        updateScore();
        // if all matched (all disabled), keep as is
      }
  
      function clearSelected(container){
        Array.from(container.querySelectorAll('.selected')).forEach(x=>x.classList.remove('selected'));
      }
  
      resetBtn.addEventListener('click', initMatch);
      initMatch();
    }
  
    // ---------- Game2: MCQ (10 soal) ----------
    if(document.getElementById('mcq-area')){
      const area = document.getElementById('mcq-area');
      const mcqCorrectEl = document.getElementById('mcq-correct');
      const mcqTotalEl = document.getElementById('mcq-total');
      const mcqReset = document.getElementById('mcq-reset');
  
      // Create 10 questions using vocab + bunpou examples
      const questions = [
        {q: 'Watashi no otousan wa sensei desu. Apa arti kalimat ini?', correct: 'Ayah saya adalah guru.', opts: ['Ayah saya adalah guru.','Ibuku adalah guru.','Kakakku adalah guru.','Kakek saya adalah guru.']},
        {q: 'Imouto wa juusai desu. Apa arti "imouto"?', correct: 'adik perempuan', opts: ['kakek','adik perempuan','kakak laki-laki','ibu']},
        {q: '「no (の)」 dalam "Watashi no kazoku" menunjukkan apa?', correct: 'kepemilikan', opts: ['penunjuk lokasi','kepemilikan','kata tanya','penanda waktu']},
        {q: 'Bagaimana mengatakan "nenek" dalam bahasa Jepang?', correct: 'obaasan', opts: ['obaasan','ojiisan','sofu','ane']},
        {q: 'Oneesan wa kaishain desu. Apa arti dari kalimat ini?', correct: 'Kakak perempuan saya pegawai kantoran.', opts: ['Kakak perempuan saya pegawai kantoran.','Ibuku seorang pelajar.','Adikku adalah guru.','Kakek saya sudah pensiun.']},
        {q: 'Kata "go-nin" (ごにん) berarti?', correct: '5 orang', opts: ['5 orang','3 orang','1 orang','10 orang']},
        {q: 'Apa arti dari "ちち"?', correct: 'ayah', opts: ['ayah','ibu','kakek','adik laki-laki']},
        {q: 'Watashi no haha wa sensei desu. Apa fungsi "desu" di akhir kalimat?', correct: 'penutup kalimat sopan', opts: ['kata kerja utama','penutup kalimat sopan','kata tanya','kata sambung']},
        {q: 'Bagaimana mengatakan "kakak laki-laki" dalam bahasa Jepang?', correct: 'あに', opts: ['あに','あね','おねえさん','かぞく']},
        {q: 'Artinya "おかあさん" adalah?', correct: 'ibu', opts: ['ibu','nenek','adik perempuan','kakak perempuan']}
      ];
  
      let currentIndex = 0, score = 0;
  
      function shuffle(arr){ return arr.sort(()=>Math.random()-0.5); }
  
      function renderQuestion(){
        area.innerHTML = '';
        if(currentIndex >= questions.length){
          // finished
          const done = document.createElement('div');
          done.innerHTML = `<h3>Sudah Selesai!</h3><p>Jika ada jawaban yang salah dan ingin mencoba lagi, tekan tombol "Reset" untuk mulai ulang.</p><p>Skor akhir: ${score}/${questions.length}</p>`;
          area.appendChild(done);
          if(mcqCorrectEl) mcqCorrectEl.textContent = score;
          if(mcqTotalEl) mcqTotalEl.textContent = questions.length;
          return;
        }
        const item = questions[currentIndex];
        const qdiv = document.createElement('div');
        qdiv.innerHTML = `<p><strong>Soal ${currentIndex+1}:</strong> ${item.q}</p>`;
        const opts = shuffle(item.opts.slice());
        for(let opt of opts){
          const btn = document.createElement('div'); btn.className = 'option'; btn.tabIndex=0; btn.textContent = opt;
          btn.addEventListener('click', ()=>onSelectOption(btn, opt, item.correct));
          qdiv.appendChild(btn);
        }
        area.appendChild(qdiv);
        if(mcqTotalEl) mcqTotalEl.textContent = questions.length;
        if(mcqCorrectEl) mcqCorrectEl.textContent = score;
      }
  
      function onSelectOption(btn, choice, correctAns){
        // disable all options
        Array.from(area.querySelectorAll('.option')).forEach(o=>o.classList.add('disabled'));
        if(choice === correctAns){
          btn.classList.add('correct');
          score++;
          if(mcqCorrectEl) mcqCorrectEl.textContent = score;
        } else {
          btn.classList.add('wrong');
          // highlight correct option
          const correctBtn = Array.from(area.querySelectorAll('.option')).find(o=>o.textContent === correctAns);
          if(correctBtn) correctBtn.classList.add('correct');
        }
        // move to next after short delay
        currentIndex++;
        setTimeout(renderQuestion, 900);
      }
  
      function resetMcq(){
        currentIndex = 0; score = 0;
        if(mcqCorrectEl) mcqCorrectEl.textContent = score;
        if(mcqTotalEl) mcqTotalEl.textContent = questions.length;
        renderQuestion();
      }
  
      mcqReset.addEventListener('click', resetMcq);
      resetMcq();
    }
  
    // ---------- small accessibility: Enter on card links opens them ----------
    document.addEventListener('keydown', (e)=>{
      if(e.key === 'Enter'){
        const el = document.activeElement;
        if(el && el.classList.contains('card') && el.href) window.location = el.href;
        if(el && el.classList.contains('pair')) el.click();
      }
    });
  })();

// Efek transisi halaman (fade-in)
document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("fade-in");

  // Saat klik link, buat halaman fade-out dulu sebelum pindah
  const links = document.querySelectorAll("a");
  links.forEach(link => {
    link.addEventListener("click", e => {
      const href = link.getAttribute("href");
      if (href && !href.startsWith("#") && !href.startsWith("javascript")) {
        e.preventDefault();
        document.body.classList.remove("fade-in");
        document.body.style.opacity = 0;
        setTimeout(() => {
          window.location.href = href;
        }, 500); // delay 0.5 detik
      }
    });
  });
});
  