/*
  expressはNode.jsのWebアプリケーションフレームワークであり、HTTPサーバーを簡単に構築するためのライブラリ。
  expressを使用することで、ルーティング、ミドルウェアの管理、リクエストとレスポンスの処理などを簡単に行うことができる。
  また@types/expressを導入することでTypeScriptによる型定義が利用でき、開発時の補完や型チェックが可能になる。
*/
import express from "express";

// userStorage.tsからloadUsers関数とsaveUsers関数,UserStorageインターフェースをインポートする。
import { loadUsers, saveUsers, UserStorage } from "./userStorage";

const app = express();
const PORT = process.env.PORT || 3000;
let users: UserStorage;

/* 
  JSON形式のリクエストボディを解析するためのミドルウェアを追加
  req.bodyにJSON形式のデータを格納することができるようになる。
*/
app.use(express.json());

/* 
　　typescriptの型推論req,res
   もともとそこに入るべき型(request, response)が決まっているので、
   文中のreq,resの型を推論してくれる。
*/
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        message: "サーバーは正常に動作しています"
    });
})

app.post("/api/test",(req, res) => {
    /*
      例えば{"gameId": "game001","cleared": true}のようなJSON形式のリクエストボディを送信した場合、
      req.bodyには{gameId: "game001", cleared: true}のようなオブジェクトが格納される。
      また、const gameId = req.body.gameId;、const cleared = req.body.cleared;
      のように、req.bodyから直接値を取得することもできる。
    */
    console.log(req.body);

    const userId = req.body.userId;
    const gameid = req.body.gameId;
    const cleared = req.body.cleared;

    /*
      ?の後の式は、条件演算子（ternary operator）と呼ばれるもので、
      条件式がtrueの場合は?の前の式が評価され、falseの場合は:の後の式が評価される。
      ようするにif文の簡略化である。
    */
    userId in users.users ? 
    console.log("ユーザーが存在します") : console.log("ユーザーが存在しません");

    const GAME_IDS: readonly string[] = [
        "game001", "game002", "game003"
    ] as const;

    if (
        typeof gameid !== "string" ||
        !GAME_IDS.includes(gameid) ||
        typeof cleared !== "boolean"
    ) {
        res.status(400).json({
            received: false,
            message: "無効なリクエストです"
        });
    return;
    }

    res.status(200).json({
        received: true,
        message: "データを受け取りました",
        userId: userId,
        gameId: gameid,
        cleared: cleared
    });

    console.log("gameId:", gameid);
    console.log("cleared:", cleared);
})

async function startServer() {
    // ユーザーデータをロードする
    users = await loadUsers();
    console.log("ユーザーデータをロードしました:", users);

    app.listen(PORT, () => {
        console.log(`サーバーがポート${PORT}で起動しました`);
    });
}

// サーバーを起動する
startServer()
    /* 
      もしサーバーの起動中にエラーが発生した場合、
      エラーメッセージをコンソールに出力してプロセスを終了する。
    */
    .catch((error) => {
    console.error("サーバーの起動中にエラーが発生しました:", error);
    process.exit(1);
})
