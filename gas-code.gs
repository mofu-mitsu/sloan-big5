// sloan-big5 診断ログ受信用 GAS
// 使い方：
// 1. 新しいGoogleスプレッドシートを作る
// 2. 拡張機能 → Apps Script を開き、このコードを全部貼り付けて保存
// 3. デプロイ → 新しいデプロイ → 種類「ウェブアプリ」
//    実行ユーザー：自分／アクセスできるユーザー：全員
// 4. 発行されたWebアプリURLを app.js の GAS_URL に入れる
// ※コードを差し替えたら「デプロイを管理」から新しいバージョンで再デプロイすること
function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["日時", "種別", "名前", "自認タイプ", "モード", "タイプ", "SLOAN+", "MBTI近似",
      "スコア(E,N,C,A,O)", "芋虫タップ", "芋虫撃破"]);
  }
  sheet.appendRow([
    new Date(),
    data.type || "",
    data.name || "",
    data.selfType || "",
    data.mode || "",
    data.code || "",
    data.plus || "",
    data.mbti || "",
    data.scores || "",
    data.bugTaps != null ? data.bugTaps : "",
    data.bugDead != null ? data.bugDead : ""
  ]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
