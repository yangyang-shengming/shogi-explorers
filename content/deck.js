// 簡報產生器：依這堂課幾分鐘、有幾個學生，排出不一樣的簡報。教案和上課模式都用這一份。
// 順序的依據寫在 docs/teaching.md。
import { STORY } from './story.js';
import { HOST } from './welcome.js';

export const LIMITS = { minutes: [40, 120], students: [1, 40] };
export const PRESETS = [40, 60, 90];
const whole = (v, [min, max], fallback) => (Number.isFinite(Number(v)) && v !== '' && v !== null ? Math.max(min, Math.min(max, Math.round(Number(v)))) : fallback);
export const cleanClass = c => ({ minutes: whole(c?.minutes, LIMITS.minutes, 60), students: whole(c?.students, LIMITS.students, 12) });

// 兩人一組。單數時有一組 3 人，多出來的當小裁判。
export function groups(n) {
  const sets = Math.max(1, Math.floor(n / 2));
  const trio = n > 1 && n % 2 === 1;
  const pairs = trio ? sets - 1 : sets;
  const text = n === 1 ? '老師和他一組' : [pairs && `${pairs} 組 2 人`, trio && '1 組 3 人'].filter(Boolean).join('，');
  return { sets, trio, pairs, text };
}

// 每一段在 40、60、90、120 分鐘的課各佔幾分鐘，中間的長度按比例算。步兵對決用剩下的時間。
const TIME = {
  intro: [3, 5, 8, 9], rules: [2, 3, 5, 5], story: [3, 6, 10, 12], pile: [4, 6, 8, 10], mine: [3, 4, 5, 6],
  pawn: [5, 7, 9, 11], king: [5, 6, 8, 10], danger: [3, 4, 5, 6], close: [4, 6, 7, 8],
};
const AT = [40, 60, 90, 120];
function share(id, m) {
  if (id === 'rest') return m < 80 ? 0 : m < 105 ? 5 : 10;
  if (id === 'together') return m < 100 ? 0 : 12;
  const i = m >= 90 ? 2 : m >= 60 ? 1 : 0;
  const [a, b] = [TIME[id][i], TIME[id][i + 1]];
  return Math.round(a + (b - a) * (m - AT[i]) / (AT[i + 1] - AT[i]));
}

const START = { sfen: 'lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1', label: '開局的樣子' };
const PAIR = { sfen: '9/9/9/9/9/3K1P3/9/9/9 b - 1', view: { cols: [7, 6, 5, 4, 3], rows: [5, 6, 7] }, label: '要找的兩種棋子' };

// 課堂固定的開場。第一堂一定有自我介紹和班規。
function opening({ m, n, intro }) {
  const meet = n === 1 ? { screen: '你叫什麼名字？最喜歡玩什麼遊戲？', talk: ['老師先說，再換你說。'], hands: '看著對方，說出名字和喜歡的遊戲。' }
    : n <= Math.min(8, (intro - 1) * 3) ? { screen: '輪流說：我叫什麼名字，我喜歡玩什麼。', talk: ['我們輪流介紹，每個人說兩句就好。', '別人說話的時候，眼睛看著他。'], hands: `${n} 個人輪流站起來，每人大約 20 秒。` }
      : n <= 20 ? { screen: '和旁邊的人說：我叫什麼名字，我喜歡玩什麼。', talk: ['先和旁邊的人互相介紹。', '等一下我請 3 個人，介紹他旁邊的朋友。'], hands: '兩人一組互相介紹，再請 3 個人站起來說。' }
        : { screen: '聽到和自己一樣的，就站起來。', talk: ['喜歡玩遊戲的，請站起來。', '下過棋的，請站起來。', '第一次聽到將棋的，請站起來。'], hands: '老師唸一句，符合的人站起來，再坐下。' };
  return {
    intro: { title: '自我介紹', slides: [
      { title: '大家好', screen: `我是${HOST}。今天，我們一起認識將棋。`, visual: { host: true },
        talk: [`大家好，我是${HOST}。`, '我最喜歡的棋子是（說一枚），因為（說一個原因）。'], watch: '站到孩子前面，不要站在電腦後面。先聊一句和將棋無關的事，孩子比較敢開口。' },
      { title: '換你們介紹', visual: { board: START }, ...meet, talk: [...meet.talk, '最後看著對方，一起說「請多指教」。下將棋之前都要說這句話。'], watch: n > 20 ? '人多時不要輪流說，坐著等的孩子會分心。名字之後再慢慢記。' : '孩子不想說話時，讓他揮揮手就好，不要勉強。' },
    ] },
    rules: { title: '班規', slides: [
      { title: '三條班規', screen: '記得這三件事。', visual: { list: ['老師說話時，手放膝蓋。', '別人在想的時候，不出聲教他。', '不管輸贏，都說完禮貌話再離開。'] },
        talk: ['我們的班規只有三條，跟我唸一次。', '為什麼不能教別人下？因為自己想出來的，才會最開心。'], hands: '每唸完一條，全班比一個「讚」。', watch: '只講三條，講清楚為什麼。之後有人忘記，指著螢幕上的那一條就好。' },
      { title: '集合口號', screen: '老師喊「將棋」，大家喊「探險隊」，手放膝蓋。', visual: { call: ['將棋', '探險隊'] },
        talk: ['聽到「將棋」，就喊「探險隊」，然後手放膝蓋，嘴巴關起來。', '我們來練習，看看誰最快。'], hands: '練習 3 次：小聲一次、大聲一次、最快安靜一次。', watch: '這個口號整堂課都會用到，一定要練到全班都會停。' },
      ...(m >= 80 ? [{ title: '第四條班規', screen: '你覺得還需要哪一條？', visual: { list: ['老師說話時，手放膝蓋。', '別人在想的時候，不出聲教他。', '不管輸贏，都說完禮貌話再離開。', '我們自己想的：'] },
        talk: ['第四條由你們決定。', '想一想：怎麼做，大家下棋會更開心？'], hands: n === 1 ? '和老師一起想一條。' : '和旁邊的人討論 1 分鐘，再舉手選一條。', watch: '把孩子說的話寫在白板上，用他們自己的句子。' }] : []),
    ] },
    story: { title: '故事：小步的第一天', slides: STORY.filter(s => m >= s.from).map((s, i) => ({
      title: s.title, screen: s.screen, talk: s.talk, visual: { scene: s.id },
      ...(i === 0 && { hands: '每人拿一枚步兵放在手心。它就是小步。' }), ...(s.id === 'step' && { hands: '把手上的小步往前推一格。' }),
      watch: s.watch,
    })) },
  };
}

