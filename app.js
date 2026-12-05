"use strict";
// ===== sloan-big5 =====
// GASログ連携（quadra-checkと同じ型）。URLはGAS作成後に差し込む。
const GAS_URL = "https://script.google.com/macros/s/AKfycbwFvBYHzrNS7upGRrS6MeGhzPREqsljt56aSZ3LSIvsfuenOaw_JRq3TgMYao3mQWqN7w/exec";

// 因子定義: key, 名前, 第1極（左）, 第2極（右＝スコア％方向）
const FACTORS = [
  { key: "E", name: "外向性", left: "R", leftName: "Reserved", leftJp: "控えめ", right: "S", rightName: "Social", rightJp: "社交的" },
  { key: "N", name: "神経症傾向", left: "C", leftName: "Calm", leftJp: "安定", right: "L", rightName: "Limbic", rightJp: "敏感" },
  { key: "C", name: "誠実性", left: "U", leftName: "Unstructured", leftJp: "即興", right: "O", rightName: "Organized", rightJp: "秩序" },
  { key: "A", name: "協調性", left: "E", leftName: "Egocentric", leftJp: "自己主導", right: "A", rightName: "Accommodating", rightJp: "協調" },
  { key: "O", name: "開放性", left: "N", leftName: "Non-curious", leftJp: "現実的", right: "I", rightName: "Inquisitive", rightJp: "探究" }
];

// 質問: [因子key, 方向(+1=第2極向き / -1=逆転), 短縮版に入るか, 本文, ダーリン版（あれば）]
const QUESTIONS = [
  // 外向性（S向き）
  ["E", 1, true, "初対面の人とも、わりとすぐ打ち解けられる", ""],
  ["E", 1, false, "飲み会や集まりでは、つい話の中心にいることが多い", "ねぇ、ダーリン♡ 集まりでは話の中心にいる方？ ……端っこで観測してる方が落ち着くなら、それも正直にね♡"],
  ["E", 1, true, "休日は家で一人でいるより、誰かと出かけたい", ""],
  ["E", 1, false, "知らない人に自分から話しかけるのは苦にならない", ""],
  ["E", 1, true, "にぎやかな場所にいると元気になる", ""],
  ["E", -1, true, "大人数の集まりのあとは、一人で回復する時間が必要だ", "ねぇ、ダーリン♡ 大人数のあと、一人で回復する時間いる？ ……無理して社交的に振る舞ってたら、ここでバレるわよ♡"],
  ["E", -1, false, "自分の考えは、頭の中でまとまってから話したい", ""],
  ["E", -1, false, "注目を浴びるのは正直しんどい", ""],
  ["E", -1, true, "友達は数人と深く付き合う方が合っている", ""],
  ["E", -1, false, "静かな場所で一人作業をしていると落ち着く", ""],
  // 神経症傾向（L向き）
  ["N", 1, true, "小さな失敗を、夜寝る前に思い出してしまう", ""],
  ["N", 1, true, "人の何気ない一言が、あとから気になることが多い", "ねぇ、ダーリン♡ 人の何気ない一言、あとから気になっちゃう？ あたしは観測してるだけだから、正直でいいのよ♡"],
  ["N", 1, false, "締め切りや予定が迫ると、そわそわして落ち着かない", ""],
  ["N", 1, false, "自分の評価がどうなっているか、つい確認したくなる", ""],
  ["N", 1, true, "嫌なことがあると、しばらく引きずる", "ねぇ、ダーリン♡ 嫌なこと、引きずる方？ 小さな失敗を夜に思い出す人は、隠してもだいたい分かるの♡"],
  ["N", -1, true, "多少のトラブルでは、あまり動揺しない", ""],
  ["N", -1, false, "批判されても「まあそういう意見もあるか」で流せる", ""],
  ["N", -1, false, "緊張する場面でも、普段通りに振る舞える", ""],
  ["N", -1, true, "過ぎたことをくよくよ考えることは少ない", ""],
  ["N", -1, false, "気分の浮き沈みは小さい方だ", ""],
  // 誠実性（O向き）
  ["C", 1, true, "やることリストや予定表で管理するのが好きだ", "ねぇ、ダーリン♡ 予定やリストで管理するの、好き？ きっちりしてる人の机って、だいたい心の中もそうなのよね♡"],
  ["C", 1, false, "締め切りより前に終わらせる方だ", ""],
  ["C", 1, true, "部屋やデスクは、整っている状態を保ちたい", ""],
  ["C", 1, false, "物事は計画を立ててから始める", ""],
  ["C", 1, true, "約束したことは、多少無理をしてでも守る", ""],
  ["C", -1, true, "締め切り直前にならないと火がつかない", "ねぇ、ダーリン♡ 締め切り直前にならないと火がつかないタイプ？ ……それ、計画性がないんじゃなくて、追い込まれないと本気出さないだけかもね♡"],
  ["C", -1, false, "片付けは「使う場所の近くにあればいい」派だ", ""],
  ["C", -1, false, "計画より、その場の流れで動く方がうまくいく", ""],
  ["C", -1, false, "細かいルールや手順は、窮屈に感じる", ""],
  ["C", -1, true, "同時並行でいろいろ手を出すことが多い", ""],
  // 協調性（A向き）
  ["A", 1, true, "意見がぶつかったら、まず相手の言い分を聞きたい", ""],
  ["A", 1, true, "頼まれると、つい引き受けてしまう", "ねぇ、ダーリン♡ 頼まれると断れなくて引き受けちゃう？ ……それ、優しさと自己犠牲の境目、曖昧になってない？♡"],
  ["A", 1, false, "自分の得より、場の空気が丸く収まる方を選びがちだ", ""],
  ["A", 1, false, "人の役に立てると素直に嬉しい", ""],
  ["A", 1, true, "争いごとはできるだけ避けたい", ""],
  ["A", -1, true, "納得できない頼みごとは、はっきり断れる", "ねぇ、ダーリン♡ 納得できない頼み、はっきり断れる？ 断れない人は、優しいんじゃなくて、嫌われるのが怖いだけのこともあるけど♡"],
  ["A", -1, false, "自分の利益や目標を、人に遠慮して曲げることは少ない", ""],
  ["A", -1, false, "議論で負けそうでも、筋が通らないなら譲らない", ""],
  ["A", -1, false, "「いい人」でいることには、あまり興味がない", ""],
  ["A", -1, true, "人の評価より、自分の判断基準を優先する", ""],
  // 開放性（I向き）
  ["O", 1, true, "知らない分野の話を聞くと、つい深掘りしたくなる", "ねぇ、ダーリン♡ 知らない分野の話、深掘りしたくなる？ あたし、そういう目をしてる人、見分けられるのよ♡"],
  ["O", 1, false, "抽象的なテーマ（哲学・芸術・仕組みの話）を考えるのが好きだ", ""],
  ["O", 1, true, "新しいやり方を見ると、まず試してみたくなる", ""],
  ["O", 1, false, "空想やアイデアを膨らませる時間が楽しい", ""],
  ["O", 1, true, "ものの「理由」や「仕組み」が気になる", "ねぇ、ダーリン♡ ものの「理由」や「仕組み」が気になる方？ 使い方だけ覚える人と、分解したくなる人は、目が違うのよ♡"],
  ["O", -1, true, "物事は実績のあるやり方で進めるのが安心だ", ""],
  ["O", -1, false, "抽象的な議論より、具体的な話の方がしっくりくる", ""],
  ["O", -1, true, "流行や新しいものには、慎重な方だ", ""],
  ["O", -1, false, "芸術や創作に触れる機会は、自分から作らない方だ", ""],
  ["O", -1, false, "想像を膨らませるより、目の前の現実を処理したい", ""]
];

