// 入口的所有文字：封面、導覽、第零章。要做別種棋的入口，換掉這一份就好。
export const HOST = '羊羊老師';

export const HELLO = [
  { say: `嗨，你好！我是${HOST}。歡迎踏上將棋的旅程。`, go: '你好' },
  { say: '接下來，我會陪你一起完成將棋的備課。不會下棋也沒關係。', go: '好啊' },
  { say: '開始之前，有一些基本的概念要先認識。那我們就開始吧！', go: '開始吧' },
];

// 導覽和「怎麼用」共用的寫法：at 是哪一頁，target 是發亮的地方。
// press：要真的按下去才往下走；沒寫就按哪裡都可以，也有「知道了」。free：可以自由操作；look：只看不按。
const TAP = { at: 'board', target: '.host .grid', press: '.cell.can', say: '點一枚下面的棋子看看。', after: '圓點就是它能走的地方。走錯了，旁邊會寫出原因。' };
const SCRIPT = [
  { at: 'live', target: '[data-do="script"]', press: true, before: 'hideScript', say: '這個畫面是投影給孩子看的。你要說的話藏在「老師提示」裡，按下去看看。' },
  { at: 'live', target: '.script', say: '這就是你要說的話，還有現場要注意的事。再按一次「老師提示」就會收起來。' },
];
const CLOCK = { at: 'live', target: '.clock', press: true, say: '這裡會倒數這一段的時間。按一下可以暫停，再按一下繼續。' };
const EXIT = { at: 'live', target: '[data-do="exit"]', press: true, say: '下課了，或是想離開，就按「結束上課」。' };

export const TOUR = [
  { at: 'home', say: '嗨，恭喜你來到這裡！我們今天準備要開始備課嘍。我帶你走一圈，看到發亮的地方就按下去。', go: '出發' },
  { at: 'home', target: '.class-form', free: true, say: '先告訴我，今天上哪一堂、幾分鐘、有幾個學生。簡報和教案會自己跟著變。' },
  { at: 'home', target: '.top [data-tab="plan"]', press: true, say: '完整的教案在「備課」裡，按按看。' },
  { at: 'plan', target: '.plan .slide', say: '每一段要幾分鐘、孩子看什麼、你說什麼，照著做就可以。' },
  { at: 'plan', target: '.today [href="#live"]', press: true, say: '要上課的時候按「開始上課」。現在按按看。' },
  ...SCRIPT, CLOCK,
  { at: 'live', target: '[data-do="next"]', press: true, say: '講完一頁，就按「下一頁」。' },
  EXIT,
  { at: 'home', target: '.top [data-tab="board"]', press: true, say: '想自己擺棋，示範給孩子看，按「展示棋盤」。' },
  TAP,
  { at: 'board', target: '.top [data-tool="help"]', press: true, say: '以後忘記怎麼用，右上角都有「怎麼用」。按按看。' },
  { at: 'board', target: '.help-panel ul', look: true, say: '所有功能都在這裡。以後想學哪一個，就按哪一個，我會帶你做一次。', go: '去最後一站' },
  { at: 'board', target: '.top [data-tab="map"]', before: 'closeHelp', press: true, say: '最後一站是「學習地圖」。我們先看終點，再看怎麼走過去。' },
];

