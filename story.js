/**
 * A Little Place Called Us — a standalone story layer on top of the
 * existing birthday project. Original welcome, authentication, media,
 * birthday timeline, and mission scripts remain untouched.
 *
 * Set relationshipStart to YYYY-MM-DD once Malak has confirmed the date.
 * A date chosen through the home screen is stored only in that browser.
 */
(() => {
  'use strict';

  const config = {
    relationshipStart: "2025-11-02",
    firstYear: 2026,
    lastYear: 2035,
    openNewYears: [2026],
    timeZone: 'Africa/Cairo',
    notes: [
      "My Toti, if I could give you one little gift every day of the coming year, it would be the chance to see yourself through my eyes. You would see someone who makes me want to smile even on my most ordinary days, someone whose happiness matters to me as much as my own. I hope you know that I am proud of you, not only when you succeed, but also when you keep trying even though things are hard. I love the person you are, the person you are becoming, and every little part of you in between. Please never forget that.",
      "My love, thank you for making the smallest moments feel like memories worth keeping. I don't need a perfect place, a special occasion, or anything extraordinary when I am with you. Sometimes all I want is to listen to you talk, hear your laugh, or know that you are there. There is something so comforting about simply being with you. I hope this year gives us more of those little moments that might look ordinary to everyone else but mean the whole world to me. I would choose a thousand ordinary days with you over one perfect day without you.",
      "Toti, I want you to know how much I appreciate every little effort you make, even the ones you think I don't notice. The way you care, the time you give me, the little things you remember, and the patience it takes to understand each other mean more to me than I can ever explain. Thank you for making me feel loved in ways that words don't always capture. I never want to take your presence in my life for granted. I hope I can make you feel just as precious, appreciated, understood, and loved as you make me feel.",
      "On the days when life feels too heavy, I hope you remember that you don't have to be strong all the time with me. You don't need to have every answer or hide what you are feeling. I want to know the happy version of you, the tired version of you, and the one who just needs someone to sit beside him. I hope I can always be a gentle place for your heart to rest. My love for you isn't only for the beautiful days. It is also for the difficult ones, when all we can do is take one little step together.",
      "My precious boy, I hope 2027 brings you closer to all those dreams you carry in your heart. I hope you find opportunities that excite you, moments that remind you how capable you are, and reasons to be proud of yourself. I want to celebrate your small victories as much as your biggest achievements, because I know how much love and effort can go into even the smallest step forward. Whatever direction life takes us, I will always wish beautiful things for you. Watching you grow and become the person you dream of being is one of the sweetest parts of loving you.",
      "Sometimes I think about how a simple beginning on 2 November 2025 became something so precious to me. If I could go back to that day, I would tell myself to pay attention to every little detail, because a person was about to become such a beautiful part of my life. It makes me so happy to think that there are still so many things we haven't experienced together: conversations we haven't had, places we haven't seen, and memories we haven't made. Thank you for being my favourite person to share my days with. I am so grateful that our story began.",
      "If this little jar could hold all the love I have for you, I would need a much bigger jar. Seven notes could never be enough to explain what you mean to me. My wish for 2027 is not that every day will be perfect, but that we keep choosing kindness, understanding, honesty, and each other through all the days we are given. I hope we keep laughing at silly things, supporting each other's dreams, and finding little reasons to fall in love again and again. And when the next year comes, I hope I get to write you another letter that begins with the same words: my Toti, I love you."
    ],
    finalLetter: [
      "My dearest Toti,",
      "As a whole new year begins, I find myself thinking about how lucky I am that you are part of my life. If someone had told me on 2 November 2025 how much you would come to mean to me, I don't think I could have understood it. What began with a simple moment became a story I hold so close to my heart. And now, here we are, stepping into 2027 with another beautiful chapter waiting to be written.",
      "Before anything else, I want to thank you. Thank you for your time, your care, your patience, your little efforts, and every moment you chose to be there. Thank you for every conversation that made my day better, every laugh that made me forget what I was worried about, and every small thing that made me feel that I mattered. Even on days when I don't find the right words, I notice more than you know, and I appreciate you more than I can ever explain.",
      "I love you for so much more than the happy moments we share. I love the way you are yourself, the way you care about the people you love, the dreams you have, and all the little things that make you Youssef. I am proud of your achievements, of the effort you put into things, and of the person you are becoming. I hope that whenever you doubt yourself, you remember that there is someone who sees your worth, believes in you, and wants to see you happy.",
      "I know life will not always be easy. There will be busy days, difficult days, and days when nothing goes quite as we planned. But I hope we can always make room for understanding, forgiveness, and kindness. I hope we never feel that we have to face everything alone. I want to share the beautiful moments with you, and I want to be beside you through the ones that are a little less beautiful, too. Being able to grow together means so much more to me than having a perfect story.",
      "For 2027, I wish you happiness that stays in your heart, peace when your mind is tired, courage when you are facing something new, and success in all the things that matter to you. I hope this year gives you so many reasons to smile and to be proud of yourself. And selfishly, I hope it gives us more time together, more laughter, more tiny adventures, and more memories that we will look back on one day and smile.",
      "I made this little corner of the world for us because I wanted a place where our story could live and grow. I want you to be able to open it in the years to come and remember that, in 2026, there was a girl who was absolutely in love with you and who couldn't wait to begin another year with you.",
      "So, happy New Year, my favourite person, my Toti. Thank you for being you. Thank you for being such a beautiful part of my world. I hope 2027 is kind to your heart, and I hope we keep finding reasons to choose each other, in every chapter that comes after this one.",
      "I love you more than seven little notes, one letter, or an entire website could ever hold. Here's to another year of us, and to all the years still waiting for us. ♡"
    ]
  };

  const scriptUrl = document.currentScript.src;
  const cssUrl = new URL('story.css?v=20261231wrap4', scriptUrl).href;
  const dateKey = 'our_story_relationship_start';
  const categories = [
    { route:'home', label:'Home', icon:'⌂' },
    { route:'birthday', label:"Toti's Birthday", icon:'♛' },
    { route:'newyear', label:'Our Year Wrap', icon:'✧' },
    { route:'anniversary', label:'Our Anniversary', icon:'♡', locked:true },
    { route:'adventures', label:'Our Adventures', icon:'✦', locked:true }
  ];
  const yearList = Array.from({length:config.lastYear-config.firstYear+1}, (_,i)=>config.firstYear+i);
  let host, root, screen, drawer, scrim, menu, sound, header, topNav;
  let active = false, route = 'home', scene = 0, memoryIndex=0, revealedNotes = new Set(), selectedNote = -1;
  let lockedElements = new Map(), drawerLastFocus = null;
  // Each document starts at the original gate. History entries only restore
  // authenticated screens within this visit, never on a new visit or reload.
  const historyVisit = Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  let unlockedThisVisit=false, restoringHistory=false, birthdayChapter=false;
  let wrapRun=0, runSequence=0, wrapRuns=new Map(), historyPage='welcome';
  let historyScrollTimer=null;
  const originalHistoryState = () => history.state && typeof history.state==='object' ? history.state : {};

  function historyEntry(page=historyPage){
    const old=originalHistoryState();
    return {...old, ourStory:{visit:historyVisit,page,scene,memoryIndex,wrapRun,
      birthdayChapter:page==='birthday'&&birthdayChapter,
      scroll:page==='birthday'?window.scrollY:active?screen?.scrollTop||0:0}};
  }
  function rememberPosition(){
    const state=history.state?.ourStory;
    if(state?.visit!==historyVisit||state.page!==historyPage||restoringHistory)return;
    try{history.replaceState(historyEntry(), '', location.href);}catch(_){}
  }
  function rememberPage(page, replace=false){
    historyPage=page;
    if(restoringHistory)return;
    try{history[replace?'replaceState':'pushState'](historyEntry(page), '', location.href);}catch(_){}
  }
  function schedulePosition(){
    if(restoringHistory)return;
    clearTimeout(historyScrollTimer);
    historyScrollTimer=setTimeout(rememberPosition,550);
  }
  function saveWrapRun(){
    if(wrapRun)wrapRuns.set(wrapRun,{notes:new Set(revealedNotes),selectedNote});
  }
  function loadWrapRun(id){
    const saved=wrapRuns.get(id);
    wrapRun=id;revealedNotes=new Set(saved?.notes||[]);selectedNote=saved?.selectedNote??-1;
  }
  function beginWrapRun(){
    wrapRun=++runSequence;scene=-1;memoryIndex=0;revealedNotes=new Set();selectedNote=-1;
    saveWrapRun();
  }
  function showHistoryGate(page){
    if(route==='celebration'){screen.querySelector('video')?.pause();saveWrapRun();leaveWrapAudio();}
    if(birthdayChapter)resetBirthdayIfNeeded();
    closeMenu(false);setUnderlyingInert(false);
    birthdayChapter=false;active=false;host.style.display='none';header.hidden=true;screen.hidden=true;
    document.documentElement.classList.remove('story-nav-active');
    bgAudio()?.pause();
    const body=document.body,welcome=document.getElementById('welcome'),auth=document.getElementById('auth');
    if(typeof gsap!=='undefined'){gsap.killTweensOf(welcome);gsap.killTweensOf(auth);}
    body.classList.remove('authenticated','year-mission-active','year-chapter-open','flow-complete','chrome-hidden');
    const start=document.getElementById('start-mission-btn');if(start)start.disabled=false;
    document.getElementById('auth-question-block')?.classList.remove('hidden');
    document.getElementById('auth-result')?.classList.add('hidden');
    document.getElementById('auth-success')?.classList.add('hidden');
    const input=document.getElementById('auth-input');if(input){input.value='';input.blur();}
    welcome?.style.removeProperty('opacity');auth?.style.removeProperty('opacity');
    if(page==='welcome'){
      auth?.classList.add('hidden');auth?.classList.remove('auth-stage-active','revealed');
      welcome?.classList.remove('hidden');
      ScrollController.setStage(ScrollController.STAGES.WELCOME);
    }else{
      welcome?.classList.add('hidden');welcome?.classList.remove('welcome-stage-scroll');
      ScrollController.setStage(ScrollController.STAGES.AUTH);
      auth?.classList.remove('hidden','hidden-section');auth?.classList.add('auth-stage-active','revealed');
    }
    document.title='Agent Toti — Birthday Mission';
  }
  function restoreHistory(event){
    const state=event.state?.ourStory;
    if(!state||state.visit!==historyVisit)return;
    clearTimeout(historyScrollTimer);restoringHistory=true;
    try{
      historyPage=state.page;
      if(state.page==='welcome'||state.page==='auth'){showHistoryGate(state.page);return;}
      if(!unlockedThisVisit)return;
      if(!active){
        document.body.classList.add('authenticated');
        ScrollController.enableFreeScroll();ScrollController.revealHub();
        active=true;host.style.display='block';header.hidden=false;menu.hidden=false;
        document.documentElement.classList.add('story-nav-active');
        if(typeof AudioManager!=='undefined')AudioManager.playBgMusic();
      }
      if(route==='celebration'){screen.querySelector('video')?.pause();saveWrapRun();}
      if(state.page==='celebration'){
        loadWrapRun(state.wrapRun);
        scene=Math.max(-1,Math.min(4,Number(state.scene)||0));
        if(scene===4&&!allNotesOpened())scene=3;
        memoryIndex=Math.max(0,Math.min(memories.length-1,Number(state.memoryIndex)||0));
        if(route==='celebration'&&scene!==2&&activeTrack!==0)selectTrack(0);
      }
      // Reopen an archived birthday chapter without replaying the intro on Forward.
      if(state.page==='birthday'&&state.birthdayChapter){
        if(route!=='birthday'||!birthdayChapter){
          navigate('birthday',false,false);
          birthdayChapter=true;
          if(typeof beginYearMissionAfterVideo==='function')beginYearMissionAfterVideo();
          else window.MissionFlow?.enterYearChapter?.(2026);
        }
      }else{
        navigate(state.page,false,false,true);
      }
      const want=state.scroll||0;
      requestAnimationFrame(()=>{
        if(historyPage!==state.page)return;
        if(state.page==='birthday')window.scrollTo({top:want,behavior:'instant'});
        else screen.scrollTo({top:want,behavior:'instant'});
      });
    }finally{restoringHistory=false;}
  }
  function initHistory(){
    try{history.scrollRestoration='manual';}catch(_){}
    rememberPage('welcome',true);
    window.addEventListener('popstate',restoreHistory);
    screen.addEventListener('scroll',schedulePosition,{passive:true});
    window.addEventListener('scroll',schedulePosition,{passive:true});
    const flow=window.MissionFlow;
    if(flow){
      const enter=flow.enterYearChapter,exit=flow.exitYearChapter;
      flow.enterYearChapter=function(year){
        if(active&&route==='birthday'&&year===2026&&!birthdayChapter){
          rememberPosition();birthdayChapter=true;rememberPage('birthday');
        }
        return enter?.apply(this,arguments);
      };
      flow.exitYearChapter=function(){
        if(active&&route==='birthday'&&birthdayChapter&&!restoringHistory){
          rememberPosition();birthdayChapter=false;rememberPage('birthday');
        }
        return exit?.apply(this,arguments);
      };
    }
  }
  const memories = [{"type":"image","src":"assets/wrap2027-memory-01.webp","thumb":"assets/wrap2027-thumb-01.jpg"},{"type":"video","src":"assets/wrap2027-memory-02.mp4","thumb":"assets/wrap2027-thumb-02.jpg"},{"type":"image","src":"assets/wrap2027-memory-03.webp","thumb":"assets/wrap2027-thumb-03.jpg"},{"type":"video","src":"assets/wrap2027-memory-04.mp4","thumb":"assets/wrap2027-thumb-04.jpg"},{"type":"image","src":"assets/wrap2027-memory-05.webp","thumb":"assets/wrap2027-thumb-05.jpg"},{"type":"video","src":"assets/wrap2027-memory-06.mp4","thumb":"assets/wrap2027-thumb-06.jpg"},{"type":"image","src":"assets/wrap2027-memory-07.webp","thumb":"assets/wrap2027-thumb-07.jpg"},{"type":"video","src":"assets/wrap2027-memory-08.mp4","thumb":"assets/wrap2027-thumb-08.jpg"},{"type":"image","src":"assets/wrap2027-memory-09.webp","thumb":"assets/wrap2027-thumb-09.jpg"},{"type":"video","src":"assets/wrap2027-memory-10.mp4","thumb":"assets/wrap2027-thumb-10.jpg"},{"type":"image","src":"assets/wrap2027-memory-11.webp","thumb":"assets/wrap2027-thumb-11.jpg"},{"type":"video","src":"assets/wrap2027-memory-12.mp4","thumb":"assets/wrap2027-thumb-12.jpg"},{"type":"image","src":"assets/wrap2027-memory-13.webp","thumb":"assets/wrap2027-thumb-13.jpg"},{"type":"video","src":"assets/wrap2027-memory-14.mp4","thumb":"assets/wrap2027-thumb-14.jpg"},{"type":"image","src":"assets/wrap2027-memory-15.webp","thumb":"assets/wrap2027-thumb-15.jpg"},{"type":"video","src":"assets/wrap2027-memory-16.mp4","thumb":"assets/wrap2027-thumb-16.jpg"},{"type":"image","src":"assets/wrap2027-memory-17.webp","thumb":"assets/wrap2027-thumb-17.jpg"},{"type":"video","src":"assets/wrap2027-memory-18.mp4","thumb":"assets/wrap2027-thumb-18.jpg"},{"type":"image","src":"assets/wrap2027-memory-19.webp","thumb":"assets/wrap2027-thumb-19.jpg"},{"type":"video","src":"assets/wrap2027-memory-20.mp4","thumb":"assets/wrap2027-thumb-20.jpg"},{"type":"image","src":"assets/wrap2027-memory-21.webp","thumb":"assets/wrap2027-thumb-21.jpg"},{"type":"video","src":"assets/wrap2027-memory-22.mp4","thumb":"assets/wrap2027-thumb-22.jpg"},{"type":"image","src":"assets/wrap2027-memory-23.webp","thumb":"assets/wrap2027-thumb-23.jpg"},{"type":"video","src":"assets/wrap2027-memory-24.mp4","thumb":"assets/wrap2027-thumb-24.jpg"},{"type":"image","src":"assets/wrap2027-memory-25.webp","thumb":"assets/wrap2027-thumb-25.jpg"},{"type":"video","src":"assets/wrap2027-memory-26.mp4","thumb":"assets/wrap2027-thumb-26.jpg"},{"type":"video","src":"assets/wrap2027-memory-27.mp4","thumb":"assets/wrap2027-thumb-27.jpg"}];
  const tracks = [
    {title:'Lovesong',artist:'Adele',src:'assets/wrap2027-lovesong.mp3'},
    {title:"It's Been a Long, Long Time",artist:'Our website soundtrack',src:'assets/sounds/website sound.mp3'},
    {title:'بعتيني ليه',artist:'A song from our birthday memories',src:'assets/audio/ctf/be3teny leh.mp3'}
  ];
  const noteTitles=['You are my favorite person','The little things','Thank you, my love','Your heart is safe with me','I am so proud of you','The day our story began','Always choosing us'];
  let originalAudio=null, activeTrack=0, lovesongTime=0, audioGeneration=0;
  const pad=n=>String(n).padStart(2,'0');
  function assetPath(path) { return new URL(path.split('/').map(encodeURIComponent).join('/'),scriptUrl).href; }
  function bgAudio(){return document.getElementById('bg-music');}
  function switchAudio(src,time=0) {
    const a=bgAudio(); if(!a)return;
    const generation=++audioGeneration;
    a.pause(); a.src=src; a.loop=true;
    const restore=()=>{if(generation!==audioGeneration)return;try {a.currentTime=Math.min(time, Math.max(0,(a.duration||Infinity)-.05));} catch(_){}};
    a.addEventListener('loadedmetadata',restore,{once:true}); a.load(); if(a.readyState>=1)restore();
    a.play().catch(()=>{});
  }
  function enterWrapAudio(){
    const a=bgAudio(); if(!a || originalAudio)return;
    originalAudio={src:a.currentSrc||a.src,time:a.currentTime,loop:a.loop};
    activeTrack=0; lovesongTime=0; switchAudio(assetPath(tracks[0].src),0);
  }
  function selectTrack(i){
    const a=bgAudio();
    if(!a || !originalAudio || tracks[i]===undefined)return;
    if(i!==activeTrack){
      if(activeTrack===0)lovesongTime=a.currentTime;
      activeTrack=i; switchAudio(assetPath(tracks[i].src),i===0?lovesongTime:0);
    } else a.play().catch(()=>{});
    syncTrackButtons();
  }
  function leaveWrapAudio(){
    const a=bgAudio(); if(!a||!originalAudio)return;
    const old=originalAudio;originalAudio=null;activeTrack=0;
    switchAudio(old.src,old.time);a.loop=old.loop;
  }
  function syncTrackButtons(){
    screen?.querySelectorAll('[data-track]').forEach(el=>{
      const on=Number(el.dataset.track)===activeTrack;
      el.setAttribute('aria-pressed',String(on));el.classList.toggle('playing',on);
      const icon=el.querySelector('.track-play');if(icon)icon.textContent=on?'♫':'▶';
      const status=el.querySelector('.track-status');if(status)status.textContent=on?(bgAudio()?.muted?'Muted':'Playing'):'Play';
    });
  }

  let relationshipStart = config.relationshipStart;

  function savedDate() {
    try { return localStorage.getItem(dateKey); } catch (_) { return null; }
  }
  function storeDate(value) {
    try { localStorage.setItem(dateKey,value); } catch (_) { /* counter still works for the current visit */ }
  }
  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
    const parsed = new Date(value + 'T00:00:00+02:00');
    return Number.isFinite(+parsed) && +parsed <= Date.now();
  }
  function cairoDate(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA',{timeZone:config.timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
    return ['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');
  }
  function nextNewYear(now = new Date()) {
    const localYear = Number(new Intl.DateTimeFormat('en',{timeZone:config.timeZone,year:'numeric'}).format(now));
    // Cairo midnight is UTC+02:00 in January. Keep the just-finished
    // year at 00:00:00:00 for its first minute, then target next January.
    const midnight = Date.parse(localYear+'-01-01T00:00:00+02:00');
    const year = +now>=midnight && +now<midnight+60000 ? localYear : localYear+1;
    return {year,time:Date.parse(year+'-01-01T00:00:00+02:00')};
  }
  function values(milliseconds) {
    const seconds = Math.max(0,Math.floor(milliseconds/1000));
    return [Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
  }
  function counterMarkup(prefix) {
    return '<div class="counter" role="group" aria-label="Days, hours, minutes and seconds">'+['Days','Hours','Minutes','Seconds'].map((label,i)=>
      '<div><strong id="'+prefix+'-'+i+'">—</strong><span>'+label+'</span></div>'
    ).join('')+'</div>';
  }
  function setCounter(prefix, vals) {
    vals.forEach((value,i)=>{
      const el=root.getElementById(prefix+'-'+i);
      if (el) el.textContent=String(value).padStart(2,'0');
    });
  }
  function updateClock() {
    if (!active) return;
    if (route==='home' && validDate(relationshipStart)) {
      setCounter('love',values(Date.now()-Date.parse(relationshipStart+'T00:00:00+02:00')));
    }
    if (route==='newyear') {
      const now=new Date();
      const target=nextNewYear(now);
      const label=root.getElementById('newyear-target');
      if (label) label.textContent='Counting down to 1 January '+target.year;
      setCounter('newyear',values(Math.ceil((target.time-+now)/1000)*1000));
    }
    syncSound();
  }

  function starField(count=45) {
    return '<div class="stars" aria-hidden="true">'+Array.from({length:count},(_,i)=>
      '<i style="left:'+((i*79+17)%100)+'%;top:'+((i*43+9)%100)+'%;animation-delay:-'+(i%7*0.72)+'s;opacity:'+(.25+i%5*.1)+'"></i>'
    ).join('')+'</div>';
  }
  function book(route,title,icon,date,a,b,ink,locked=false) {
    return '<button type="button" class="book" style="--book-a:'+a+';--book-b:'+b+';--book-ink:'+ink+'" '+(locked?'disabled':'data-go="'+route+'"')+'>'+
      '<span class="book-ornament" aria-hidden="true">'+(locked?'· · ·':'✧')+'</span><span class="book-icon" aria-hidden="true">'+icon+'</span><h3>'+title+'</h3><small>'+date+'</small></button>';
  }

  function renderHome() {
    screen.innerHTML=
      '<main class="page"><section class="hero">'+starField()+
      '<div class="monogram" aria-hidden="true"><span>Y &amp; M</span><b class="spark">✧</b></div>'+
      '<p class="eyebrow">Youssef &amp; Malak · Est. 2025</p><h1 tabindex="-1">A Little Place <em>Called Us.</em></h1>'+
      '<p class="lede">In a world full of everything, here is a little world that belongs only to us.</p>'+
      '<button type="button" class="cta" data-scroll="story-library">Explore our story ♡</button><span class="down" aria-hidden="true">⌄</span></section>'+
      '<section class="section" id="our-time"><p class="eyebrow">Since our story began</p><h2 class="heading">Time looks beautiful <em>with you.</em></h2>'+
      counterMarkup('love')+'<p class="date-line" id="date-status">'+(validDate(relationshipStart)?'And we are still counting, my love.':'Every day with you is special.')+'</p>'+
      (!validDate(relationshipStart)?'<form class="date-edit" id="start-date-form"><label for="start-date">Our special date</label><input type="date" id="start-date" required min="2025-01-01" max="'+cairoDate()+'"><button class="ghost" type="submit">Start our counter</button></form>':'')+
      '</section></main>'+
      '<section class="library" id="story-library"><div class="library-inner"><p class="eyebrow">Our little library</p><h2 class="heading">The Chapters of Us</h2><p class="sub">Some chapters are written. Others are waiting for us.</p>'+
      '<div class="books">'+
      book('birthday',"Toti’s Birthday",'♛','13 July 2026','#1b2c43','#0b1425','#7ddbea')+
      book('newyear','Our Year Wrap','✧','2026 → 2027','#244a37','#101c15','#c2f690')+
      book('anniversary','Our Anniversary','♡','Coming soon','#b18c92','#86636f','#fff2e6',true)+
      book('adventures','Our Adventures','✦','Coming soon','#889784','#586c5d','#fff2e6',true)+
      '</div></div></section><footer class="story-footer">Our story is still being written…<br>Made with love, by Malak ♡</footer>';
    const form=root.getElementById('start-date-form');
    if (form) form.addEventListener('submit',event=>{
      event.preventDefault();
      const input=root.getElementById('start-date');
      if (!validDate(input.value)) { input.setCustomValidity('Please choose a date in the past or today.'); input.reportValidity(); return; }
      relationshipStart=input.value; storeDate(relationshipStart);
      form.remove(); root.getElementById('date-status').textContent='And we are still counting, my love.';
      updateClock();
    });
    const field=root.getElementById('start-date');
    if(field) field.addEventListener('input',()=>field.setCustomValidity(''));
  }

  function renderNewYear() {
    const cards=yearList.map(year=>{
      const open=config.openNewYears.includes(year);
      const label=year===2026?'2026 memories':'Coming soon';
      return '<button type="button" class="year" '+(open?'data-year="'+year+'"':'disabled aria-label="'+year+' Coming soon — locked"')+'><strong>'+year+'</strong><small>'+(open?'':'<span class="year-lock" aria-hidden="true"></span>')+label+'</small></button>';
    }).join('');
    const infinityCard='<div class="year year-forever" aria-label="Infinity — Forever together"><strong>∞</strong><small>Forever together</small></div>';
    const timeline=yearList.concat('∞').map((year,i)=>
      '<div class="timeline-item" role="listitem"><strong>'+year+'</strong><i aria-hidden="true"></i><span>'+(['Our first chapter','A new chapter','More of us','Always you'][i]|| (year==='∞'?'Forever':'Yet to be written'))+'</span></div>'
    ).join('');
    screen.innerHTML='<main class="page ny-page wrap-hub"><div class="ny-intro wrap-hub-intro"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><p class="eyebrow">Y &amp; M · A year worth remembering</p><h1 class="heading" tabindex="-1">Year <em>Wrap.</em></h1><p class="sub">Our memories, our songs, and all the love in between.</p><button type="button" class="wrap-cta" data-year="2026">Open our 2026 Wrap <span>→</span></button></div>'+
      '<section class="section"><h2 class="heading">Our Years Together</h2><p class="sub">From 2026 to forever. Our 2026 memories welcome us into 2027.</p><div class="years">'+cards+infinityCard+'</div></section>'+
      '<section class="section"><h2 class="heading">Timeline of Us</h2><p class="sub">From the beginning of our story to infinity.</p><div class="timeline" role="list" aria-label="New Year timeline">'+timeline+'</div><p class="date-line">Every year, and all the years after. ♡</p></section>'+
      '<section class="section"><p class="eyebrow">Until our next chapter</p><h2 class="heading">Another Year, <em>Still You.</em></h2><p class="sub" id="newyear-target"></p><div class="countdown-wrap"><div class="hourglass" aria-hidden="true">⌛</div>'+counterMarkup('newyear')+'<p class="date-line">A thousand new memories waiting for us.</p></div></section>'+
      '</main><footer class="story-footer">With you, every year is a new beginning ♡</footer>';
  }

  function noteJar() {
    const positions=[[29,23,-12],[68,23,10],[19,49,8],[49,49,-11],[79,49,9],[30,76,-8],[69,76,10]];
    return '<div class="love-jar" aria-label="Seven love letters"><div class="glass-lid"><i></i></div><div class="jar-ribbon"><span></span><b>Y&amp;M</b></div><div class="glass-body">'+positions.map((p,i)=>
      '<button type="button" class="love-envelope '+(revealedNotes.has(i)?'read':'')+'" style="--left:'+p[0]+'%;--top:'+p[1]+'%;--angle:'+p[2]+'deg" data-note="'+i+'" aria-label="Open love note '+(i+1)+'" aria-pressed="'+(selectedNote===i)+'"><span>'+(revealedNotes.has(i)?'♡':'♥')+'</span><small>'+pad(i+1)+'</small></button>'
    ).join('')+'</div><div class="jar-base"></div></div>';
  }

  function wrapReady() {
    return '<div class="wrap-ready"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="ready-seal" aria-hidden="true">♡<span>2026</span></div><p class="wrap-kicker">JUST YOU, ME &amp; ALL OUR LITTLE MOMENTS</p><h1 tabindex="-1">Are you ready,<br><em>Toti?</em></h1><p class="ready-message">One year, 27 memories, three special songs, and a little jar full of my love. Let’s relive our favorite moments together.</p><ul class="ready-checklist"><li><span class="ready-icon ready-volume" aria-hidden="true">♫</span><strong>Turn the volume up</strong></li><li><span class="ready-icon ready-headphones" aria-hidden="true">♬</span><strong>Put your headphones on</strong></li><li><span class="ready-icon" aria-hidden="true">♡</span><strong>Get cozy &amp; feel the love</strong></li></ul><button type="button" class="wrap-cta ready-button" data-next>I’m ready, my love <span>→</span></button></div>';
  }
  function wrapIntro() {
    return '<div class="wrap-intro"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="orbit orbit-three"></div><span class="wrap-monogram">Y &amp; M</span><div class="wrap-year">2026</div><h1 tabindex="-1">Our Year<br><em>Wrapped.</em></h1><p class="wrap-kicker">A YEAR WORTH REMEMBERING</p><button type="button" class="wrap-cta" data-next>Begin our story <span>→</span></button></div>';
  }
  function memoryDisplay(){
    const m=memories[memoryIndex];
    const media=m.type==='video'?'<video class="memory-video" src="'+assetPath(m.src)+'" poster="'+assetPath(m.thumb)+'" controls autoplay muted playsinline preload="auto" aria-label="Memory '+(memoryIndex+1)+'"></video>':'<img class="memory-image" src="'+assetPath(m.src)+'" alt="Youssef and Malak’s memory '+(memoryIndex+1)+'" decoding="async">';
    const from=Math.min(Math.max(0,memoryIndex-2),memories.length-5);
    return '<div class="memory-view">'+media+'<button type="button" class="memory-nav memory-prev" data-memory-prev aria-label="Previous memory" '+(memoryIndex===0?'disabled':'')+'>‹</button><button type="button" class="memory-nav memory-next" data-memory-next aria-label="Next memory" '+(memoryIndex===memories.length-1?'disabled':'')+'>›</button></div><div class="memory-thumbs">'+memories.slice(from,from+5).map((x,j)=>'<button type="button" class="memory-thumb '+(j+from===memoryIndex?'active':'')+'" data-memory="'+(j+from)+'" aria-label="View memory '+(j+from+1)+'" aria-pressed="'+(j+from===memoryIndex)+'"><img alt="" src="'+assetPath(x.thumb)+'" loading="lazy">'+(x.type==='video'?'<span>▶</span>':'')+'</button>').join('')+'</div><div class="memory-count"><strong>'+pad(memoryIndex+1)+' / '+memories.length+'</strong><div class="memory-meter"><i style="width:'+((memoryIndex+1)/memories.length*100)+'%"></i></div></div>';
  }
  function memoryPage(){
    return '<div class="memories-page"><div class="memory-heading"><span>27</span><h2 tabindex="-1">Memories<br><em>for 2027.</em></h2></div><p class="wrap-small">27 little pieces of our 2026.</p><div id="memory-content">'+memoryDisplay()+'</div><div class="wrap-actions"><button type="button" class="wrap-outline" data-prev>← Back</button><button type="button" class="wrap-cta" data-next>Our soundtrack <span>→</span></button></div></div>';
  }
  function trackPage(){
    return '<div class="soundtrack-page"><p class="wrap-kicker">THE SONGS THAT SOUND LIKE US</p><h2 tabindex="-1">The Soundtrack<br><em>of Us.</em></h2><div class="record-stage"><div class="record-orbit"></div><div class="vinyl"><div class="vinyl-label"><img src="'+assetPath('adele-21.webp')+'" alt="Adele — 21 album cover" width="447" height="447"></div></div></div><div class="top-track"><span>OUR TOP SONG</span><h3>Lovesong</h3><p>Adele</p></div><div class="sound-bars" aria-hidden="true">'+Array.from({length:41},(_,i)=>'<i style="--h:'+ (8+Math.abs(Math.sin(i*1.12)*Math.sin(i*.26))*35)+'px;--d:'+(i%8*.09)+'s"></i>').join('')+'</div><div class="track-list" aria-label="Our three favourite songs">'+tracks.map((t,i)=>'<button type="button" class="track-row '+(i===activeTrack?'playing':'')+'" data-track="'+i+'" aria-pressed="'+(i===activeTrack)+'" aria-label="Play '+t.title+'"><span class="track-play">'+(i===activeTrack?'♫':'▶')+'</span><span class="track-index">'+pad(i+1)+'</span><span class="track-text"><strong>'+t.title+'</strong><small>'+t.artist+'</small></span><span class="track-status">'+(i===activeTrack?'Playing':'Play')+'</span></button>').join('')+'</div><div class="wrap-actions"><button type="button" class="wrap-outline" data-prev>← Memories</button><button type="button" class="wrap-cta" data-next>Seven little letters <span>♡</span></button></div></div>';
  }
  function allNotesOpened(){return revealedNotes.size===config.notes.length;}
  function jarPage(){
    return '<div class="romance-page jar-page"><p class="eyebrow">A LITTLE JAR OF LOVE</p><h2 tabindex="-1">The <em>Love Jar.</em></h2><p class="romantic-sub">Seven little pieces of my heart.</p>'+noteJar()+'<div class="love-note-paper '+(selectedNote<0?'unopened':'')+'" id="love-note-paper" role="status"><span class="note-heart">♡</span><h3 id="current-note-title"'+(selectedNote<0?' hidden':'')+'>'+(selectedNote<0?'':noteTitles[selectedNote])+'</h3><p id="current-note">'+(selectedNote<0?'Choose any little envelope, my love.':config.notes[selectedNote])+'</p></div><span class="note-count" id="note-count" aria-live="polite">'+revealedNotes.size+' / 7 letters opened</span><p id="jar-unlock-hint" class="jar-unlock-hint" '+(allNotesOpened()?'hidden':'')+'>Open all seven little letters to reveal my final letter.</p><div class="wrap-actions"><button type="button" class="wrap-outline" data-prev>← Our songs</button><button type="button" class="wrap-cta" id="jar-next" data-next '+(allNotesOpened()?'':'hidden')+'>My letter to you <span>♡</span></button></div></div>';
  }
  function fireworks() {
    const bursts=[[13,18,'#d4b483',0],[84,22,'#dba9b5',.6],[49,16,'#f7dfb3',1.1],[17,72,'#e2a1b2',1.4],[85,76,'#eecda4',.2]];
    return '<div class="fireworks" aria-hidden="true">'+bursts.map(b=>
      '<div class="burst" style="--x:'+b[0]+'%;--y:'+b[1]+'%;--c:'+b[2]+';--delay:'+b[3]+'s">'+Array.from({length:13},(_,i)=>'<i style="--a:'+Math.round(i*360/13)+'deg"></i>').join('')+'</div>'
    ).join('')+'</div>';
  }
  function sceneMarkup(){
    if(scene===-1)return wrapReady();
    if(scene===0)return wrapIntro();
    if(scene===1)return memoryPage();
    if(scene===2)return trackPage();
    if(scene===3)return jarPage();
    if(!allNotesOpened()){scene=3;return jarPage();}
    const letter=config.finalLetter.map((paragraph,i)=>'<p'+(i===0?' class="letter-greeting"':'')+'>'+paragraph+'</p>').join('');
    return '<div class="romance-page final-page">'+fireworks()+'<p class="eyebrow">Y &amp; M · THE NEXT CHAPTER</p><div class="year-display new">2027</div><h2 tabindex="-1">Happy New Year, Toti.</h2><article class="final-letter" aria-label="Malak’s New Year letter">'+letter+'<p class="final-signature">Forever yours,<br>Malak ♡</p></article><span class="final-heart" aria-hidden="true">♡</span><div class="wrap-actions"><button type="button" class="wrap-outline" data-prev>← Love Jar</button><button type="button" class="wrap-cta" data-go="home">Continue our story <span>♡</span></button></div></div>';
  }
  function renderCelebration(focus=true){
    host.dataset.wrapStage=scene<3?'green':'romance';
    screen.dataset.wrapStage=scene<3?'green':'romance';
    screen.innerHTML='<main class="wrap-experience"><div class="wrap-top"><button type="button" class="wrap-exit" data-go="newyear">← Year Wrap</button><div class="wrap-steps" aria-label="'+(scene<0?'Get ready':'Step '+(scene+1)+' of 5')+'">'+Array.from({length:5},(_,i)=>'<i class="'+(i<=scene?'active':'')+'"></i>').join('')+'</div><span>Y &amp; M</span></div><div class="wrap-scene">'+sceneMarkup()+'</div></main>';
    screen.scrollTo({top:0,behavior:'instant'});syncTrackButtons();
    playCurrentMemory();
    if(focus) screen.querySelector('h1,h2')?.focus({preventScroll:true});
  }
  function playCurrentMemory(){
    if(route!=='celebration'||scene!==1)return;
    const video=screen.querySelector('.memory-video');
    if(!video)return;
    // Muted inline playback allows autoplay even on mobile browsers.
    video.defaultMuted=true;video.muted=true;
    video.play().catch(()=>{/* Native play controls remain available if autoplay is blocked. */});
  }
  function setMemory(index){
    if(!Number.isInteger(index)||index<0||index>=memories.length||scene!==1||index===memoryIndex)return;
    rememberPosition();
    screen.querySelector('video')?.pause();memoryIndex=index;
    root.getElementById('memory-content').innerHTML=memoryDisplay();
    playCurrentMemory();rememberPage('celebration');
  }
  function setScene(index){
    if(!Number.isInteger(index)||index<0||index>4||index===scene)return;
    rememberPosition();
    if(index===4&&!allNotesOpened())return;
    if(scene===2&&index!==2&&activeTrack!==0)selectTrack(0);
    screen.querySelector('video')?.pause();
    scene=index;renderCelebration();rememberPage('celebration');
  }
  function openNote(i, clicked) {
    if(!Number.isInteger(i)||i<0||i>=config.notes.length||scene!==3)return;
    selectedNote=i;revealedNotes.add(i);saveWrapRun();
    const paper=root.getElementById('love-note-paper');
    const title=root.getElementById('current-note-title');title.textContent=noteTitles[i];title.hidden=false;
    root.getElementById('current-note').textContent=config.notes[i];
    root.getElementById('note-count').textContent=revealedNotes.size+' / 7 letters opened';
    paper.classList.remove('unopened');
    paper.animate([{opacity:.5,transform:'translateY(-9px) scale(.98)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:350,easing:'ease-out'});
    screen.querySelectorAll('[data-note]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.note)===i)));
    clicked.classList.add('read');clicked.querySelector('span').textContent='♡';
    root.getElementById('jar-next').hidden=!allNotesOpened();
    root.getElementById('jar-unlock-hint').hidden=allNotesOpened();
  }

  function init() {
    if (document.getElementById('our-story-host')) return;
    relationshipStart=validDate(config.relationshipStart)?config.relationshipStart:(validDate(savedDate())?savedDate():null);
    host=document.createElement('div'); host.id='our-story-host';
    host.setAttribute('data-lenis-prevent','');
    Object.assign(host.style,{position:'fixed',inset:'0',zIndex:'2147483600',pointerEvents:'none',display:'none'});
    document.body.appendChild(host);
    // The story has its own scroll container; hide the original page's scrollbars
    // while it is covered, without changing the birthday page's own styles.
    const overflowStyle=document.createElement('style');
    overflowStyle.textContent=`
      html.story-overlay-active,html.story-overlay-active body{overflow:hidden!important}
      /* Match Year Wrap's vertical timeline, preserving the original birthday labels and blue palette. */
      html.story-nav-active {--story-nav-height:70px;scroll-padding-top:var(--story-nav-height)}
      html.story-nav-active #years-hub{padding-top:calc(var(--story-nav-height) + 42px)!important}
      html.story-nav-active #year-2026 .year-chapter-bar{top:var(--story-nav-height)!important}
      html.story-nav-active #year-2026{scroll-margin-top:var(--story-nav-height)}
      #timeline .timeline-wrapper{overflow:visible!important;padding:0 8px;max-width:100%!important}
      #timeline-track{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:0!important;position:relative;min-width:0!important;width:100%!important;max-width:620px!important;overflow:visible!important;margin:34px auto 28px!important;padding:0 0 0 30px!important;scroll-snap-type:none!important;text-align:left}
      #timeline-track::before{content:""!important;position:absolute!important;width:1px!important;height:auto!important;top:31px!important;bottom:31px!important;left:10px!important;right:auto!important;background:linear-gradient(#79def6,#16445a,#79def6)!important;transform:none!important}
      #timeline-track .timeline-item{display:grid!important;position:relative!important;grid-template-columns:82px minmax(0,1fr)!important;align-items:center!important;justify-items:start!important;gap:16px!important;width:auto!important;min-width:0!important;max-width:100%!important;min-height:62px!important;height:auto!important;padding:16px 12px!important;margin:0!important;text-align:left!important;border:0!important;border-bottom:1px solid rgba(116,207,237,.18)!important;border-radius:0!important;background:transparent!important;white-space:normal!important;box-sizing:border-box;opacity:1!important;transform:none!important}
      #timeline-track .timeline-item:nth-child(n+11):not(.timeline-item--infinity){display:none!important}
      #timeline-track .timeline-item::before,#timeline-track .timeline-item::after{display:none!important}
      #timeline-track .timeline-item .timeline-year{grid-column:1;grid-row:1;font:400 25px Georgia,"Times New Roman",serif!important;color:#86d9f1!important;margin:0!important;line-height:1.1!important;letter-spacing:0!important;text-shadow:none!important;white-space:normal!important}
      #timeline-track .timeline-item .timeline-dot{position:absolute!important;top:50%!important;left:-26px!important;right:auto!important;bottom:auto!important;width:13px!important;height:13px!important;margin:0!important;transform:translateY(-50%)!important;border:2px solid #5fa6c0!important;border-radius:50%!important;background:#183449!important;box-shadow:0 0 0 4px #224558!important}
      #timeline-track .timeline-label{grid-column:2;grid-row:1;white-space:normal!important;overflow-wrap:anywhere;margin:0!important;font:400 16px/1.4 Georgia,"Times New Roman",serif!important;color:#9fb9c9!important;text-transform:none!important;text-align:left!important;max-width:none!important}
      #timeline-track .timeline-item:first-child .timeline-dot,#timeline-track .timeline-item--infinity .timeline-dot{background:#90e4f6!important;border-color:#90e4f6!important;box-shadow:0 0 18px #65dbf6!important}
      #timeline-track .timeline-item--infinity{border:1px solid rgba(116,208,237,.45)!important;border-radius:8px!important;background:#123345!important;margin-top:7px!important}
      #timeline-track .timeline-item--infinity .timeline-year{font-size:37px!important;color:#a6effc!important}
      #timeline-track .timeline-item--infinity .timeline-label{color:#a6effc!important}
      #timeline .timeline-scroll-hint{display:none!important}
      @media(max-width:600px){html.story-nav-active{--story-nav-height:calc(62px + env(safe-area-inset-top,0px))}html.story-nav-active #years-hub{padding-top:calc(var(--story-nav-height) + 28px)!important}#timeline-track .timeline-item{grid-template-columns:68px minmax(0,1fr)!important;gap:10px!important;padding:13px 8px!important}}
      #year-tabs .year-tab--infinity{opacity:1!important;border:1px solid rgba(42,208,235,.45);background:rgba(15,66,83,.25);color:#88e6f3;cursor:default}
      #year-tabs .year-tab--infinity .year-tab-year{font-family:Georgia,serif;color:#88e6f3}
      #year-tabs .year-tab--infinity .year-tab-status{color:#88e6f3}
    `;
    document.head.appendChild(overflowStyle);
    root=host.attachShadow({mode:'open'});
    root.innerHTML='<link rel="stylesheet" href="'+cssUrl+'"><div class="screen" id="story-screen" data-lenis-prevent hidden></div>'+
       '<header class="story-header" id="story-header" hidden><button class="menu-toggle" id="story-menu" type="button" aria-label="Open navigation" aria-controls="story-drawer" aria-expanded="false"><span class="hamburger" aria-hidden="true"><span></span><span></span><span></span></span></button>'+
      '<nav class="top-nav" id="story-top-nav" aria-label="Main navigation">'+categories.filter(c=>!c.locked).map(c=>'<button type="button" class="top-nav-link" data-go="'+c.route+'">'+c.label+'</button>').join('')+'</nav>'+
      '<button class="sound-toggle" id="story-sound" type="button" aria-label="Mute music" title="Music" hidden>♫</button></header>'+
      '<div class="scrim" id="story-scrim" hidden></div><aside class="drawer" id="story-drawer" role="dialog" aria-label="Our story navigation" aria-modal="true" data-lenis-prevent hidden>'+
      '<div class="drawer-top"><span class="drawer-title">A Little Place<br>Called Us.</span><button class="close" id="story-close" type="button" aria-label="Close navigation">×</button></div><nav aria-label="Chapters">'+categories.map(c=>
        '<button type="button" class="nav-link" '+(c.locked?'disabled':'data-go="'+c.route+'"')+'><span class="nav-icon" aria-hidden="true">'+c.icon+'</span><span>'+c.label+(c.locked?'<small>Coming soon</small>':'')+'</span></button>'
      ).join('')+'</nav><div class="drawer-footer">Always, in every chapter. ♡</div></aside>';
    screen=root.getElementById('story-screen'); drawer=root.getElementById('story-drawer');
    scrim=root.getElementById('story-scrim'); menu=root.getElementById('story-menu'); sound=root.getElementById('story-sound'); header=root.getElementById('story-header');topNav=root.getElementById('story-top-nav');
    menu.addEventListener('click',()=>showMenu());
    scrim.addEventListener('click',()=>closeMenu());
    root.getElementById('story-close').addEventListener('click',()=>closeMenu());
    sound.addEventListener('click',()=>{document.getElementById('mute-btn')?.click(); syncSound();});
    root.addEventListener('click',handleClick);
    root.addEventListener('keydown',handleKey);
    const watcher=new MutationObserver(checkAuthenticated);
    watcher.observe(document.body,{attributes:true,attributeFilter:['class','data-flow-stage']});
    const auth=document.getElementById('auth');
    if(auth) watcher.observe(auth,{attributes:true,attributeFilter:['class']});
    initHistory();
    checkAuthenticated();
    // Recalculate from the clock rather than subtracting ticks, including after
    // an iPhone wakes up or returns from another tab.
    function tick(){updateClock();setTimeout(tick,1000-Date.now()%1000);}
    tick();
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateClock();});
    window.addEventListener('pageshow',updateClock);
    document.getElementById('intro-video-fullscreen')?.addEventListener('play',event=>{
      if(active&&(route!=='birthday'||!birthdayChapter))event.currentTarget.pause();
    });
  }

  function checkAuthenticated() {
    if(active||restoringHistory) return;
    if(document.body.dataset.flowStage==='auth'&&historyPage==='welcome'){
      rememberPosition();rememberPage('auth');
    }
    // AuthModule sets the authenticated class before the success animation.
    // Wait for the original main.js to finish its transition and unlock scrolling.
    const body=document.body;
    if(body.classList.contains('authenticated') &&
       body.dataset.flowStage==='free' &&
       document.getElementById('auth')?.classList.contains('hidden')) {
      active=true;unlockedThisVisit=true;
      host.style.display='block'; header.hidden=false; menu.hidden=false; document.documentElement.classList.add('story-nav-active');
      navigate('home',false,true,true);
    }
  }
  function setUnderlyingInert(shouldLock) {
    document.documentElement.classList.toggle('story-overlay-active',shouldLock);
    if (shouldLock) {
      for (const el of document.body.children) {
        if(el===host || el.tagName==='SCRIPT' || lockedElements.has(el)) continue;
        lockedElements.set(el,el.inert);
        el.inert=true;
      }
    } else {
      for(const [el,old] of lockedElements) el.inert=old;
      lockedElements.clear();
    }
  }
  function addBirthdayInfinity() {
    const tabs=document.getElementById('year-tabs');
    if (!tabs || tabs.querySelector('.year-tab--infinity')) return;
    const infinity=document.createElement('button');
    infinity.type='button'; infinity.disabled=true;
    infinity.className='year-tab year-tab--infinity';
    infinity.setAttribute('role','tab');
    infinity.setAttribute('aria-selected','false');
    infinity.setAttribute('aria-label','Infinity — Forever together');
    infinity.innerHTML='<span class="year-tab-year">∞</span><span class="year-tab-status">Forever</span>';
    tabs.appendChild(infinity);
  }
  function resetBirthdayIfNeeded() {
    if (document.body.classList.contains('year-chapter-open') || document.body.classList.contains('year-mission-active')) {
      // Avoid playing archived media behind the new screens.
      document.getElementById('year-2026')?.querySelectorAll('audio,video').forEach(el=>{try{el.pause();}catch(_){}});
      if(typeof AudioManager!=='undefined') AudioManager.releaseCtfMedia?.();
      // Kill any pending intro fade before leaving the birthday archive.
      if(typeof gsap!=='undefined')gsap.killTweensOf(document.getElementById('fullscreen-video-stage'));
      const wasRestoring=restoringHistory;restoringHistory=true;
      try{window.MissionFlow?.exitYearChapter?.();}finally{restoringHistory=wasRestoring;}
      birthdayChapter=false;
    }
  }
  function navigate(to,focus=true,record=true,force=false) {
    if(!active || !['home','birthday','newyear','celebration'].includes(to)) return;
    if(!force&&to===route&&to!=='celebration'&&(!screen.hidden||(to==='birthday'&&!birthdayChapter))){closeMenu();return;}
    if(record)rememberPosition();
    if(route==='birthday' && (to!=='birthday'||birthdayChapter)) resetBirthdayIfNeeded();
    if(route==='celebration'&&to!=='celebration'){screen.querySelector('video')?.pause();saveWrapRun();leaveWrapAudio();}
    if(to==='celebration'&&route!=='celebration')enterWrapAudio();
    if(to!=='celebration'){delete host.dataset.wrapStage;delete screen.dataset.wrapStage;}
    closeMenu(false);
    route=to;
    host.dataset.route=to;
    screen.dataset.page=to;
    header.hidden=false;menu.hidden=false;
    sound.hidden=to==='birthday';
    [...drawer.querySelectorAll('[data-go]'),...topNav.querySelectorAll('[data-go]')].forEach(b=>{
      if(b.dataset.go===(to==='celebration'?'newyear':to)) b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
    });
    if(to==='birthday') {
      birthdayChapter=false;screen.hidden=true; setUnderlyingInert(false);
      document.title="Toti's Birthday — A Little Place Called Us";
      window.MissionFlow?.enterYearsHub?.();
      addBirthdayInfinity();
      if(focus) menu.focus({preventScroll:true});
    } else {
      setUnderlyingInert(true); screen.hidden=false;
      if(to==='home') {document.title='A Little Place Called Us'; renderHome();}
      if(to==='newyear') {document.title='Year Wrap — Y & M'; renderNewYear();}
      if(to==='celebration') {document.title='2026 Wrapped — Y & M'; renderCelebration(false);}
      screen.scrollTop=0;
      if(focus) screen.querySelector('h1,h2')?.focus({preventScroll:true});
    }
    updateClock();
    if(record)rememberPage(to);
  }
  function showMenu() {
    if(!active) return;
    drawerLastFocus=root.activeElement || menu;
    scrim.hidden=false; drawer.hidden=false; menu.setAttribute('aria-expanded','true');
    screen.inert=true; header.inert=true; setUnderlyingInert(true);
    root.getElementById('story-close').focus();
  }
  function closeMenu(restore=true) {
    if(!drawer || drawer.hidden) return;
    scrim.hidden=true; drawer.hidden=true; menu.setAttribute('aria-expanded','false');
    screen.inert=false; header.inert=false;
    setUnderlyingInert(route!=='birthday');
    if(restore) (drawerLastFocus||menu).focus({preventScroll:true});
    drawerLastFocus=null;
  }
  function handleKey(event) {
    if(drawer.hidden){
      if(route==='celebration'&&scene===1&&event.target.tagName!=='VIDEO'){
        if(event.key==='ArrowLeft'){event.preventDefault();setMemory(memoryIndex-1);}
        if(event.key==='ArrowRight'){event.preventDefault();setMemory(memoryIndex+1);}
      }
      return;
    }
    if(event.key==='Escape') {event.preventDefault(); closeMenu();return;}
    if(event.key==='Tab') {
      const focusable=[...drawer.querySelectorAll('button:not(:disabled)')];
      const current=focusable.indexOf(root.activeElement);
      if(event.shiftKey && current===0){event.preventDefault();focusable.at(-1).focus();}
      else if(!event.shiftKey && current===focusable.length-1){event.preventDefault();focusable[0].focus();}
    }
  }
  function handleClick(event) {
    const b=event.target.closest('button');
    if(!b || b.disabled || !active) return;
    if(b.dataset.go) {navigate(b.dataset.go);return;}
    if(b.dataset.scroll) {root.getElementById(b.dataset.scroll)?.scrollIntoView({behavior:'smooth',block:'start'});return;}
    if(b.dataset.year!==undefined && config.openNewYears.includes(Number(b.dataset.year))) {
      rememberPosition();beginWrapRun();navigate('celebration');return;
    }
    if(b.dataset.next!==undefined){setScene(scene+1);return;}
    if(b.dataset.prev!==undefined){setScene(scene-1);return;}
    if(b.dataset.memoryPrev!==undefined){setMemory(memoryIndex-1);return;}
    if(b.dataset.memoryNext!==undefined){setMemory(memoryIndex+1);return;}
    if(b.dataset.memory!==undefined){setMemory(Number(b.dataset.memory));return;}
    if(b.dataset.track!==undefined){selectTrack(Number(b.dataset.track));return;}
    if(b.dataset.note!==undefined) openNote(Number(b.dataset.note),b);
  }
  function syncSound() {
    const audio=document.getElementById('bg-music');
    if(!audio || !sound) return;
    sound.textContent=audio.muted?'♪̸':'♫';
    sound.setAttribute('aria-label',audio.muted?'Unmute music':'Mute music');
    sound.setAttribute('aria-pressed',String(audio.muted));
    if(route==='celebration'&&scene===2)syncTrackButtons();
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();