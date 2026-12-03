/* OptiDocu 체험 사이트 — 진행 엔진 · 장면 · 스포트라이트
   한 단추([다음])로 넘기는 설명 화면. 단계 안에서는 밝은 구멍만 바로 옮기고,
   단계가 바뀔 때만 화면을 서서히 밝혔다가 다시 어둡게 한다. */
(() => {
  'use strict';

  const D = window.EXP_DATA;
  const B = document.body;
  const L = B.dataset.layout === 'pc' ? 'pc' : 'm';
  const CAN = L === 'pc' ? { w: 1200, h: 580 } : { w: 360, h: 470 };
  const MH = { min: 470, max: 600 };   // 모바일 캔버스 높이(논리 px) — 화면 키에 맞춰 늘인다
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rm = () => mq.matches;
  const ms = (n) => (rm() ? Math.min(n, 80) : n);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra}>${d}</svg>`;
  const ICO = {
    mail: svg('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.6 7 8.4 6.4L20.4 7"/>'),
    sheet: svg('<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M4 9h16M4 14.5h16M10 9v11.5"/>'),
    doc: svg('<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z"/><path d="M14 3.5V8h4M9.5 12.5h6M9.5 16h6"/>'),
    clip: svg('<path d="M19 11.5 12.2 18.3a4 4 0 0 1-5.7-5.7l6.9-6.9a2.7 2.7 0 0 1 3.8 3.8l-6.8 6.8a1.3 1.3 0 0 1-1.9-1.9l6.2-6.2"/>'),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    warn: svg('<path d="M12 4 21 19.5H3z"/><path d="M12 10v4.5M12 17v.3"/>'),
    user: svg('<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.6-3.6 3.4-5.5 7-5.5s6.4 1.9 7 5.5"/>'),
    chat: svg('<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5V16.5a2 2 0 0 1-2-2z"/>'),
    next: svg('<path d="M5 12h13M12.5 6.5 18 12l-5.5 5.5"/>'),
    back: svg('<path d="M19 12H6M11.5 6.5 6 12l5.5 5.5"/>'),
    spark: svg('<path d="M12 3.5l1.8 4.9 4.7 1.6-4.7 1.7L12 16.5l-1.8-4.8L5.5 10l4.7-1.6zM18.5 15.5l.8 2.1 2.2.8-2.2.8-.8 2.3-.8-2.3-2.2-.8 2.2-.8z"/>'),
    send: svg('<path d="M4 12 20 4.5 15.5 20l-3.3-6.2z"/><path d="m12.2 13.8 7.8-9.3"/>'),
    search: svg('<circle cx="11" cy="11" r="6"/><path d="m15.5 15.5 4.5 4.5"/>'),
    building: svg('<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M10.5 20.5v-4h3v4"/>'),
    reply: svg('<path d="M9.5 6.5 4 12l5.5 5.5"/><path d="M4.5 12H14a6 6 0 0 1 6 6v.5"/>'),
    again: svg('<path d="M5 12a7 7 0 1 0 2.2-5.1"/><path d="M4.5 4.5v4h4"/>'),
    stamp: svg('<circle cx="12" cy="12" r="8.5"/><path d="m8 12.3 2.8 2.8L16.2 9.6"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/>'),
    cart: svg('<path d="M4 5h2.5l2 10.5h9l1.8-7.5H8"/><circle cx="10" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/>'),
    shield: svg('<path d="M12 3.5 19 6v5.5c0 4.3-2.9 7.5-7 9-4.1-1.5-7-4.7-7-9V6z"/><path d="m9 12 2.2 2.2 4-4.2"/>')
  };

  /* 단계 이름 · 한 줄 설명 — 발표 덱 · 영상과 같은 표 */
  const STAGES = [
    { k: 'A1', n: '접수', line: '고객이 보낸 견적요청(RFQ) 문서 묶음을 받아 정리' },
    { k: 'A2', n: '요구 추출', line: '문서에서 고객의 요구사항을 뽑아 원문 근거와 함께 정리' },
    { k: 'A3', n: '부서 배정', line: '요구사항마다 확인할 부서를 정함' },
    { k: 'A4', n: '부서 회신', line: '각 부서 담당자가 확인하고 답함' },
    { k: 'A5', n: '취합 · 검토', line: '부서 답을 모아 상충 · 누락을 잡고 보고서로' },
    { k: 'B', n: '근거 질의응답', line: '과거 견적 이력과 지금 문서에서 근거를 찾아 답하는 챗봇' },
    { k: '끝', n: '', line: '접수부터 회신까지 한 흐름' }
  ];

  const USERS = { owner: { av: D.owner.av, name: D.owner.name + ' 담당' } };
  D.depts.forEach((d) => { USERS[d.key] = { av: d.av, name: d.name + ' 담당' }; });
  const dept = (key) => D.depts.find((d) => d.key === key);
  const DICO = { qa: ICO.shield, eng: ICO.gear, buy: ICO.cart };

  /* ───────────── 장면 ───────────── */

  const ty = (text) => `<span class="ty" data-text="${esc(text)}"><span class="ty-on"></span><span class="ty-off">${esc(text)}</span></span>`;
  const wait = (label) => `<span class="wait"><i class="spin"></i>${esc(label)}</span>`;
  const took = (sec) => `<span class="took">실측 ${esc(sec)}초</span>`;
  const numMark = (text, num) => esc(text).replace(esc(num), `<strong class="num">${esc(num)}</strong>`);

  const SCENES = [];

  /* 시작 — 밝은 화면 */
  SCENES.push({
    key: 'INTRO', stage: -1, app: false,
    html: () => `
      <div class="hero">
        <p class="kick">OptiDocu 체험</p>
        <h1>견적요청(RFQ) 한 건이 <br>처리되는 흐름</h1>
        <p class="sub">RFQ는 고객이 부품 회사에 <b>만들 수 있는지, 조건이 어떤지</b> 묻는 문서 묶음입니다. 한 건에 답하려면 여러 부서가 문서를 읽고 확인해야 합니다.</p>
        <div class="flow">
          <div class="fn" style="--i:0"><i class="fi">${ICO.building}</i><b>고객</b><small>견적 요청</small></div>
          <div class="fa" style="--i:1"><i></i><em>RFQ 문서 묶음</em></div>
          <div class="fn" style="--i:2"><i class="fi">${ICO.user}</i><b>영업</b><small>접수 · 취합</small></div>
          <div class="fa" style="--i:3"><i></i><em>요구별 확인</em></div>
          <div class="fn grp" style="--i:4"><b>여러 부서</b><span>${D.depts.map((d) => `<u>${esc(d.name)}</u>`).join('')}</span></div>
          <div class="fa" style="--i:5"><i></i><em>부서 답</em></div>
          <div class="fn" style="--i:6"><i class="fi">${ICO.reply}</i><b>고객 회신</b><small>답 한 통</small></div>
        </div>
        <p class="hint">아래 <b>다음</b> 단추 하나로 한 단계씩 넘겨 볼 수 있습니다.</p>
      </div>`,
    steps: [{ t: null }]
  });

  /* A1 접수 */
  SCENES.push({
    key: 'A1', stage: 0, user: 'owner',
    html: () => `
      <div class="a1-left">
        <div class="card a1-mail" id="a1-mail" style="--i:0">
          <div class="mh"><i class="av big">B</i><div class="mh-t"><b>${esc(D.mail.subject)}</b><small>${esc(D.mail.from)} → ${esc(D.owner.name)} 담당</small></div><i class="mico">${ICO.mail}</i></div>
          <div class="mb">${D.mail.lines.map((l, i) => `<p>${i === 0 ? `<span class="key">${esc(l.text)}</span>` : esc(l.text)}</p>`).join('')}</div>
        </div>
        <div class="card a1-att" id="a1-att" style="--i:1">
          <div class="att-h"><i class="clip">${ICO.clip}</i>첨부 1개<span class="att-chip"><i>${ICO.sheet}</i>${esc(D.mail.attach.name)}</span></div>
          <div class="sheet">
            <div class="sh-tab">시트 「${esc(D.mail.attach.sheet)}」</div>
            <div class="sh-grid">
              ${D.mail.attach.head.map((c) => `<span class="sh-c sh-h">${esc(c)}</span>`).join('')}
              ${D.mail.attach.row.map((c, i) => `<span class="sh-c" style="--j:${i}">${esc(c)}</span>`).join('')}
            </div>
          </div>
        </div>
      </div>
      <div class="a1-arrow" aria-hidden="true"><i></i></div>
      <div class="card a1-inbox" id="a1-inbox" style="--i:2">
        <div class="pane-h">RFQ 접수함<span class="badge b-new">접수됨</span></div>
        <div class="ib-empty">새 RFQ를 기다리는 중</div>
        <div class="ib-row"><b>${esc(D.rfq.id)}</b><span>${esc(D.rfq.customer)}</span><span class="cnt">문서 <i id="a1-cnt">0</i>개</span></div>
        <ul class="ib-docs">${D.docs.map((d, i) => `<li style="--j:${i}"><i class="dico">${ICO[d.ico]}</i><b>${esc(d.name)}</b><em>${esc(d.kind)}</em></li>`).join('')}</ul>
      </div>
      ${D.docs.map((d, i) => `<i class="fly" data-n="${i}">${ICO[d.ico]}</i>`).join('')}`,
    measure(node, api) {
      const from = [$('.mico', node), $('.att-chip i', node)];
      $$('.fly', node).forEach((f, i) => {
        const to = $$('.ib-docs .dico', node)[i];
        const a = api.lrect(from[i] || from[0]);
        const b = api.lrect(to);
        f.style.left = b.x + 'px'; f.style.top = b.y + 'px';
        f.style.setProperty('--fx', (a.x - b.x) + 'px');
        f.style.setProperty('--fy', (a.y - b.y) + 'px');
      });
    },
    steps: [
      { t: ['#a1-mail'], side: 'right', h: '고객이 보낸 견적요청 메일', b: '고객이 「첫 출하 전에 시편을 몇 개 검사할 수 있는지」 묻습니다. 이런 요청 한 건이 RFQ입니다.' },
      { t: ['#a1-att'], side: 'right', h: '메일에 딸린 첨부 문서', b: '같은 요청이 첨부 Excel에도 적혀 있습니다. 실제 RFQ는 문서가 더 많고 깁니다.' },
      {
        t: ['#a1-inbox'], side: 'left', h: '한 건으로 묶어 접수', b: '메일과 첨부를 RFQ 한 건으로 묶어 문서 목록으로 정리합니다. 여기서부터 처리가 시작됩니다.',
        fx(ctx) {
          const cnt = $('#a1-cnt', ctx.root);
          const fin = () => { cnt.textContent = String(D.docs.length); };
          if (ctx.instant) return fin();
          ctx.done(fin);
          D.docs.forEach((_, i) => ctx.later(560 + i * 260, () => { cnt.textContent = String(i + 1); bump(cnt); }));
        }
      }
    ]
  });

  /* A2 요구 추출 */
  SCENES.push({
    key: 'A2', stage: 1, user: 'owner',
    html: () => `
      <div class="card a2-src" id="a2-src" style="--i:0">
        <div class="pane-h">고객 문서 원문<small>${D.docs.length}개</small></div>
        <div class="docv">
          <div class="doc-n"><i>${ICO.mail}</i>${esc(D.docs[0].name)}</div>
          <p><span class="ln">${esc(D.mail.subjectLoc)}</span><span class="tx">${esc(D.mail.subject)}</span></p>
          ${D.mail.lines.map((l, i) => `<p><span class="ln">${esc(l.loc)}</span><span class="tx">${i === 0 ? `<mark data-n="1">${esc(l.text)}</mark>` : esc(l.text)}</span></p>`).join('')}
        </div>
        <div class="docv">
          <div class="doc-n"><i>${ICO.sheet}</i>${esc(D.docs[1].name)} · ${esc(D.mail.attach.sheet)}</div>
          <p><span class="ln">${esc(D.mail.attach.cell)}</span><span class="tx"><mark data-n="2">${esc(D.mail.attach.cited)}</mark></span></p>
        </div>
        <i class="scan" aria-hidden="true"></i>
      </div>
      <div class="card a2-tbl" id="a2-tbl" style="--i:1">
        <div class="pane-h">고객 요구<small><i id="a2-cnt">0</i>건</small><span class="ph-r">${wait('요구 추출 중')}${took(D.took.a2)}</span></div>
        <div class="req" id="a2-req">
          <div class="rq-h"><code>${esc(D.req.id)}</code>${D.req.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
          <p class="rq-t">${ty(D.req.text)}</p>
        </div>
        <div class="ev" id="a2-ev">
          <div class="ev-h">원문 근거 ${D.req.quotes.length}건</div>
          ${D.req.quotes.map((q, i) => `<blockquote style="--j:${i}"><span class="evn">${i + 1}</span><q>${esc(q.text)}</q><cite>${esc(q.loc)}</cite></blockquote>`).join('')}
        </div>
      </div>`,
    steps: [
      { t: ['#a2-src'], side: 'right', h: '원문을 읽는 일', b: '사람이 하면 문서를 처음부터 끝까지 읽으며 고객이 무엇을 요구하는지 찾아야 합니다.' },
      {
        t: ['#a2-tbl'], side: 'left', h: '요구사항만 뽑아 정리', b: 'AI가 문서에서 고객의 요구사항을 뽑아 번호를 붙여 표로 정리합니다.',
        fx(ctx) {
          const cnt = $('#a2-cnt', ctx.root);
          const fin = () => { ctx.root.classList.add('got'); cnt.textContent = '1'; typeDone($('.rq-t .ty', ctx.root)); };
          if (ctx.instant) return fin();
          ctx.done(fin);
          ctx.later(1250, () => { ctx.root.classList.add('got'); cnt.textContent = '1'; bump(cnt); typeRun(ctx, $('.rq-t .ty', ctx.root), 55, 120); });
        }
      },
      { t: ['#a2-ev', '#a2-src'], side: 'left', h: '요구마다 원문 근거', b: '각 요구가 원문의 어느 문장에서 나왔는지 함께 붙습니다. 사람이 바로 대조해 확인할 수 있습니다.' }
    ]
  });

  /* A3 부서 배정 */
  const hit = D.depts.filter((d) => d.role);
  SCENES.push({
    key: 'A3', stage: 2, user: 'owner',
    html: () => `
      <div class="card a3-tray" id="a3-tray" style="--i:0">
        <div class="pane-h">배정할 요구<small>1건</small><span class="ph-r">${wait('부서 배정 제안 중')}${took(D.took.a3)}</span></div>
        <div class="rcard" id="a3-card"><code>${esc(D.req.id)}</code><p>${esc(D.req.text)}</p></div>
        <div class="a3-basis">${ICO.spark}<b>제안 근거 ${D.route.basisCount}건</b><span>${esc(D.route.basis)} · 과거 사례 ${D.route.cases.map(esc).join(' · ')}</span></div>
      </div>
      <div class="a3-depts" id="a3-depts">
        ${D.depts.map((d, i) => `
          <div class="card dept ${d.role ? 'hit' : 'miss'}" data-d="${d.key}" style="--i:${i + 1}">
            <div class="dh"><i>${DICO[d.key] || ICO.user}</i><b>${esc(d.name)}</b><small>${esc(d.code)}</small></div>
            <div class="slot">${d.role ? `
              <div class="fcard" style="--j:${i}"><code>${esc(D.req.id)}</code><span>${esc(D.req.short)}</span>
                <span class="role"><em class="r-a">제안</em><em class="r-b">${esc(d.role)}</em></span><i class="stamp">${ICO.stamp}</i></div>` : `<span class="none"><b>${esc(d.cond)}</b>${esc(d.condNote)}</span>`}
            </div>
          </div>`).join('')}
      </div>`,
    measure(node, api) {
      const a = api.lrect($('#a3-card', node));
      $$('.fcard', node).forEach((f) => {
        const b = api.lrect(f);
        f.style.setProperty('--fx', (a.x + a.w / 2 - (b.x + b.w / 2)) + 'px');
        f.style.setProperty('--fy', (a.y + a.h / 2 - (b.y + b.h / 2)) + 'px');
      });
    },
    steps: [
      { t: ['#a3-tray'], side: 'bottom', h: '누가 확인할 요구인가', b: '요구마다 답할 수 있는 부서가 다릅니다. 확인할 부서를 정해야 합니다.' },
      {
        t: ['#a3-depts'], side: 'top', h: 'AI가 부서를 제안', b: `사내 규칙과 과거 사례를 근거로 관련 부서를 제안합니다. 이 요구는 ${hit.map((d) => d.name).join('과 ')}로 갑니다.`,
        fx(ctx) {
          const fin = () => { ctx.root.classList.add('sent'); };
          if (ctx.instant) return fin();
          ctx.done(fin);
          ctx.later(1300, fin);
        }
      },
      { t: ['#a3-depts'], side: 'top', h: '담당자가 확정', b: `${D.owner.name} 담당자가 제안을 확인하고 확정합니다. ${hit.map((d) => `${d.name}이 ${d.role}`).join(', ')} 부서입니다.` }
    ]
  });

  /* A4 부서 회신 */
  const qa = dept('qa'), eng = dept('eng');
  const draftRows = (rows) => `<ul class="dr">${rows.map((r, i) => `<li style="--j:${i}"><span class="tag">${esc(r.tag)}</span><span class="dr-t">${esc(r.text)}</span></li>`).join('')}</ul>`;
  SCENES.push({
    key: 'A4', stage: 3, user: 'owner',
    html: () => `
      <div class="a4-left">
        <div class="card a4-q" id="a4-q" style="--i:0">
          <div class="pane-h"><span class="who"><em class="wh-a"><b>${esc(qa.name)}</b> 부서에 온 질문</em><em class="wh-b"><b>${esc(eng.name)}</b> 부서에 온 질문</em></span></div>
          <p><code>${esc(D.question.id)}</code>${esc(D.question.text)}</p>
        </div>
        <div class="a4-stat" id="a4-stat" style="--i:2">
          <span class="stat-h">부서 회신</span>
          <span class="pill" data-d="qa"><b>${esc(qa.name)}</b><i class="p-a">대기</i><i class="p-b">${ICO.check}제출</i></span>
          <span class="pill" data-d="eng"><b>${esc(eng.name)}</b><i class="p-a">대기</i><i class="p-b">${ICO.check}제출</i></span>
        </div>
      </div>
      <div class="a4-right" id="a4-right" style="--i:1">
        <div class="card a4-ans a4-qa">
          <div class="pane-h">${esc(qa.name)} 회신<span class="ph-r">${wait('근거 찾는 중')}${took(D.took.a4qa)}<span class="badge b-sent">제출됨</span></span></div>
          <div class="dr-h">${ICO.spark}<b>AI 초안</b><span>문장 ${D.replies.qa.counts.statements}개 · 확인 필요 ${D.replies.qa.counts.open}건 · 근거 자료 ${D.replies.qa.counts.sources}건</span></div>
          ${draftRows(D.replies.qa.draft)}
          <div class="an-h">${ICO.user}<b>담당자 답</b><span>근거 ${D.replies.qa.picked}건 선택</span></div>
          <p class="draft">${ty(D.replies.qa.answer)}</p>
          <div class="btnrow"><span class="btn">회신 제출</span></div>
        </div>
        <div class="card a4-ans a4-eng">
          <div class="pane-h">${esc(eng.name)} 회신<span class="ph-r">${took(D.took.a4eng)}<span class="badge b-sent">제출됨</span></span></div>
          <div class="dr-h">${ICO.spark}<b>AI 초안</b><span>문장 ${D.replies.eng.counts.statements}개 · 확인 필요 ${D.replies.eng.counts.open}건 · 근거 자료 ${D.replies.eng.counts.sources}건</span></div>
          ${draftRows([D.replies.qa.draft[0], D.replies.qa.draft[2]])}
          <div class="an-h">${ICO.user}<b>담당자 답</b><span>근거 ${D.replies.eng.picked}건 선택</span></div>
          <p class="draft">${ty(D.replies.eng.answer)}</p>
          <div class="btnrow"><span class="btn">회신 제출</span></div>
        </div>
      </div>`,
    steps: [
      { t: ['#user', '#a4-q'], anchor: 1, user: 'qa', side: 'right', h: '담당자가 바뀜', b: `이제 ${qa.name} 부서 담당자의 화면입니다. 자기 부서에 온 질문만 보입니다.` },
      {
        t: ['#a4-right'], side: 'left', h: '근거가 붙은 초안', b: 'AI가 고객 문서 · 과거 사례 · 사내 기준에서 근거를 찾아 초안을 써 둡니다. 문장마다 출처가 붙습니다.',
        fx(ctx) {
          const fin = () => { ctx.root.classList.add('got'); };
          if (ctx.instant) return fin();
          ctx.done(fin);
          ctx.later(1350, fin);
        }
      },
      {
        t: L === 'pc' ? ['#a4-right', '#a4-stat'] : ['#a4-stat', '#a4-right'], anchor: L === 'pc' ? 0 : 1, side: 'left', h: '담당자가 답을 확정', b: '담당자가 초안과 근거를 확인하고 답을 적어 제출합니다. 최종 판단은 사람이 합니다.',
        fx(ctx) {
          const t = $('.a4-qa .ty', ctx.root);
          const fin = () => { typeDone(t); ctx.root.classList.add('sent1'); };
          if (ctx.instant) return fin();
          ctx.done(fin);
          const dur = typeRun(ctx, t, 55, 150);
          ctx.later(dur + 260, () => ctx.root.classList.add('sent1'));
        }
      },
      {
        t: L === 'pc' ? ['#user', '#a4-right', '#a4-stat'] : ['#user', '#a4-stat', '#a4-right'], anchor: L === 'pc' ? 1 : 2, user: 'eng', side: 'left', h: '다른 부서도 답함', b: `${eng.name} 담당자도 같은 방식으로 답합니다. 두 부서의 회신이 모두 모였습니다.`,
        fx(ctx) {
          const t = $('.a4-eng .ty', ctx.root);
          const fin = () => { typeDone(t); ctx.root.classList.add('sent2'); };
          if (ctx.instant) return fin();
          ctx.done(fin);
          const dur = typeRun(ctx, t, 55, 650);
          ctx.later(dur + 260, () => ctx.root.classList.add('sent2'));
        }
      }
    ]
  });

  /* A5 취합 · 검토 */
  SCENES.push({
    key: 'A5', stage: 4, user: 'owner',
    html: () => `
      <div class="card a5-row" id="a5-row" style="--i:0">
        <div class="pane-h">요구사항 대응표<span class="ph-r">${wait('회신 취합 중')}<span class="took tk-a">실측 ${esc(D.took.a5a)}초</span><span class="took tk-b">실측 ${esc(D.took.a5b)}초</span><span class="badge b-st"><em class="st-a">${esc(D.status[0])}</em><em class="st-b">${esc(D.status[1])}</em></span></span></div>
        <div class="a5-req"><code>${esc(D.req.id)}</code>${esc(D.req.text)}</div>
        <div class="a5-ans" id="a5-ans">
          <div class="ans" data-d="qa"><div class="ans-h"><i>${DICO.qa}</i>${esc(qa.name)}<small>${esc(qa.role)}</small></div><p>${numMark(D.replies.qa.answer, D.replies.qa.num)}</p></div>
          <div class="vs" aria-hidden="true">≠</div>
          <div class="ans" data-d="eng"><div class="ans-h"><i>${DICO.eng}</i>${esc(eng.name)}<small>${esc(eng.role)}</small><span class="reask">${ICO.again}재회신</span></div>
            <div class="swap"><p class="sw-a">${numMark(D.replies.eng.answer, D.replies.eng.num)}</p><p class="sw-b">${numMark(D.replies.eng.re, D.replies.eng.reNum)}</p></div></div>
        </div>
        <div class="warn" id="a5-warn">
          <div class="w-a"><i>${ICO.warn}</i><b>${esc(D.conflict.label)}</b><em>${esc(D.conflict.hold)}</em><span>${esc(D.conflict.reason)}</span></div>
          <div class="w-q"><i>${ICO.send}</i><b>재질의 → ${esc(eng.name)}</b><span>${esc(D.conflict.requery)}</span></div>
          <div class="w-b"><i>${ICO.check}</i><b>${esc(D.conflict.okLabel)}</b><span>${esc(D.conflict.okReason)}</span></div>
        </div>
      </div>
      <div class="card a5-out" id="a5-out" style="--i:1">
        <div class="pane-h">고객 회신 · 보고서<span class="badge b-ok">최종 승인</span></div>
        <p class="reply">${ty(D.out.reply.join(' '))}</p>
        <div class="file"><i>${ICO.sheet}</i><b>${esc(D.out.file)}</b><span>내보내기</span></div>
      </div>`,
    steps: [
      {
        t: ['#a5-ans'], side: 'bottom', h: '부서 답을 한 표로', b: `다시 ${D.owner.name} 담당자의 화면입니다. 요구 하나에 두 부서의 답이 나란히 모입니다.`
      },
      {
        t: ['#a5-row'], side: 'right', h: '서로 다른 답을 경고', b: `${qa.name}은 ${D.replies.qa.num}, ${eng.name}은 ${D.replies.eng.num}라고 답했습니다. AI가 답을 대조해 상충을 잡고, 고객 회신을 보류합니다.`,
        fx(ctx) {
          const fin = () => { ctx.root.classList.add('chk'); };
          if (ctx.instant) return fin();
          ctx.done(fin);
          ctx.later(1150, fin);
        }
      },
      {
        t: ['#a5-row'], side: 'right', h: '다시 물어 확인', b: `${eng.name}에 다시 묻습니다. 답이 ${D.replies.qa.num}로 맞춰지자 경고가 풀리고 최종 검토로 넘어갑니다.`,
        fx(ctx) {
          const fin = () => { ctx.root.classList.add('asked', 'fixed'); };
          if (ctx.instant) return fin();
          ctx.done(fin);
          ctx.root.classList.add('asked');
          ctx.later(2300, fin);
        }
      },
      {
        t: ['#a5-out'], side: 'left', h: '회신과 보고서', b: '확인된 답으로 고객 회신 문안이 만들어지고, 요구사항 대응표를 Excel로 내보냅니다. 담당자가 최종 승인합니다.',
        fx(ctx) {
          const t = $('.reply .ty', ctx.root);
          const fin = () => { typeDone(t); ctx.root.classList.add('made'); };
          if (ctx.instant) return fin();
          ctx.done(fin);
          const dur = typeRun(ctx, t, 60, 200);
          ctx.later(dur + 150, () => ctx.root.classList.add('made'));
        }
      }
    ]
  });

  /* B 근거 질의응답 */
  const chat = { pick: 0, asked: -1 };
  SCENES.push({
    key: 'B', stage: 5, user: 'owner',
    html: () => `
      <div class="card b-chat" id="b-chat" style="--i:0">
        <div class="pane-h"><i class="hico">${ICO.chat}</i>챗봇<small>근거 질의응답</small></div>
        <div class="b-log" id="b-log"><p class="b-ph">질문을 고르면 여기에 답이 나옵니다.</p></div>
        <div class="b-chips" id="b-chips">
          ${D.qa.map((q, i) => `<button type="button" class="chip" data-q="${i}"><i>${ICO.search}</i><span>${esc(q.q)}</span></button>`).join('')}
        </div>
      </div>
      <div class="card b-ev" id="b-ev" style="--i:1">
        <div class="pane-h">근거 원문<small id="b-evn"></small></div>
        <div class="b-evb" id="b-evb"><p class="b-ph">답의 근거가 된 문장이 여기에 표시됩니다.</p></div>
      </div>`,
    setup(node, api) {
      chat.asked = -1;
      $$('.chip', node).forEach((c) => c.addEventListener('click', () => api.pickQuestion(Number(c.dataset.q))));
    },
    steps: [
      { t: ['#b-chips'], side: 'top', h: '궁금한 것은 챗봇에', b: '지금 문서와 과거 견적 이력에 대해 물을 수 있습니다. 질문을 고르면 답이 나옵니다. 여러 번 골라 볼 수 있습니다.' },
      {
        t: ['#b-chat'], side: 'right', h: '근거를 먼저 찾고 답함', b: '챗봇은 문서에서 근거 문장을 먼저 찾고, 찾은 근거로 답을 씁니다.',
        fx(ctx) { ask(ctx, chat.pick); }
      },
      {
        t: ['#b-ev', '#b-log'], side: 'left', h: '답마다 근거 표시', b: '답에 붙은 번호가 근거입니다. 근거를 찾지 못하면 지어내지 않고 「근거 부족」이라고 답합니다.',
        fx(ctx) { if (chat.asked < 0) ask(ctx, chat.pick); }
      }
    ]
  });

  /* 끝 — 밝은 화면 */
  SCENES.push({
    key: 'END', stage: 6, app: false,
    html: () => `
      <div class="endw">
        <p class="kick">끝</p>
        <h2>RFQ 한 건, 접수부터 회신까지</h2>
        <ol class="end-flow">${STAGES.slice(0, 6).map((s, i) => `<li style="--i:${i}"><i>${ICO.check}</i><b>${s.k}</b><span>${esc(s.n)}</span></li>`).join('')}</ol>
        <p class="end-line">${esc(D.end.line)}</p>
        <ul class="end-nums">${D.end.nums.map((n, i) => `<li style="--i:${i}"><b>${esc(n[1])}</b><span>${esc(n[0])}</span></li>`).join('')}</ul>
        <p class="end-note">${esc(D.end.note)}</p>
        <div class="end-btns"><button type="button" class="again">${ICO.again}다시 보기</button><a class="tohome" href="../">처음 화면</a></div>
        <p class="credit"><b>서강대학교 캡스톤디자인 · OptiCore</b><span>화면의 고객 · 품번 · 문서는 가상 데이터</span></p>
      </div>`,
    setup(node, api) { $('.again', node).addEventListener('click', () => api.restart()); },
    steps: [{ t: null }]
  });

  /* ───────────── 작은 연출 도구 ───────────── */

  function bump(node) { node.classList.remove('bump'); void node.offsetWidth; node.classList.add('bump'); }

  function typeDone(node) {
    if (!node) return;
    $('.ty-on', node).textContent = node.dataset.text;
    $('.ty-off', node).textContent = '';
    node.classList.remove('typing');
  }
  function typeReset(node) {
    $('.ty-on', node).textContent = '';
    $('.ty-off', node).textContent = node.dataset.text;
  }
  /* 글자가 차오르는 연출 — 자리는 처음부터 잡혀 있어 배치가 흔들리지 않는다 */
  function typeRun(ctx, node, cps, t0) {
    const chars = Array.from(node.dataset.text);
    const on = $('.ty-on', node), off = $('.ty-off', node);
    const step = Math.max(8, Math.round(1000 / cps));
    const per = rm() ? chars.length : 2;
    typeReset(node);
    let i = 0;
    const tick = () => {
      i = Math.min(chars.length, i + per);
      on.textContent = chars.slice(0, i).join('');
      off.textContent = chars.slice(i).join('');
      if (i < chars.length) ctx.later(step * per, tick); else node.classList.remove('typing');
    };
    ctx.later(t0, () => { node.classList.add('typing'); tick(); });
    return t0 + chars.length * step;
  }

  /* 답 글 → 화면 글([n] 은 근거 번호 표지 · 줄바꿈은 문단) */
  function answerHtml(text) {
    return text.split('\n').map((p) => `<span class="ap">${esc(p).replace(/\s*\[(\d+)\]/g, '<sup class="cite">$1</sup>')}</span>`).join('');
  }
  /* 챗봇 한 번 묻기 — 기다림(근거 찾는 중 → 답 쓰는 중) 뒤 답이 조각조각 나오고 근거가 붙는다 */
  function ask(ctx, qi) {
    const q = D.qa[qi] || D.qa[0];
    const root = ctx.root;
    const log = $('#b-log', root), evb = $('#b-evb', root), evn = $('#b-evn', root);
    chat.asked = qi; chat.pick = qi;
    $$('.chip', root).forEach((c) => c.classList.toggle('on', Number(c.dataset.q) === qi));
    log.innerHTML = `
      <div class="msg me"><span>${esc(q.q)}</span></div>
      <div class="msg bot" data-phase="find">
        <div class="thinking"><i class="spin"></i><span class="th-a">근거 찾는 중</span><span class="th-b">답 쓰는 중</span><i class="dots"><b></b><b></b><b></b></i></div>
        <div class="tags"><span class="tag ${q.ok ? 't-ok' : 't-no'}">${q.ok ? '근거 있음' : '근거 부족'}</span><span class="tag">${esc(q.scope)}</span><span class="took on">실측 ${esc(q.took)}초</span></div>
        <p class="ans-t"></p>
        ${q.note ? `<p class="ans-note">${esc(q.note)}</p>` : ''}
      </div>`;
    const bot = $('.msg.bot', log), ansT = $('.ans-t', bot);
    const plain = q.a.replace(/\s*\[\d+\]/g, '');
    const words = plain.match(/\S+\s*/g) || [plain];
    const chunks = [];
    for (let i = 0; i < words.length; i += 2) chunks.push(words.slice(i, i + 2).join(''));
    const bottom = () => { log.scrollTop = log.scrollHeight; };
    const showEv = () => {
      if (q.ev.length) {
        evn.textContent = `근거 ${q.ev.length}건`;
        evb.innerHTML = q.ev.map((e, i) => `<div class="evi" style="--j:${i}"><div class="ev-src"><span class="evn">${e.n}</span>${esc(e.src)}</div><p class="ev-txt"><mark>${esc(e.hit)}</mark></p></div>`).join('');
      } else {
        evn.textContent = '근거 0건';
        evb.innerHTML = `<div class="ev-none"><i>${ICO.search}</i><b>근거 문장 없음</b><span>문서에 없는 내용은 지어내지 않음</span></div>`;
      }
      evb.scrollTop = 0;
      root.classList.add('evon');
    };
    const fin = () => {
      bot.dataset.phase = 'done';
      ansT.innerHTML = answerHtml(q.a);
      showEv();
      bottom();
    };
    root.classList.remove('evon');
    evn.textContent = '';
    evb.innerHTML = '<p class="b-ph">답의 근거가 된 문장이 여기에 표시됩니다.</p>';
    if (ctx.instant) return fin();
    ctx.done(fin);
    const w = rm() ? 300 : Math.max(1300, Math.round(Number(q.took) * 1000));
    ctx.later(Math.round(w * 0.6), () => { bot.dataset.phase = 'write'; });
    ctx.later(w, () => {
      bot.dataset.phase = 'stream';
      let i = 0;
      const gap = Math.max(45, Math.min(140, Math.round(2600 / chunks.length)));
      const tick = () => {
        const s = document.createElement('span');
        s.className = 'chunk'; s.textContent = chunks[i];
        ansT.appendChild(s);
        bottom();
        i += 1;
        if (i < chunks.length) ctx.later(rm() ? 20 : gap + (i % 3) * 25, tick);
        else ctx.later(240, fin);
      };
      tick();
    });
  }

  /* ───────────── 틀 ───────────── */

  const app = el(`
    <div class="app" data-layout="${L}">
      <header class="top">
        <div class="toprow">
          <a class="brand" href="../" aria-label="처음 화면으로"><i class="lg"></i><span>OptiDocu 체험</span></a>
          <ol class="prog" aria-label="진행 단계">
            ${STAGES.map((s, i) => `<li data-i="${i}" style="--w:${[3, 4.2, 4.2, 4.2, 4.6, 5.6, 2.4][i]}"><b>${s.k}</b>${s.n ? `<span>${esc(s.n)}</span>` : ''}<i class="sub"></i></li>`).join('')}
          </ol>
          <span class="addr">sogang-opticore.github.io</span>
        </div>
        <div class="sline" aria-live="polite"><div class="sl-in"><b></b><span></span></div></div>
      </header>
      <main class="stage">
        <div class="fit"><div class="canvas" style="width:${CAN.w}px;height:${CAN.h}px">
          <div class="appbar">
            <span class="logo"><i class="lg"></i>OptiDocu</span>
            <span class="rfqid">${esc(D.rfq.customer)} · ${esc(D.rfq.id)}</span>
            <span class="fake">가상 데이터</span>
            <span class="user" id="user"><i class="av"></i><em></em></span>
          </div>
          <div class="scenes"></div>
        </div></div>
      </main>
      <footer class="bottom">
        <button class="nav prev" type="button" aria-label="이전">${ICO.back}<span>이전</span></button>
        <button class="next" type="button"><span class="nx-t">다음</span>${ICO.next}</button>
        <button class="nav first" type="button"><span>처음으로</span></button>
        <span class="count" aria-hidden="true"></span>
        <span class="foot">가상 데이터 · 서강대학교 캡스톤디자인 · OptiCore</span>
      </footer>
      <div class="turn">${L === 'm' ? '<span>세로 화면으로 돌려 주세요</span><a href="../pc/">넓은 화면이면 PC 판으로 보기</a>' : '<span>넓은 화면용 판입니다</span><a href="../m/">모바일 판으로 보기</a>'}</div>
      <div class="stoast" aria-hidden="true"><b></b><span></span></div>
      <svg class="dim" aria-hidden="true"><path fill-rule="evenodd"/></svg>
      <div class="rings" aria-hidden="true"></div>
      <div class="bubble" role="status"><i class="arr"></i><div class="bb-k"></div><div class="bb-h"></div><p class="bb-t"></p></div>
    </div>`);
  const root0 = $('#app') || B;
  root0.replaceChildren(app);

  const stage = $('.stage', app), fitEl = $('.fit', app), canvas = $('.canvas', app), scenesEl = $('.scenes', app);
  const dim = $('.dim', app), dimPath = $('path', dim), rings = $('.rings', app), bubble = $('.bubble', app);
  const btnNext = $('.next', app), btnPrev = $('.prev', app), btnFirst = $('.first', app);
  const userChip = $('#user', app);
  const stoast = $('.stoast', app);
  function toast(si) {
    const sc = SCENES[si];
    if (sc.stage < 0 || !sc.steps[0].t) return;
    const st = STAGES[sc.stage];
    $('b', stoast).textContent = st.k; $('span', stoast).textContent = st.n;
    const r = stage.getBoundingClientRect();
    stoast.style.left = (r.left + r.width / 2) + 'px'; stoast.style.top = (r.top + r.height / 2) + 'px';
    stoast.classList.remove('show'); void stoast.offsetWidth; stoast.classList.add('show');
  }

  let scale = 1;
  function fit() {
    /* 넓은 화면에서는 위아래 띠도 함께 키운다(PC) */
    const cs = L === 'pc' ? Math.max(1, Math.min(window.innerWidth / 1366, window.innerHeight / 768, 1.35)) : 1;
    app.style.setProperty('--cs', cs.toFixed(3));
    const r = stage.getBoundingClientRect();
    const pad = L === 'pc' ? 14 : 2;
    const minH = L === 'pc' ? CAN.h : MH.min;
    let s = Math.min((r.width - pad * 2) / CAN.w, (r.height - pad * 2) / minH);
    s = Math.max(0.2, Math.min(s, L === 'pc' ? 1.7 : 1.6));
    if (L === 'm') {
      CAN.h = Math.round(Math.max(MH.min, Math.min(MH.max, (r.height - pad * 2) / s)));
      canvas.style.height = CAN.h + 'px';
    }
    scale = s;
    fitEl.style.width = CAN.w * s + 'px';
    fitEl.style.height = CAN.h * s + 'px';
    canvas.style.transform = `scale(${s})`;
    app.style.setProperty('--bs', String(Math.max(1, Math.min(s, 1.3))));
  }

  /* 캔버스 안 논리 좌표(변형 무시) */
  function lrect(node) {
    let x = 0, y = 0, n = node;
    while (n && n !== canvas) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x, y, w: node.offsetWidth, h: node.offsetHeight };
  }
  function srect(node) {
    const o = fitEl.getBoundingClientRect();
    const r = lrect(node);
    return { x: o.left + r.x * scale, y: o.top + r.y * scale, w: r.w * scale, h: r.h * scale };
  }

  /* ───────────── 진행 ───────────── */

  const FLAT = [];
  SCENES.forEach((sc, si) => sc.steps.forEach((_, k) => FLAT.push({ si, k })));
  const LAST = FLAT.length - 1;
  let cur = 0, want = 0, busy = false, lit = false;
  let node = null;            // 지금 장면의 DOM
  let live = null;            // 지금 단계의 연출(타이머 · 끝 상태)
  let curUser = null;

  function makeCtx(rootNode, instant) {
    const timers = new Set(), fins = [];
    return {
      root: rootNode, instant,
      later(t, fn) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms(t)); timers.add(id); return id; },
      done(fn) { fins.push(fn); },
      flush() { timers.forEach(clearTimeout); timers.clear(); fins.splice(0).forEach((f) => f()); }
    };
  }
  function flushLive() { if (live) { live.flush(); live = null; } }

  const api = {
    lrect,
    restart: () => jump(0),
    pickQuestion(qi) {
      const p = FLAT[cur];
      if (SCENES[p.si].key !== 'B' || busy) return;
      chat.pick = qi;
      if (p.k === 0) { next(); return; }
      flushLive();
      live = makeCtx(node, false);
      ask(live, qi);
    }
  };

  function userAt(si, k) {
    const sc = SCENES[si];
    let u = sc.user || null;
    for (let i = 0; i <= k; i += 1) if (sc.steps[i].user) u = sc.steps[i].user;
    return u;
  }
  function setUser(key, animate) {
    if (key === curUser) return;
    curUser = key;
    const u = USERS[key];
    const put = () => { if (!u) return; $('.av', userChip).textContent = u.av; $('em', userChip).textContent = u.name; userChip.dataset.u = key; };
    if (!animate || rm() || !u) { put(); return; }
    userChip.classList.remove('pop'); userChip.classList.add('swap');
    setTimeout(() => { put(); userChip.classList.remove('swap'); userChip.classList.add('pop'); if (lit) placeSpot(false); }, 190);
  }

  function buildScene(si) {
    const sc = SCENES[si];
    const n = el(`<section class="scene" data-s="${sc.key}">${sc.html()}</section>`);
    return n;
  }
  /* k 단계까지를 끝 상태로 바로 세운다(이전 · 건너뛰기 · 주소 # 진입) */
  function settle(n, si, k) {
    const sc = SCENES[si];
    for (let i = 0; i <= k; i += 1) {
      n.classList.add('s' + (i + 1));
      const st = sc.steps[i];
      if (st.fx) { const c = makeCtx(n, true); st.fx(c); }
    }
  }
  function mount(si, dir) {
    const sc = SCENES[si];
    const old = node;
    const n = buildScene(si);
    n.style.setProperty('--dir', String(dir));
    scenesEl.appendChild(n);
    canvas.classList.toggle('has-app', sc.app !== false);
    if (sc.setup) sc.setup(n, api);
    if (sc.measure) sc.measure(n, api);
    if (old) {
      old.style.setProperty('--dir', String(dir));
      old.classList.add('out'); old.classList.remove('on');
      setTimeout(() => old.remove(), ms(460));
    }
    void n.offsetWidth;
    n.classList.add('on');
    node = n;
    return n;
  }

  function play(si, k) {
    const st = SCENES[si].steps[k];
    node.classList.add('s' + (k + 1));
    live = makeCtx(node, false);
    if (st.fx) st.fx(live);
  }

  function chrome() {
    const p = FLAT[cur], sc = SCENES[p.si], total = sc.steps.length;
    $$('.prog li', app).forEach((li, i) => {
      li.classList.toggle('past', sc.stage > i);
      li.classList.toggle('now', sc.stage === i);
      li.style.setProperty('--p', sc.stage === i ? String((p.k + 1) / total) : sc.stage > i ? '1' : '0');
      if (sc.stage === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    const sl = $('.sl-in', app);
    const head = sc.stage < 0 ? '시작' : (STAGES[sc.stage].k + (STAGES[sc.stage].n ? ' ' + STAGES[sc.stage].n : ''));
    const line = sc.stage < 0 ? '견적요청(RFQ) 한 건이 처리되는 흐름' : STAGES[sc.stage].line;
    if (sl.dataset.k !== head) {
      sl.dataset.k = head;
      sl.classList.remove('flip'); void sl.offsetWidth;
      $('b', sl).textContent = head; $('span', sl).textContent = line;
      sl.classList.add('flip');
    }
    $('.count', app).textContent = `${cur + 1} / ${FLAT.length}`;
    btnPrev.disabled = cur === 0;
    btnFirst.disabled = cur === 0;
    const end = cur === LAST;
    $('.nx-t', btnNext).textContent = end ? '처음부터 다시 보기' : '다음';
    btnNext.classList.toggle('is-end', end);
    app.dataset.scene = sc.key;
    app.dataset.at = String(cur);
    if (window.history && history.replaceState) history.replaceState(null, '', cur ? '#' + cur : location.pathname + location.search);
  }

  /* 스포트라이트 — 어두운 막에 둥근 구멍 */
  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
  }
  function placeSpot(tick) {
    const p = FLAT[cur], st = SCENES[p.si].steps[p.k];
    const W = window.innerWidth, H = window.innerHeight;
    dim.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (!st.t) { dimPath.setAttribute('d', `M0 0H${W}V${H}H0Z`); return false; }
    const pad = L === 'pc' ? 8 * Math.min(scale, 1.3) : 5;
    const sb = stage.getBoundingClientRect();
    const holes = st.t.map((sel) => $(sel, canvas)).filter(Boolean).map((n) => {
      const r = srect(n);
      const x = Math.max(sb.left + 2, r.x - pad), y = Math.max(sb.top + 2, r.y - pad);
      const x2 = Math.min(sb.right - 2, r.x + r.w + pad), y2 = Math.min(sb.bottom - 2, r.y + r.h + pad);
      return { x, y, w: x2 - x, h: y2 - y };
    });
    const rad = L === 'pc' ? 14 : 11;
    dimPath.setAttribute('d', `M0 0H${W}V${H}H0Z` + holes.map((h) => rr(h.x, h.y, h.w, h.h, rad)).join(''));
    while (rings.children.length < holes.length) rings.appendChild(document.createElement('i'));
    $$('i', rings).forEach((r, i) => {
      const h = holes[i];
      if (!h) { r.style.display = 'none'; return; }
      r.style.display = '';
      r.style.transform = `translate(${h.x}px, ${h.y}px)`;
      r.style.width = h.w + 'px'; r.style.height = h.h + 'px';
      r.style.borderRadius = rad + 'px';
      if (tick) { r.classList.remove('tick'); void r.offsetWidth; r.classList.add('tick'); }
    });
    placeBubble(st, holes, sb, p, tick);
    return true;
  }
  function placeBubble(st, holes, sb, p, tick) {
    const sc = SCENES[p.si];
    $('.bb-k', bubble).textContent = `${STAGES[sc.stage].k} · ${p.k + 1}/${sc.steps.length}`;
    $('.bb-h', bubble).textContent = st.h;
    $('.bb-t', bubble).textContent = st.b;
    const a = holes[Math.min(st.anchor || 0, holes.length - 1)];
    const W = window.innerWidth;
    const m = 8;
    bubble.style.width = '';
    const maxW = L === 'pc' ? Math.min(Math.round(360 * Math.max(1, Math.min(scale, 1.3))), sb.width - 16) : Math.min(sb.width - 16, 420);
    bubble.style.width = maxW + 'px';
    const bw = bubble.offsetWidth, bh = bubble.offsetHeight;
    const top0 = sb.top + m, bot0 = sb.bottom - m;
    const clampX = (x) => Math.max(m, Math.min(W - bw - m, x));
    const clampY = (y) => Math.max(top0, Math.min(bot0 - bh, y));
    const spot = (s, h, g) => {
      const hx = h.x + h.w / 2, hy = h.y + h.h / 2;
      if (s === 'right') return { x: h.x + h.w + g, y: clampY(hy - bh / 2) };
      if (s === 'left') return { x: h.x - g - bw, y: clampY(hy - bh / 2) };
      if (s === 'bottom') return { x: clampX(hx - bw / 2), y: h.y + h.h + g };
      return { x: clampX(hx - bw / 2), y: h.y - g - bh };
    };
    /* 벌점 = 화면 밖으로 나간 넓이 + 밝은 구멍을 가린 넓이 */
    const cost = (c) => {
      let v = 0;
      const ox = Math.max(0, m - c.x) + Math.max(0, c.x + bw - (W - m));
      const oy = Math.max(0, top0 - c.y) + Math.max(0, c.y + bh - bot0);
      v += (ox * bh + oy * bw) * 4;
      holes.forEach((h) => {
        const ix = Math.min(c.x + bw, h.x + h.w + 3) - Math.max(c.x, h.x - 3);
        const iy = Math.min(c.y + bh, h.y + h.h + 3) - Math.max(c.y, h.y - 3);
        if (ix > 0 && iy > 0) v += ix * iy;
      });
      return v;
    };
    const first = st.side || (L === 'pc' ? 'right' : 'bottom');
    const sides = (L === 'pc' ? [first, 'right', 'left', 'bottom', 'top'] : [first === 'top' ? 'top' : 'bottom', 'bottom', 'top']).filter((v, i, arr) => arr.indexOf(v) === i);
    const order = [a].concat(holes.filter((h) => h !== a));
    let best = null;
    search:
    for (const g of [14, 9, 5]) for (const h of order) for (const s of sides) {
      const c = spot(s, h, g); c.side = s; c.h = h; c.cost = cost(c);
      if (!best || c.cost < best.cost) best = c;
      if (c.cost === 0) break search;
    }
    let side = best.side;
    const pos = { x: best.x, y: best.y };
    if (best.cost > 0) { pos.x = clampX(pos.x); pos.y = clampY(pos.y); side = 'none'; }
    const cx = best.h.x + best.h.w / 2, cy = best.h.y + best.h.h / 2;
    bubble.dataset.side = side;
    bubble.style.transform = `translate(${Math.round(pos.x)}px, ${Math.round(pos.y)}px)`;
    const arr = $('.arr', bubble);
    if (side === 'bottom' || side === 'top') arr.style.left = Math.max(18, Math.min(bw - 18, cx - pos.x)) + 'px', arr.style.top = '';
    else if (side === 'left' || side === 'right') arr.style.top = Math.max(18, Math.min(bh - 18, cy - pos.y)) + 'px', arr.style.left = '';
    if (tick) { bubble.classList.remove('tick'); void bubble.offsetWidth; bubble.classList.add('tick'); }
  }
  function spotOn() { lit = placeSpot(false); app.classList.toggle('dimmed', lit); }
  function spotOff() { lit = false; app.classList.remove('dimmed'); }

  /* 한 칸 앞으로 */
  function stepForward() {
    const from = FLAT[cur], to = FLAT[cur + 1];
    flushLive();
    if (to.si === from.si) {
      /* 같은 단계 안 — 전환 없이 바로 */
      cur += 1;
      play(to.si, to.k);
      setUser(userAt(to.si, to.k), true);
      chrome();
      lit = placeSpot(true);
      app.classList.toggle('dimmed', lit);
      pump();
      return;
    }
    /* 단계가 바뀜 — 서서히 밝아짐 → 장면 바뀜 → 서서히 어두워지며 첫 항목 */
    busy = true;
    const wasLit = lit;
    spotOff();
    setTimeout(() => {
      cur += 1;
      mount(to.si, 1);
      setUser(userAt(to.si, -1), true);
      chrome();
      toast(to.si);
      setTimeout(() => {
        play(to.si, 0);
        setUser(userAt(to.si, 0), true);
        spotOn();
        setTimeout(() => { busy = false; pump(); }, ms(440));
      }, ms(640));
    }, ms(wasLit ? 340 : 60));
  }
  /* 임의 자리로(이전 · 처음으로 · 주소 #) */
  function jump(n) {
    n = Math.max(0, Math.min(LAST, n));
    want = n;
    if (busy) return;
    const from = FLAT[cur], to = FLAT[n];
    flushLive();
    const same = node && to.si === from.si;
    const dir = n >= cur ? 1 : -1;
    const land = () => {
      cur = n;
      canvas.classList.add('no-anim');
      if (same) { const fresh = buildScene(to.si); node.replaceWith(fresh); node = fresh; node.classList.add('on'); if (SCENES[to.si].setup) SCENES[to.si].setup(node, api); if (SCENES[to.si].measure) SCENES[to.si].measure(node, api); } else mount(to.si, dir);
      settle(node, to.si, to.k);
      setUser(userAt(to.si, to.k), false);
      void canvas.offsetWidth;
      canvas.classList.remove('no-anim');
      chrome();
    };
    if (same) { land(); lit = placeSpot(true); app.classList.toggle('dimmed', lit); return; }
    busy = true;
    const wasLit = lit;
    spotOff();
    setTimeout(() => {
      land();
      setTimeout(() => { spotOn(); setTimeout(() => { busy = false; pump(); }, ms(440)); }, ms(520));
    }, ms(wasLit ? 340 : 60));
  }
  function pump() {
    if (busy) return;
    if (want > cur) stepForward();
    else if (want < cur) jump(want);
  }
  function next() {
    if (cur === LAST && want === LAST) { jump(0); return; }
    want = Math.min(LAST, Math.max(want, cur) + 1);
    if (want > cur + 2) want = cur + 2;
    pump();
  }
  function prev() { jump(Math.max(0, Math.min(want, cur) - 1)); }

  btnNext.addEventListener('click', next);
  btnPrev.addEventListener('click', prev);
  btnFirst.addEventListener('click', () => jump(0));
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ' || e.key === 'Enter') {
      if (e.target && e.target.closest && e.target.closest('button, a') && (e.key === ' ' || e.key === 'Enter')) return;
      e.preventDefault(); next();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); } else if (e.key === 'Home') { e.preventDefault(); jump(0); }
  });

  let rz = 0;
  const relayout = () => { fit(); const sc = SCENES[FLAT[cur].si]; if (sc.measure && node) sc.measure(node, api); if (lit) placeSpot(false); };
  window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(relayout); });
  window.addEventListener('orientationchange', () => setTimeout(relayout, 250));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

  /* 시작 */
  fit();
  dim.setAttribute('viewBox', `0 0 ${window.innerWidth} ${window.innerHeight}`);
  dimPath.setAttribute('d', `M0 0H${window.innerWidth}V${window.innerHeight}H0Z`);
  const h0 = Number((location.hash || '').replace('#', ''));
  mount(0, 1);
  chrome();
  if (Number.isInteger(h0) && h0 > 0 && h0 <= LAST) jump(h0);
  window.addEventListener('hashchange', () => { const n = Number((location.hash || '').replace('#', '')); if (Number.isInteger(n) && n >= 0 && n <= LAST && n !== cur) jump(n); });
  requestAnimationFrame(() => app.classList.add('ready'));
  window.__exp = { next, prev, jump, state: () => ({ cur, want, busy, lit, last: LAST, scene: SCENES[FLAT[cur].si].key, k: FLAT[cur].k }) };
})();
