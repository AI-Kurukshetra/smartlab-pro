const http = require('http');
const fs = require('fs');
const path = require('path');
const root = process.cwd();
const server = http.createServer((req,res)=>{
  const p = decodeURIComponent((req.url||'/').split('?')[0]);
  const rel = p === '/' ? '/project_statement.pdf' : p;
  const fp = path.join(root, rel);
  if (!fp.startsWith(root)) { res.statusCode=403; return res.end('forbidden'); }
  fs.readFile(fp, (err,data)=>{
    if (err) { res.statusCode=404; return res.end('not found'); }
    if (fp.endsWith('.pdf')) res.setHeader('Content-Type','application/pdf');
    res.end(data);
  });
});
server.listen(8123,'127.0.0.1',()=>console.log('PDF server listening on 8123'));
setInterval(()=>{},1<<30);
