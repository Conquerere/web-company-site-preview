(function(){
  var el = document.querySelector('.scheme-bar a[aria-current="page"]');
  if (el) el.scrollIntoView({inline:"center", block:"nearest", behavior:"instant"});
})();
