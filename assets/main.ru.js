(function(){
  var btn=document.querySelector('.menu-btn'),nav=document.getElementById('mainnav');
  if(btn&&nav){btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o?'true':'false');});}
  var subs=document.querySelectorAll('.has-sub');
  function closeAll(except){subs.forEach(function(li){if(li!==except){li.classList.remove('open');var b=li.querySelector('button');if(b){b.setAttribute('aria-expanded','false');}}});}
  subs.forEach(function(li){var b=li.querySelector('button');if(!b){return;}
    b.addEventListener('click',function(e){e.stopPropagation();var o=!li.classList.contains('open');closeAll(li);li.classList.toggle('open',o);b.setAttribute('aria-expanded',o?'true':'false');});});
  document.addEventListener('click',function(e){if(!e.target.closest('.has-sub')){closeAll(null);}});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){var open=document.querySelector('.has-sub.open');closeAll(null);if(open){var b=open.querySelector('button');if(b){b.focus();}}
    if(nav&&nav.classList.contains('open')){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.focus();}}});
  // טפסים: FormSubmit AJAX; הודעת הצלחה רק אחרי אישור השרת
  var FS_URL='https://formsubmit.co/ajax/475b3f586f0f0b23b7e3ad938a823eb4';
  document.querySelectorAll('.js-page').forEach(function(i){i.value=location.href;});
  document.querySelectorAll('form.js-form').forEach(function(f){
    var ok=f.querySelector('.form-ok');
    var err=document.createElement('div');err.className='form-err';err.setAttribute('role','alert');err.tabIndex=-1;err.hidden=true;
    err.textContent='Не удалось отправить. Попробуйте ещё раз или свяжитесь с нами напрямую: 03-6022210 · info@razore.co.il';f.appendChild(err);
    f.addEventListener('submit',function(e){e.preventDefault();
      if(!f.checkValidity()){var bad=f.querySelector(':invalid');f.reportValidity();if(bad){bad.focus();}return;}
      var hp=f.querySelector('[name="_honey"]');if(hp&&hp.value){return;}
      var data={};new FormData(f).forEach(function(v,k){if(k!=='_honey'&&v!==''&&typeof v==='string'){data[k]=v;}});
      data._subject=f.getAttribute('data-subject')||'Новое обращение с нишевого сайта';data._template='table';data._captcha='false';data['Страница']=location.href;
      var b=f.querySelector('button[type="submit"]');if(b){b.disabled=true;b.setAttribute('aria-busy','true');}
      err.hidden=true;
      fetch(FS_URL,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
        .then(function(r){if(!r.ok){throw new Error('HTTP '+r.status);}return r.json().catch(function(){return {};});})
        .then(function(j){if(j&&(j.success===false||j.success==='false')){throw new Error('rejected');}
          if(b){b.removeAttribute('aria-busy');}
          f.querySelectorAll('input,select,textarea,button').forEach(function(x){x.disabled=true;});
          if(ok){ok.classList.add('show');ok.focus();}})
        .catch(function(){if(b){b.disabled=false;b.removeAttribute('aria-busy');}err.hidden=false;err.focus();});
    });
  });
  // הודעת פרטיות
  try{var c=document.getElementById('cookie');if(c&&!localStorage.getItem('rz_notice')){c.hidden=false;document.getElementById('cookie-ok').addEventListener('click',function(){localStorage.setItem('rz_notice','1');c.hidden=true;});}}catch(e){}
})();

document.querySelectorAll('.yt-facade').forEach(function (f) {
  var b = f.querySelector('.yt-play');
  if (!b) return;
  b.addEventListener('click', function () {
    var i = document.createElement('iframe');
    i.src = 'https://www.youtube-nocookie.com/embed/' + f.getAttribute('data-yt') + '?autoplay=1&rel=0';
    i.title = f.getAttribute('data-title') || 'Видео';
    i.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    i.allowFullscreen = true;
    i.referrerPolicy = 'strict-origin-when-cross-origin';
    f.innerHTML = '';
    f.appendChild(i);
    i.focus();
  });
});
(function(){function m(){var h=0;document.querySelectorAll('.sticky-cta').forEach(function(e){var r=e.getBoundingClientRect(),s=getComputedStyle(e);if(s.position==='fixed'&&s.display!=='none'&&r.height>0&&r.bottom>=innerHeight-2)h=Math.max(h,r.height);});document.documentElement.style.setProperty('--qa-fab-h',h+'px');}if(document.readyState!=='loading')m();else document.addEventListener('DOMContentLoaded',m);addEventListener('load',m);addEventListener('resize',m);})();
