import { readFile, writeFile } from 'fs/promises';

// interface：TypeScriptの型定義で、オブジェクトの構造を定義するために使用される。
interface User {
  clearedGameIds: string[];
}

interface UserStorage {
  users: { [userId: string]: User }
}

const filePath = './data/users.json';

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
  return readFile(filePath, 'utf8').then((data) => JSON.parse(data));
}

export function saveUsers(users: UserStorage): Promise<void> {
  return writeFile(filePath, JSON.stringify(users));
}