function lessonOne({ m, n, g, duel }) {
  const long = m >= 80;
  const crowd = n === 1 ? '讓他自己上來點，不用急著告訴他答案。' : n <= 6 ? '人不多，讓每個人都上來點一次。' : n <= 20 ? '先請全班用手指比，再請一個人上來點。' : '先請全班用手指比，再請一整排一起回答，才不會等太久。';
  const rounds = Math.max(1, Math.floor(duel / 9));
  const again = n <= 2 ? '換另一個人先走。' : n === 3 ? '換一個人當小裁判。' : '每人往右移一個位子，換一個新對手。';
  const partner = n === 1 ? '老師和孩子' : '兩人';
  return {
    pile: { title: '推棋山', slides: [{
      title: '推棋山', screen: '用一根手指，把棋子推出棋盤。發出聲音就換人。', visual: { board: PAIR },
      talk: ['讓小步回到盒子裡，我們來玩一個遊戲。', '把盒子倒扣在棋盤中間，慢慢拿起來，棋子就變成一座山。', '停。看看你們的棋子，哪一種最多？那就是步兵。', '再找找看，哪一枚寫著「玉將」或「王將」？兩枚走法一樣，它們是今天的主角。'],
      hands: '輪流推，最後 1 分鐘找出螢幕上的兩種棋子。', watch: `要停下來時喊口號，等安靜了再說下一句。塑膠棋子很滑，山容易倒，可以改成推一枚就換人。${n > 20 ? `先請小幫手發完 ${g.sets} 副棋，再說明玩法。` : ''}`,
    }] },
    mine: { title: '哪些是我的棋', slides: [{
      title: '哪些是我的棋', screen: '尖尖的那一頭朝著對方，就是自己的棋。', visual: { puzzle: '1-1' },
      talk: ['還記得小步的問題嗎？大家都長得一樣，要怎麼分是誰的？', '看尖尖的那一頭。尖頭朝著對方，就是我的棋。', '哪幾枚是我們這邊的？'],
      hands: '每人拿 5 枚步兵和 1 枚玉將，尖頭都朝向對方。', watch: `${crowd}右下那枚離我們很近，卻是對方的，剛好拿來問：「為什麼它不是我們的？」`,
    }] },
    pawn: { title: '步兵', slides: [
      ...(long ? [{ title: '步兵往前走', screen: '步兵一次往前走一格。', visual: { puzzle: '1-2' }, talk: ['小步是怎麼走的？對，一次往前一格。', '走到圈圈要幾步？我們一起數。'], hands: '用自己的步兵走 3 步，一邊走一邊數。', watch: crowd }] : []),
      { title: '步兵怎麼吃', screen: '步兵怎麼走，就怎麼吃。', visual: { puzzle: '1-3' },
        talk: ['步兵只會往前走一格，不會後退。', '前面三枚都是對方的棋，步兵吃得到哪一枚？先用手指比出來，我數到三。', '吃棋有順序：先拿走對方的棋，放到自己右手邊，再把自己的步兵走過去。'],
        hands: `${partner}各放一枚步兵，面對面靠在一起，輪流練習吃棋的動作。`, watch: '學過西洋棋的孩子會說「斜斜吃」。跟他說：「西洋棋是斜斜吃，將棋的步兵是直直吃。」先把自己的棋疊上去再抽走對方的，也沒關係，不用一直糾正。' },
    ] },
    king: { title: '玉將', slides: [
      { title: '玉將怎麼走', screen: '玉將八個方向都能走，一次一格。', visual: { puzzle: '1-4' },
        talk: ['這是玉將，整盤棋最重要的一枚。它被抓到就輸了。', '前後左右、斜斜的都可以，一次一格。', '從這裡走到圈圈，最少要幾步？'],
        hands: `把橡皮擦放在棋盤上當終點，玉將走過去。${partner}輪流，比誰的步數少。`, watch: '有人會先直走再橫走，要 6 步。請他再找一條斜的路。做得快的，請他把橡皮擦放到玉將後面，練習往後走。' },
      ...(long ? [{ title: '玉將去吃棋', screen: '用玉將吃掉兩枚步兵，路上要小心。', visual: { puzzle: '1-5' }, talk: ['玉將也會吃棋，走到哪裡就吃到哪裡。', '可是步兵的正前方不能站，會被吃掉。', '誰想到一條安全的路？'], watch: `${crowd}這題比較難，走錯了螢幕會說原因，照著唸就好。` }] : []),
    ] },
    rest: { title: '休息', slides: [{ title: '休息一下', screen: '喝水、上廁所、動一動。', visual: { timer: true }, talk: ['時間到，聽到口號就回座位。'], watch: '棋子先留在桌上，請孩子離開座位時不要碰別組的棋。' }] },
    danger: { title: '玉將不能去的地方', slides: [{
      title: '玉將不能去的地方', screen: '走過去會被吃掉的格子，玉將不能去。', visual: { puzzle: '1-6' },
      talk: ['玉將很重要，不可以自己走到會被吃掉的地方。', '對方的步兵朝哪邊走？它的正前方就是危險格。', '找找看，這裡有 2 格不能去。'],
      watch: `${crowd}孩子看反時，請他站到螢幕另一邊，從對方的方向看。`,
    }] },
    together: { title: '全班一起下', slides: [{
      title: n === 1 ? '邊下邊說' : '全班對老師', screen: n === 1 ? '走之前，先說你在想什麼。' : '討論 30 秒，再決定走哪一步。', visual: { duel: true },
      talk: n === 1 ? ['我們一起下一盤。走之前，先告訴我你在想什麼。'] : ['這一盤是你們全部對我一個。', '和旁邊的人討論，再舉手表決。', '為什麼選這一步？'],
      hands: n === 1 ? '孩子走下方，老師走上方。' : '全班走下方，老師走上方。', watch: '老師可以故意走錯一步，看有沒有人發現。',
    }] },
    duel: { title: '步兵對決', slides: [
      { title: n === 1 ? '和老師下：步兵對決' : '兩人一組：步兵對決', screen: '輪流走一步。先吃到 3 枚步兵的人贏。', visual: { duel: true },
        talk: ['照著螢幕擺：每人 5 枚步兵、1 枚玉將。', '丟 5 枚步兵決定誰先走。「步」比較多，丟的人先走；「と」比較多，對方先走。', '今天不能翻面，吃到的棋先放在右手邊，還不能拿來用。', ...(g.trio ? ['三個人的那一組，一個人當小裁判，看走法對不對。'] : []), '開始前要說什麼？對，請多指教。'],
        hands: `${g.text}，下${rounds > 1 ? '第一盤' : '一盤'}。時間到還沒下完，就數誰吃得多。`, watch: '棋盤只用中間 5 格乘 5 格，可以用紙條圍起來。步兵走到底就先停住。有人卡很久時，提醒他：「讓玉將站到步兵後面保護它。」' },
      ...(rounds > 1 ? [{ title: '換對手，再下一盤', screen: again, visual: { duel: true }, talk: ['先說「謝謝指教」，再換位子。', '這一盤，試試看先想好再走：「走過去，對方吃得到嗎？」'], hands: `再下 ${rounds - 1} 盤，每盤大約 ${Math.floor(duel / rounds)} 分鐘。`, watch: '第一盤輸的孩子，可以讓他自己選先走或後走。' }] : []),
    ] },
    close: { title: '收棋和敬禮', slides: [
      { title: '收棋和敬禮', screen: '輸的人說：我輸了。一起說：謝謝指教。', visual: { board: START },
        talk: ['輸的人說「我輸了」，然後兩個人一起說「謝謝指教」。', '下棋的時候是對手。下完了，兩邊的棋子收進同一個盒子，又是好朋友。', '收的時候一起數，看看有沒有 40 枚。'], hands: '一起收棋子，數到 40。', watch: '輸了不開心是正常的。可以說：「你願意說我輸了，這很不容易。」' },
      { title: '今天學會什麼', screen: '說一件今天學會的事。', visual: { host: true },
        talk: [n <= 12 ? '每個人說一件今天學會的事，和別人一樣也可以。' : '先告訴旁邊的人，我再請 3 個人說。', '下一堂，我們要認識金將和銀將。'], hands: n <= 12 ? '輪流說一句。' : '和旁邊的人互相說一句。', watch: '下課前把學生站的網址傳給家長，孩子回家可以練習。' },
    ] },
  };
}

