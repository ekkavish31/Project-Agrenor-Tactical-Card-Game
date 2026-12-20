/* Shared village HUD. The game clock remains the sole source of time. */
window.paintTownStatus = function(hud, EDIT_PAGE = false, W = window.WorldState){if(!W||EDIT_PAGE){hud.hidden=true;return}const g=W.game(),n=W.now(),night=n.minutes>=W.LATE||n.minutes<300;hud.hidden=false;const row=document.getElementById('townGameMenu');if(row&&row.dataset.hud&&hud.parentNode!==row){hud.style.cssText='';row.prepend(hud)}
 const ic=(d,n)=>`<img src="assets/icons/${d}/${n}.webp" alt="" draggable="false">`,gl=i=>`<i class="hg" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*100/3}%"></i>`,num=v=>`<span class="hn">${String(Math.max(0,Math.round(v))).split('').map(c=>gl(+c)).join('')}</span>`,st=Math.round(g.stamina??100),hp=Math.round(g.hp),hh=String(Math.floor(n.minutes/60)%24).padStart(2,'0'),mm=String(Math.floor(n.minutes%60)).padStart(2,'0');
 const sig=[W.heroName(),n.day,night,n.minutes|0,hp,st,W.coins()].join('|');if(hud.dataset.sig===sig)return;hud.dataset.sig=sig;
 // Keep the lesson's target attached as the clock advances.
 const next=document.createElement('template');
 next.innerHTML=`<span class="hb-name"><b></b></span><span class="hb-sep"></span><span class="hb-chip" title="วันที่ ${n.day}">${ic('menu','calendar')}${num(n.day)}</span><span class="hb-chip" title="เวลา ${W.label(n.hour)}">${ic('pack',night?'dark':'light')}<span class="hn">${gl(+hh[0])}${gl(+hh[1])}<em></em>${gl(+mm[0])}${gl(+mm[1])}</span></span><span class="hb-sep"></span><span class="hb-chip" title="ชีวิต">${gl(12)}${num(hp)}</span><span class="hb-chip" title="แรง (stamina)">${gl(13)}${num(st)}</span><span class="hb-chip" title="เหรียญ">${gl(14)}${num(W.coins())}</span>`;
 next.content.querySelector('.hb-name b').textContent=W.heroName();
 if (!hud.children.length) hud.append(next.content);
 else Array.from(next.content.children).forEach((el,i)=>{
   const current=hud.children[i];
   if(current.title!==el.title) current.title=el.title;
   if (current.innerHTML === el.innerHTML) return;
   // Update digits in place, so a clock tick never reloads the HUD icons.
   const digits = current.querySelector('.hn');
   if (digits && el.querySelector('.hn')) {
     const icon = current.querySelector('img'), nextIcon = el.querySelector('img');
     if (icon && nextIcon && icon.getAttribute('src') !== nextIcon.getAttribute('src')) icon.src = nextIcon.getAttribute('src');
     digits.replaceChildren(...el.querySelector('.hn').childNodes);
   } else current.replaceChildren(...el.childNodes);
 });
};
