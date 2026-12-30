import {readdirSync, readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {join} from "node:path";

const root=fileURLToPath(new URL("../",import.meta.url));
const skip=new Set(["node_modules","dist","qa-dist",".git","coverage"]);
const files=[];
function scan(dir){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    const path=join(dir,entry.name);
    if(entry.isDirectory()){
      if(!skip.has(entry.name))scan(path);
    }else if(/\.(?:jsx?|[mc]js|tsx?|css|html|ps1)$/i.test(entry.name)){
      const lines=readFileSync(path,"utf8").replace(/\r?\n$/,"").split(/\r?\n/).length;
      files.push({path,lines});
    }
  }
}
scan(root);
const over=files.filter(f=>f.lines>250);
console.log(files.length,"source files. Maximum", Math.max(...files.map(f=>f.lines)), "lines.");
if(over.length){console.error(over);process.exitCode=1}
