(() => {
 "use strict";
 const root=document.documentElement;
 const config=window.ALyaConfig||{};
 const themeBtn=document.getElementById("theme");
 const nav=document.getElementById("nav");
 const hamb=document.getElementById("hamb");
 const toast=document.getElementById("toast");
 let toastTimer;
 function notify(message){
  if(!toast)return;
  toast.textContent=message;toast.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),3000);
 }
 try{
  const saved=localStorage.getItem("alya-theme");
  if(saved)root.dataset.theme=saved;
 }catch(e){}
 function setThemeIcon(){if(themeBtn)themeBtn.textContent=root.dataset.theme==="light"?"☾":"☼";}
 setThemeIcon();
 themeBtn?.addEventListener("click",()=>{
  root.dataset.theme=root.dataset.theme==="light"?"dark":"light";
  try{localStorage.setItem("alya-theme",root.dataset.theme);}catch(e){}
  setThemeIcon();
 });
 hamb?.addEventListener("click",()=>nav?.classList.toggle("open"));
 nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));

 // Enlaces públicos configurados por el equipo.
 document.querySelectorAll("[data-link]").forEach(el=>{
  const key=el.dataset.link;let url=config.links?.[key]||"";
  if(key==="support-whatsapp"&&!url&&config.supportWhatsAppNumber){
   const number=String(config.supportWhatsAppNumber).replace(/\D/g,"");
   if(number)url="https://wa.me/"+number;
  }
  if(url){
   el.href=url;el.target="_blank";el.rel="noopener noreferrer";
  }else{
   el.addEventListener("click",e=>{e.preventDefault();notify("Este enlace todavía no está configurado.");});
  }
 });
 const versionName=document.getElementById("versionName");
 const versionInfo=document.getElementById("versionInfo");
 if(versionName)versionName.textContent=config.appVersion||"Última actualización";
 if(versionInfo)versionInfo.textContent=config.appVersionDetail||"Versión oficial para Android";

 // Pantalla de bienvenida: permanece visible hasta que el visitante decida entrar.
 const splash=document.getElementById("introScreen");
 const introLogo=document.getElementById("introLogo");
 const skipIntroBtn=document.getElementById("introSkipBtn");
 let splashClosed=false;
 if(splash)document.body.classList.add("intro-active");
 if(introLogo&&config.logo)introLogo.src=config.logo;
 if(introLogo)introLogo.addEventListener("error",()=>{
  introLogo.style.display="none";
  const fallback=document.querySelector(".intro-logo-fallback");
  if(fallback)fallback.style.display="grid";
 });
 function hideSplash(){
  if(!splash||splashClosed)return;
  splashClosed=true;
  splash.classList.add("intro-hide");
  document.body.classList.remove("intro-active");
 }
 skipIntroBtn?.addEventListener("click",hideSplash);

 // Reproductor de bienvenida independiente de la intro.
 const welcomeAudio=document.getElementById("welcomeAudio");
 const audioHint=document.getElementById("welcomeAudioHint");
 const directAudio=document.getElementById("welcomeAudioDirect");
 if(welcomeAudio){
  const audioPath=config.welcomeAudio||"assets/audio/alya-welcome.mp3";
  const source=welcomeAudio.querySelector("source");
  if(source)source.src=audioPath;
  else welcomeAudio.src=audioPath;
  if(directAudio)directAudio.href=audioPath;
  welcomeAudio.load();
  welcomeAudio.addEventListener("error",()=>{
   if(audioHint)audioHint.textContent="No se pudo cargar el audio. Prueba «Abrir audio directamente».";
  });
  welcomeAudio.addEventListener("playing",()=>{
   if(audioHint)audioHint.textContent="Alya está hablando…";
  });
  welcomeAudio.addEventListener("ended",()=>{
   if(audioHint)audioHint.textContent="¡Gracias por escuchar el mensaje de Alya! 🌸";
  });
 }

 // Animaciones al entrar en pantalla.
 if("IntersectionObserver" in window){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver.unobserve(entry.target);}
  }),{threshold:.1});
  document.querySelectorAll(".reveal").forEach(el=>revealObserver.observe(el));
 }
 const progress=document.getElementById("progress");
 function updateProgress(){
  if(!progress)return;
  const max=document.documentElement.scrollHeight-innerHeight;
  progress.style.width=(max?scrollY/max*100:0)+"%";
 }
 addEventListener("scroll",updateProgress,{passive:true});updateProgress();
 const year=document.getElementById("year");if(year)year.textContent=new Date().getFullYear();

 // Menú con indicador de sección activa.
 if(nav&&"IntersectionObserver" in window){
  const links=[...nav.querySelectorAll('a[href^="#"]')];
  const sections=links.map(a=>document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const navObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting)links.forEach(link=>link.classList.toggle("active",link.getAttribute("href")==="#"+entry.target.id));
  }),{rootMargin:"-22% 0px -68% 0px",threshold:0});
  sections.forEach(section=>navObserver.observe(section));
 }

 // Listas de funciones: no mostrar textos de demostración ni listas vacías.
 function fillList(id,items,emptyText){
  const list=document.getElementById(id);if(!list)return;
  list.replaceChildren();
  (Array.isArray(items)?items:[]).filter(Boolean).forEach(item=>{
   const li=document.createElement("li");li.textContent=String(item);list.appendChild(li);
  });
  if(!list.children.length){
   const li=document.createElement("li");li.textContent=emptyText;list.appendChild(li);
  }
 }
 fillList("newFeaturesList",config.newFeatures,"Las funciones se anunciarán aquí cuando estén disponibles.");
 fillList("upcomingFeaturesList",config.upcomingFeatures,"El equipo compartirá aquí las próximas novedades cuando estén confirmadas.");

 // Pasarela de 11 desarrolladores. Los nombres se leen directamente de config.js en cada carga.
 const people=(Array.isArray(config.developers)?config.developers:[]).slice(0,11);
 const track=document.getElementById("developerTrack");
 const dots=document.getElementById("developerDots");
 const quoteName=document.getElementById("quoteName");
 const quoteText=document.getElementById("quoteText");
 let current=0,slideTimer=null;
 if(track&&dots&&people.length){
  people.forEach((person,index)=>{
   const card=document.createElement("article");card.className="developer-slide";
   const photo=document.createElement("div");photo.className="developer-photo";
   const img=document.createElement("img");
   img.alt=person.name?("Fotografía de "+person.name):"Fotografía de integrante del equipo";
   img.loading="lazy";img.src=person.photo||"";
   const fallback=document.createElement("span");fallback.className="photo-fallback";fallback.textContent="✦";
   img.addEventListener("error",()=>{img.style.display="none";});
   photo.append(img,fallback);
   const name=document.createElement("h3");
   name.textContent=(person.name||"Integrante del equipo").trim();
   const desc=document.createElement("p");desc.className="developer-description";
   desc.textContent=(person.description||"").trim();
   card.append(photo,name,desc);track.appendChild(card);
   const dot=document.createElement("button");dot.type="button";dot.className="developer-dot";
   dot.setAttribute("aria-label","Mostrar "+name.textContent);
   dot.addEventListener("click",()=>{show(index);restart();});
   dots.appendChild(dot);
  });
  function show(index){
   current=(index+people.length)%people.length;
   track.style.transform="translateX(-"+(current*100)+"%)";
   dots.querySelectorAll("button").forEach((dot,n)=>dot.classList.toggle("active",n===current));
  }
  function next(){show(current+1);}
  function restart(){clearInterval(slideTimer);slideTimer=setInterval(next,6500);}
  document.getElementById("devPrev")?.addEventListener("click",()=>{show(current-1);restart();});
  document.getElementById("devNext")?.addEventListener("click",()=>{show(current+1);restart();});
  show(0);restart();
  const stage=document.querySelector(".developer-stage");
  stage?.addEventListener("mouseenter",()=>clearInterval(slideTimer));
  stage?.addEventListener("mouseleave",restart);
  stage?.addEventListener("focusin",()=>clearInterval(slideTimer));
  stage?.addEventListener("focusout",restart);
 }
 if(quoteName)quoteName.textContent=config.developerWords?.name||"Voces del equipo";
 if(quoteText)quoteText.textContent=config.developerWords?.text||"Las palabras del equipo se publicarán aquí.";

 // Tutoriales vinculados: cada tarjeta carga únicamente el vídeo asignado a ese tutorial.
 const tutorialTitles={
  "gemini-create":"Gemini · Parte 1: creación de API Key",
  "gemini-apply":"Gemini · Parte 2: aplicar la API Key",
  "fish":"Crear una API Key de Fish Audio",
  "play-protect":"Instalación y aviso de Play Protect",
  "full":"Guía completa de Alya Agent"
 };
 const tutorialDescriptions={
  "gemini-create":"Aprende a crear tu clave de Gemini en Google AI Studio.",
  "gemini-apply":"Sigue los pasos para configurar tu clave dentro de Alya Agent.",
  "fish":"Conoce el proceso para preparar la integración de Fish Audio.",
  "play-protect":"Verifica el origen del APK y revisa las opciones de instalación de Android.",
  "full":"Recorrido general por las configuraciones y herramientas de Alya Agent."
 };
 const video=document.getElementById("tutorialVideo");
 const frame=document.getElementById("tutorialFrame");
 const empty=document.getElementById("playerEmpty");
 const playerTitle=document.getElementById("playerTitle");
 const playerDescription=document.getElementById("playerDescription");
 const youtubeFallback=document.getElementById("tutorialYoutubeFallback");
 const youtubeLink=document.getElementById("playerYoutubeLink");
 let activeTutorial="";
 function normalizeTutorial(item){
  if(typeof item==="string")return {video:item,youtube:""};
  return {video:item?.video||"",youtube:item?.youtube||""};
 }
 function youtubeEmbed(url){
  try{
   const u=new URL(url);
   let id="";
   if(u.hostname==="youtu.be")id=u.pathname.slice(1);
   else if(u.hostname.includes("youtube.com")){
    id=u.searchParams.get("v")||u.pathname.split("/").filter(Boolean).pop();
    if(u.pathname.includes("/shorts/"))id=u.pathname.split("/").filter(Boolean).pop();
   }
   return id?"https://www.youtube-nocookie.com/embed/"+encodeURIComponent(id):"";
  }catch(e){return "";}
 }
 function stopPlayer(){
  if(video){video.pause();video.removeAttribute("src");video.load();video.hidden=true;}
  if(frame){frame.removeAttribute("src");frame.hidden=true;}
 }
 function setYoutubeLinks(url){
  [youtubeFallback,youtubeLink].forEach(link=>{
   if(!link)return;
   if(url){link.href=url;link.hidden=false;}else{link.removeAttribute("href");link.hidden=true;}
  });
 }
 function selectTutorial(key){
  activeTutorial=key;
  const item=normalizeTutorial(config.tutorialVideos?.[key]);
  const youtubeUrl=item.youtube||((item.video&&youtubeEmbed(item.video))?item.video:"")||config.tutorialYoutubeChannel||"";
  if(playerTitle)playerTitle.textContent=tutorialTitles[key]||"Tutorial Alya Agent";
  if(playerDescription)playerDescription.textContent=tutorialDescriptions[key]||"Tutorial oficial de Alya Agent.";
  document.querySelectorAll(".tutorial-select").forEach(button=>button.classList.toggle("selected",button.dataset.tutorial===key));
  stopPlayer();setYoutubeLinks(youtubeUrl);
  const url=item.video||(item.youtube&&youtubeEmbed(item.youtube)?item.youtube:"");
  if(url){
   const embed=youtubeEmbed(url);
   if(embed&&frame){frame.src=embed+"?autoplay=1&rel=0";frame.hidden=false;}
   else if(/^https?:\/\//i.test(url)&&video){video.src=url;video.hidden=false;video.load();const promise=video.play();if(promise?.catch)promise.catch(()=>{});}
   else if(empty)empty.querySelector("small").textContent="El enlace del vídeo no es válido. Puedes abrir el tutorial en YouTube.";
  }else if(youtubeUrl&&empty){
   empty.querySelector("small").textContent="Este tutorial todavía no tiene reproducción integrada. Puedes abrir el canal o vídeo en YouTube desde el enlace que aparece debajo.";
  }else if(empty){
   empty.querySelector("small").textContent="El vídeo de esta guía todavía no está configurado. Cuando se añada, se reproducirá aquí. También puedes configurar el enlace de YouTube en js/config.js.";
  }
  if(empty)empty.hidden=!!(url||youtubeUrl);
  document.getElementById("tutorialPlayer")?.scrollIntoView({behavior:"smooth",block:"center"});
 }
 document.querySelectorAll(".tutorial-select").forEach(button=>button.addEventListener("click",()=>selectTutorial(button.dataset.tutorial)));
 // Enlaces a YouTube aparecen también como alternativa cuando el vídeo está integrado.
 if(youtubeFallback)youtubeFallback.addEventListener("click",()=>{});

 // Pétalos sutiles en el fondo, respetando la preferencia de movimiento reducido.
 const canvas=document.getElementById("petalCanvas"),ctx=canvas?.getContext("2d");
 if(canvas&&ctx){
  let petals=[];
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  function resize(){
   const dpr=Math.min(devicePixelRatio||1,2);
   canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;
   canvas.style.width=innerWidth+"px";canvas.style.height=innerHeight+"px";
   ctx.setTransform(dpr,0,0,dpr,0,0);
   petals=Array.from({length:reduced?0:11},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:3+Math.random()*3,vy:.3+Math.random()*.55,vx:-.2+Math.random()*.4,a:Math.random()*Math.PI,spin:(Math.random()-.5)*.012,alpha:.18+Math.random()*.23}));
  }
  function draw(){
   ctx.clearRect(0,0,innerWidth,innerHeight);
   petals.forEach(p=>{
    p.y+=p.vy;p.x+=p.vx+Math.sin(p.y*.009)*.18;p.a+=p.spin;
    if(p.y>innerHeight+14){p.y=-14;p.x=Math.random()*innerWidth;}
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle="rgba(244,145,198,"+p.alpha+")";
    ctx.beginPath();ctx.ellipse(0,0,p.r*.65,p.r*1.35,0,0,Math.PI*2);ctx.fill();ctx.restore();
   });
   if(!reduced)requestAnimationFrame(draw);
  }
  resize();addEventListener("resize",resize);draw();
 }

 // Visor de imágenes superpuesto: no desplaza la página ni cambia la posición de lectura.
 const zoomableImages=document.querySelectorAll(".phone-screen,.story-gallery img,.history-gallery img");
 if(zoomableImages.length){
  const lightbox=document.createElement("div");
  lightbox.className="image-lightbox";
  lightbox.setAttribute("role","dialog");
  lightbox.setAttribute("aria-modal","true");
  lightbox.setAttribute("aria-label","Vista ampliada de imagen");
  lightbox.hidden=true;
  lightbox.innerHTML='<button class="lightbox-close" type="button" aria-label="Cerrar imagen">×</button><img class="lightbox-image" alt=""><p class="lightbox-caption"></p>';
  document.body.appendChild(lightbox);
  const largeImage=lightbox.querySelector(".lightbox-image");
  const caption=lightbox.querySelector(".lightbox-caption");
  const closeButton=lightbox.querySelector(".lightbox-close");
  let previousFocus=null;
  let savedScrollY=0;
  function closeLightbox(){
   if(lightbox.hidden)return;
   lightbox.hidden=true;
   largeImage.removeAttribute("src");
   document.body.classList.remove("lightbox-open");
   document.body.style.position="";
   document.body.style.top="";
   document.body.style.left="";
   document.body.style.right="";
   document.body.style.width="";
   window.scrollTo(0,savedScrollY);
   if(previousFocus?.focus)previousFocus.focus({preventScroll:true});
  }
  function openLightbox(source){
   if(!lightbox.hidden)return;
   savedScrollY=window.scrollY||window.pageYOffset||0;
   previousFocus=document.activeElement;
   largeImage.src=source.currentSrc||source.src;
   largeImage.alt=source.alt||"Imagen ampliada de Alya Agent";
   caption.textContent=source.alt||"";
   lightbox.hidden=false;
   document.body.classList.add("lightbox-open");
   // Fija el documento en su posición actual mientras el visor está abierto.
   document.body.style.position="fixed";
   document.body.style.top=`-${savedScrollY}px`;
   document.body.style.left="0";
   document.body.style.right="0";
   document.body.style.width="100%";
   closeButton.focus({preventScroll:true});
  }
  zoomableImages.forEach(img=>{
   img.classList.add("image-zoomable");
   img.tabIndex=0;
   img.setAttribute("role","button");
   img.setAttribute("aria-label",(img.alt||"Ver imagen")+" (ampliar)");
   img.addEventListener("click",()=>openLightbox(img));
   img.addEventListener("keydown",event=>{
    if(event.key==="Enter"||event.key===" "){event.preventDefault();openLightbox(img);}
   });
  });
  closeButton.addEventListener("click",closeLightbox);
  lightbox.addEventListener("click",event=>{if(event.target===lightbox)closeLightbox();});
  document.addEventListener("keydown",event=>{
   if(!lightbox.hidden&&event.key==="Escape")closeLightbox();
  });
 }
})();
