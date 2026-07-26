import{createServer}from"node:http";import{readFile}from"node:fs/promises";import{extname,join}from"node:path";import{evaluate,flags,type Context}from"./flags.ts";
const port=Number(process.env.PORT??4400),audit:Array<Record<string,unknown>>=[],mime:Record<string,string>={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript"};
createServer(async(req,res)=>{const url=new URL(req.url??"/",`http://${req.headers.host}`);res.setHeader("X-Content-Type-Options","nosniff");
 if(url.pathname==="/api/flags"&&req.method==="GET")return json(res,200,{flags});
 if(url.pathname==="/api/audit"&&req.method==="GET")return json(res,200,{events:audit.slice(-30).reverse()});
 const match=url.pathname.match(/^\\/api\\/flags\\/([^/]+)\\/evaluate$/);
 if(match&&req.method==="POST"){try{const context=await body(req)as Context;if(!context.key)return json(res,422,{error:"context.key is required"});const flag=flags.find(item=>item.key===match[1]);if(!flag)return json(res,404,{error:"unknown flag"});const result=evaluate(flag,context);audit.push({at:new Date().toISOString(),contextKey:context.key,...result});return json(res,200,result)}catch{return json(res,400,{error:"invalid request"})}}
 const path=url.pathname==="/"?"/index.html":url.pathname;try{const file=await readFile(join(process.cwd(),"public",path));res.writeHead(200,{"Content-Type":mime[extname(path)]??"application/octet-stream","Cache-Control":"no-store"});res.end(file)}catch{json(res,404,{error:"not found"})}
}).listen(port,()=>console.log(`CanaryKit ready at http://localhost:${port}`));
function json(res:import("node:http").ServerResponse,status:number,value:unknown){res.writeHead(status,{"Content-Type":"application/json"});res.end(JSON.stringify(value))}
async function body(req:import("node:http").IncomingMessage){let raw="";for await(const part of req){raw+=part;if(raw.length>32_000)throw Error()}return JSON.parse(raw||"{}")}
