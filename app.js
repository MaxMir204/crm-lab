(() => {
  'use strict';
  const cfg = window.ANALYTICS_CONFIG || {};
  const page = document.body.dataset.page;
  const get = (storage, key) => {try{return storage.getItem(key)}catch{return null}};
  const set = (storage, key, value) => {try{storage.setItem(key,value)}catch{}};
  const consent = document.getElementById('consent');
  let allowed = get(localStorage,'analytics_consent') === 'yes', started = false, initial = false;
  const useGTM = /^GTM-[A-Z0-9]+$/i.test(cfg.gtmId || '');
  const useYM = !useGTM && Number(cfg.metrikaId)>0;
  const useGA = !useGTM && /^G-[A-Z0-9]+$/i.test(cfg.ga4Id || '');
  const script = src => {const s=document.createElement('script');s.async=true;s.src=src;document.head.appendChild(s)};
  function boot(){
    if(started || !allowed) return; started=true;
    window.dataLayer=window.dataLayer||[];
    if(useGTM){window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});script('https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(cfg.gtmId));}
    if(useYM){window.ym=window.ym||function(){(window.ym.a=window.ym.a||[]).push(arguments)};window.ym.l=Date.now();script('https://mc.yandex.ru/metrika/tag.js');window.ym(Number(cfg.metrikaId),'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:false});}
    if(useGA){window.gtag=function(){window.dataLayer.push(arguments)};window.gtag('js',new Date());window.gtag('config',cfg.ga4Id);script('https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(cfg.ga4Id));}
  }
  function track(name,params={}){
    const event={event:name,page_type:page,...params};
    // Локальный журнал для отладки. Не является статистикой внешних сервисов.
    const log=window.demoEvents||(window.demoEvents=[]);log.push(event);console.info('[CRM demo]',event);
    if(!allowed)return;boot();
    if(useGTM)window.dataLayer.push(event);
    if(useYM && name!=='site_page_view')window.ym(Number(cfg.metrikaId),'reachGoal',name,{...params,page_type:page});
    if(useGA && name!=='site_page_view')window.gtag('event',name,{...params,page_type:page});
  }
  function initialEvents(){if(initial)return;initial=true;track('site_page_view');if(page==='pricing')track('view_pricing');if(page==='success' && get(sessionStorage,'demo_lead_pending')==='yes'){
      set(sessionStorage,'demo_lead_pending','no');track('generate_lead');
    }}
  if(page==='success' && get(sessionStorage,'demo_lead_pending')!=='yes'){
    document.getElementById('success-title').textContent='Учебная заявка';document.getElementById('success-text').textContent='Чтобы проверить отправку, сначала заполните тестовую форму.';
  }
  if(allowed){boot();initialEvents()}else if(get(localStorage,'analytics_consent')!=='no'){consent.hidden=false;}
  else initialEvents();
  document.getElementById('accept').onclick=()=>{set(localStorage,'analytics_consent','yes');allowed=true;consent.hidden=true;if(!started){boot();initial=false;initialEvents()}else location.reload()};
  document.getElementById('decline').onclick=()=>{const was=allowed;set(localStorage,'analytics_consent','no');allowed=false;consent.hidden=true;if(was){location.reload()}else initialEvents()};
  document.getElementById('privacy').onclick=()=>{consent.hidden=false};
  document.addEventListener('click',e=>{const el=e.target.closest('[data-event]');if(el){track(el.dataset.event,{...(el.dataset.event==='select_plan'?{plan:el.dataset.label}:{label:el.dataset.label||'link'})});}});
  document.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{const cat=btn.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn))});document.querySelectorAll('[data-category]').forEach(card=>card.hidden=cat!=='all'&&card.dataset.category!==cat);track('apply_filter',{category:cat})}));
  const form=document.getElementById('lead-form');
  if(form){const plan=document.getElementById('plan');const selected=new URLSearchParams(location.search).get('plan');if(['free','basic','advanced'].includes(selected))plan.value=selected;
    let formStarted=false;form.addEventListener('change',e=>{if(!formStarted){formStarted=true;track('demo_form_start')}if(e.target===plan)track('select_plan',{plan:plan.value})});
    form.addEventListener('submit',e=>{e.preventDefault();if(!form.checkValidity())return;track('demo_form_submit',{plan:plan.value});set(sessionStorage,'demo_lead_pending','yes');location.href='success.html'});
  }
  let scrollSent=false;window.addEventListener('scroll',()=>{const total=document.documentElement.scrollHeight-innerHeight;if(!scrollSent&&total>0&&scrollY/total>=.75){scrollSent=true;track('scroll_75')}},{passive:true});
})();