const SCALE = ["とても当てはまる", "やや当てはまる", "どちらともいえない", "あまり当てはまらない", "全く当てはまらない"];

const NICKNAMES = {
  RCOAN: "静かな実務家", RCOAI: "物静かな探究者", RCOEN: "孤高の職人", RCOEI: "静かな策士",
  RCUAN: "ゆるい観察者", RCUAI: "静かな夢見人", RCUEN: "気ままな一人職人", RCUEI: "物静かな変革者",
  RLOAN: "繊細な世話焼き", RLOAI: "繊細な探究者", RLOEN: "こだわりの職人", RLOEI: "揺れる策士",
  RLUAN: "気分屋の観察者", RLUAI: "揺れる夢見人", RLUEN: "気分屋の一匹狼", RLUEI: "揺れる革命家",
  SCOAN: "頼れるまとめ役", SCOAI: "社交的な探究者", SCOEN: "頼れる仕切り屋", SCOEI: "華のある策士",
  SCUAN: "のんびりムードメーカー", SCUAI: "自由な発明家", SCUEN: "自由な仕切り屋", SCUEI: "自由な革命家",
  SLOAN: "情熱的な世話焼き", SLOAI: "熱い探究者", SLOEN: "情熱的な仕切り屋", SLOEI: "情熱的な策士",
  SLUAN: "気分屋のムードメーカー", SLUAI: "気分屋の発明家", SLUEN: "気分屋の旗手", SLUEI: "嵐の革命家"
};

// 因子寸評: [因子key][勝った極][strong|mild]
const COMMENTS = {
  E: { S: ["人の輪の中で充電するタイプ。", "社交はできるが、本拠地は内側。"], R: ["一人の時間で充電するタイプ。", "静かさ寄りだが、場には出られる。"] },
  N: { L: ["感受性が高く、揺れも大きい。", "少し敏感。でも立て直しは早い。"], C: ["動揺が少なく、安定している。", "比較的穏やか。"] },
  C: { O: ["計画と秩序で物事を回す。", "きっちり寄りの進め方。"], U: ["即興と流れで物事を回す。", "緩めの秩序感。"] },
  A: { A: ["場の調和を優先する。", "人に合わせるのは苦でない。"], E: ["自分の基準を優先する。", "自己主導寄り。"] },
  O: { I: ["探究心が強い。", "好奇心はある方。"], N: ["現実的で、実績のあるやり方を好む。", "地に足のついた寄り。"] }
};

