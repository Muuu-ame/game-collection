/*
  expressはNode.jsのWebアプリケーションフレームワークであり、HTTPサーバーを簡単に構築するためのライブラリ。
  expressを使用することで、ルーティング、ミドルウェアの管理、リクエストとレスポンスの処理などを簡単に行うことができる。
  また@types/expressを導入することでTypeScriptによる型定義が利用でき、開発時の補完や型チェックが可能になる。
*/
import express from "express";

/*
  userStorage.tsからloadUsers関数とsaveUsers関数,UserStorageインターフェースをインポートする。
  開発時はtsxを使用してTypeScriptのコードを直接実行することができるが、
  本番環境ではTypeScriptのコードをJavaScriptにコンパイルしてから実行する必要がある。
  コンパイル自体は自身で行うことは基本的にないが、tsconfig.jsonの設定で
  コンパイル後のファイルの拡張子を.jsにする必要がある。
  そのため、import文で指定するファイルの拡張子は.jsにする必要がある。
*/
import { loadUsers, saveUsers } from "./userStorage.js";
import type { UserStorage } from "./userStorage.js";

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

app.post("/api/users/:userId/games/:gameId/clear",async (req, res) => {
    /*
      URLに含まれるパラメータを取得する。
      :userId と :gameId に対応する値を
      req.params.userId と req.params.gameId で取得できる。
    */
    const userId = req.params.userId;
    const gameId = req.params.gameId;

    const GAME_IDS: readonly string[] = [
        "game001", "game002", "game003"
    ] as const;

    if (
        typeof userId !== "string" ||
        userId.length === 0 ||
        typeof gameId !== "string" ||
        !GAME_IDS.includes(gameId)
    ) {
        res.status(400).json({
            received: false,
            message: "無効なリクエストです"
        });
        return;
    }

    /*
      次のif文は、users in users.users ? users.users[userId] : { clearedGameIds: [] };
      のように書き換えることができる。
      ?の後の式は、条件演算子（ternary operator）と呼ばれるもので、
      条件式がtrueの場合は?の前の式が評価され、falseの場合は:の後の式が評価される。
      ただし、この場合は、ユーザーが存在しない場合に新しいユーザーを作成する必要があるため、
      if文を使用してユーザーが存在しない場合に新しいユーザーを作成する処理を追加する必要がある。
    */

    /* 
      hasOwnはそのオブジェクト自身が指定したプロパティを持っているか確認する関数。
      inは、オブジェクト自身が持つプロパティだけでなく、継承したプロパティも判定してしまう。
    */
    if (!Object.hasOwn(users.users, userId)) {
        users.users[userId] = { clearedGameIds: [] };
    }

    if (!users.users[userId].clearedGameIds.includes(gameId)) {
        const nextUsers: UserStorage = {
            users: {
                ...users.users,
                [userId]: {
                    clearedGameIds: [
                        ...users.users[userId].clearedGameIds,
                        gameId
                    ]
                }
            }
        };

        try {
            await saveUsers(nextUsers);
            users = nextUsers;
            console.log("ユーザーデータを保存しました:", users);
        } catch (error) {
            console.error("ユーザーデータの保存中にエラーが発生しました:", error);
            res.status(500).json({
                received: false,
                message: "サーバーエラーが発生しました"
            });
            return;
        }
    }

    res.status(200).json({
        received: true,
        message: "データを受け取りました",
        userId: userId,
        gameId: gameId,
    });

    console.log("gameId:", gameId);
})

app.get("/api/users/:userId", (req, res) => {
    const userId = req.params.userId;
    if (!Object.hasOwn(users.users, userId)) {
        res.status(200).json({
            clearedGameIds: []
        });
        return;
    }

    res.status(200).json({
        clearedGameIds: users.users[userId].clearedGameIds
    });
});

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
