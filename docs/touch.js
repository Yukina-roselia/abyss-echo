'use strict';
(() => {
  const pads = {move:document.getElementById('move'),aim:document.getElementById('aim')};
  const knob = {move:pads.move.querySelector('i'),aim:pads.aim.querySelector('i')};
  const limit = (a,lo,hi) => Math.max(lo, Math.min(hi,a));
  const live = e => e.pointerType === 'touch' || e.pointerType === 'pen';
  function clear(k,cancel = false) {
    const pad = pads[k], id = sticks[k].id;
    sticks[k] = {};
    pad.classList.remove('active','manual');
    pad.style.removeProperty('--tx');
    pad.style.removeProperty('--ty');
    knob[k].style.transform = '';
    if (cancel && k === 'aim' && id != null && !pointer.fire && !Controls.down('lock')) interruptAttack();
    if (id != null && pad.hasPointerCapture(id)) pad.releasePointerCapture(id);
  }

  // Moving the origin when the thumb overruns the ring makes reversal immediate.
  function track(k,e) {
    const st = sticks[k], pad = pads[k];
    if (st.id !== e.pointerId) return;
    const x = e.clientX, y = e.clientY;
    let dx = x - st.cx, dy = y - st.cy;
    const gain=Controls.sensitivity[k]/100;
    const len = Math.hypot(dx,dy), reach = st.r/gain;
    if (len > reach) {
      dx *= reach / len;
      dy *= reach / len;
      if (!st.fixed) {
        st.cx = x - dx;
        st.cy = y - dy;
      }
    }
    // A small touch inside the firing pad keeps auto aim. Hysteresis prevents
    // jitter while easing the thumb back into the neutral zone.
    const amount = Math.min(1, len / reach);
    const dead = k === 'aim' ? (st.manual ? .18 : .4) : .105;
    const force = limit((amount - dead) / (.86 - dead),0,1);
    st.manual = amount > dead;
    const scale = st.manual ? (k === 'aim' ? 1 : Math.sqrt(force)) / Math.max(.01, Math.hypot(dx,dy)) : 0;
    st.x = dx * scale;
    st.y = dy * scale;
    pad.classList.toggle('manual',st.manual);
    // The input can travel beyond the pad. Keep the visible ring near its side
    // and off the central play area, independent of input direction.
    if (!st.fixed) {
      const tx = limit(st.cx - st.homeX,-st.limitX,st.limitX);
      const ty = limit(st.cy - st.homeY,-st.limitY,st.limitY);
      st.tx=tx;st.ty=ty;
      pad.style.setProperty('--tx',tx+'px');
      pad.style.setProperty('--ty',ty+'px');
    }
    // The ring moves in screen pixels. Its child inherits the editor's scale,
    // so convert the knob translation back to local CSS pixels exactly once.
    knob[k].style.transform = 'translate3d('+dx*gain*st.local+'px,'+dy*gain*st.local+'px,0)';
  }

  function beginStick(e) {
    if (!live(e) || e.button !== 0 || screen !== 'play' || !run || run.busy || root.inert) return;
    let pad = e.target.closest('.stick');
    if ((!pad && e.target !== field) || e.target.closest('button')) return;
    const x = e.clientX, y = e.clientY;
    const w = field.clientWidth, h = field.clientHeight;
    const consume = () => {
      e.preventDefault();
      e.stopPropagation();
    };
    if (!(x >= 0 && x < w && y >= 0 && y < h)) return consume();
    if (!touch) {
      touch = true;
      root.classList.add('touch');
      TouchLayout.apply();
      needsHUD = true;
      const hit = document.elementFromPoint(x,y);
      if (hit?.closest('button')) return consume();
      pad = hit?.closest('.stick');
    }
    const custom = TouchLayout.custom();
    const k = pad ? pad.id : custom ? TouchLayout.nearest(x,y) : x < w * .5 ? 'move' : 'aim';
    const el = pads[k];
    if (pad && pad !== el) return;
    const fixed = !!el && TouchLayout.fixed(k);
    if (!pad) {
      const side = Math.min(x,w-x);
      const width = el?.offsetWidth || 0;
      // A fixed pad starts only on its visible ring. While the shooting
      // thumb is held, an extra field tap must not steal its targeting mode.
      if (!el || fixed || (!custom && (side > Math.min(w * .415,width * 2.16) || h-y > Math.min(h * .46,width * 1.93)))) {
        if (sticks.aim.id != null && !run.exploring) consume();
        return;
      }
      // Leave unlocked doors and the central interaction available to tapping.
      if (run.room.clear && !run.clearDelay) {
        if (Paint.exitAt(run,x,y)!=null) return;
        const point = Paint.world(x,y);
        if (sceneObject(x,y)) return;
        for (const key in run.room.links) {
          const [gx,gy] = DOORS[key];
          if (run.visible(key) && Math.hypot(point.x-gx,point.y-gy)<61) return;
        }
      }
    }
    consume();
    if (sticks[k].id != null) return;
    const box = el.getBoundingClientRect(), homeX = box.left+box.width*.5, homeY = box.top+box.height*.5;
    const size = Math.min(box.width,box.height), distance = Math.hypot(x-homeX,y-homeY);
    if (!size || (fixed && distance > size*.5)) return;
    Sound.init();
    pointer.used = false;
    const r = custom ? size*.31 : limit(size*.31,26,44);
    const local = custom ? parseFloat(getComputedStyle(el).width)/box.width : 1;
    // The left outer ring gives an immediate directional press. Touching the
    // field around either pad or the fire button plants a new neutral origin.
    const direct = fixed || (k==='move' && pad && distance>.2*r*100/Controls.sensitivity.move);
    sticks[k] = {
      id:e.pointerId, x:0, y:0, manual:false, homeX, homeY, r, fixed, local,
      cx:direct ? homeX : x, cy:direct ? homeY : y,
      limitX:size*(custom ? 1.02 : .78), limitY:size*(custom ? 1.02 : .71)
    };
    // clearInput() can have removed 'active' while the last touch was held.
    el.style.removeProperty('--tx');
    el.style.removeProperty('--ty');
    el.setPointerCapture(e.pointerId);
    el.classList.add('active');
    if (k==='aim') tapShot = true;
    track(k,e);
  }

  document.addEventListener('pointerdown',beginStick,{capture:true,passive:false});
  for (const [k,el] of Object.entries(pads)) {
    // Capture stays on the originating pad, including while crossing another
    // control or the visible edge of the pad during simultaneous movement.
    el.addEventListener('pointermove',e=>track(k,e));
    for (const name of ['pointerup','pointercancel','lostpointercapture']) {
      el.addEventListener(name,e=>{if (sticks[k].id===e.pointerId) clear(k,name!=='pointerup')});
    }
    el.addEventListener('contextmenu',e=>e.preventDefault());
  }
  function resetSticks() {
    for (const k of Object.keys(pads)) clear(k,true);
    pointer.fire = false;
    tapShot = false;
  }
  window.addEventListener('orientationchange',resetSticks);
  window.addEventListener('resize',()=>{
    if (sticks.move.id != null || sticks.aim.id != null) resetSticks();
  });
})();
