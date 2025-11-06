// script.js — handles both index (target date) and test (seconds) pages
(function(){
  const timerEl = document.getElementById('timer');
  const finalEl = document.getElementById('final');
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  const replayBtn = document.getElementById('replay');

  // gentle chime using WebAudio
  function playChime(){
    try{
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(660, ctx.currentTime);
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.02);
      o.connect(g);
      g.connect(ctx.destination);
      o.start();
      o.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);
      setTimeout(()=>{try{o.stop();}catch(e){}},1400);
    }catch(e){console.warn('Audio play failed', e)}
  }

  // utilities
  function pad(n){ return n.toString().padStart(2,'0') }

  // determine mode: test (data-test-seconds) or real (data-target)
  const testSeconds = timerEl.getAttribute('data-test-seconds');
  const targetAttr = timerEl.getAttribute('data-target');

  let endTime = null;
  let intervalId = null;

  if(testSeconds){
    const secs = parseInt(testSeconds,10) || 120;
    endTime = Date.now() + secs*1000;
  } else if(targetAttr){
    // parse ISO-ish string — we'll use Date.parse and fallback
    const t = Date.parse(targetAttr);
    if(!isNaN(t)) endTime = t;
    else {
      // fallback: treat as local date string without TZ
      endTime = new Date(targetAttr).getTime();
    }
  } else {
    // default: 2 minutes
    endTime = Date.now() + 2*60*1000;
  }

  function update(){
    const now = Date.now();
    let diff = endTime - now;
    if(diff <= 0){
      clearInterval(intervalId);
      // show final
      timerEl.style.display = 'none';
      finalEl.style.display = 'flex';
      finalEl.setAttribute('aria-hidden','false');
      // play sound
      playChime();
      return;
    }
    const days = Math.floor(diff / (1000*60*60*24));
    diff -= days * (1000*60*60*24);
    const hours = Math.floor(diff / (1000*60*60));
    diff -= hours * (1000*60*60);
    const minutes = Math.floor(diff / (1000*60));
    diff -= minutes * (1000*60);
    const seconds = Math.floor(diff / 1000);

    daysEl.textContent = days;
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);
  }

  // initial update and start interval
  update();
  intervalId = setInterval(update, 250);

  // replay button (only on test page)
  if(replayBtn){
    replayBtn.addEventListener('click', function(){
      // restart test if there is data-test-seconds
      if(testSeconds){
        endTime = Date.now() + parseInt(testSeconds,10)*1000;
        timerEl.style.display = '';
        finalEl.style.display = 'none';
        finalEl.setAttribute('aria-hidden','true');
        update();
        clearInterval(intervalId);
        intervalId = setInterval(update,250);
      } else {
        location.reload();
      }
    });
  }

  // Try to unlock audio on first user gesture (mobile browsers often require it)
  function unlockAudio(){
    try{
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      if(ctx.state === 'suspended'){
        const silentOsc = ctx.createOscillator();
        const gain = ctx.createGain();
        silentOsc.connect(gain);
        gain.connect(ctx.destination);
        silentOsc.start(0);
        setTimeout(()=>{silentOsc.stop();},0);
      }
    }catch(e){}
    document.removeEventListener('click', unlockAudio);
    document.removeEventListener('touchstart', unlockAudio);
  }
  document.addEventListener('click', unlockAudio);
  document.addEventListener('touchstart', unlockAudio);
})();