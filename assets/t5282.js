(function(){
  'use strict';
  var GR=['F','E','D','C','B','A','A+'];           // index = score+1
  var NAME={'A+':'יהלום','A':'פלטינה','B':'זהב','C':'כסף','D':'ארד','E':'דרגת בסיס','F':'לא עומד בדרגת הבסיס'};
  function num(id){var el=document.getElementById(id);if(!el){return NaN;}var x=parseFloat(String(el.value).replace(/,/g,''));return isFinite(x)?x:NaN;}
  function f2(x){return Number(x).toLocaleString('he-IL',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function out(id,h,warn){var o=document.getElementById(id);o.innerHTML=h;o.classList.toggle('warn',!!warn);o.setAttribute('tabindex','-1');o.focus();}
  function on(id,fn){var f=document.getElementById(id);if(f){f.addEventListener('submit',function(e){e.preventDefault();fn(f);});}}
  function badge(g){return '<span class="gbadge g-'+(g==='A+'?'ap':g.toLowerCase())+'">'+g+'</span>';}

  // 1. ציון בניין: ממוצע משוקלל לפי שטח (מדריך משרד האנרגיה לת"י 5282 חלק 1)
  on('t-bg',function(f){
    var rows=f.querySelectorAll('.unit'),sa=0,ss=0,n=0,hasF=false;
    for(var i=0;i<rows.length;i++){
      var a=parseFloat(rows[i].querySelector('input').value),s=rows[i].querySelector('select').value;
      if(!(a>0)||s===''){continue;}
      var sc=parseInt(s,10);n++;sa+=a;ss+=a*sc;if(sc===-1){hasF=true;}
    }
    if(n===0){out('bg-out','<p>יש להזין לפחות יחידה אחת עם שטח ודרגה.</p>',true);return;}
    var isNew=document.getElementById('bg-new').value==='new';
    var bonus=parseFloat(document.getElementById('bg-bonus').value)||0;
    var gb=ss/sa+bonus;
    var r=Math.round(gb); if(r>5){r=5;} if(r<-1){r=-1;}
    var g=GR[r+1],notes=[];
    if(isNew&&hasF){g='F';notes.push('בבניין חדש, יחידה אחת שאינה עומדת בדרגת הבסיס מורידה את כל הבניין לדרגה F. בבניין קיים היא נספרת בציון 1−.');}
    if(bonus>0){notes.push('נוספה הטבת אוורור טבעי של '+bonus+'. היא מותנית בתנאים שבתקן, ובהם מתג שמפסיק את המזגן בפתיחת חלון ועמידה של 75% מהיחידות לפחות בדרישות האוורור.');}
    var li=notes.map(function(x){return '<li>'+x+'</li>';}).join('');
    out('bg-out','<h3>הדירוג המשוער של הבניין: '+badge(g)+' <span class="big">'+NAME[g]+'</span></h3><p>ציון משוקלל: <b dir="ltr">'+f2(gb)+'</b> ('+n+' יחידות, '+Math.round(sa).toLocaleString('he-IL')+' מ״ר). הציון מעוגל למספר השלם הקרוב.</p>'+(li?'<ul>'+li+'</ul>':'')+'<p class="disclaimer">חישוב לפי כללי הממוצע המשוקלל כפי שהם מתוארים במדריך משרד האנרגיה לת״י 5282 חלק 1. את הדרגה של כל יחידה קובעת מעבדה מאושרת, והדירוג הרשמי נקבע רק על ידה.</p>');
  });

  // 2. אחוז שיפור לדרגה (טבלת הספים שבמדריך לגרסת 2017)
  var TH={a:[35,30,25,20,10],b:[35,30,25,20,10],c:[40,34,27,20,10],d:[29,26,23,20,10]};
  on('t-ip',function(){
    var z=document.getElementById('ip-zone').value,ip=num('ip-val');
    if(isNaN(ip)){out('ip-out','<p>יש להזין את אחוז השיפור מהסימולציה.</p>',true);return;}
    var t=TH[z],g;
    if(ip<0){g='F';}else if(ip>=t[0]){g='A+';}else if(ip>=t[1]){g='A';}else if(ip>=t[2]){g='B';}else if(ip>=t[3]){g='C';}else if(ip>=t[4]){g='D';}else{g='E';}
    var next='';var lab=['A+','A','B','C','D'];
    for(var k=t.length-1;k>=0;k--){if(ip<t[k]){next='לדרגה '+lab[k]+' נדרש שיפור של '+t[k]+'% לפחות באזור זה.';break;}}
    out('ip-out','<h3>הדרגה המשוערת ליחידה: '+badge(g)+' <span class="big">'+NAME[g]+'</span></h3>'+(next?'<p>'+next+'</p>':'')+'<p class="disclaimer">לפי טבלת הספים לגרסת 2017 של ת״י 5282 חלק 1, כפי שהיא מופיעה במדריך משרד האנרגיה. בגרסת 2023 של התקן הכללים עודכנו, ולכן יש לבדוק את הטבלה התקפה מול התקן עצמו.</p>');
  });

  // 3. בדיקה מהירה: מודל ניקוד פשוט שלנו, לא טבלאות התקן
  on('t-quick',function(f){
    var qs=f.querySelectorAll('select[data-w]'),score=0,known=0,weak=[];
    for(var i=0;i<qs.length;i++){
      var v=qs[i].value;if(v==='u'){continue;}known++;
      var w=parseFloat(qs[i].getAttribute('data-w'));
      if(v==='g'){score+=w;}else if(v==='b'){score-=w;weak.push(qs[i].getAttribute('data-label'));}
    }
    if(known<4){out('q-out','<p>ענו לפחות על ארבע שאלות כדי לקבל הערכה. "לא יודע" לא נספר.</p>',true);return;}
    var max=0;for(var j=0;j<qs.length;j++){if(qs[j].value!=='u'){max+=parseFloat(qs[j].getAttribute('data-w'));}}
    var p=score/max,range,txt;
    if(p>=0.6){range='A עד B';txt='רוב המאפיינים שבדקנו חיוביים. בניין כזה יכול להגיע לדרגות הגבוהות, בתנאי שאין חולשה בולטת אחת.';}
    else if(p>=0.25){range='B עד C';txt='תמונה מעורבת. בדרך כלל יש שניים או שלושה מאפיינים שאפשר לשפר בשלב התכנון.';}
    else if(p>=-0.2){range='C עד D';txt='כמה מאפיינים חלשים. במסלול המרשמי הדרגה נקבעת לפי המאפיין החלש ביותר, ולכן שווה לבדוק אותם אחד אחד.';}
    else{range='D עד E, ואולי נמוך יותר';txt='רוב המאפיינים חלשים. במבנה חדש זה סימן לבדוק את המעטפת והזיגוג לפני הגשה.';}
    var wl=weak.length?'<h4>מה כדאי לבדוק קודם</h4><ul>'+weak.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>':'';
    out('q-out','<h3>טווח משוער: <span class="big">'+range+'</span></h3><p>'+txt+'</p>'+wl+'<p class="disclaimer">זו הערכה גסה בלבד, לפי מודל ניקוד פשוט שבנינו כדי לעזור לכם להבין את התמונה. המודל אינו מבוסס על טבלאות התקן ואינו מחליף סימולציה או בדיקה של מעבדה מאושרת. הדירוג האנרגטי נקבע רק לפי ת״י 5282, בידי מעבדה מאושרת.</p><p><a class="btn btn-primary btn-sm" href="contact.html">לבדיקה מקצועית של הבניין</a></p>');
  });
})();
