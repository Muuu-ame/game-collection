import './App.css'
import { useState, useEffect } from 'react'

function App() {
    // ReactのHooksはコンポーネントのトップレベルで呼び出す
    const [status, setStatus] = useState('未接続');
    const [userId, setUserId] = useState<string | null>(null);
    const [clearedGameIds, setClearedGameIds] = useState<string[]>([]);

    useEffect(() => {
        let storedUserId = localStorage.getItem('userId');

        if (storedUserId === null) {
            storedUserId = crypto.randomUUID();
            localStorage.setItem('userId', storedUserId);
        }

        setUserId(storedUserId);
        console.log('ユーザーID:', storedUserId);

        const fetchData = async () => {
            try {
                const response = await fetch('/api/health');

                // レスポンスが正常でない場合はエラーを投げる(500系や404など)
                if (!response.ok) {
                    throw new Error('接続エラー');
                }

                const data = await response.json();
                setStatus(data.status);

                const userResponse = await fetch(`/api/users/${storedUserId}`);

                if (!userResponse.ok) {
                    throw new Error('ユーザーデータの取得に失敗しました')
                }

                const userData = await userResponse.json();
                setClearedGameIds(userData.clearedGameIds);
            } catch (error) {
                console.error('接続エラー', error);
                setStatus('接続エラー');
            }
    };

        fetchData();
    }, []);

    // 送信テスト用の自作関数。
    function sendTest() {
        // getの時とは違い、postの時はbodyにデータを入れる必要がある。
        fetch('/api/test', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            // 送るデータ(JSON形式)をbodyに入れる。JSON形式に変換するためにJSON.stringify()を使う。
            body: JSON.stringify({ 
                // userId: userId,
                userId, 
                gameId: 'game001', 
                cleared: true }),
        })
            /*
              .then： fetchやpromiseなど非同期処理の結果を受け取った後に実行する処理を登録する。
              今回の場合はクリアデータをJSON形式に変換する
              fetch() は通信が完了するまで時間がかかるため、すぐに結果が返ってくるわけではない。
              そのため、fetch() の結果を受け取るために .then() を使って非同期処理を行う。
              .then() の中で response.json() を呼び出すことで、レスポンスのボディを JSON 形式に変換する。
            */
            .then((response) => response.json())
            .then((data) => {
                console.log('サーバーからのレスポンス:', data);
            })
            .catch((error) => {
            console.error('接続エラー:', error);
            });
    }

    return (
        <>
        <h1>Game Collection</h1>
            <p>接続状況: {status}</p>
            <button onClick={sendTest}>送信テスト</button>

            <p>クリア済みゲーム：{clearedGameIds.join(', ')}</p>
        </>
    )
}

export default App