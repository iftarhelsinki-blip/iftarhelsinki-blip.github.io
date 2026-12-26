(function(){
  var d=document;
  // ortaya çıkış
  var els=[].slice.call(d.querySelectorAll('.act,.ticket,.note'));
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){var i=els.indexOf(e.target);e.target.style.transitionDelay=((i%5)*70)+'ms';e.target.classList.add('in');io.unobserve(e.target);}
    });},{threshold:.15});
    els.forEach(function(el){io.observe(el);});
  }else{els.forEach(function(el){el.classList.add('in');});}
  // WhatsApp paylaşımı: mevcut sayfa adresiyle
  var sh=d.getElementById('share');
  if(sh){
    var url=location.href.split('#')[0];
    var text=sh.getAttribute('data-text')+' '+url;
    sh.href='https://wa.me/?text='+encodeURIComponent(text);
    sh.addEventListener('click',function(ev){
      if(navigator.share&&/Mobi|Android/i.test(navigator.userAgent)){
        ev.preventDefault();
        navigator.share({title:d.title,text:sh.getAttribute('data-text'),url:url}).catch(function(){});
      }
    });
  }
  // bağlantıyı kopyala
  var cp=d.getElementById('copy');
  if(cp){
    var toast=d.createElement('div');toast.className='toast';toast.setAttribute('role','status');d.body.appendChild(toast);
    cp.addEventListener('click',function(ev){
      ev.preventDefault();
      var url=location.href.split('#')[0].replace(/kutsu\.html$/,'kutsu.html');
      var done=function(){toast.textContent=cp.getAttribute('data-ok');toast.classList.add('on');setTimeout(function(){toast.classList.remove('on');},2200);};
      if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(url).then(done,done);}
      else{var t=d.createElement('textarea');t.value=url;t.style.position='fixed';t.style.opacity='0';d.body.appendChild(t);t.select();try{d.execCommand('copy');}catch(e){}d.body.removeChild(t);done();}
    });
  }
})();