// 順序、流程圖上的短名稱、屬於哪個階段
const PARTS = {
  intro: ['自我介紹', 'open'], rules: ['班規', 'open'], story: ['故事', 'open'], pile: ['推棋山', 'learn'], mine: ['認棋子', 'learn'], pawn: ['步兵', 'learn'], king: ['玉將', 'learn'],
  rest: ['休息', 'rest'], danger: ['危險格', 'learn'], together: ['全班下', 'play'], duel: ['步兵對決', 'play'], close: ['收棋', 'play'],
};
const ORDER = Object.keys(PARTS);

export function buildDeck(input) {
  const { minutes: m, students: n } = cleanClass(input);
  const g = groups(n);
  const time = Object.fromEntries(ORDER.filter(id => id !== 'duel').map(id => [id, share(id, m)]));
  time.duel = m - Object.values(time).reduce((a, b) => a + b, 0);
  const parts = { ...opening({ m, n, intro: time.intro }), ...lessonOne({ m, n, g, duel: time.duel }) };
  let from = 0;
  const sections = ORDER.filter(id => time[id] > 0).map(id => { const s = { id, short: PARTS[id][0], phase: PARTS[id][1], minutes: time[id], from, to: from + time[id], ...parts[id] }; from = s.to; return s; });
  const slides = sections.flatMap((s, i) => s.slides.map((slide, k) => ({ ...slide, section: i, first: k === 0 })));
  return {
    minutes: m, students: n, groups: g, sections, slides,
    need: [`${g.sets} 副將棋，木頭棋子比較好玩`, `先拿出 ${n} 枚步兵，說故事時每人發一枚`, `${g.sets} 塊橡皮擦，當玉將的終點`, '投影幕或大螢幕', ...(n > 20 ? [`${Math.ceil(n / 10)} 位小幫手，負責發棋和收棋`] : [])],
  };
}

