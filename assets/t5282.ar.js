(function(){
  'use strict';
  var GR=['F','E','D','C','B','A','A+'];           // index = score+1
  var NAME={'A+':'ألماسي','A':'بلاتيني','B':'ذهبي','C':'فضي','D':'برونزي','E':'درجة الأساس','F':'لا يستوفي درجة الأساس'};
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
    if(n===0){out('bg-out','<p>يجب إدخال وحدة واحدة على الأقل مع المساحة والدرجة.</p>',true);return;}
    var isNew=document.getElementById('bg-new').value==='new';
    var bonus=parseFloat(document.getElementById('bg-bonus').value)||0;
    var gb=ss/sa+bonus;
    var r=Math.round(gb); if(r>5){r=5;} if(r<-1){r=-1;}
    var g=GR[r+1],notes=[];
    if(isNew&&hasF){g='F';notes.push('في مبنى جديد، وحدة واحدة لا تستوفي درجة الأساس تخفّض المبنى كله إلى الدرجة F. أما في مبنى قائم فتُحتسب بتقييم 1−.');}
    if(bonus>0){notes.push('أُضيفت ميزة التهوية الطبيعية بمقدار '+bonus+'. وهي مشروطة بالشروط الواردة في المواصفة، ومنها مفتاح يوقف المكيّف عند فتح النافذة، واستيفاء 75% من الوحدات على الأقل لمتطلبات التهوية.');}
    var li=notes.map(function(x){return '<li>'+x+'</li>';}).join('');
    out('bg-out','<h3>التصنيف التقديري للمبنى: '+badge(g)+' <span class="big">'+NAME[g]+'</span></h3><p>التقييم المرجّح: <b dir="ltr">'+f2(gb)+'</b> ('+n+' وحدات، '+Math.round(sa).toLocaleString('he-IL')+' م²). يُقرَّب التقييم إلى أقرب عدد صحيح.</p>'+(li?'<ul>'+li+'</ul>':'')+'<p class="disclaimer">الحساب وفق قواعد المتوسط المرجّح كما وردت في دليل وزارة الطاقة والبنى التحتية (משרד האנרגיה) للمواصفة الإسرائيلية 5282 (ת״י 5282) الجزء 1. تحدد درجة كل وحدة مختبر معتمد، ولا يُقرَّ التصنيف الرسمي إلا من قِبله.</p>');
  });

  // 2. אחוז שיפור לדרגה (טבלת הספים שבמדריך לגרסת 2017)
  var TH={a:[35,30,25,20,10],b:[35,30,25,20,10],c:[40,34,27,20,10],d:[29,26,23,20,10]};
  on('t-ip',function(){
    var z=document.getElementById('ip-zone').value,ip=num('ip-val');
    if(isNaN(ip)){out('ip-out','<p>يجب إدخال نسبة التحسين من المحاكاة.</p>',true);return;}
    var t=TH[z],g;
    if(ip<0){g='F';}else if(ip>=t[0]){g='A+';}else if(ip>=t[1]){g='A';}else if(ip>=t[2]){g='B';}else if(ip>=t[3]){g='C';}else if(ip>=t[4]){g='D';}else{g='E';}
    var next='';var lab=['A+','A','B','C','D'];
    for(var k=t.length-1;k>=0;k--){if(ip<t[k]){next='للدرجة '+lab[k]+' يلزم تحسين بنسبة '+t[k]+'% على الأقل في هذه المنطقة.';break;}}
    out('ip-out','<h3>الدرجة التقديرية للوحدة: '+badge(g)+' <span class="big">'+NAME[g]+'</span></h3>'+(next?'<p>'+next+'</p>':'')+'<p class="disclaimer">وفق جدول العتبات لنسخة 2017 من المواصفة الإسرائيلية 5282 (ת״י 5282) الجزء 1، كما يرد في دليل وزارة الطاقة والبنى التحتية (משרד האנרגיה). في نسخة 2023 من المواصفة جرى تحديث القواعد، ولذلك يجب فحص الجدول الساري في المواصفة نفسها.</p>');
  });

  // 3. בדיקה מהירה: מודל ניקוד פשוט שלנו, לא טבלאות התקן
  on('t-quick',function(f){
    var qs=f.querySelectorAll('select[data-w]'),score=0,known=0,weak=[];
    for(var i=0;i<qs.length;i++){
      var v=qs[i].value;if(v==='u'){continue;}known++;
      var w=parseFloat(qs[i].getAttribute('data-w'));
      if(v==='g'){score+=w;}else if(v==='b'){score-=w;weak.push(qs[i].getAttribute('data-label'));}
    }
    if(known<4){out('q-out','<p>أجيبوا عن أربعة أسئلة على الأقل للحصول على تقدير. الإجابة "لا أعرف" لا تُحتسب.</p>',true);return;}
    var max=0;for(var j=0;j<qs.length;j++){if(qs[j].value!=='u'){max+=parseFloat(qs[j].getAttribute('data-w'));}}
    var p=score/max,range,txt;
    if(p>=0.6){range='من A إلى B';txt='معظم الخصائص التي فحصناها إيجابية. يمكن لمبنى كهذا أن يصل إلى الدرجات العليا، بشرط ألا يوجد ضعف بارز واحد.';}
    else if(p>=0.25){range='من B إلى C';txt='صورة متباينة. عادةً توجد خاصيتان أو ثلاث يمكن تحسينها في مرحلة التخطيط.';}
    else if(p>=-0.2){range='من C إلى D';txt='عدة خصائص ضعيفة. في المسار الوصفي تُحدَّد الدرجة وفق الخاصية الأضعف، ولذلك من المجدي فحصها واحدة تلو الأخرى.';}
    else{range='من D إلى E، وربما أدنى';txt='معظم الخصائص ضعيفة. في مبنى جديد هذه إشارة إلى ضرورة فحص الغلاف والتزجيج قبل التقديم.';}
    var wl=weak.length?'<h4>ما الذي يُستحسن فحصه أولًا</h4><ul>'+weak.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>':'';
    out('q-out','<h3>النطاق التقديري: <span class="big">'+range+'</span></h3><p>'+txt+'</p>'+wl+'<p class="disclaimer">هذا تقدير تقريبي فقط، وفق نموذج تقييم بسيط أعددناه لمساعدتكم على فهم الصورة. النموذج غير مستند إلى جداول المواصفة ولا يحل محل المحاكاة أو فحص مختبر معتمد. يُحدَّد التصنيف الطاقي وفق المواصفة الإسرائيلية 5282 (ת״י 5282) فقط، وعلى يد مختبر معتمد.</p><p><a class="btn btn-primary btn-sm" href="contact.html">لفحص مهني للمبنى</a></p>');
  });
})();