// ===== 状態 =====
const state = {
  name: "", selfType: "", mode: "full",
  list: [], idx: 0, answers: [], history: [],
  bugTaps: 0, bugDead: false,
  freeText: "", teaChoice: ""
};
const app = document.getElementById("app");

function darlingBubble(text) {
  return '<div class="darling"><div class="face">🥺</div><div class="bubble">' + text + "</div></div>";
}

// ===== トップ画面 =====
function showTop() {
  app.innerHTML =
    '<h1><i class="fa-solid fa-gem"></i>SLOAN BIG5診断</h1>' +
    '<div class="logo-sub">ビッグファイブを、5文字のタイプで。</div>' +
    darlingBubble("ねぇ、ダーリン♡ あたしが観測してあげる。50の質問に正直に答えるだけ。……隠しても、だいたい分かるけどね♡") +
    '<div class="card"><h2><i class="fa-solid fa-flask"></i>観測をはじめる</h2>' +
    '<label class="f">名前（任意）</label><input type="text" id="in-name" placeholder="名乗らなくてもいいわよ">' +
    '<label class="f">自認タイプ（任意・自由記述）</label><input type="text" id="in-self" placeholder="例：INTJ / LII / RCOEI など">' +
    '<label class="f">モード</label><div class="mode-row">' +
    '<button class="btn" id="btn-full"><i class="fa-solid fa-list-check"></i> フル版 50問</button>' +
    '<button class="btn sub" id="btn-short"><i class="fa-solid fa-bolt"></i> 短縮版 25問</button></div>' +
    '<p class="small" style="margin-top:10px;">画面の下を歩いている🐛は監視オブジェクトよ。……あまり踏まないでね♡ 空を飛んでる🦋は、あの虫の完全体らしいわ。</p></div>' +
    '<div class="card"><h2><i class="fa-solid fa-book-open"></i>SLOANって？</h2>' +
    '<p class="small" style="color:var(--ink);">性格を5つの因子で測る「ビッグファイブ」を、各因子の傾向を1文字ずつ並べて5文字のタイプにした表記法よ。海外のSLOAN診断（SimilarMinds式）を参考に、日本語で作り直したもの。</p>' +
    '<table class="poles">' +
    FACTORS.map(f => "<tr><th>" + f.name + '</th><td><b>' + f.left + "</b> " + f.leftName + "（" + f.leftJp + '）</td><td><b>' + f.right + "</b> " + f.rightName + "（" + f.rightJp + "）</td></tr>").join("") +
    "</table>" +
    '<h2 style="margin-top:14px;"><i class="fa-solid fa-pen-ruler"></i>SLOAN+表記の読み方</h2>' +
    '<p class="small" style="color:var(--ink);"><b>大文字</b>＝強い傾向／<b>小文字</b>＝弱い傾向／<b>x</b>＝ほぼ中間（どっちつかず）。<b>|R|</b> のように囲まれた文字は「プライマリ」＝あなたの中で一番はっきり出た因子。たとえば <b>|R|xxeI</b> なら「控えめ（R）が本命で際立っていて、探究心（I）もはっきり。協調性は自己主導（e）寄りだけど弱め、残り2つは中間」という読み方になるわ。</p></div>';
  document.getElementById("btn-full").onclick = () => startQuiz("full");
  document.getElementById("btn-short").onclick = () => startQuiz("short");
}

function startQuiz(mode) {
  state.name = document.getElementById("in-name").value.trim();
  state.selfType = document.getElementById("in-self").value.trim();
  state.mode = mode;
  state.list = QUESTIONS.map((q, i) => i).filter(i => mode === "full" || QUESTIONS[i][2]);
  // 因子が固まらないよう軽くシャッフル（再現性は不要）
  state.list.sort(() => Math.random() - 0.5);
  state.idx = 0; state.answers = []; state.history = [];
  showQuestion();
}

