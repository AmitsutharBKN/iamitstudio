/* Blood Sugar Converter – minimal vanilla JS (conversion maths only).
   Works for every [data-gm] block on the page.
   Units: mg = mg/dL, mmol = mmol/L */
(function () {
  var FACTOR = 18; // 1 mmol/L = 18 mg/dL (meter manual convention)
  var LEVELS = ['blue', 'green', 'orange', 'pink', 'red'];
  var NAMES = { blue: 'Blue · Low', green: 'Green · Normal', orange: 'Orange · Middle', pink: 'Pink · Elevated', red: 'Red · High' };
  var UNIT_LABEL = { mg: 'mg/dL', mmol: 'mmol/L' };

  // upper bound of each level (last level runs to the max) – from the meter manual
  var LIMITS = {
    before: { mg: [79, 109, 129, 159], mmol: [4.3, 6.0, 7.1, 8.8] },
    after:  { mg: [79, 139, 179, 219], mmol: [4.3, 7.7, 9.9, 12.1] }
  };
  var RANGES = {
    before: { mg: ['20 – 79', '80 – 109', '110 – 129', '130 – 159', '160 – 600'], mmol: ['1.1 – 4.3', '4.4 – 6.0', '6.1 – 7.1', '7.2 – 8.8', '8.9 – 33.3'] },
    after:  { mg: ['20 – 79', '80 – 139', '140 – 179', '180 – 219', '220 – 600'], mmol: ['1.1 – 4.3', '4.4 – 7.7', '7.8 – 9.9', '10.0 – 12.1', '12.2 – 33.3'] }
  };
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function round1(n) { return Math.round(n * 10) / 10; }

  function init(root) {
    var q = function (s) { return root.querySelector(s); };
    var input = q('[data-gm-value]');
    var out = q('[data-gm-out]'), outUnit = q('[data-gm-out-unit]'), levelEl = q('[data-gm-level]'),
        rangeEl = q('[data-gm-range]'), inUnit = q('[data-gm-input-unit]'),
        sValue = q('[data-gm-screen-value]'), sUnit = q('[data-gm-screen-unit]'), sDate = q('[data-gm-date]');

    var d = new Date();
    if (sDate) sDate.textContent = pad(d.getDate()) + '.' + MONTHS[d.getMonth()] + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());

    var lastUnit = 'mg', exactMg = NaN;

    function checked(name) { var el = root.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
    function toMg(v, unit) { return unit === 'mg' ? v : v * FACTOR; }
    function fromMg(mg, unit) { return unit === 'mg' ? Math.round(mg) : round1(mg / FACTOR); }

    function blank(screen, level, range) {
      root.setAttribute('data-level', 'none');
      root.classList.remove('is-flash');
      sValue.textContent = screen;
      levelEl.textContent = level;
      rangeEl.textContent = range || '';
    }

    function update() {
      var unit = checked('gm-unit') || 'mg';
      var meal = checked('gm-meal') || 'before';

      // switching unit: convert the typed number so the reading stays the same
      if (unit !== lastUnit && input.value !== '' && !isNaN(exactMg)) input.value = fromMg(exactMg, unit);
      lastUnit = unit;

      var other = unit === 'mg' ? 'mmol' : 'mg';
      inUnit.textContent = UNIT_LABEL[unit];
      sUnit.textContent = UNIT_LABEL[unit];
      outUnit.textContent = UNIT_LABEL[other];
      root.setAttribute('data-meal', meal);

      var v = parseFloat(input.value);
      if (isNaN(v) || v <= 0) {
        out.textContent = '–';
        blank('---', 'Enter a value');
        return;
      }

      var mg = toMg(v, unit);
      out.textContent = unit === 'mg' ? round1(v / FACTOR).toFixed(1) : String(Math.round(v * FACTOR));

      // meter display range: 20–600 mg/dL
      if (mg < 20 || mg > 600) {
        blank(mg < 20 ? 'Lo' : 'Hi',
          mg < 20 ? 'Below meter range (20 mg/dL)' : 'Above meter range (600 mg/dL)',
          'Meter range 20 – 600 mg/dL (1.1 – 33.3 mmol/L)');
        return;
      }

      var cmp = unit === 'mg' ? Math.round(v) : round1(v);
      var lim = LIMITS[meal][unit], i = 0;
      while (i < lim.length && cmp > lim[i]) i++;
      var level = LEVELS[i];

      root.setAttribute('data-level', level);
      root.classList.toggle('is-flash', mg < 50);
      sValue.textContent = unit === 'mg' ? String(Math.round(v)) : round1(v).toFixed(1);
      levelEl.textContent = NAMES[level];
      rangeEl.textContent = (meal === 'before' ? 'Before' : 'After') + '-meal range ' +
        RANGES[meal].mg[i] + ' mg/dL (' + RANGES[meal].mmol[i] + ' mmol/L)';
    }

    function readTyped() {
      var raw = parseFloat(input.value);
      exactMg = isNaN(raw) ? NaN : toMg(raw, lastUnit);
    }
    input.addEventListener('input', readTyped);
    root.addEventListener('input', update);
    root.addEventListener('change', update);
    var form = q('form');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); });
    readTyped();
    update();
  }

  var blocks = document.querySelectorAll('[data-gm]');
  for (var i = 0; i < blocks.length; i++) init(blocks[i]);
})();
