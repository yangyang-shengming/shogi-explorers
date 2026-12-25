// 每一堂都會用到的段落：休息、下小遊戲、收棋，還有依人數改變的提醒。
export const START = { sfen: 'lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1', label: '開局的樣子' };
export const RULES = ['老師說話時，手放膝蓋。', '別人在想的時候，不出聲教他。', '不管輸贏，都說完禮貌話再離開。'];

export const crowdTip = n => (n === 1 ? '讓他自己上來點，不用急著告訴他答案。' : n <= 6 ? '人不多，讓每個人都上來點一次。' : n <= 20 ? '先請全班用手指比，再請一個人上來點。' : '先請全班用手指比，再請一整排一起回答，才不會等太久。');

// 時間夠長才講的幕，寫在故事的 from
export const tellStory = (story, m) => story.filter(s => m >= s.from).map(({ id, from, ...s }) => ({ ...s, visual: { scene: id } }));

export const rest = { title: '休息', slides: [{ title: '休息一下', screen: '喝水、上廁所、動一動。', visual: { timer: true }, talk: ['時間到，聽到口號就回座位。'], watch: '棋子先留在桌上，請孩子離開座位時不要碰別組的棋。' }] };

// 全班一起下，和兩人一組的小遊戲。win：怎麼算贏；setup：怎麼擺；limits：今天的限制；think：第二盤想什麼；stuck：卡住時的提醒
export function play({ n, g, duel, game, name, win, setup, limits, think, stuck }) {
  const rounds = Math.max(1, Math.floor(duel / 9));
  const again = n <= 2 ? '換另一個人先走。' : n === 3 ? '換一個人當小裁判。' : '每人往右移一個位子，換一個新對手。';
  return {
    together: { title: '全班一起下', slides: [{
      title: n === 1 ? '邊下邊說' : '全班對老師', screen: n === 1 ? '走之前，先說你在想什麼。' : '討論 30 秒，再決定走哪一步。', visual: { duel: game },
      talk: n === 1 ? ['我們一起下一盤。走之前，先告訴我你在想什麼。'] : ['這一盤是你們全部對我一個。', '和旁邊的人討論，再舉手表決。', '為什麼選這一步？'],
      hands: n === 1 ? '孩子走下方，老師走上方。' : '全班走下方，老師走上方。', watch: '老師可以故意走錯一步，看有沒有人發現。',
    }] },
    duel: { title: name, slides: [
      { title: n === 1 ? `和老師下：${name}` : `兩人一組：${name}`, screen: `輪流走一步。${win}`, visual: { duel: game },
        talk: [...setup, '丟 5 枚步兵決定誰先走。「步」比較多，丟的人先走；「と」比較多，對方先走。', ...limits, ...(g.trio ? ['三個人的那一組，一個人當小裁判，看走法對不對。'] : []), '開始前要說什麼？對，請多指教。'],
        hands: `${g.text}，下${rounds > 1 ? '第一盤' : '一盤'}。時間到還沒下完，就數誰吃得多。`, watch: `棋盤只用中間 5 格乘 5 格，可以用紙條圍起來。步兵走到底就先停住。${stuck}` },
      ...(rounds > 1 ? [{ title: '換對手，再下一盤', screen: again, visual: { duel: game }, talk: ['先說「謝謝指教」，再換位子。', think], hands: `再下 ${rounds - 1} 盤，每盤大約 ${Math.floor(duel / rounds)} 分鐘。`, watch: '第一盤輸的孩子，可以讓他自己選先走或後走。' }] : []),
    ] },
  };
}

export const closing = ({ n, next }) => ({ title: '收棋和敬禮', slides: [
  { title: '收棋和敬禮', screen: '輸的人說：我輸了。一起說：謝謝指教。', visual: { board: START },
    talk: ['輸的人說「我輸了」，然後兩個人一起說「謝謝指教」。', '下棋的時候是對手。下完了，兩邊的棋子收進同一個盒子，又是好朋友。', '收的時候一起數，看看有沒有 40 枚。'], hands: '一起收棋子，數到 40。', watch: '輸了不開心是正常的。可以說：「你願意說我輸了，這很不容易。」' },
  { title: '今天學會什麼', screen: '說一件今天學會的事。', visual: { host: true },
    talk: [n <= 12 ? '每個人說一件今天學會的事，和別人一樣也可以。' : '先告訴旁邊的人，我再請 3 個人說。', `下一堂，我們要認識${next}。`], hands: n <= 12 ? '輪流說一句。' : '和旁邊的人互相說一句。', watch: '下課前把學生站的網址傳給家長，孩子回家可以練習。' },
] });