// 「怎麼用」：每一頁右上角都打得開。按一個功能，就帶著做一次。
export const HELP = [
  { group: '備課', items: [
    { name: '選哪一堂、時間和人數', about: '簡報和教案會照著重新排。', steps: [
      { at: 'home', target: '.class-form', free: true, say: '先選要上哪一堂，再選幾分鐘，填有幾個學生。改一個看看，下面的流程會馬上變。' },
      { at: 'home', target: '.flow-bar', say: '這是排好的流程。時間越長，故事越完整，下棋也越久。' }] },
    { name: '看教案', about: '每一段的時間、說法和提醒。', steps: [
      { at: 'home', target: '.top [data-tab="plan"]', press: true, say: '按「備課」。' }, { at: 'plan', target: '.plan .slide', say: '藍字是投影給孩子看的，下面是你要說的話。黃底是孩子要動手做的事。' }] },
    { name: '列印教案', about: '印出來帶進教室。', steps: [{ at: 'plan', target: '[data-do="print"]', look: true, say: '按這裡就會印出完整教案，照你設定的時間和人數。' }] },
    { name: '學習地圖', about: '8 堂課的路線和每堂的重點。', steps: [{ at: 'home', target: '.top [data-tab="map"]', press: true, say: '按「學習地圖」。' }, { at: 'map', target: '.map-nav', say: '用「上一頁」和「下一頁」翻。第 3 頁可以看每一堂的重點。' }] },
  ] },
  { group: '上課', live: true, items: [
    { name: '開始上課和換頁', about: '投影簡報，按鍵盤或簡報筆換頁。', steps: [{ at: 'live', target: '[data-do="next"]', press: true, say: '按「下一頁」。鍵盤的右鍵，或是簡報筆，也可以換頁。' }, { at: 'live', target: '[data-do="prev"]', say: '走過頭了，就按「上一頁」。' }] },
    { name: '老師提示', about: '叫出你要說的話，再按一次收起來。', steps: SCRIPT },
    { name: '跳到別段', about: '時間不夠，或想回頭再講一次。', steps: [{ at: 'live', target: '[data-do="flow"]', press: true, say: '按「流程」，看整堂課分成哪幾段。' }, { at: 'live', target: '.flow', say: '按其中一段，就會直接跳過去。' }] },
    { name: '倒數計時', about: '每一段的剩餘時間，可以暫停。', steps: [CLOCK] },
    { name: '重擺棋盤', about: '走亂了，一鍵擺回去。', steps: [{ at: 'live', target: '[data-do="reset"]', say: '題目或對局走亂了，按這裡就會回到一開始的樣子。沒有棋子可以動的頁面不能按。' }] },
    { name: '全螢幕', about: '讓投影畫面最大。', steps: [{ at: 'live', target: '[data-do="full"]', look: true, say: '按一下變成全螢幕，再按一下恢復。' }] },
    { name: '結束上課', about: '回到首頁。', steps: [EXIT] },
  ] },
  { group: '示範', items: [
    { name: '展示棋盤', about: '完整的將棋盤，兩邊都能動。', steps: [{ at: 'home', target: '.top [data-tab="board"]', press: true, say: '按「展示棋盤」。' }, TAP] },
    { name: '打入', about: '把吃到的棋放回盤上。', steps: [{ at: 'board', target: '.host .hand-bottom', say: '吃到的棋會放在這裡，叫做駒台。輪到自己時，點一下它，再點棋盤上的空格，就放回去了。' }] },
    { name: '讓子和重新開始', about: '拿掉幾枚棋，讓初學的人也能贏。', steps: [{ at: 'board', target: '.match-side select', free: true, say: '在這裡選開局。「十枚落」讓得最多，最適合剛學的孩子。' }, { at: 'board', target: '[data-do="new"]', say: '想重下一盤，按「重新開始」。' }] },
    { name: '退一步', about: '走錯了，退回上一步。', steps: [{ at: 'board', target: '[data-do="undo"]', say: '走過棋之後，按這裡就會退回一步，可以一直退。' }] },
  ] },
  { group: '學生和畫面', items: [
    { name: '學生站', about: '孩子回家練習的地方。', steps: [{ at: 'home', target: '.for-students', free: true, say: '把這個網址傳給家長，打開就是今天這一堂的練習。孩子的紀錄只存在他自己的裝置，這裡看不到。' }] },
    { name: '走法小點和深色畫面', about: '關掉棋子上的小點，或換成深色。', steps: [{ at: 'home', target: '.settings', free: true, say: '孩子熟了，就把走法小點關掉。教室很暗時，可以換成深色。' }] },
  ] },
];

// 第零章：以終為始。最後一步這題，正確答案由測試用規則程式重算。
export const FINISH = { sfen: '4k4/9/4P4/9/9/9/9/9/9 b G 1', view: { cols: [7, 6, 5, 4, 3], rows: [1, 2, 3, 4] }, answer: 'G*5b' };

export const CHAPTER = [
  { id: 'finish', title: '先看終點', say: '學會將棋的孩子，看到這盤棋，會自己找到最後一步。你也試試看：拿起右下角的金將，放到棋盤上，讓玉將逃不掉。' },
  { id: 'after', title: '學會以後', say: '上完 8 堂課，孩子可以自己下完一盤棋，從敬禮開始，也用敬禮結束。' },
  { id: 'road', title: '8 堂課怎麼走', say: '我們從一枚步兵開始，一堂學一件事。按一枚棋子，看看那堂課的重點。' },
  { id: 'tools', title: '帶著這些工具', say: '備課和上課會用到這四樣，按名字就能打開。忘記怎麼用，右上角都有「怎麼用」。' },
];

export const AFTER = [
  ['開始前', '自己擺好 40 枚棋子，看著對方說「請多指教」。'],
  ['下棋時', '八種棋子都會走，還會把吃到的棋放回盤上，變成自己的幫手。'],
  ['最後', '看得出玉將哪裡逃不掉，找得到將死的那一步。'],
  ['下完後', '輸了會說「我輸了」，也說得出下次想怎麼走。'],
];

export const TOOLS = [
  { name: '教案', href: '#plan', about: '照你的時間和人數排好，有照唸稿、動手活動和提醒，可以列印。' },
  { name: '上課模式', href: '#live', about: '投影用的簡報，有故事、大棋盤和倒數。' },
  { name: '展示棋盤', href: '#board', about: '完整的將棋盤，隨時擺棋示範。' },
  { name: '學生站', href: '../play/', about: '孩子回家做練習、玩小遊戲、留下自己的紀錄。' },
];