export const TROUBLE = [
  ['年紀小，還聽不懂走法', '推棋山之後改玩夾將棋。每人 9 枚步兵，一邊用「步」、一邊翻到「と」。每枚都能直走或橫走，幾格都可以，但不能跳過別的棋。用兩枚從左右或上下夾住一枚，就能吃掉它，斜的不算。先吃到 5 枚的人贏。'],
  ['時間不夠了', '跳過「玉將不能去的地方」，直接玩步兵對決。最後的收棋和敬禮一定要留。'],
  ['一直把棋子放反', '請他把尖頭對著對手的肚子，每走完一步檢查一次。'],
  ['步兵想要後退', '請他想想小步的故事：步兵不會後退。尖頭朝哪邊，就往哪邊走。'],
  ['已經會走了，覺得太簡單', '請他先想好再走：「這枚步兵走過去，對方吃得到嗎？」或到學生站挑戰「老步」。'],
];
export const SOURCES = [
  ['教初學孩子的五個方法（中倉彰子女流棋士）', 'https://www.i-tsu-tsu.co.jp/blog/methods-to-teach-shogi-for-bigginer-kids/'],
  ['讓孩子專心的五種練習（中倉彰子女流棋士）', 'https://www.i-tsu-tsu.co.jp/blog/concentrate-on-playing-shogi/'],
  ['夾將棋的玩法（日本將棋連盟）', 'https://www.shogi.or.jp/knowledge/hasami_shogi/'],
  ['小學將棋課紀錄（日本將棋連盟）', 'https://www.shogi.or.jp/news/view.php?id=9d409eec28a73e0f'],
];
