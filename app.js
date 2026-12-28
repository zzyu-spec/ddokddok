(function () {
  'use strict';

  var INK = {
    '사자성어': 'lilac', '속담': 'peach', '지리': 'mint', '과학': 'sky', '단위': 'butter',
    '역사': 'peach', '맞춤법': 'lilac', '신체': 'rose', '경제': 'butter', '스포츠': 'rose', '문화': 'rose', '인물': 'peach'
  };
  var ORDER = ['사자성어', '속담', '지리', '과학', '단위'];
  var DOW = ['일', '월', '화', '수', '목', '금', '토'];
  var LOGO = '<svg viewBox="0 0 160 160" aria-hidden="true"><rect width="160" height="160" rx="36" fill="#1F2A44"/><circle cx="58" cy="80" r="20" fill="#FFFFFF"/><circle cx="104" cy="80" r="20" fill="#8FB4FF"/></svg>';

  function ink(field) { return 'var(--i-' + (INK[field] || 'sky') + ')'; }
  function toDate(s) { var p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function key(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function full(s) { var d = toDate(s); return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + DOW[d.getDay()] + '요일'; }

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k === 'style') n.setAttribute('style', v);
      else if (k === 'onclick') n.addEventListener('click', v);
      else n.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function getJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function fieldTag(f) {
    return el('span', { class: 'field', style: 'color:' + ink(f) }, [el('span', { class: 'dot', style: 'background:' + ink(f) }), el('span', { text: f })]);
  }
  function brand(text, tag) { return el(tag || 'h1', { class: 'brand' }, [el('span', { html: LOGO, style: 'display:inline-flex' }), el('span', { text: text })]); }

  function row(it) {
    var d = toDate(it.date);
    return el('a', { class: 'row', href: './?d=' + it.date }, [
      el('span', { class: 'd' }, [el('b', { text: String(d.getDate()) }), el('span', { text: DOW[d.getDay()] })]),
      el('span', { class: 't' }, [
        fieldTag(it.field),
        el('span', { class: 'l q' }, [el('span', { class: 'k', 'aria-hidden': 'true', text: 'Q.' }), el('span', { text: it.q })]),
        el('span', { class: 'l a' }, [el('span', { class: 'k', 'aria-hidden': 'true', text: 'A.' }), el('span', { text: it.a })])
      ])
    ]);
  }

  function related(rel) {
    if (!rel) return null;
    var body = null;
    if (rel.rows && rel.columns) {
      body = el('table', { class: 'tbl' }, [
        el('thead', null, [el('tr', null, rel.columns.map(function (c) { return el('th', { scope: 'col', text: c }); }))]),
        el('tbody', null, rel.rows.map(function (r) {
          return el('tr', null, r.map(function (c, i) { return i === 0 ? el('th', { scope: 'row', text: c }) : el('td', { text: c }); }));
        }))
      ]);
    } else if (rel.items) {
      body = el('ul', { class: 'terms' }, rel.items.map(function (it) {
        return el('li', null, [el('strong', { text: it.term }), el('span', { text: it.desc })]);
      }));
    }
    return el('section', { class: 'sec' }, [el('h2', { text: '관련 상식' }), rel.title ? el('p', { class: 'sub', text: rel.title }) : null, body]);
  }

  function week(list, sel, go) {
    var have = {}; list.forEach(function (x) { have[x.date] = x; });
    var s = toDate(sel); var start = new Date(s); start.setDate(s.getDate() - s.getDay());
    var end = new Date(start); end.setDate(start.getDate() + 7);
    var sKey = key(start), eKey = key(end);
    var before = list.filter(function (x) { return x.date < sKey; })[0];
    var afterList = list.filter(function (x) { return x.date >= eKey; });
    var after = afterList[afterList.length - 1];
    var prev = before ? function () { go(before.date, true); } : null;
    var next = after ? function () { go(after.date, true); } : null;
    var cells = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      var k = key(d), it = have[k], on = k === sel;
      cells.push(el('button', {
        type: 'button', disabled: !it, 'aria-current': on ? 'date' : null,
        'aria-label': (d.getMonth() + 1) + '월 ' + d.getDate() + '일',
        onclick: it && !on ? (function (k2) { return function () { go(k2, true); }; })(k) : null
      }, [
        el('span', { class: 'w', text: DOW[i] }),
        el('span', { class: 'n', text: String(d.getDate()) }),
        el('span', { class: 'p', style: 'background:' + (it && !on ? ink(it.field) : 'transparent') })
      ]));
    }
    var strip = el('div', { class: 'week' }, cells);
    var x0 = null, y0 = null;
    strip.addEventListener('touchstart', function (ev) { var t = ev.touches[0]; x0 = t.clientX; y0 = t.clientY; }, { passive: true });
    strip.addEventListener('touchend', function (ev) {
      if (x0 === null) return;
      var t = ev.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx > 0 && prev) prev(); else if (dx < 0 && next) next();
    });
    return el('div', { class: 'weekbar' }, [
      el('button', { type: 'button', class: 'wk', 'aria-label': '지난 주', disabled: !prev, onclick: prev, text: '‹' }),
      strip,
      el('button', { type: 'button', class: 'wk', 'aria-label': '다음 주', disabled: !next, onclick: next, text: '›' })
    ]);
  }

  function renderDay(app, list, e, go) {
    var asc = list.slice().reverse().map(function (x) { return x.date; });
    var i = asc.indexOf(e.date);
    var older = i > 0 ? asc[i - 1] : null, newer = i < asc.length - 1 ? asc[i + 1] : null;
    document.title = '똑똑';
    var navBtn = function (k, label, cls) {
      return k ? el('a', { class: cls, href: './?d=' + k, onclick: function (ev) { ev.preventDefault(); go(k, true); }, text: label })
               : el('span', { class: cls, text: label });
    };
    var nodes = [
      el('header', { class: 'top' }, [brand('똑똑', 'div'), el('span', { class: 'date', text: full(e.date) })]),
      week(list, e.date, go),
      el('div', { class: 'day' }, [
        el('article', { class: 'card' }, [
          el('div', { class: 'meta' }, [fieldTag(e.field), el('span', { class: 'no', text: 'No. ' + String(i + 1).padStart(3, '0') })]),
          el('div', { class: 'qa q' }, [el('span', { class: 'k', 'aria-hidden': 'true', text: 'Q.' }), el('h1', { text: e.q })]),
          (e.hanja && e.hanja.length) ? el('ul', { class: 'hanja', 'aria-label': '한자 풀이' }, e.hanja.map(function (h) {
            return el('li', null, [el('span', { class: 'c', lang: 'ko-Hani', text: h.char }), el('span', { class: 'r', text: h.read })]);
          })) : null,
          el('div', { class: 'qa a' }, [
            el('span', { class: 'k', 'aria-hidden': 'true', text: 'A.' }),
            el('span', { class: 'v', text: e.a }),
            e.summary ? el('span', { class: 's', text: e.summary }) : null
          ])
        ]),
        (e.background && e.background.length) ? el('section', { class: 'sec' }, [el('h2', { text: '배경' })].concat(e.background.map(function (t) { return el('p', { text: t }); }))) : null,
        (e.examples && e.examples.length) ? el('section', { class: 'sec' }, [el('h2', { text: '예문' }), el('ul', { class: 'ex' }, e.examples.map(function (t) { return el('li', { text: t }); }))]) : null,
        e.remember ? el('section', { class: 'sec' }, [el('h2', { text: '기억할 점' }), el('p', { class: 'memo', text: e.remember })]) : null,
        related(e.related)
      ]),
      el('nav', { class: 'nav', 'aria-label': '상식 이동' }, [
        navBtn(older, '‹ 이전 상식', ''),
        el('a', { class: 'mid', href: 'archive.html', text: '지난 상식' }),
        navBtn(newer, '다음 상식 ›', 'r')
      ])
    ];
    app.replaceChildren.apply(app, nodes.filter(Boolean));
  }

  function renderArchive(app, list, f) {
    var fields = ORDER.filter(function (x) { return list.some(function (it) { return it.field === x; }); });
    list.forEach(function (it) { if (fields.indexOf(it.field) < 0) fields.push(it.field); });
    var shown = f === '전체' ? list : list.filter(function (it) { return it.field === f; });
    var kids = [
      el('header', { class: 'top' }, [brand('지난 상식'), el('a', { class: 'link', href: './', text: '오늘의 상식' })]),
      el('div', { class: 'chips' }, ['전체'].concat(fields).map(function (t) {
        return el('button', { type: 'button', 'aria-pressed': t === f ? 'true' : 'false', text: t, onclick: function () { renderArchive(app, list, t); } });
      }))
    ];
    var groups = {}, order = [];
    shown.forEach(function (it) {
      var d = toDate(it.date), k = d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월';
      if (!groups[k]) { groups[k] = []; order.push(k); }
      groups[k].push(it);
    });
    order.forEach(function (k) {
      kids.push(el('h2', { class: 'month', text: k + ' · ' + groups[k].length + '건' }));
      kids.push(el('div', { class: 'list' }, groups[k].map(row)));
    });
    if (!shown.length) kids.push(el('p', { class: 'empty', text: '등록된 상식 없음' }));
    app.replaceChildren.apply(app, kids);
  }

  function fail(app) { app.replaceChildren(el('p', { class: 'empty', text: '불러오기 실패' })); }

  var app = document.getElementById('app');
  var page = document.body.getAttribute('data-page');
  getJSON('data/index.json').then(function (list) {
    list.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (page === 'archive' || !list.length) return renderArchive(app, list, '전체');
    var cache = {};
    function go(date, push) {
      var load = cache[date] ? Promise.resolve(cache[date]) : getJSON('data/' + date + '.json').then(function (e) { cache[date] = e; return e; });
      return load.then(function (e) {
        renderDay(app, list, e, go);
        if (push) { history.pushState({ d: date }, '', date === list[0].date ? './' : './?d=' + date); window.scrollTo(0, 0); }
      }).catch(function () { fail(app); });
    }
    window.addEventListener('popstate', function () {
      var d = new URLSearchParams(location.search).get('d');
      go(list.some(function (x) { return x.date === d; }) ? d : list[0].date, false);
    });
    var want = new URLSearchParams(location.search).get('d');
    return go(list.some(function (x) { return x.date === want; }) ? want : list[0].date, false);
  }).catch(function () { fail(app); });
})();
