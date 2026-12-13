(function(){
  'use strict';
  var GR=['F','E','D','C','B','A','A+'];           // index = score+1
  var NAME={'A+':'Бриллиант','A':'Платина','B':'Золото','C':'Серебро','D':'Бронза','E':'базовый класс','F':'Не соответствует базовому классу'};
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
    if(n===0){out('bg-out','<p>Необходимо ввести как минимум одну единицу с площадью и классом.</p>',true);return;}
    var isNew=document.getElementById('bg-new').value==='new';
    var bonus=parseFloat(document.getElementById('bg-bonus').value)||0;
    var gb=ss/sa+bonus;
    var r=Math.round(gb); if(r>5){r=5;} if(r<-1){r=-1;}
    var g=GR[r+1],notes=[];
    if(isNew&&hasF){g='F';notes.push('В новом здании одна единица, не соответствующая базовому классу, понижает всё здание до класса F. В существующем здании она учитывается с оценкой 1−.');}
    if(bonus>0){notes.push('добавлена льгота за естественную вентиляцию в размере '+bonus+'. Она зависит от условий стандарта, среди которых выключатель, отключающий кондиционер при открытии окна, и соответствие требованиям вентиляции не менее чем 75% единиц.');}
    var li=notes.map(function(x){return '<li>'+x+'</li>';}).join('');
    out('bg-out','<h3>Ориентировочный рейтинг здания: '+badge(g)+' <span class="big">'+NAME[g]+'</span></h3><p>Взвешенная оценка: <b dir="ltr">'+f2(gb)+'</b> ('+n+' единиц, '+Math.round(sa).toLocaleString('he-IL')+' м²). Оценка округляется до ближайшего целого числа.</p>'+(li?'<ul>'+li+'</ul>':'')+'<p class="disclaimer">Расчёт выполнен по правилам средневзвешенного значения, описанным в руководстве Министерства энергетики и инфраструктуры (משרד האנרגיה) к стандарту SI 5282 (ת״י 5282), часть 1. Класс каждой единицы определяет аккредитованная лаборатория, и официальный рейтинг устанавливается только ею.</p>');
  });

  // 2. אחוז שיפור לדרגה (טבלת הספים שבמדריך לגרסת 2017)
  var TH={a:[35,30,25,20,10],b:[35,30,25,20,10],c:[40,34,27,20,10],d:[29,26,23,20,10]};
  on('t-ip',function(){
    var z=document.getElementById('ip-zone').value,ip=num('ip-val');
    if(isNaN(ip)){out('ip-out','<p>Необходимо ввести процент улучшения по результатам симуляции.</p>',true);return;}
    var t=TH[z],g;
    if(ip<0){g='F';}else if(ip>=t[0]){g='A+';}else if(ip>=t[1]){g='A';}else if(ip>=t[2]){g='B';}else if(ip>=t[3]){g='C';}else if(ip>=t[4]){g='D';}else{g='E';}
    var next='';var lab=['A+','A','B','C','D'];
    for(var k=t.length-1;k>=0;k--){if(ip<t[k]){next='до класса '+lab[k]+' требуется улучшение на '+t[k]+'% как минимум в этой зоне.';break;}}
    out('ip-out','<h3>Ориентировочный класс единицы: '+badge(g)+' <span class="big">'+NAME[g]+'</span></h3>'+(next?'<p>'+next+'</p>':'')+'<p class="disclaimer">По таблице пороговых значений для редакции 2017 года стандарта SI 5282 (ת״י 5282), часть 1, как она приведена в руководстве Министерства энергетики и инфраструктуры (משרד האנרגיה). В редакции стандарта 2023 года правила были обновлены, поэтому действующую таблицу необходимо проверять по самому стандарту.</p>');
  });

  // 3. בדיקה מהירה: מודל ניקוד פשוט שלנו, לא טבלאות התקן
  on('t-quick',function(f){
    var qs=f.querySelectorAll('select[data-w]'),score=0,known=0,weak=[];
    for(var i=0;i<qs.length;i++){
      var v=qs[i].value;if(v==='u'){continue;}known++;
      var w=parseFloat(qs[i].getAttribute('data-w'));
      if(v==='g'){score+=w;}else if(v==='b'){score-=w;weak.push(qs[i].getAttribute('data-label'));}
    }
    if(known<4){out('q-out','<p>Ответьте как минимум на четыре вопроса, чтобы получить оценку. Ответ "не знаю" не учитывается.</p>',true);return;}
    var max=0;for(var j=0;j<qs.length;j++){if(qs[j].value!=='u'){max+=parseFloat(qs[j].getAttribute('data-w'));}}
    var p=score/max,range,txt;
    if(p>=0.6){range='от A до B';txt='Большинство проверенных нами характеристик положительные. Такое здание может достичь высоких классов при условии, что нет одной заметной слабой стороны.';}
    else if(p>=0.25){range='от B до C';txt='Смешанная картина. Как правило, есть две-три характеристики, которые можно улучшить на этапе проектирования.';}
    else if(p>=-0.2){range='от C до D';txt='Несколько слабых характеристик. В предписывающем маршруте класс определяется по самой слабой характеристике, поэтому стоит проверить их по одной.';}
    else{range='от D до E, а возможно и ниже';txt='Большинство характеристик слабые. Для нового здания это сигнал проверить оболочку и остекление до подачи документов.';}
    var wl=weak.length?'<h4>Что стоит проверить в первую очередь</h4><ul>'+weak.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>':'';
    out('q-out','<h3>Ориентировочный диапазон: <span class="big">'+range+'</span></h3><p>'+txt+'</p>'+wl+'<p class="disclaimer">Это лишь грубая оценка по простой балльной модели, которую мы создали, чтобы помочь вам понять общую картину. Модель не основана на таблицах стандарта и не заменяет симуляцию или проверку в аккредитованной лаборатории. Энергетический рейтинг определяется только по стандарту SI 5282 (ת״י 5282) и только аккредитованной лабораторией.</p><p><a class="btn btn-primary btn-sm" href="contact.html">Для профессиональной проверки здания</a></p>');
  });
})();