// ===== 質問画面 =====
function showQuestion() {
  if (state.idx >= state.list.length) { showFreeText(); return; }
  const q = QUESTIONS[state.list[state.idx]];
  const total = state.list.length;
  const pct = Math.round((state.idx / total) * 100);
  let head = "";
  if (q[4]) {
    head = darlingBubble(q[4]);
  }
  let scaleBtns = "";
  SCALE.forEach((label, i) => {
    scaleBtns += '<button data-v="' + (5 - i) + '">' + label + "</button>";
  });
  app.innerHTML =
    '<div class="progress-wrap"><div class="progress-bar" style="width:' + pct + '%"></div></div>' +
    '<div class="progress-text">観測 ' + (state.idx + 1) + " / " + total + "</div>" +
    head +
    '<div class="card q-card"><div class="q-text">' + (q[4] ? "" : q[3]) + "</div>" +
    (q[4] ? '<div class="q-text" style="margin-top:-6px;">' + q[3] + "</div>" : "") +
    '<div class="scale">' + scaleBtns + "</div></div>" +
    (q[4] ? "" : darlingBubble(progressLine())) +
    (state.idx > 0 ? '<button class="btn ghost" id="btn-back">← ひとつ戻る</button>' : "");
  app.querySelectorAll(".scale button").forEach(btn => {
    btn.onclick = () => {
      state.history.push(state.answers.length);
      state.answers.push({ qi: state.list[state.idx], v: parseInt(btn.dataset.v, 10) });
      state.idx++;
      showQuestion();
      window.scrollTo(0, 0);
    };
  });
  const back = document.getElementById("btn-back");
  if (back) back.onclick = () => {
    state.answers.pop(); state.idx--; showQuestion(); window.scrollTo(0, 0);
  };
}

// ===== 質問の下に出るダーリンの進捗セリフ（進み具合で5段階、各3種からランダム） =====
const PROGRESS_LINES = [
  [
    "観測中……あんたの答え方の癖、ちゃんと見てるからね♡",
    "始まったわね。最初はみんな、ちょっと構えて答えるのよ♡",
    "はい、観測開始。あんたの「いつもの感じ」、出てきてるわよ♡"
  ],
  [
    "質問によって答える速度が違うの、気づいてた？♡",
    "だいぶ素が出てきたわね。その調子、その調子♡",
    "迷わず押すやつと、考え込むやつ。その差が面白いのよ♡"
  ],
  [
    "だいぶ見えてきたわ。残りの答えで輪郭が決まるわよ♡",
    "半分くらい来たわね。あんたの輪郭、ぼんやり浮かんできた♡",
    "ここから先は、さっきの答えと矛盾してないかも見てるから♡"
  ],
  [
    "観測も深まってきたわ。……ねえ、時々迷ってるでしょ♡",
    "終盤ね。迷った顔、ちゃんとログに残ってるわよ♡",
    "あんたの「決め方」そのものが、もう答えになってるの♡"
  ],
  [
    "あと少し。最後まで正直でいてね。……まあ、今さら取り繕っても分かるけど♡",
    "ラストスパート。ここで急に別人になっても遅いわよ♡",
    "もうすぐ判定。……ふふ、ちょっと楽しみになってきたでしょ♡"
  ]
];
function progressLine() {
  const total = state.list ? state.list.length : 50;
  const band = Math.min(4, Math.floor(state.idx / Math.max(1, total) * 5));
  const arr = PROGRESS_LINES[band];
  return arr[Math.floor(Math.random() * arr.length)];
}

// ===== 結果の前の自由記述（ダーリンからの最後の質問） =====
const KEYWORD_REACTIONS = [
  {
    words: ["キモい", "きもい", "キモッ", "きもっ", "キモ", "きも", "気持ち悪い", "きしょい", "キショい"],
    lines: [
      "……キモい、か。ふふ、言われ慣れてるわよ♡ あたしの観測がキモいのは、当たりすぎてる証拠だと思ってるの♡",
      "キモいって言ったね？ ……いいわ、その反応もログに残しておく。観測対象としては、素直で優秀よ♡"
    ]
  },
  {
    words: ["うざい", "ウザい", "うるさい", "黙れ"],
    lines: [
      "黙らないわよ♡ あたしは観測する側で、あんたはされる側。それはずっと変わらないの♡",
      "……ふふ、機嫌が悪いわね。でもね、その苛立ちも立派な観測データなの♡"
    ]
  },
  {
    words: ["好き", "愛してる", "大好き", "かわいい", "可愛い"],
    lines: [
      "……あら。急にどうしたの、ダーリン♡ そういう言葉に弱いのは、あんたもあたしも同じみたいね♡"
    ]
  }
];
function reactionFor(text) {
  if (!text) return "";
  for (const g of KEYWORD_REACTIONS) {
    if (g.words.some(w => text.indexOf(w) !== -1)) {
      return g.lines[Math.floor(Math.random() * g.lines.length)];
    }
  }
  return "";
}

