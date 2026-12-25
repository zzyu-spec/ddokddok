(function () {
  'use strict';

  var ICONS = {
    book: 'M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z',
    globe: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z',
    flask: 'M9 3h6M10 3v6L5 18a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3L14 9V3',
    pencil: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
    talk: 'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4 3v-3H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
    heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
    ruler: 'M3 15L15 3l6 6L9 21zM7 11l2 2M10 8l2 2M13 5l2 2',
    coin: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM14.5 9.5c-.4-.9-1.4-1.5-2.5-1.5c-1.4 0-2.5.8-2.5 2s1.1 1.6 2.5 2s2.5.8 2.5 2s-1.1 2-2.5 2c-1.1 0-2.1-.6-2.5-1.5M12 6.5v1.5M12 16v1.5',
    medal: 'M8 3l2.5 6M16 3l-2.5 6M12 9a6 6 0 1 0 0 12a6 6 0 1 0 0-12z'
  };
  var FIELDS = {
    '역사': ['peach', 'book'], '지리': ['mint', 'globe'], '과학': ['sky', 'flask'], '맞춤법': ['lilac', 'pencil'],
    '속담': ['peach', 'talk'], '사자성어': ['lilac', 'talk'], '신체': ['rose', 'heart'], '단위': ['butter', 'ruler'],
    '경제': ['butter', 'coin'], '스포츠': ['rose', 'medal'], '문화': ['rose', 'book'], '인물': ['peach', 'book']
  };
  var DOW = ['일', '월', '화', '수', '목', '금', '토'];

  function look(field) {
    var f = FIELDS[field] || ['mint', 'book'];
    return { tint: 'var(--t-' + f[0] + ')', ink: 'var(--i-' + f[0] + ')', icon: ICONS[f[1]] };
  }
  function parts(date) {
    var p = date.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]);
    return { y: p[0], m: p[1], d: p[2], dow: DOW[d.getDay()] };
  }
  function longDate(date) { var p = parts(date); return p.m + '월 ' + p.d + '일 ' + p.dow + '요일'; }

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'style') n.setAttribute('style', attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function svgIcon(d, color) {
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d); p.setAttribute('fill', 'none'); p.setAttribute('stroke-width', '1.9');
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
    p.setAttribute('style', 'stroke:' + color);
    s.appendChild(p);
    return s;
  }
  function getJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }

  function row(item) {
    var p = parts(item.date), lk = look(item.field);
    return el('a', { class: 'row', href: './?d=' + item.date }, [
      el('span', { class: 'd' }, [el('b', { text: String(p.d) }), el('span', { text: p.dow })]),
      el('span', { class: 't' }, [
        el('span', { class: 'f', text: item.field, style: 'color:' + lk.ink }),
        el('span', { class: 'q', text: item.q }),
        el('span', { class: 'an', text: item.a })
      ])
    ]);
  }

  function related(rel) {
    if (!rel) return null;
    var body;
    if (rel.rows) {
      var w = rel.columns.length === 2 ? ['40%', '60%'] : ['30%', '35%', '35%'];
      var head = el('tr', null, rel.columns.map(function (c, i) { return el('th', { scope: 'col', style: 'width:' + (w[i] || 'auto'), text: c }); }));
      var rows = rel.rows.map(function (r) {
        return el('tr', null, r.map(function (c, i) { return i === 0 ? el('th', { scope: 'row', text: c }) : el('td', { text: c }); }));
      });
      body = el('table', { class: 'tbl' }, [el('thead', null, [head]), el('tbody', null, rows)]);
    } else if (rel.items) {
      body = el('ul', { class: 'terms' }, rel.items.map(function (it) {
        return el('li', null, [el('strong', { text: it.term }), el('span', { text: it.desc })]);
      }));
    }
    return el('section', { class: 'box' }, [
      el('h2', { class: 'label', text: '관련 상식' }),
      rel.title ? el('p', { class: 'sub', text: rel.title }) : null,
      body
    ]);
  }

  function renderDay(app, list, e) {
    var latest = list[0] && list[0].date === e.date;
    var lk = look(e.field);
    document.title = (latest ? '오늘의 상식' : '지난 상식') + ' · ' + e.q;
    var chip = el('span', { class: 'chip', style: 'background:' + lk.tint + ';color:' + lk.ink }, [svgIcon(lk.icon, lk.ink), el('span', { text: e.field })]);
    var bg = el('section', { class: 'box' }, [el('h2', { class: 'label', text: '배경' })].concat((e.background || []).map(function (t) { return el('p', { text: t }); })));
    var ex = (e.examples && e.examples.length) ? el('section', { class: 'box' }, [
      el('h2', { class: 'label', text: '예문' }),
      el('ul', { class: 'examples' }, e.examples.map(function (t) { return el('li', { text: t }); }))]) : null;
    var memo = e.remember ? el('section', { class: 'box memo', style: 'background:' + lk.tint }, [
      el('h2', { class: 'label', text: '기억할 점', style: 'color:' + lk.ink }), el('p', { text: e.remember })]) : null;
    var others = list.filter(function (x) { return x.date !== e.date; }).slice(0, 6);
    var nodes = [
      el('header', { class: 'top' }, [
        el('div', { class: 'top-title' }, [
          latest ? el('strong', { text: '오늘의 상식' }) : el('a', { href: './' }, [el('strong', { text: '오늘의 상식' })]),
          el('span', { text: longDate(e.date) })
        ]),
        el('a', { class: 'pill', href: 'archive.html', text: '지난 상식' })
      ]),
      el('section', { class: 'hero' }, [chip, el('h1', { text: e.q })]),
      el('div', { class: 'answer' }, [
        el('span', { class: 'label', text: '정답' }),
        el('span', { class: e.a.length > 10 ? 'a long' : 'a', text: e.a }),
        e.summary ? el('span', { class: 's', text: e.summary }) : null
      ]),
      bg, ex, memo, related(e.related),
      others.length ? el('div', { class: 'sec-head' }, [el('h2', { text: '지난 상식' }), el('a', { href: 'archive.html', text: '전체 보기' })]) : null,
      others.length ? el('div', { class: 'list' }, others.map(row)) : null
    ].filter(Boolean);
    app.replaceChildren.apply(app, nodes);
    window.scrollTo(0, 0);
  }

  function renderArchive(app, list) {
    var kids = [el('header', { class: 'top' }, [
      el('div', { class: 'top-title' }, [el('strong', { text: '지난 상식' }), el('span', { text: '전체 ' + list.length + '개' })]),
      el('a', { class: 'pill', href: './', text: '오늘의 상식' })
    ])];
    var groups = {};
    var order = [];
    list.forEach(function (it) {
      var p = parts(it.date), k = p.y + '년 ' + p.m + '월';
      if (!groups[k]) { groups[k] = []; order.push(k); }
      groups[k].push(it);
    });
    order.forEach(function (k) {
      kids.push(el('h2', { class: 'month', text: k }));
      kids.push(el('div', { class: 'list' }, groups[k].map(row)));
    });
    if (!list.length) kids.push(el('p', { class: 'empty', text: '등록된 상식 없음' }));
    app.replaceChildren.apply(app, kids);
  }

  function fail(app) { app.replaceChildren(el('p', { class: 'empty', text: '불러오기 실패' })); }

  var app = document.getElementById('app');
  var page = document.body.getAttribute('data-page');
  getJSON('data/index.json').then(function (list) {
    list.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    if (page === 'archive') return renderArchive(app, list);
    var want = new URLSearchParams(location.search).get('d');
    var pick = list.filter(function (x) { return x.date === want; })[0] || list[0];
    if (!pick) return renderArchive(app, list);
    return getJSON('data/' + pick.date + '.json').then(function (e) { renderDay(app, list, e); });
  }).catch(function () { fail(app); });
})();
