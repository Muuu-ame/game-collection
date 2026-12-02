import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`サーバーを動かします ${PORT}`);
});

/* 
　　typescriptの型推論req,res
   もともとそこに入るべき型(request, response)が決まっているので、
   文中のreq,resの型を推論してくれる。
*/
app.get("/api/health",(req, res) => {
    res.status(200).json({ 
        status: "ok",
        message: "サーバーは正常に動作しています"
     });
})