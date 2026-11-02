// analytics — Vercel Web Analytics + Speed Insights (brief §12), cookieless. Their scripts are injected
// after `load`, so they never count toward the initial-JS budget (D-056); Speed Insights still reads the
// buffered Web Vitals. Rendered only for builds on Vercel, where /_vercel/* is served.
export const analyticsEnabled = process.env.VERCEL === "1";

export const analyticsScript = `window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};window.si=window.si||function(){(window.siq=window.siq||[]).push(arguments)};addEventListener("load",function(){setTimeout(function(){["/_vercel/insights/script.js","/_vercel/speed-insights/script.js"].forEach(function(s){var e=document.createElement("script");e.src=s;e.defer=true;document.head.appendChild(e)})},0)});`;
