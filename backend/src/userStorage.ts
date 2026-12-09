import { readFile, writeFile, mkdir , access } from 'fs/promises';

// interface：TypeScriptの型定義で、オブジェクトの構造を定義するために使用される。
interface User {
  clearedGameIds: string[];
}

export interface UserStorage {
  users: { [userId: string]: User }
}

const filePath = './data/users.json';
const initialdata: UserStorage = { users: {} };

/*
  exportは、他のファイルからこの関数をインポートして使用できるようにする。
  C#でいうところのpublicに近いが、exportはモジュール間での共有を意味する。
*/
export function loadUsers(): Promise<UserStorage> {
  /* 
    アロー関数を使用して、非同期処理の結果を受け取った後に実行する処理を登録する。
    function (data) { return JSON.parse(data); }の代わりに、
    (data) => JSON.parse(data)のように書くことができる。
  */
  return access(filePath)
  /* 
    Node.jsのfs/promisesモジュールのaccess関数を使用して、
    指定されたファイルパスにアクセスできるかどうかを確認する。
    ファイルが存在しない場合、ENOENTエラーが発生するため、catchブロックで処理する。
  */
  .catch((error : NodeJS.ErrnoException) => {
    if (error.code !== 'ENOENT') {
      throw error;
    } else {
      return mkdir('./data', { recursive: true })
      .then(() => writeFile(filePath, JSON.stringify(initialdata)));
    }
  })
  .then(() => readFile(filePath, 'utf8'))
  .then((data) => JSON.parse(data) as UserStorage);
}

export function saveUsers(users: UserStorage): Promise<void> {
  return writeFile(filePath, JSON.stringify(users));
}