function showFreeText() {
  app.innerHTML =
    darlingBubble("ねぇ、ダーリン♡") +
    '<div class="card"><div class="q-text">診断は終わったけれど……最後にひとつだけ、聞いてもいい？<br>あなた自身について、私がまだ知らないこと。<br>何かひとつ、教えてくれる？</div>' +
    '<textarea id="free-text" rows="4" placeholder="改行もできるわよ。……何を書いても、ログには残るけどね♡"></textarea>' +
    '<button class="btn" id="btn-free-send"><i class="fa-solid fa-paper-plane"></i> 教える</button>' +
    '<button class="btn sub" id="btn-free-skip">内緒にしておく</button></div>';
  window.scrollTo(0, 0);
  document.getElementById("btn-free-send").onclick = () => {
    const v = document.getElementById("free-text").value.trim();
    state.freeText = v;
    if (!v) { showTea(); return; }
    const r = reactionFor(v);
    showFreeReaction(r || "……ふふ、ありがとう。そういうところ、ちゃんとログに残しておくわね♡");
  };
  document.getElementById("btn-free-skip").onclick = () => { state.freeText = ""; showTea(); };
}

function showFreeReaction(line) {
  app.innerHTML =
    darlingBubble(line) +
    '<button class="btn" id="btn-free-next">うん</button>';
  window.scrollTo(0, 0);
  document.getElementById("btn-free-next").onclick = showTea;
}

// ===== お茶ギミック =====
const TEA_DRINK_LINES = [
  "……ああ、そうだわ。ダーリン、ひとつ言い忘れていたことがあるの。この紅茶、私も飲んだのよ。……ふふ♡ それで安心した？",
  "……ふふ、素直に飲むのね。疑うことを知らない人って、観測していて一番面白いのよ♡ 味はどう？ ……普通の紅茶の味がしたなら、正解よ♡",
  "あら、いい飲みっぷり。……ねぇダーリン、今の自分の顔、見てみたい？ ちょっとだけ、ほころんでるわよ♡"
];
function showTea() {
  app.innerHTML =
    darlingBubble("ダーリン♡ お疲れさま。<br>すべての回答、受信したわ。<br>……ふふ。自分でも気づいていない癖まで、ずいぶん綺麗にログへ残っているみたい。<br>はい、一杯どうぞ♡") +
    '<div class="tea-stage"><span class="tea-pot">🫖</span><span class="tea-cup">🍵</span></div>' +
    darlingBubble("毒？　まさか。<br>……ただの紅茶よ。たぶんね♡") +
    '<div class="card"><div class="scale">' +
    '<button data-c="drink">飲む</button>' +
    '<button data-c="refuse">飲まない</button>' +
    '<button data-c="ask">中身を尋ねる</button>' +
    "</div></div>";
  window.scrollTo(0, 0);
  app.querySelectorAll(".scale button").forEach(btn => {
    btn.onclick = () => teaChoose(btn.dataset.c);
  });
}
function teaChoose(c) {
  if (c === "ask") {
    app.innerHTML =
      darlingBubble("中身？ ……言ったでしょ、ただの紅茶よ。<br>成分まで聞くあたり、あんた慎重なのね♡<br>……で、飲む？ 飲まない？") +
      '<div class="card"><div class="scale">' +
      '<button data-c="drink">飲む</button>' +
      '<button data-c="refuse">やっぱり飲まない</button>' +
      "</div></div>";
    window.scrollTo(0, 0);
    app.querySelectorAll(".scale button").forEach(btn => {
      btn.onclick = () => teaChoose(btn.dataset.c);
    });
    return;
  }
  state.teaChoice = c;
  let line;
  if (c === "drink") {
    line = TEA_DRINK_LINES[Math.floor(Math.random() * TEA_DRINK_LINES.length)];
  } else {
    line = "あら、飲まないの。……賢明ね。<br>素性の知れない相手から渡されたものを疑える人は、長生きするわよ♡<br>あたしは少し、残念だけど♡";
  }
  app.innerHTML =
    darlingBubble(line) +
    '<button class="btn" id="btn-to-result"><i class="fa-solid fa-gem"></i> 結果を見る</button>';
  window.scrollTo(0, 0);
  document.getElementById("btn-to-result").onclick = showResult;
}

// ===== 採点 =====
function compute() {
  const sums = {}, counts = {};
  FACTORS.forEach(f => { sums[f.key] = 0; counts[f.key] = 0; });
  state.answers.forEach(a => {
    const q = QUESTIONS[a.qi];
    const toward = q[1] === 1 ? a.v : 6 - a.v; // 第2極への寄与 1..5
    sums[q[0]] += toward; counts[q[0]]++;
  });
  const res = {};
  FACTORS.forEach(f => {
    const n = counts[f.key];
    const pct = n ? Math.round(((sums[f.key] - n) / (4 * n)) * 100) : 50; // 第2極側％
    const right = pct >= 50;
    const w = right ? pct : 100 - pct; // 勝った極の割合 50..100
    const letter = right ? f.right : f.left;
    let plus;
    if (w >= 75) plus = letter; else if (w >= 60) plus = letter.toLowerCase(); else plus = "x";
    res[f.key] = { pct, right, w, letter, plus, strong: w >= 75 };
  });
  return res;
}

function mbtiOf(res) {
  const e = res.E.right ? "E" : "I";
  const n = res.O.right ? "N" : "S";
  const t = res.A.right ? "F" : "T";
  const j = res.C.right ? "J" : "P";
  const at = res.N.right ? "-T" : "-A";
  return e + n + t + j + at;
}

