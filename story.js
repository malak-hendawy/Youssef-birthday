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
      'I hope you never forget how proud I am of you.',
      "I love the little things you don't even notice about yourself.",
      'I hope we laugh until our stomachs hurt this year.',
      'I want to be there for your good days and your difficult ones.',
      'I hope all the dreams you tell me about come true.',
      'Thank you for being my favourite person.',
      'Whatever 2027 brings, I hope we face it together.'
    ]
  };

  const scriptUrl = document.currentScript.src;
  const cssUrl = new URL('story.css?v=20261231', scriptUrl).href;
  const dateKey = 'our_story_relationship_start';
  const categories = [
    { route:'home', label:'Home', icon:'⌂' },
    { route:'birthday', label:"Toti's Birthday", icon:'♛' },
    { route:'newyear', label:'New Chapter with Toti', icon:'✧' },
    { route:'anniversary', label:'Our Anniversary', icon:'♡', locked:true },
    { route:'adventures', label:'Our Adventures', icon:'✦', locked:true }
  ];
  const yearList = Array.from({length:config.lastYear-config.firstYear+1}, (_,i)=>config.firstYear+i);
  let host, root, screen, drawer, scrim, menu, sound;
  let active = false, route = 'home', scene = 0, wished = false, revealedNotes = new Set(), selectedNote = -1;
  let lockedElements = new Map(), drawerLastFocus = null;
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
    // Midnight on Jan 1 is UTC+02:00 in Cairo.
    return {year:localYear+1, time:Date.parse((localYear+1)+'-01-01T00:00:00+02:00')};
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
      const target=nextNewYear();
      const label=root.getElementById('newyear-target');
      if (label) label.textContent='Counting down to 1 January '+target.year;
      setCounter('newyear',values(target.time-Date.now()));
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
      '<div class="monogram" aria-hidden="true"><span>M &amp; T</span><b class="spark">✧</b></div>'+
      '<p class="eyebrow">Malak &amp; Toti · Est. 2025</p><h1 tabindex="-1">A Little Place <em>Called Us.</em></h1>'+
      '<p class="lede">In a world full of everything, here is a little world that belongs only to us.</p>'+
      '<button type="button" class="cta" data-scroll="story-library">Explore our story ♡</button><span class="down" aria-hidden="true">⌄</span></section>'+
      '<section class="section" id="our-time"><p class="eyebrow">Since our story began</p><h2 class="heading">Time looks beautiful <em>with you.</em></h2>'+
      counterMarkup('love')+'<p class="date-line" id="date-status">'+(validDate(relationshipStart)?'And we are still counting, my love.':'Every day with you is special.')+'</p>'+
      (!validDate(relationshipStart)?'<form class="date-edit" id="start-date-form"><label for="start-date">Our special date</label><input type="date" id="start-date" required min="2025-01-01" max="'+cairoDate()+'"><button class="ghost" type="submit">Start our counter</button></form>':'')+
      '</section></main>'+
      '<section class="library" id="story-library"><div class="library-inner"><p class="eyebrow">Our little library</p><h2 class="heading">The Chapters of Us</h2><p class="sub">Some chapters are written. Others are waiting for us.</p>'+
      '<div class="books">'+
      book('birthday',"Toti’s Birthday",'♛','13 July 2026','#1b2c43','#0b1425','#7ddbea')+
      book('newyear','New Chapter with Toti','✧','31 December 2026','#78364f','#41182b','#f3d5a6')+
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
      return '<button type="button" class="year" '+(open?'data-year="'+year+'"':'disabled')+'><strong>'+year+'</strong><small>'+(open?'♡ Open':'🔒 Soon')+'</small></button>';
    }).join('');
    const timeline=yearList.concat('∞').map((year,i)=>
      '<div class="timeline-item"><strong>'+year+'</strong><i aria-hidden="true"></i><span>'+(['Our first chapter','A new chapter','More of us','Always you'][i]|| (year==='∞'?'Forever':'Yet to be written'))+'</span></div>'
    ).join('');
    screen.innerHTML='<main class="page ny-page">'+starField()+
      '<div class="ny-intro"><span class="star-big" aria-hidden="true">✧</span><p class="eyebrow">Another year, still you</p><h1 class="heading" tabindex="-1">New Chapter <em>with Toti.</em></h1><p class="sub">Every year begins with the same wish — you.</p></div>'+
      '<section class="section"><h2 class="heading">Our Years Together</h2><p class="sub">From 2026 to forever.</p><div class="years">'+cards+'</div></section>'+
      '<section class="section"><h2 class="heading">Timeline of Us</h2><p class="sub">From the beginning of our story to infinity.</p><div class="timeline-scroll" tabindex="0" aria-label="New Year timeline"><div class="timeline">'+timeline+'</div></div><p class="date-line">Swipe through our lifetime ♡</p></section>'+
      '<section class="section"><p class="eyebrow">Until our next chapter</p><h2 class="heading">Another Year, <em>Still You.</em></h2><p class="sub" id="newyear-target"></p><div class="countdown-wrap"><div class="hourglass" aria-hidden="true">⌛</div>'+counterMarkup('newyear')+'<p class="date-line">A thousand new memories waiting for us.</p></div></section>'+
      '</main><footer class="story-footer">With you, every year is a new beginning ♡</footer>';
  }

  function noteJar() {
    const positions=[[31,105,-16],[104,125,10],[125,69,-15],[45,52,16],[87,30,-18],[12,76,8],[133,111,16]];
    return '<div class="jar"><div class="jar-lid"></div><div class="jar-glass">'+positions.map((p,i)=>
      '<button type="button" class="jar-note '+(revealedNotes.has(i)?'read':'')+'" style="left:'+p[0]+'px;top:'+p[1]+'px;transform:rotate('+p[2]+'deg)" data-note="'+i+'" aria-label="Open love note '+(i+1)+'" aria-pressed="'+(selectedNote===i)+'">'+(revealedNotes.has(i)?'♡':'✉')+'</button>'
    ).join('')+'</div></div>';
  }
  function fireworks() {
    const bursts=[[13,18,'#d4b483',0],[84,22,'#dba9b5',.6],[49,16,'#f7dfb3',1.1],[17,72,'#e2a1b2',1.4],[85,76,'#eecda4',.2]];
    return '<div class="fireworks" aria-hidden="true">'+bursts.map(b=>
      '<div class="burst" style="--x:'+b[0]+'%;--y:'+b[1]+'%;--c:'+b[2]+';--delay:'+b[3]+'s">'+Array.from({length:13},(_,i)=>'<i style="--a:'+Math.round(i*360/13)+'deg"></i>').join('')+'</div>'
    ).join('')+'</div>';
  }
  function sceneMarkup() {
    if(scene===0) return '<p class="eyebrow">The last moments of 2026</p><div class="year-display">2026</div><h1 tabindex="-1">Goodbye, 2026.</h1><p>2026 gave me many things, but my favourite will always be you.</p><button type="button" class="cta" data-next>Take me into 2027 ✧</button>';
    if(scene===1) return '<p class="eyebrow">A wish for 2027</p><div class="wish-stage">'+(wished?'<span class="wish-heart" aria-hidden="true">♥</span>':'<button type="button" class="wish-star" data-wish aria-label="Make a New Year wish">✦</button>')+'</div>'+
      (wished?'<h2 tabindex="-1">Do you know what I wished for?</h2><p>You. In every year that comes after this one.</p><button type="button" class="cta" data-next>Continue ♡</button>':'<h2 tabindex="-1">Close your eyes. Make a wish.</h2><p>Touch the glowing star and keep your wish close to your heart.</p><button type="button" class="ghost" data-wish>Make a wish ✧</button>');
    if(scene===2) return '<p class="eyebrow">A little jar of love</p><h2 tabindex="-1">Seven little pieces of my heart.</h2><p>Pick a little note, my love.</p>'+noteJar()+
      '<div class="note-card" role="status"><p id="current-note">'+(selectedNote<0?'There is something I want you to know in every little note.':config.notes[selectedNote])+'</p></div><div class="note-actions"><span class="note-count" id="note-count">'+revealedNotes.size+' of 7 notes opened</span><button type="button" class="ghost" data-next>Continue to 2027 ♡</button></div>';
    return fireworks()+'<div class="year-display new">2027</div><h2 tabindex="-1">Happy New Year, Toti.</h2><p>I don\'t need a perfect year. I don\'t need everything to go as planned. I just hope that when this year ends, we\'ll still be here, choosing each other.</p><p class="final-signature">With all my love, Malak.</p><span class="final-heart" aria-hidden="true">♡</span><button type="button" class="cta" data-go="home">Back to our little world</button><button type="button" class="ghost" data-go="newyear">Back to New Year</button>';
  }
  function renderCelebration(focus=true) {
    screen.innerHTML='<main class="scene-page">'+starField(62)+'<button class="back" type="button" data-go="newyear">← New Chapter with Toti</button>'+
      '<div class="scene">'+sceneMarkup()+'</div><div class="scene-progress" aria-label="Step '+(scene+1)+' of 4">'+Array.from({length:4},(_,i)=>'<i class="'+(i===scene?'active':'')+'"></i>').join('')+'</div></main>';
    screen.scrollTop=0;
    if(focus) screen.querySelector('h1,h2')?.focus({preventScroll:true});
  }
  function openNote(i, clicked) {
    if (!Number.isInteger(i) || i<0 || i>=config.notes.length || scene!==2) return;
    selectedNote=i; revealedNotes.add(i);
    root.getElementById('current-note').textContent=config.notes[i];
    root.getElementById('note-count').textContent=revealedNotes.size+' of 7 notes opened';
    screen.querySelectorAll('[data-note]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.note)===i)));
    clicked.classList.add('read'); clicked.textContent='♡';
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
    overflowStyle.textContent='html.story-overlay-active,html.story-overlay-active body{overflow:hidden!important}';
    document.head.appendChild(overflowStyle);
    root=host.attachShadow({mode:'open'});
    root.innerHTML='<link rel="stylesheet" href="'+cssUrl+'"><div class="screen" id="story-screen" data-lenis-prevent hidden></div>'+
      '<button class="menu-toggle" id="story-menu" type="button" aria-label="Open navigation" aria-controls="story-drawer" aria-expanded="false" hidden><span class="hamburger" aria-hidden="true"><span></span><span></span><span></span></span></button>'+
      '<button class="sound-toggle" id="story-sound" type="button" aria-label="Mute music" title="Music" hidden>♫</button>'+
      '<div class="scrim" id="story-scrim" hidden></div><aside class="drawer" id="story-drawer" role="dialog" aria-label="Our story navigation" aria-modal="true" data-lenis-prevent hidden>'+
      '<div class="drawer-top"><span class="drawer-title">A Little Place<br>Called Us.</span><button class="close" id="story-close" type="button" aria-label="Close navigation">×</button></div><nav aria-label="Chapters">'+categories.map(c=>
        '<button type="button" class="nav-link" '+(c.locked?'disabled':'data-go="'+c.route+'"')+'><span class="nav-icon" aria-hidden="true">'+c.icon+'</span><span>'+c.label+(c.locked?'<small>Coming soon</small>':'')+'</span></button>'
      ).join('')+'</nav><div class="drawer-footer">Always, in every chapter. ♡</div></aside>';
    screen=root.getElementById('story-screen'); drawer=root.getElementById('story-drawer');
    scrim=root.getElementById('story-scrim'); menu=root.getElementById('story-menu'); sound=root.getElementById('story-sound');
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
    checkAuthenticated();
    setInterval(updateClock,1000);
  }

  function checkAuthenticated() {
    if(active) return;
    // AuthModule sets the authenticated class before the success animation.
    // Wait for the original main.js to finish its transition and unlock scrolling.
    const body=document.body;
    if(body.classList.contains('authenticated') &&
       body.dataset.flowStage==='free' &&
       document.getElementById('auth')?.classList.contains('hidden')) {
      active=true;
      host.style.display='block'; menu.hidden=false;
      navigate('home',false);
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
  function resetBirthdayIfNeeded() {
    if (document.body.classList.contains('year-chapter-open') || document.body.classList.contains('year-mission-active')) {
      // Avoid playing archived media behind the new screens.
      document.getElementById('year-2026')?.querySelectorAll('audio,video').forEach(el=>{try{el.pause();}catch(_){}});
      if(typeof AudioManager!=='undefined') AudioManager.releaseCtfMedia?.();
      window.MissionFlow?.exitYearChapter?.();
    }
  }
  function navigate(to,focus=true) {
    if(!active || !['home','birthday','newyear','celebration'].includes(to)) return;
    if(route==='birthday' && to!=='birthday') resetBirthdayIfNeeded();
    closeMenu(false);
    route=to;
    host.dataset.route=to;
    screen.dataset.page=to;
    menu.hidden=false;
    sound.hidden=to==='birthday';
    drawer.querySelectorAll('[data-go]').forEach(b=>{
      if(b.dataset.go===(to==='celebration'?'newyear':to)) b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
    });
    if(to==='birthday') {
      screen.hidden=true; setUnderlyingInert(false);
      document.title="Toti's Birthday — A Little Place Called Us";
      window.MissionFlow?.enterYearsHub?.();
      if(focus) menu.focus({preventScroll:true});
    } else {
      setUnderlyingInert(true); screen.hidden=false;
      if(to==='home') {document.title='A Little Place Called Us'; renderHome();}
      if(to==='newyear') {document.title='New Chapter with Toti'; renderNewYear();}
      if(to==='celebration') {document.title='Happy New Year, Toti'; renderCelebration(false);}
      screen.scrollTop=0;
      if(focus) screen.querySelector('h1,h2')?.focus({preventScroll:true});
    }
    updateClock();
  }
  function showMenu() {
    if(!active) return;
    drawerLastFocus=root.activeElement || menu;
    scrim.hidden=false; drawer.hidden=false; menu.setAttribute('aria-expanded','true');
    screen.inert=true; menu.inert=true; sound.inert=true; setUnderlyingInert(true);
    root.getElementById('story-close').focus();
  }
  function closeMenu(restore=true) {
    if(!drawer || drawer.hidden) return;
    scrim.hidden=true; drawer.hidden=true; menu.setAttribute('aria-expanded','false');
    screen.inert=false; menu.inert=false; sound.inert=false;
    setUnderlyingInert(route!=='birthday');
    if(restore) (drawerLastFocus||menu).focus({preventScroll:true});
    drawerLastFocus=null;
  }
  function handleKey(event) {
    if(drawer.hidden) return;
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
      scene=0; wished=false; revealedNotes=new Set(); selectedNote=-1; navigate('celebration');return;
    }
    if(b.dataset.wish!==undefined && scene===1){wished=true;renderCelebration();return;}
    if(b.dataset.next!==undefined && scene<3){scene+=1;renderCelebration();return;}
    if(b.dataset.note!==undefined) openNote(Number(b.dataset.note),b);
  }
  function syncSound() {
    const audio=document.getElementById('bg-music');
    if(!audio || !sound) return;
    sound.textContent=audio.muted?'♪̸':'♫';
    sound.setAttribute('aria-label',audio.muted?'Unmute music':'Mute music');
    sound.setAttribute('aria-pressed',String(audio.muted));
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
