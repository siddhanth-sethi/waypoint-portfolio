// BootSequence — first visit per session (brief §9.1). Every line reports a real event, never a timer:
// fonts ready, window load, live/cached ranked data, and the motion layer mounting. Skippable with any key
// or click; hidden in Recruiter Mode and with reduced motion (the pre-paint script decides). It is one
// inline script, so it costs nothing from the JS budget (D-035).
// The overlay is built by the script and appended as the last child of <body> once the document is parsed,
// outside React's tree: it is mutated and removed around hydration, which would otherwise be a hydration
// mismatch that makes React re-render <html> and drop the saved theme (D-038).
import { overlays } from "@/content/overlays";
import { profile } from "@/content/profile";

const { steps, skip } = overlays.boot;

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const markup =
  `<div class="type-label w-[min(34rem,calc(100vw-3rem))]">` +
  `<p class="boot-line text-text">&gt; WAYPOINT v1.0 // ${esc(profile.name.toUpperCase())}</p>` +
  steps
    .map(
      (s, i) =>
        `<p data-step="${s.id}" class="boot-line text-text-muted flex gap-2" style="animation-delay:${(i + 1) * 90}ms">` +
        `<span>&gt;</span><span class="shrink-0">${esc(s.label)}</span>` +
        `<span class="min-w-0 flex-1 overflow-hidden whitespace-nowrap"> ${".".repeat(48)}</span>` +
        `<span data-res class="boot-res text-accent w-12 shrink-0 text-right"></span></p>`,
    )
    .join("") +
  `<div class="bg-line mt-6 h-px overflow-hidden"><div data-bar class="h-full origin-left scale-x-0 transition-transform duration-300" style="background:var(--aurora)"></div></div>` +
  `<p class="text-text-muted mt-4 opacity-60">${esc(skip)}</p></div>`;

const script = `(function(){var d=document.documentElement;if(d.dataset.boot!=="run")return;
function run(){var el=document.createElement("div");el.id="boot";el.className="boot";el.setAttribute("aria-hidden","true");el.innerHTML=${JSON.stringify(markup)};document.body.appendChild(el);
var bar=el.querySelector("[data-bar]"),n=0,T=${steps.length},t0=performance.now(),fin=false;
function mark(id,res){var l=el.querySelector('[data-step="'+id+'"]');if(!l||l.dataset.state)return;l.dataset.state=res==="late"?"late":"done";l.querySelector("[data-res]").textContent=res;n++;bar.style.transform="scaleX("+n/T+")";if(n===T)finish(0)}
function finish(now){if(fin)return;fin=true;setTimeout(function(){el.dataset.state="out";d.dataset.boot="done";d.dataset.intro="play";setTimeout(function(){el.remove()},450)},now?0:Math.max(0,1100-(performance.now()-t0)))}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){mark("type","ok")});else mark("type","ok");
if(document.readyState==="complete")mark("interface","ok");else addEventListener("load",function(){mark("interface","ok")});
var s=document.querySelector("[data-stats]");mark("ranked",s?s.getAttribute("data-stats"):"ok");
if(d.dataset.experience==="ready")mark("motion","ok");else addEventListener("waypoint:experience-ready",function(){mark("motion","ok")});
setTimeout(function(){${JSON.stringify(steps.map((s) => s.id))}.forEach(function(id){mark(id,"late")})},3500);
function skip(){finish(1)}addEventListener("keydown",skip,{once:true});el.addEventListener("pointerdown",skip)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run()})();`;

export function BootSequence() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