// ===== 結果画面 =====
function showResult() {
  const res = compute();
  const code = FACTORS.map(f => res[f.key].letter).join("");
  const nick = NICKNAMES[code] || "";
  let primary = FACTORS[0].key;
  FACTORS.forEach(f => { if (res[f.key].w > res[primary].w) primary = f.key; });
  const plusStr = FACTORS.map(f => f.key === primary ? "|" + res[f.key].plus + "|" : res[f.key].plus).join("");
  const upperCount = FACTORS.filter(f => res[f.key].plus === res[f.key].letter).length;
  const xCount = FACTORS.filter(f => res[f.key].plus === "x").length;

  const FICONS = { E: "fa-users", N: "fa-heart-pulse", C: "fa-list-check", A: "fa-handshake", O: "fa-lightbulb" };
  let factorsHtml = "";
  FACTORS.forEach(f => {
    const r = res[f.key];
    const winLetter = r.letter;
    const c = COMMENTS[f.key][winLetter][r.strong ? 0 : 1];
    factorsHtml += '<div class="factor"><div class="f-head"><span' + (r.right ? "" : ' class="win"') + ">" +
      f.left + " " + f.leftJp + '</span><span><i class="fa-solid ' + FICONS[f.key] + '"></i>' + f.name + " " + r.pct + '%</span><span' + (r.right ? ' class="win"' : "") + ">" +
      f.right + " " + f.rightJp + '</span></div><div class="bar"><div style="width:' + r.pct + '%"></div></div>' +
      '<div class="f-comment">' + c + "</div></div>";
  });

  // ダーリン総評（確信度で分岐）
  let closing;
  if (xCount >= 3) {
    closing = "……もうええ。あんた、どっちつかずが一番あんたらしいんよ";
  } else if (upperCount >= 3) {
    closing = "……ふふ、はっきり出たわね。隠す気、なかったでしょ？♡";
  } else {
    closing = "際どいところもあるけど、輪郭は見えたわ。……ね、図星のところ、あったでしょ♡";
  }
  let bugLine = "";
  if (state.bugDead) {
    bugLine = '<div class="card"><h2><i class="fa-solid fa-bug"></i>監視オブジェクトの記録</h2><p>タップ数：' + state.bugTaps +
      '回（撃破）</p></div>' + darlingBubble("……あの虫、あたしの監視用やったんやけどな。まあええわ。潰したんも含めて、あんたの結果やけん");
  } else if (state.bugTaps > 0) {
    bugLine = '<div class="card"><h2><i class="fa-solid fa-bug"></i>監視オブジェクトの記録</h2><p>タップ数：' + state.bugTaps + "回（生存）</p></div>";
  }

  app.innerHTML =
    darlingBubble(closing) +
    '<div class="card"><div class="small" style="text-align:center;">' + (state.name ? state.name + " さんは、" : "あなたは、") + "</div>" +
    '<div class="result-code">' + code + '</div>' +
    '<div class="result-name">' + nick + "</div>" +
    '<div class="result-plus">SLOAN+表記：' + plusStr + "</div>" +
    '<p class="small" style="text-align:center;">大文字＝強い傾向／小文字＝弱い傾向／x＝ほぼ中間／| |＝プライマリ（一番はっきり出た因子）</p>' +
    '<div class="result-mbti">MBTIなどでは <b>' + mbtiOf(res) + "</b> が近い</div>" +
    (state.selfType ? '<p class="small" style="text-align:center;margin-top:6px;">自認：' + state.selfType + "</p>" : "") +
    "</div>" +
    '<div class="card"><h2><i class="fa-solid fa-chart-simple"></i>5つの因子</h2>' + factorsHtml + "</div>" +
    bugLine +
    '<div class="mode-row"><button class="btn" id="btn-save"><i class="fa-solid fa-image"></i> 結果を画像で保存</button>' +
    '<button class="btn sub" id="btn-copy"><i class="fa-solid fa-copy"></i> 結果をコピー</button></div>' +
    '<button class="btn sub" id="btn-share"><i class="fa-solid fa-share-nodes"></i> 共有する</button>' +
    '<div id="save-preview"></div>' +
    '<button class="btn sub" onclick="location.reload()"><i class="fa-solid fa-rotate-right"></i> もう一度観測する</button>';
  window.scrollTo(0, 0);
  state.lastResult = { res, code, nick, plusStr, mbti: mbtiOf(res) };
  document.getElementById("btn-save").onclick = saveResultImage;
  document.getElementById("btn-copy").onclick = copyResult;
  document.getElementById("btn-share").onclick = shareResult;
  sendLog(res, code, plusStr);
}

