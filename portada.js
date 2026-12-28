'use strict';
/* La portada española: el día en cinco paradas y el menú. Los datos son inventados y viven en
   el HTML, no aquí, para que un buscador y quien no tenga JavaScript también los lean. */
(function(){
  var hero=document.querySelector('.hero'),ventana=document.getElementById('ventana');
  var paradas=Array.from(ventana.querySelectorAll('.parada')),pines=Array.from(document.querySelectorAll('.ruta button'));
  function abre(n,foco){
    paradas.forEach(function(p,i){p.hidden=i!==n;});
    pines.forEach(function(b,i){if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
    /* Quien pulsa «Siguiente» con el teclado se quedaba sin foco: su botón se acaba de esconder. */
    if(foco)paradas[n].querySelector('.siguiente').focus({preventScroll:true});
  }
  pines.forEach(function(b,i){b.addEventListener('click',function(){abre(i);});});
  paradas.forEach(function(p,i){p.querySelector('.siguiente').addEventListener('click',function(){abre((i+1)%paradas.length,true);});});

  /* 1 · Los avisos entran de uno en uno. */
  var avisos=Array.from(ventana.querySelectorAll('[data-aviso]')),lee=document.getElementById('lee-aviso'),leidos=1;
  lee.addEventListener('click',function(){
    var li=avisos[leidos++];if(!li)return;
    li.hidden=false;li.classList.add('llega');li.parentNode.prepend(li);
    /* La ventana no crece: se ven los tres últimos. */
    avisos.forEach(function(x,i){x.hidden=i>=leidos||i<leidos-3;});
    document.getElementById('aviso-canal').textContent=li.dataset.aviso;
    document.getElementById('aviso-nombre').textContent=li.querySelector('b').textContent;
    document.getElementById('aviso-pax').textContent=li.lastElementChild.textContent;
    if(leidos===avisos.length)lee.hidden=true;
  });

  /* 2 · Eliges guía. */
  var elige=Array.from(ventana.querySelectorAll('[data-guia]')),avisado=document.getElementById('guia-avisado');
  elige.forEach(function(b){b.addEventListener('click',function(){
    elige.forEach(function(x){var si=x===b;x.setAttribute('aria-pressed',String(si));x.textContent=si?'Elegido':'Elegir';x.parentNode.querySelector('small').textContent=si?'Ha confirmado':'Libre el sábado';});
    avisado.textContent=b.dataset.guia+' ya tiene la lista en el móvil.';avisado.hidden=false;
  });});

  /* 3 · La lista: cada grupo se toca según llega. */
  var grupos=Array.from(ventana.querySelectorAll('.gente'));
  function suma(){document.getElementById('han-llegado').textContent=grupos.reduce(function(s,g){return s+(g.getAttribute('aria-pressed')==='true'?Number(g.dataset.pax):0);},0);}
  grupos.forEach(function(g){g.addEventListener('click',function(){g.setAttribute('aria-pressed',String(g.getAttribute('aria-pressed')!=='true'));suma();});});

  /* 4 · GuIA contesta lo confirmado y lo demás lo pasa. */
  var preguntas=Array.from(ventana.querySelectorAll('[data-responde]'));
  preguntas.forEach(function(b){b.addEventListener('click',function(){
    preguntas.forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});
    document.getElementById('responde').textContent=b.dataset.responde;document.getElementById('de-donde').textContent=b.dataset.fuente;
  });});

  /* 5 · El reparto. */
  var bote=document.getElementById('bote'),euros=function(n){return n.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';};
  function reparte(){var v=Number(bote.value);document.getElementById('bote-val').textContent=euros(v);document.getElementById('para-guia').textContent=euros(v*.7);document.getElementById('para-empresa').textContent=euros(v*.3);bote.setAttribute('aria-valuetext',euros(v));}
  bote.addEventListener('input',reparte);
  suma();reparte();

  /* Los cuatro mensajes: el texto es el que escribe la app (lo compara `web-mensajes-de-verdad.test.js`). */
  var cuando=Array.from(document.querySelectorAll('[data-mensaje]'));
  cuando.forEach(function(b){b.addEventListener('click',function(){
    cuando.forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});
    document.getElementById('mensaje').textContent=b.dataset.mensaje;document.getElementById('mensaje-para').textContent=b.dataset.para;
  });});

  /* Los enlaces de antes a una parte de la web siguen llegando: #asistente ahora es una parada. */
  function porEnlace(){
    var n=paradas.findIndex(function(p){return '#'+p.id===location.hash;});
    if(n>=0){abre(n);hero.scrollIntoView();}
  }
  window.addEventListener('hashchange',porEnlace);porEnlace();

  /* El botón de la cuota va con el plan que toca. Se mira lo que ha pintado la tarifa común en
     vez de repetir aquí sus cuentas: así no puede decir un plan distinto. */
  var plan=document.getElementById('calc-plan'),prueba=document.getElementById('prueba');
  function boton(){
    var n=plan.textContent,gratis=n==='Esencial';
    prueba.textContent=gratis?'Empezar gratis':'Probar '+n+' un mes gratis';
    prueba.href=gratis?'entrar/?modo=alta':'mailto:hola@audutor.com?subject='+encodeURIComponent('Quiero probar '+n);
  }
  new MutationObserver(boton).observe(plan,{childList:true,characterData:true,subtree:true});boton();

  var menu=document.querySelector('.menu');
  menu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){menu.open=false;});});
  document.addEventListener('pointerdown',function(e){if(menu.open&&!menu.contains(e.target))menu.open=false;});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}});
})();
