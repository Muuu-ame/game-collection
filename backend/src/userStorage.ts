import { readFileSync, writeFileSync } from 'fs';

// interface：TypeScriptの型定義で、オブジェクトの構造を定義するために使用される。
interface User {
  userId: string;
  gameid: string[];
  created: boolean;
}

interface UserStorage {
  users: { [userId: string]: User }
}

const filePath = './data/users.json';

function loadUsers(): UserStorage {
  const data = readFileSync(filePath, 'utf8');
  return JSON.parse(data);
}

function saveUsers(users: UserStorage): void {
  writeFileSync(filePath, JSON.stringify(users));
}