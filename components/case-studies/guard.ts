/* First-paint guard for the case study routes: the inline script puts
   `dg-intro` on <html> before the content paints, so [data-intro] copy
   stays hidden until its intro has set a start state (globals.css; the
   intros use components/blog/reveal.ts). Desktop only — phones get no
   intro, so their copy paints at once and the largest paint never waits
   on hydration. Lifted after 6s if the app never boots.

   A plain module, not "use client": the route pages are server
   components and inline the string itself. */
export const INTRO_GUARD = `(function(){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches||!matchMedia("(min-width: 1024px)").matches)return;var d=document.documentElement;d.classList.add("dg-intro");setTimeout(function(){d.classList.remove("dg-intro")},6000)}catch(e){}})();`;
