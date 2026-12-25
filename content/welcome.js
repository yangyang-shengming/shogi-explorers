// 入口的所有文字：封面、導覽、第零章。要做別種棋的入口，換掉這一份就好。
export const HOST = '楊洋老師';

export const HELLO = [
  { say: `嗨，你好！我是${HOST}。歡迎踏上將棋的旅程。`, go: '你好' },
  { say: '接下來，我會陪你一起完成將棋的備課。不會下棋也沒關係。', go: '好啊' },
  { say: '開始之前，有一些基本的概念要先認識。那我們就開始吧！', go: '開始吧' },
];

// 導覽：at 是哪一頁，target 是發亮的地方。press：要真的按下去才往下走；沒寫就按哪裡都可以，也有「知道了」。
export const TOUR = [
  { at: 'plan', say: '嗨，恭喜你來到備課頁！我們今天準備要開始備課嘍。我帶你走一圈，看到發亮的地方就按下去。', go: '出發' },
  { at: 'plan', target: '.need', say: '上課前先看這裡。要準備的東西都寫好了。' },
  { at: 'plan', target: '.plan li', say: '這是教案。每一步要幾分鐘、孩子看什麼、你說什麼，照著做就可以。' },
  { at: 'plan', target: '.today [href="#live"]', press: true, say: '要上課的時候按「開始上課」。現在按按看。' },
  { at: 'live', target: '[data-do="script"]', press: true, before: 'hideScript', say: '這個畫面是投影給孩子看的。你要說的話藏在「老師提示」裡，按下去看看。' },
  { at: 'live', target: '.script', say: '這就是你要說的話，還有現場要注意的事。再按一次「老師提示」就會收起來。' },
  { at: 'live', target: '.clock', press: true, say: '這裡會倒數這一步的時間。按一下可以暫停。' },
  { at: 'live', target: '[data-do="next"]', press: true, say: '講完一步，就按「下一步」。' },
  { at: 'live', target: '[data-do="exit"]', press: true, say: '下課了，或是想回來備課，就按「結束上課」。' },
  { at: 'plan', target: '.top [data-tab="board"]', press: true, say: '想自己擺棋，示範給孩子看，按「展示棋盤」。' },
  { at: 'board', target: '.host .grid', press: '.cell.can', say: '點一枚下面的棋子看看。', after: '圓點就是它能走的地方。走錯了，旁邊會寫出原因。' },
  { at: 'board', target: '.top [data-tab="map"]', press: true, say: '最後一站是「學習地圖」。我們先看終點，再看怎麼走過去。' },
];

// 第零章：以終為始。最後一步這題，正確答案由測試用規則程式重算。
export const FINISH = { sfen: '4k4/9/4P4/9/9/9/9/9/9 b G 1', view: { cols: [7, 6, 5, 4, 3], rows: [1, 2, 3, 4] }, answer: 'G*5b' };

export const CHAPTER = [
  { id: 'finish', title: '先看終點', say: '學會將棋的孩子，看到這盤棋，會自己找到最後一步。你也試試看：拿起右下角的金將，放到棋盤上，讓玉將逃不掉。' },
  { id: 'after', title: '學會以後', say: '上完 8 堂課，孩子可以自己下完一盤棋，從敬禮開始，也用敬禮結束。' },
  { id: 'road', title: '8 堂課怎麼走', say: '我們從一枚步兵開始，一堂學一件事。按一枚棋子，看看那堂課的重點。' },
  { id: 'tools', title: '帶著這些工具', say: '備課和上課會用到這四樣，按名字就能打開。準備好，就從第 1 堂開始。' },
];

export const AFTER = [
  ['開始前', '自己擺好 40 枚棋子，看著對方說「請多指教」。'],
  ['下棋時', '八種棋子都會走，還會把吃到的棋放回盤上，變成自己的幫手。'],
  ['最後', '看得出玉將哪裡逃不掉，找得到將死的那一步。'],
  ['下完後', '輸了會說「我輸了」，也說得出下次想怎麼走。'],
];

export const TOOLS = [
  { name: '教案', href: '#plan', about: '每一步的時間、照唸稿、動手活動和提醒，可以列印。' },
  { name: '上課模式', href: '#live', about: '投影用的大棋盤和倒數，老師提示按一下才出現。' },
  { name: '展示棋盤', href: '#board', about: '完整的將棋盤，隨時擺棋示範。' },
  { name: '學生站', href: '../play/', about: '孩子回家做練習、玩步兵對決、留下自己的紀錄。' },
];
