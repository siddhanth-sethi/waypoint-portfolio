// prepaint — one inline <head> script that runs before first paint (no bundle cost). It applies saved
// preferences so nothing flashes, and arms the hero intro (D-034):
//   theme       localStorage("theme")            night | day | realtime (IST 06–18 = day)
//   motion      localStorage("waypoint:motion")  full | reduced   → <html data-motion>
//   HUD opacity localStorage("waypoint:hud")     0.4–1            → --hud-alpha
//   intro       home page only: html[data-intro="play"] runs the frame-draw + hero rise at once, or
//               "pending" holds it behind the boot overlay. Without JS the attribute is never set, so the
//               page is simply visible.
//   boot        first home visit per session → html[data-boot="run"] shows the boot overlay (D-035).
//   A 6s failsafe releases both, so a stalled script can never trap the page.
export const prepaintScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("theme");if(t==="realtime"){var n=new Date(),h=(n.getUTCHours()+5+Math.floor((n.getUTCMinutes()+30)/60))%24;t=h>=6&&h<18?"day":"night"}d.dataset.theme=t==="day"?"day":"night";var m=localStorage.getItem("waypoint:motion");if(m==="full"||m==="reduced")d.dataset.motion=m;var a=parseFloat(localStorage.getItem("waypoint:hud"));if(a>=0.4&&a<=1)d.style.setProperty("--hud-alpha",a)}catch(e){}var r=d.dataset.motion==="reduced"||(d.dataset.motion!=="full"&&matchMedia("(prefers-reduced-motion: reduce)").matches);if(!r&&location.pathname==="/"&&location.search.indexOf("mode=recruiter")<0){d.dataset.intro="play";try{if(!sessionStorage.getItem("waypoint:booted")){sessionStorage.setItem("waypoint:booted","1");d.dataset.boot="run";d.dataset.intro="pending"}}catch(e){}setTimeout(function(){if(d.dataset.intro==="pending")d.dataset.intro="play";if(d.dataset.boot==="run")d.dataset.boot="done"},6000)}})();`;