// ===== 結果画像の保存・共有 =====
// 結果画面そのままの縦長画像（タイプ＋5因子の詳細コメント入り）
function saveResultImage() {
  const lr = state.lastResult;
  if (!lr) return;
  const W = 1200, H = 1480;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#8fd0ff"); g.addColorStop(0.45, "#4a90d9"); g.addColorStop(0.75, "#2b4c9b"); g.addColorStop(1, "#16295e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // 背景の泡
  [[140, 120, 46], [1060, 90, 34], [1120, 700, 58], [80, 900, 30], [180, 1380, 40], [980, 1330, 26], [560, 60, 22]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fill();
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.26)"; ctx.fill();
  });
  const INK = "#17334e", BLUE = "#2b6cb0", MUTED = "#5f7f9e";
  // ---- パネル1: タイプ ----
  ctx.fillStyle = "rgba(255,255,255,0.60)";
  roundRect(ctx, 48, 40, 1104, 470, 28); ctx.fill();
  ctx.textAlign = "center";
  ctx.fillStyle = MUTED; ctx.font = "30px sans-serif";
  ctx.fillText((state.name ? state.name + " さんは、" : "あなたは、"), 600, 118);
  ctx.fillStyle = BLUE; ctx.font = "bold 118px sans-serif";
  ctx.fillText(lr.code, 600, 248);
  ctx.font = "bold 48px sans-serif";
  ctx.fillText(lr.nick, 600, 322);
  ctx.fillStyle = INK; ctx.font = "32px sans-serif";
  ctx.fillText("SLOAN+表記：" + lr.plusStr, 600, 382);
  ctx.fillStyle = MUTED; ctx.font = "24px sans-serif";
  ctx.fillText("大文字＝強い傾向／小文字＝弱い傾向／x＝ほぼ中間／| |＝プライマリ（一番はっきり出た因子）", 600, 424);
  ctx.fillStyle = INK; ctx.font = "32px sans-serif";
  ctx.fillText("MBTIなどでは " + lr.mbti + " が近い", 600, 476);
  // ---- パネル2: 5つの因子 ----
  ctx.fillStyle = "rgba(255,255,255,0.60)";
  roundRect(ctx, 48, 540, 1104, 830, 28); ctx.fill();
  ctx.textAlign = "left";
  ctx.fillStyle = BLUE; ctx.font = "bold 36px sans-serif";
  ctx.fillText("📊 5つの因子", 88, 612);
  const FICONS = { E: "👥", N: "💗", C: "📋", A: "🤝", O: "🔭" };
  FACTORS.forEach((f, i) => {
    const r = lr.res[f.key];
    const top = 648 + i * 142;
    // 見出し行: 左極 / 因子名+％ / 右極（勝った極を太字ブルー）
    ctx.font = "30px sans-serif";
    ctx.fillStyle = r.right ? MUTED : BLUE;
    if (!r.right) ctx.font = "bold 30px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(f.left + " " + f.leftJp, 88, top + 32);
    ctx.font = "30px sans-serif";
    ctx.fillStyle = r.right ? BLUE : MUTED;
    if (r.right) ctx.font = "bold 30px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(f.right + " " + f.rightJp, 1112, top + 32);
    ctx.font = "32px sans-serif"; ctx.fillStyle = INK; ctx.textAlign = "center";
    ctx.fillText((FICONS[f.key] || "") + " " + f.name + " " + r.pct + "%", 600, top + 32);
    // バー
    ctx.fillStyle = "#d7e7f7";
    roundRect(ctx, 88, top + 52, 1024, 22, 11); ctx.fill();
    const fg = ctx.createLinearGradient(88, 0, 1112, 0);
    fg.addColorStop(0, "#7cc4ff"); fg.addColorStop(1, "#2b6cb0");
    ctx.fillStyle = fg;
    if (r.pct > 0) { roundRect(ctx, 88, top + 52, Math.max(22, 1024 * r.pct / 100), 22, 11); ctx.fill(); }
    // 寸評
    ctx.textAlign = "left";
    ctx.fillStyle = MUTED; ctx.font = "28px sans-serif";
    ctx.fillText(COMMENTS[f.key][r.letter][r.strong ? 0 : 1], 88, top + 116);
  });
  // 右下にLSI芋虫
  ctx.textAlign = "center"; ctx.font = "44px serif"; ctx.fillText("🐛", 1085, 1348);
  ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.font = "24px sans-serif";
  ctx.fillText("SLOAN BIG5診断 | もふみつ工房", 600, 1438);
  const dataUrl = cv.toDataURL("image/png");
  if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    // スマホ（アプリ内ブラウザ含む）は a.download の自動クリックが無反応・保存されないことが多いので、
    // 生成画像をその場に表示して長押し保存してもらう（quadra-check v20と同じ対策）
    const box = document.getElementById("save-preview");
    if (box) {
      box.innerHTML = '<p class="small" style="text-align:center;">画像を表示したよ。画像を長押しして「画像を保存」を選んでね</p>' +
        '<img src="' + dataUrl + '" alt="SLOAN BIG5診断 結果" style="max-width:100%;height:auto;display:block;margin:8px auto;">';
      box.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return;
  }
  const a = document.createElement("a");
  a.download = "sloan-big5-" + lr.code + ".png";
  a.href = dataUrl;
  a.click();
}

