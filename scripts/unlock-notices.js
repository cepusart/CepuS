/* Illustrated discoveries, drawn as imperfect field-notebook sketches. */
(() => {
  'use strict';
  // Register before the game's shortcuts: Esc closes this paper before opening pause.
  let routeKey = null;
  for (const type of ['keydown', 'keyup']) window.addEventListener(type, event => {
    if (!routeKey || !window.UNLOCK_NOTICES?.active || event.key === 'F11' || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    routeKey(event);
  }, true);

  document.addEventListener('DOMContentLoaded', () => {
    if (isMobileGame()) return; // Preserve the frozen mobile release.
    const key = 'moho.unlock-notices.v1', definitions = new Map(), minimumVisibleMs = 3000;
    const host = document.querySelector('.viewport');
    const validId = id => typeof id === 'string' && /^[a-zA-Z0-9_:.-]{1,100}$/.test(id);
    const isolated = () => PROGRESS_STORE.sandboxed || DAY_CYCLE.previewing || state.dayPreview || TRAINING_COLISEUM.simulating || COLISEUM_EVENTS.active;
    let data = {version:1, seen:[], pending:[], shown:[]}, current = null, scan = 0, loaded = false;
    try {
      const saved = JSON.parse(PROGRESS_STORE.getItem(key) || 'null');
      if (saved?.version === 1 && ['seen','pending','shown'].every(k => Array.isArray(saved[k]) && saved[k].length <= 1000 && saved[k].every(validId))) {
        loaded = saved.pending.every(id => saved.seen.includes(id) && !saved.shown.includes(id)) && saved.shown.every(id => saved.seen.includes(id));
        if (loaded) data = {version:1, ...Object.fromEntries(['seen','pending','shown'].map(k => [k,[...new Set(saved[k])]]))};
      }
    } catch {}
    const save = () => {
      if (!isolated() && !SAVE_SLOT_BOOT.holding) PROGRESS_STORE.setItem(key, JSON.stringify(data));
    };
    function register(id, definition) {
      if (!validId(id) || !definition || typeof definition.title !== 'string' || !definition.title.trim() || definition.title.length > 100 || typeof definition.text !== 'string' || definition.text.length > 250 || definitions.has(id)) return false;
      definitions.set(id, {...definition});
      return true;
    }
    function grant(id) {
      if (!definitions.has(id) || data.seen.includes(id) || isolated() || SAVE_SLOT_BOOT.holding) return false;
      if (data.seen.length >= 1000) return false;
      data.seen.push(id); data.pending.push(id); save();
      GAME_EVENTS.emit('content:unlocked', {id});
      return true;
    }
    function collect() {
      if (isolated() || SAVE_SLOT_BOOT.holding || START_MENU.active) return;
      for (const [id, d] of definitions) if (d.when?.()) grant(id);
    }
    function safe() {
      return !document.hidden && !START_MENU.active && !SAVE_SLOT_BOOT.holding && !isolated() && ['bunker','play'].includes(state.mode) && state.player.hp > 0 && !state.paused && !state.dialog && !state.map && !state.bossIntro && !inventoryVisible() && !originIntro && !CHARACTER_CONVERSATIONS.active && !FIRST_MEETINGS.active && !TUTORIAL_PHONE.current && !TUTORIAL_PHONE.queued.length && !TUTORIAL_PHONE.holding && !PABELLON_SHOP.isOpen && !BUNKER_COLLECTIONS.panel && !CULTIVATION_CINEMA.active && !BUNKER_DOOR_ART.active && !GUEST_FLOOR.trip && !BUNKER_REST.sleeping && !HOMECOMING_FINALE.active && !window.LEARNING_FEEDBACK?.lesson && !DESKTOP_ADVENTURE_UI.combatActive();
    }
    const root = document.createElement('section');
    root.id = 'unlock-notice'; root.hidden = true;
    root.setAttribute('role','dialog'); root.setAttribute('aria-modal','true');
    root.setAttribute('aria-labelledby','unlock-title'); root.setAttribute('aria-describedby','unlock-description'); root.tabIndex = -1;
    root.innerHTML = '<article class="unlock-paper"><div class="unlock-marginalia" aria-hidden="true"></div><span class="unlock-pin" aria-hidden="true"></span><p class="unlock-kind"></p><h2 id="unlock-title"></h2><div class="unlock-illustration" aria-hidden="true"></div><p id="unlock-description"></p><footer><span class="unlock-count"></span><button type="button" disabled aria-label="Continuar"><svg class="unlock-next-arrow" viewBox="0 0 46 30" aria-hidden="true"><path d="M4 15Q19 13 39 15M28 4L41 15L28 26M5 18L33 18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Continuar <small>Enter / E</small></span></button></footer></article>';
    host.append(root);
    function clearInputs() { keys.clear(); resetTouchInput(); mouse.down = false; }
    function paintArt(definition) {
      const place = root.querySelector('.unlock-illustration'); place.replaceChildren();
      const sketch = UNLOCK_SKETCHES.render(definition);
      if (sketch || typeof definition.art !== 'function') { place.innerHTML = sketch || bookArt(); return; }
      // Future rewards may supply their own notebook illustration.
      const canvas = document.createElement('canvas'); canvas.width = 1000; canvas.height = 460;
      place.append(canvas); const previous = ctx, c = canvas.getContext('2d'); c.scale(2,2);
      try { ctx = c; withScenePaint('raw', () => definition.art(c)); } finally { ctx = previous; }
    }
    function show(id, preview = false) {
      if (current || !definitions.has(id) || !preview && !safe()) return false;
      const d = definitions.get(id), previous = {paused:state.paused,dialog:state.dialog,focus:document.activeElement};
      current = {id,preview,previous,visibleMs:0,lastSample:0,wasVisible:false,ready:false};
      root.dataset.skipReady = 'false'; root.querySelector('button').disabled = true;
      state.paused = true; state.dialog = true; clearInputs();
      root.dataset.category = d.category || 'tool';
      root.querySelector('.unlock-kind').textContent = d.kind || 'Algo nuevo en el búnker';
      root.querySelector('h2').textContent = d.title;
      root.querySelector('.unlock-marginalia').innerHTML = UNLOCK_SKETCHES.decorations(d);
      root.querySelector('#unlock-description').textContent = d.text;
      root.querySelector('.unlock-count').textContent = preview ? 'Vista de ejemplo' : 'DESCUBRIMIENTO';
      try { paintArt(d); } catch(error) { console.error('No se pudo dibujar el desbloqueo', id, error); root.querySelector('.unlock-illustration').innerHTML = bookArt(); }
      root.hidden = false;
      current.lastSample = performance.now(); current.wasVisible = !document.hidden;
      const paper = root.querySelector('.unlock-paper'), illustration = root.querySelector('.unlock-illustration');
      for (const el of [root,paper,illustration]) el.getAnimations().forEach(a => a.cancel());
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        root.animate([{backgroundColor:'#10171200'},{backgroundColor:'#10171280'}],{duration:180});
        paper.animate([
          {opacity:0,transform:'translateY(-28px) rotate(-4deg) scale(.68,.08)',offset:0},
          {opacity:1,transform:'translateY(-9px) rotate(1.5deg) scale(.96,.18)',offset:.20},
          {opacity:1,transform:'translateY(4px) rotate(.7deg) scale(1.025,1.045)',offset:.53},
          {opacity:1,transform:'translateY(-2px) rotate(-1deg) scale(.995,.985)',offset:.78},
          {opacity:1,transform:'translateY(0) rotate(-.55deg) scale(1)',offset:1}
        ],{duration:620,easing:'cubic-bezier(.2,.75,.25,1)'});
        illustration.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:250,delay:160,fill:'backwards'});
      }
      root.focus({preventScroll:true});
      return true;
    }
    function sampleVisibility(now = performance.now()) {
      if (!current) return;
      now = Math.max(now,current.lastSample);
      if (current.wasVisible && !document.hidden && !root.hidden) current.visibleMs += Math.max(0,now-current.lastSample);
      current.lastSample = now; current.wasVisible = !document.hidden;
      if (!current.ready && current.visibleMs >= minimumVisibleMs) {
        current.ready = true; root.dataset.skipReady = 'true'; root.querySelector('button').disabled = false;
        if (document.activeElement === root) root.querySelector('button').focus({preventScroll:true});
      }
    }
    document.addEventListener('visibilitychange', () => sampleVisibility());
    function dismiss(force = false) {
      sampleVisibility();
      if (!current || !current.ready && !(force && current.preview)) return false;
      const old = current; current = null; root.hidden = true;
      if (!old.preview) {data.pending = data.pending.filter(id => id !== old.id);if (!data.shown.includes(old.id)) data.shown.push(old.id);save();}
      clearInputs(); state.paused = old.previous.paused; state.dialog = old.previous.dialog;
      if (old.previous.focus?.isConnected) old.previous.focus.focus({preventScroll:true});
      scan = performance.now() + 500;
      return true;
    }
    root.querySelector('button').onclick = () => dismiss();
    routeKey = event => {
      if (event.type !== 'keydown' || event.repeat) return;
      const key = event.key.toLowerCase();
      if (['e','enter','escape',' '].includes(key)) dismiss();
      if (key === 'tab') (current.ready ? root.querySelector('button') : root).focus({preventScroll:true});
    };
    function bookArt() { return UNLOCK_SKETCHES.render({art:'manual'}); }

    const ready = () => DISCOVERY_PROGRESS.ready;
    register('tool.manual',{kind:'Un regalo del laboratorio',title:'Tu librito de campo',text:'Lo que vayas aprendiendo quedará anotado aquí. Consúltalo desde la pausa o la mochila.',art:'manual',when:ready});
    register('tool.tree',{kind:'Algo nuevo en el búnker',title:'Una flor a tu cuidado',text:'Ya puedes darle experiencia a la flor y elegir tus mejoras.',art:'tree',when:ready});
    register('tool.box',{kind:'Algo nuevo en el búnker',title:'La caja de objetos',text:'Guarda aquí el equipo que quieras conservar para otra aventura.',art:'box',when:ready});
    register('tool.training',{kind:'Una puerta se ha abierto',title:'La sala de pruebas',text:'Puedes practicar al norte del laboratorio.',art:'training',category:'access',when:()=>DISCOVERY_PROGRESS.training});
    register('tool.link',{kind:'Una ayuda del laboratorio',title:'El frasco de enlace',text:'Puedes preparar el frasco de enlace junto a la flor para compartir experiencia.',art:'link',when:()=>DISCOVERY_PROGRESS.linkReady});
    register('tool.capsule',{kind:'Un regalo para el camino',title:'Corazones de reserva',text:'Guarda corazones en tu cápsula. Pulsa Q para recuperar hasta un punto de vida.',art:'capsule',when:()=>PABELLON_SHOP.capsuleInfo().owned});
    register('tool.wear',{kind:'Una mejora del laboratorio',title:'Visor de desgaste',text:'Ya puedes consultar el desgaste del equipo desde la mochila.',art:'wear',when:()=>DISCOVERY_PROGRESS.data.explained.includes('wear-details')});
    register('tool.value',{kind:'Un consejo del Remendador',title:'Equipo con historia',text:'La mochila ya muestra cuántas salas has usado un objeto y su valor de venta.',art:'item',item:'remenderCoupon',when:()=>DISCOVERY_PROGRESS.data.explained.includes('value-details')});
    register('access.exterior',{kind:'Un nuevo camino',title:'El exterior te espera',text:'La esclusa ya está abierta. Puedes salir a explorar más allá del búnker.',art:'exterior',category:'access',when:()=>EXTERIOR_KEY.owned && EXTERIOR_BRIEFING.ready});
    register('access.sewer',{kind:'Un nuevo camino',title:'El alcantarillado',text:'Hay un nuevo camino bajo las instalaciones. Entra por el conducto del pabellón B.',art:'sewer',category:'access',when:()=>SEWER_LEVEL.unlocked});
    register('access.coliseum',{kind:'Una puerta se ha abierto',title:'El coliseo está listo',text:'Entra desde la sala de pruebas para preparar un combate.',art:'coliseum',category:'access',when:()=>TRAINING_COLISEUM.available});
    register('access.driver',{kind:'Un nuevo contacto',title:'Kael te espera al sur',text:'Scrapy conoce a alguien que puede llevarte más lejos. Busca a Kael al sur del exterior.',art:'driver',category:'contact',when:()=>SOUTH_TRANSPORT.unlocked});
    register('contact.nicasio',{kind:'Un nuevo vecino',title:'Nicasio tiene trabajo',text:'Ya puedes consultar sus misiones, desafíos, marcas y logros en el búnker.',art:'nicasio',category:'contact',when:()=>CHALLENGE_MERCHANT.ready});
    for (const [hero,title] of [['infected','El infectado se une'],['voss','Darío se une'],['zombie','La zombi se une']]) register('character.'+hero,{kind:hero==='zombie'?'Una compañera para explorar':'Un compañero para explorar',title,text:hero==='zombie'?'Ya puedes elegirla para tus próximas aventuras.':'Ya puedes elegirlo para tus próximas aventuras.',hero,category:'character',when:()=>playableCharacterIds().includes(hero)});
    register('shop.coupon',{kind:'Un nuevo objeto disponible',title:'Cupón del Remendador',text:'El cupón ya puede aparecer entre los objetos que encuentres.',art:'item',item:'remenderCoupon',when:()=>CAMPAIGN_ACCESS.merchantMet});
    register('shop.stock',{kind:'El Remendador amplía su oferta',title:'Más objetos en la tienda',text:'Encontrarás nuevos objetos a la venta en el pueblo basura.',art:'item',item:'remenderCoupon',when:()=>CAMPAIGN_ACCESS.surfaceItems});
    // Updating an existing save never parades old unlocks. Fresh transitions still queue.
    if (!loaded) for (const [id,d] of definitions) if (d.when?.()) data.seen.push(id);
    GAME_EVENTS.on('progress:flush',save);
    for (const event of ['character:unlocked','voss:unlocked','ally:arrival-completed','exterior:briefed','day:changed','bunker:entered','ratking:escaped']) GAME_EVENTS.on(event,collect);
    // Keep the established non-blocking manual notice, with a legible book illustration.
    const manual = document.querySelector('#manual-update-notice');
    function decorateManual() {
      const icon = manual?.querySelector(':scope > span');
      if (icon && !icon.querySelector('svg')) icon.innerHTML = bookArt();
    }
    if (manual) new MutationObserver(decorateManual).observe(manual,{childList:true});
    function update(now) {
      sampleVisibility(now);
      if (now >= scan) { scan = now + 350; collect(); if (!current && safe()) { const id = data.pending.find(id => definitions.has(id)); if (id) show(id); } }
      requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
    window.UNLOCK_NOTICES = Object.freeze({register,grant,collect,dismiss,bookArt,get active(){return !!current},get current(){return current?.id || null},get canDismiss(){sampleVisibility();return !!current?.ready},minimumVisibleMs,get progress(){return structuredClone(data)},get catalog(){return [...definitions].map(([id,d])=>({id,title:d.title,text:d.text,kind:d.kind}))},preview(id){return show(id,true)}});
  }, {once:true});
})();
