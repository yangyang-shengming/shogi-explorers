// 共用棋盤：格數由 view 決定，附駒台。只管畫面和操作，能不能走一律問外面傳進來的函式。
import { BLACK, WHITE, NAMES, HAND_ORDER, handSource, handType, isDrop, squareName, rankName, sq } from './rules.js';
import { pieceSVG } from './pieces.js';

export const FULL = { cols: [9, 8, 7, 6, 5, 4, 3, 2, 1], rows: [1, 2, 3, 4, 5, 6, 7, 8, 9] };

export function createBoard(root, options) {
  const o = {
    view: FULL, hands: true, sideNames: { [BLACK]: '我方', [WHITE]: '對方' }, label: '將棋盤',
    canPick: () => false, targets: () => [], onMove() {}, onIllegal() {}, onTap: null, ...options,
  };
  const { cols, rows } = o.view;
  let state = null;
  let picked = null;
  let moves = [];
  let drag = null;
  let skipClick = false;
  let cursor = sq(cols[0], rows[0]);

  root.classList.add('board-box');
  root.innerHTML = `<div class="board-set${o.hands ? ' has-hands' : ''}" style="--cols:${cols.length};--rows:${rows.length}">
    ${o.hands ? `<div class="hand hand-top" data-side="${WHITE}" role="group" aria-label="${o.sideNames[WHITE]}的駒台"></div>` : ''}
    <div class="files" aria-hidden="true">${cols.map(c => `<span>${c}</span>`).join('')}</div>
    <div class="grid" role="grid" aria-label="${o.label}">${rows.map(r => `<div role="row" class="row">${cols.map(c => `<button type="button" role="gridcell" class="cell" data-sq="${sq(c, r)}" tabindex="-1"></button>`).join('')}</div>`).join('')}</div>
    <div class="ranks" aria-hidden="true">${rows.map(r => `<span>${rankName(r)}</span>`).join('')}</div>
    ${o.hands ? `<div class="hand hand-bottom" data-side="${BLACK}" role="group" aria-label="${o.sideNames[BLACK]}的駒台"></div>` : ''}
    <div class="ask" hidden></div>
  </div>`;
  const set = root.firstElementChild;
  const grid = set.querySelector('.grid');
  const ask = set.querySelector('.ask');
  const cells = new Map([...set.querySelectorAll('.cell')].map(el => [el.dataset.sq, el]));
  // 五條線以上的完整棋盤才有星點
  if (cols.length === 9 && rows.length === 9) grid.insertAdjacentHTML('beforeend', '<i class="star" style="--x:3;--y:3"></i><i class="star" style="--x:6;--y:3"></i><i class="star" style="--x:3;--y:6"></i><i class="star" style="--x:6;--y:6"></i>');

  const at = square => state?.pieces.find(p => p.sq === square);
  const sourceEl = source => (isDrop(source) ? set.querySelector(`.hand [data-src="${source}"].can`) : cells.get(source));

  function paint() {
    for (const [square, el] of cells) {
      const piece = at(square);
      const reach = moves.some(m => m.to === square);
      const mark = state.marks?.[square] || '';
      el.className = ['cell', piece && 'full', mark && `mark-${mark}`, picked === square && 'picked', reach && (piece ? 'take' : 'reach'),
        (state.last?.from === square || state.last?.to === square) && 'last', piece && o.canPick(square, piece) && 'can'].filter(Boolean).join(' ');
      const html = piece ? pieceSVG(piece.type, { flip: piece.side === WHITE }) : '';
      if (el.dataset.key !== `${piece?.type}${piece?.side}`) { el.innerHTML = html; el.dataset.key = `${piece?.type}${piece?.side}`; }
      el.setAttribute('aria-label', [squareName(square), piece ? `${o.sideNames[piece.side]}${NAMES[piece.type]}` : '空格', mark === 'goal' && '目標', reach && '可以走'].filter(Boolean).join('，'));
      el.setAttribute('aria-selected', String(picked === square));
      el.tabIndex = square === cursor ? 0 : -1;
    }
    for (const hand of set.querySelectorAll('.hand')) {
      const side = hand.dataset.side;
      const own = HAND_ORDER.filter(t => state.hands[side][t]);
      hand.innerHTML = own.length ? own.map(t => {
        const src = handSource(t);
        const can = o.canPick(src, { type: t, side });
        const n = state.hands[side][t];
        return `<button type="button" class="held${can ? ' can' : ''}${can && picked === src ? ' picked' : ''}" data-src="${src}" ${can ? '' : 'disabled'} aria-label="${o.sideNames[side]}手上的${NAMES[t]}，${n} 枚">${pieceSVG(t, { flip: side === WHITE })}${n > 1 ? `<b>${n}</b>` : ''}</button>`;
      }).join('') : '<span class="empty">駒台</span>';
    }
  }

  function slide(move) {
    if (!move || isDrop(move.from) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = cells.get(move.from)?.getBoundingClientRect();
    const el = cells.get(move.to);
    const b = el?.getBoundingClientRect();
    const piece = el?.firstElementChild;
    if (!a || !b || !piece) return;
    piece.animate([{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px)` }, { transform: 'none' }], { duration: 190, easing: 'cubic-bezier(.2,.7,.3,1)' });
  }

  function clear() { picked = null; moves = []; ask.hidden = true; ask.innerHTML = ''; }
  function pick(source) { picked = source; moves = o.targets(source); paint(); }

  function commit(list, viaDrag) {
    if (list.length === 1) { clear(); o.onMove(list[0], { viaDrag }); return; }
    // 可以翻面也可以不翻：讓孩子自己選
    const up = list.find(m => m.promote);
    const stay = list.find(m => !m.promote);
    const mine = state.turn === WHITE;
    ask.innerHTML = `<p>要翻面嗎？</p><div><button type="button" data-up="1">${pieceSVG(PROMOTED[up.type], { flip: mine })}<span>翻面</span></button><button type="button">${pieceSVG(stay.type, { flip: mine })}<span>不翻</span></button></div>`;
    ask.hidden = false;
    ask.querySelector('button').focus();
    ask.onclick = e => {
      const button = e.target.closest('button');
      if (!button) return;
      clear();
      o.onMove(button.dataset.up ? up : stay, { viaDrag });
    };
  }

  function go(to, viaDrag = false) {
    const list = moves.filter(m => m.to === to);
    if (list.length) return commit(list, viaDrag);
    const source = picked;
    clear();
    paint();
    if (source !== to) o.onIllegal(source, to);
  }

  function tapCell(square) {
    if (!ask.hidden) { clear(); paint(); return; }
    cursor = square;
    if (o.onTap?.(square)) return;
    const piece = at(square);
    if (picked === square) { clear(); paint(); return; }
    if (piece && o.canPick(square, piece)) { pick(square); return; }
    if (picked) go(square);
    else if (piece) o.onIllegal(square, square);
  }

  set.addEventListener('click', e => {
    if (skipClick) { skipClick = false; return; }
    const cell = e.target.closest('.cell');
    if (cell) return tapCell(cell.dataset.sq);
    const held = e.target.closest('.held.can');
    if (held) { if (picked === held.dataset.src) { clear(); paint(); } else pick(held.dataset.src); }
  });

  // 拖曳：手指或滑鼠移動超過一小段才算拖，否則當成點選
  set.addEventListener('pointerdown', e => {
    skipClick = false;
    const el = e.target.closest('.cell.can, .held.can');
    if (!el || e.button || o.onTap) return;
    drag = { source: el.dataset.sq || el.dataset.src, x: e.clientX, y: e.clientY, id: e.pointerId, ghost: null, el };
  });
  const move = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.ghost) {
      if (Math.hypot(dx, dy) < 7) return;
      const svg = drag.el.querySelector('svg');
      const box = svg.getBoundingClientRect();
      drag.ghost = svg.cloneNode(true);
      drag.ghost.classList.add('ghost');
      Object.assign(drag.ghost.style, { width: `${box.width}px`, height: `${box.height}px`, left: `${box.x}px`, top: `${box.y}px` });
      document.body.append(drag.ghost);
      pick(drag.source);
      sourceEl(drag.source)?.classList.add('lifted');
    }
    drag.ghost.style.transform = `translate(${dx}px,${dy}px) scale(1.12)`;
    e.preventDefault();
  };
  const drop = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const { ghost, source } = drag;
    drag = null;
    if (!ghost) return;
    ghost.remove();
    skipClick = true;
    setTimeout(() => { skipClick = false; }, 60);
    sourceEl(source)?.classList.remove('lifted');
    const cell = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY)?.closest('.cell');
    if (cell && set.contains(cell)) go(cell.dataset.sq, true);
    else { clear(); paint(); }
  };
  addEventListener('pointermove', move, { passive: false });
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  grid.addEventListener('keydown', e => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === 'Escape') { clear(); paint(); return; }
    if (!step) return;
    e.preventDefault();
    e.stopPropagation();
    const c = Math.min(cols.length - 1, Math.max(0, cols.indexOf(Number(cursor[0])) + step[0]));
    const r = Math.min(rows.length - 1, Math.max(0, rows.indexOf(cursor.charCodeAt(1) - 96) + step[1]));
    cells.get(cursor).tabIndex = -1;
    cursor = sq(cols[c], rows[r]);
    cells.get(cursor).tabIndex = 0;
    cells.get(cursor).focus();
  });

  return {
    // state：snapshot() 加上 marks（格子→goal/yes/no）、last（剛走的那步）
    render(next, { animate = null } = {}) { state = next; clear(); paint(); if (animate) slide(animate); },
    cancel() { clear(); if (state) paint(); },
    destroy() {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', drop);
      removeEventListener('pointercancel', drop);
      root.innerHTML = '';
      root.classList.remove('board-box');
    },
    get picked() { return picked; },
    handType,
  };
}

export const PROMOTED = { rook: 'dragon', bishop: 'horse', silver: 'promSilver', knight: 'promKnight', lance: 'promLance', pawn: 'promPawn' };