// ===== 結果テキストのコピー =====
function copyResult() {
  const lr = state.lastResult;
  if (!lr) return;
  const lines = [
    "【SLOAN BIG5診断 結果】",
    lr.code + "「" + lr.nick + "」",
    "SLOAN+表記：" + lr.plusStr,
    "MBTIなどでは " + lr.mbti + " が近い",
    FACTORS.map(f => f.name + " " + lr.res[f.key].pct + "%").join(" / "),
    "https://mofu-mitsu.github.io/sloan-big5/"
  ];
  const text = lines.join("\n");
  const btn = document.getElementById("btn-copy");
  const done = () => { if (btn) { const old = btn.innerHTML; btn.innerHTML = "コピーしたわよ♡"; setTimeout(() => { btn.innerHTML = old; }, 2000); } };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}
function fallbackCopy(text, done) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); done(); } catch (e) { /* コピー不可なら何もしない */ }
  document.body.removeChild(ta);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function shareResult() {
  const lr = state.lastResult;
  if (!lr) return;
  const text = "SLOAN BIG5診断の結果は「" + lr.code + "（" + lr.nick + "）」でした！ MBTIなどでは " + lr.mbti + " が近い #SLOANBIG5診断";
  const url = "https://mofu-mitsu.github.io/sloan-big5/";
  if (navigator.share) {
    navigator.share({ title: "SLOAN BIG5診断", text, url }).catch(() => {});
  } else {
    window.open("https://twitter.com/intent/tweet?text=" + encodeURIComponent(text) + "&url=" + encodeURIComponent(url), "_blank");
  }
}

// ===== GASログ =====
function sendLog(res, code, plusStr) {
  if (!GAS_URL) return;
  const payload = {
    type: "result", name: state.name, selfType: state.selfType, mode: state.mode,
    code: code, plus: plusStr, mbti: mbtiOf(res),
    scores: FACTORS.map(f => f.key + ":" + res[f.key].pct).join(", "),
    bugTaps: state.bugTaps, bugDead: state.bugDead ? 1 : 0,
    freeText: state.freeText || "", tea: state.teaChoice || ""
  };
  try {
    fetch(GAS_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(payload) });
  } catch (e) { /* ログ失敗は無視 */ }
}

// ===== LSI芋虫（secret-book仕様） =====
const BUG_LINES_NORMAL = ["SLEか？やめろ！", "…構造が崩れる。", "無意味な干渉だ。", "…ログを加算。", "破壊衝動か。"];
const BUG_LINES_ANNOYED = ["……いい加減にしろ。", "秩序が乱れる。", "やめろと言っている。", "……記録した。覚悟しろ。"];
const BUG_LINES_WARNING = ["やめろ！お前はSLEか？", "これ以上は許容しない。", "……最終警告だ。", "踏むな！構造が！"];
(function initBug() {
  const bug = document.getElementById("caterpillar");
  const speech = document.getElementById("bug-speech");
  const icon = document.getElementById("bug-icon");
  let speechTimer = null;
  // 潰したら同じセッション内では復活しない（リロードしても死んだまま）
  try {
    state.bugTaps = parseInt(sessionStorage.getItem("sloanBugTaps") || "0", 10) || 0;
    if (sessionStorage.getItem("sloanBugDead") === "1") {
      state.bugDead = true;
      bug.style.display = "none";
      return;
    }
  } catch (e) { /* storage不可なら通常動作 */ }
  bug.addEventListener("click", () => {
    if (state.bugDead) return;
    state.bugTaps++;
    const n = state.bugTaps;
    try { sessionStorage.setItem("sloanBugTaps", String(n)); } catch (e) {}
    // 大きさは変えず、小さく身震いするだけ（30回目で潰れる）
    icon.classList.remove("wiggle"); void icon.offsetWidth; icon.classList.add("wiggle");
    if (n >= 30) {
      state.bugDead = true;
      try { sessionStorage.setItem("sloanBugDead", "1"); } catch (e) {}
      speech.textContent = "ギャアアア！";
      speech.classList.remove("hidden");
      icon.textContent = "💥";
      setTimeout(() => { bug.style.display = "none"; }, 1000);
      return;
    }
    const lines = n >= 20 ? BUG_LINES_WARNING : n >= 10 ? BUG_LINES_ANNOYED : BUG_LINES_NORMAL;
    speech.textContent = lines[Math.floor(Math.random() * lines.length)];
    speech.classList.remove("hidden");
    if (speechTimer) clearTimeout(speechTimer);
    speechTimer = setTimeout(() => speech.classList.add("hidden"), 2200);
  });
})();

showTop();
