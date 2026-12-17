// 상명대 소프트웨어학과 홈페이지 개편안 — 공통 스크립트
document.addEventListener('DOMContentLoaded', () => {
  initMenu();
  initTabs();
  initFaculty();
  initAccordion();
});

// 1) 모바일 메뉴 열고 닫기
function initMenu() {
  const btn = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (!btn || !nav) return;
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? '✕' : '☰';
  });
  // 메뉴 밖을 누르면 닫기
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && e.target !== btn && nav.classList.contains('is-open')) {
      nav.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = '☰';
    }
  });
}

// 2) 교육과정 학기별 탭 + 학점 합계 자동 계산
function initTabs() {
  const tabs = document.querySelectorAll('[role="tab"]');
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      const list = Array.from(tabs);
      const i = list.indexOf(tab);
      if (e.key === 'ArrowRight') { list[(i + 1) % list.length].focus(); selectTab(list[(i + 1) % list.length]); }
      if (e.key === 'ArrowLeft') { list[(i - 1 + list.length) % list.length].focus(); selectTab(list[(i - 1 + list.length) % list.length]); }
    });
  });

  // 표마다 학점 합계 채우기
  document.querySelectorAll('table.course').forEach((table) => {
    let sum = 0;
    table.querySelectorAll('tbody td.num').forEach((td) => { sum += Number(td.textContent) || 0; });
    const out = table.querySelector('.credit-sum');
    if (out) out.textContent = sum;
  });

  // 주소 끝에 #1-2 처럼 학기가 있으면 그 탭을 연다
  const fromHash = document.getElementById('tab-' + location.hash.slice(1));
  if (fromHash) selectTab(fromHash);
}

function selectTab(tab) {
  document.querySelectorAll('[role="tab"]').forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
}

// 3) 교수 카드: 분야 필터 + 카드 강조 + 연구실 연결
function initFaculty() {
  const cards = document.querySelectorAll('.prof-card');
  if (!cards.length) return;

  document.querySelectorAll('.filters .tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filters .tab').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      document.querySelectorAll('.filters .tab').forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
      const area = btn.dataset.area;
      let shown = 0;
      cards.forEach((c) => {
        const match = area === 'all' || c.dataset.area.split(' ').includes(area);
        c.classList.toggle('is-hidden', !match);
        if (match) shown++;
      });
      document.getElementById('filter-count').textContent = shown;
    });
  });

  cards.forEach((card) => {
    const activate = () => {
      const wasActive = card.classList.contains('is-active');
      cards.forEach((c) => { c.classList.remove('is-active'); c.setAttribute('aria-pressed', 'false'); });
      document.querySelectorAll('.lab-card').forEach((l) => l.classList.remove('is-active'));
      if (!wasActive) {
        card.classList.add('is-active');
        card.setAttribute('aria-pressed', 'true');
        const lab = card.dataset.lab && document.getElementById(card.dataset.lab);
        if (lab) lab.classList.add('is-active');
      }
    };
    card.addEventListener('click', (e) => { if (!e.target.closest('a')) activate(); });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
    });
  });
}

// 4) 진로 분야 열고 닫기
function initAccordion() {
  document.querySelectorAll('.acc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      const open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
    });
  });
  const all = document.getElementById('acc-toggle-all');
  if (all) {
    all.addEventListener('click', () => {
      const btns = document.querySelectorAll('.acc-btn');
      const anyClosed = Array.from(btns).some((b) => b.getAttribute('aria-expanded') === 'false');
      btns.forEach((b) => {
        b.setAttribute('aria-expanded', String(anyClosed));
        document.getElementById(b.getAttribute('aria-controls')).hidden = !anyClosed;
      });
      all.textContent = anyClosed ? '모두 접기' : '모두 펼치기';
    });
  }
}
