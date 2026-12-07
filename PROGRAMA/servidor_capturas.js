const http=require('http'),fs=require('fs'),path=require('path');
const raiz='C:/Users/Douglas/Downloads/XODO_Revise_e_Feedback_V2_assets/capturas_programa';
fs.mkdirSync(raiz,{recursive:true});
http.createServer((req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  if(req.method!=='POST'||req.url!=='/salvar'){res.writeHead(404);return res.end('não encontrado')}
  let b='';req.on('data',d=>b+=d);req.on('end',()=>{try{const j=JSON.parse(b),alvo=path.resolve(raiz,j.path);if(!alvo.startsWith(path.resolve(raiz)+path.sep))throw Error('caminho inválido');fs.mkdirSync(path.dirname(alvo),{recursive:true});fs.writeFileSync(alvo,Buffer.from(j.data,'base64'));res.end('ok')}catch(e){res.writeHead(400);res.end(e.message)}})
}).listen(47873,'127.0.0.1',()=>console.log('capturas em 47873'));
