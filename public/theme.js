(function () {
  var t = 'light';
  try {
    var v = localStorage.getItem('theme');
    if (v === 'light' || v === 'dark') t = v;
  } catch (e) {}
  document.documentElement.setAttribute('data-theme', t);
})();
