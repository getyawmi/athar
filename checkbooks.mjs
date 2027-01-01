// Fail loudly if any book module does not parse or has an empty section list.
import {readdirSync} from 'node:fs';
const dir='file:///tmp/athar/books/';
const files=readdirSync('/tmp/athar/books').filter(f=>f.endsWith('.js'));
let bad=0;
for(const f of files){
  try{
    const m=await import(dir+f);
    const b=m.BOOK||Object.values(m)[0];
    if(!b||!Array.isArray(b.sections)||!b.sections.length){console.log('EMPTY',f);bad++;}
    else{
      const paras=b.sections.reduce((a,s)=>a+(s.p?s.p.length:0),0);
      const empty=b.sections.some(s=>!s.h||!s.p||s.p.some(p=>p===''||p==='...'||p==='---'));
      console.log('OK',f,b.sections.length,'sections',paras,'paras',empty?'WARN empty/placeholder strings':'');
      if(empty)bad++;
    }
  }catch(e){console.log('PARSE FAIL',f,e.message);bad++;}
}
console.log(bad?`FAILED: ${bad} file(s)`:'ALL BOOK FILES PARSE');
process.exit(bad?1:0);
