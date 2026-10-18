(function(){
const timelineEl=document.getElementById('timeline'),catalogoEl=document.getElementById('catalogo'),legendaEl=document.getElementById('legenda-geral');let filtroAtivo='Todos';
function movimentosPresentes(){return ['Todos',...MOVIMENTOS.filter(m=>OBRAS.some(o=>o.movimento===m))]}
function renderTimeline(){if(!timelineEl)return;timelineEl.innerHTML='';movimentosPresentes().forEach(m=>{const b=document.createElement('button');b.type='button';b.textContent=m;b.className=m===filtroAtivo?'active':'';b.setAttribute('aria-pressed',String(m===filtroAtivo));b.onclick=()=>{filtroAtivo=m;renderTimeline();renderCatalogo()};timelineEl.appendChild(b)})}
function renderCatalogo(){if(!catalogoEl)return;catalogoEl.innerHTML='';let obras=filtroAtivo==='Todos'?[...OBRAS].sort((a,b)=>a.ano-b.ano):OBRAS.filter(o=>o.movimento===filtroAtivo).sort((a,b)=>a.ano-b.ano);obras=obras.slice(0,6);catalogoEl.className='catalogo-preview';obras.forEach(o=>{const a=document.createElement('a');a.className='card';a.href=`obra.html?id=${encodeURIComponent(o.id)}`;a.innerHTML=`<span class="card__meta">${o.movimento} · ${o.anoLabel||o.ano}</span><h3 class="card__title">${o.titulo}</h3><p class="card__body"><strong>${o.autor}</strong><br>${o.sinopse}</p><span class="badge">${(o.lugares||[]).length} ${(o.lugares||[]).length===1?'lugar':'lugares'} no acervo</span>`;catalogoEl.appendChild(a)})}
renderTimeline();renderCatalogo();
const mapRoot=document.getElementById('mapa-geral');
if(!mapRoot)return;
const LEAFLET_CSS='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
const LEAFLET_JS='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
let mapReady=false;
function addStylesheetOnce(href){if(document.querySelector(`link[rel="stylesheet"][href="${href}"]`))return;const link=document.createElement('link');link.rel='stylesheet';link.href=href;document.head.appendChild(link)}
function loadScriptOnce(src){if(document.querySelector(`script[src="${src}"]`))return Promise.resolve();return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=src;script.defer=true;script.onload=resolve;script.onerror=()=>reject(new Error(`Falha ao carregar ${src}`));document.head.appendChild(script)})}
function ensureLeaflet(){if(typeof L!=='undefined')return Promise.resolve();if(window.__tlLeafletPromise)return window.__tlLeafletPromise;addStylesheetOnce(LEAFLET_CSS);window.__tlLeafletPromise=loadScriptOnce(LEAFLET_JS);return window.__tlLeafletPromise}
function initMap(){if(mapReady||typeof L==='undefined')return;mapReady=true;const map=L.map('mapa-geral',{scrollWheelZoom:false}).setView([-14.2,-51.9],4);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap',maxZoom:17}).addTo(map);const usados=new Set();OBRAS.forEach(o=>(o.lugares||[]).forEach(l=>{if(!Number.isFinite(l.lat)||!Number.isFinite(l.lon))return;const c=TIPOS_LUGAR[l.tipo]||TIPOS_LUGAR.mencionado,z=CERTEZAS[l.certeza]||CERTEZAS.ilustrativo;usados.add(l.tipo);L.circleMarker([l.lat,l.lon],{radius:6,color:c.cor,weight:2,dashArray:z.tracejado?'3,3':null,fillColor:'#f1ebdd',fillOpacity:.95}).addTo(map).bindPopup(`<strong>${o.titulo}</strong><br>${l.nome}<br><a href="obra.html?id=${o.id}">Abrir obra</a>`)}));if(legendaEl){legendaEl.innerHTML='';usados.forEach(t=>{const c=TIPOS_LUGAR[t];if(!c)return;const d=document.createElement('div');d.className='legenda-item';d.innerHTML=`<span class="legenda-marca" style="--marca-cor:${c.cor}"></span>${c.rotulo}`;legendaEl.appendChild(d)})}}
function startLazyMap(){ensureLeaflet().then(initMap).catch(error=>console.warn(error.message))}
const previewSection=mapRoot.closest('.atlas-preview')||mapRoot;
if(typeof IntersectionObserver==='function'){const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();startLazyMap()}},{rootMargin:'180px'});observer.observe(previewSection)}
else if('requestIdleCallback' in window){requestIdleCallback(startLazyMap,{timeout:1800})}
else addEventListener('load',startLazyMap,{once:true});
})();
