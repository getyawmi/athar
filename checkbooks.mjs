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
      
    }
  }catch(e){console.log('PARSE FAIL',f,e.message);bad++;}
}
// فحص فهرس المكتبة: لازم يتحلل، وكل كتاب في الفهرس له ملف، وعدد الأقسام متطابق.
try{
  const idx=(await import('file:///tmp/athar/books-index.js')).BOOKS_INDEX;
  const ids=idx.map(b=>b.id);
  let bad2=0;
  for(const b of idx){
    const f=b.id+'.js';
    if(!files.includes(f)){console.log('INDEX-ORPHAN',b.id);bad2++;continue;}
    const m=await import(dir+f);
    const bk=m.BOOK||Object.values(m)[0];
    const n=bk.sections.length;
    if(b.n!==n||(b.h&&b.h.length)!==n){console.log('INDEX-COUNT',b.id,'idx.n='+b.n,'idx.h='+(b.h?b.h.length:0),'sections='+n);bad2++;}
  }
  for(const f of files){const id=f.replace(/\.js$/,'');if(!ids.includes(id)){console.log('NO-INDEX-ENTRY',id);bad2++;}}
  if(bad2){console.log('FAILED: books-index has '+bad2+' problem(s)');bad=bad2;}
  else console.log('BOOKS INDEX OK ('+idx.length+' books)');
}catch(e){console.log('BOOKS INDEX PARSE FAIL',e.message);bad++;}
// كل كتاب في الفهرس لازم يكون ظاهر في قسم من أقسام المكتبة.
try{
  const {LIBRARY}=await import('file:///tmp/athar/library-content.js');
  const {BOOKS_INDEX}=await import('file:///tmp/athar/books-index.js');
  const ids=new Set(BOOKS_INDEX.map(b=>b.id)); const listed=new Set(); let bad3=0;
  for(const c of LIBRARY) for(const id of c.books){ listed.add(id); if(!ids.has(id)){console.log('LIBRARY-UNKNOWN',id);bad3++;} }
  for(const id of ids) if(!listed.has(id)){ console.log('LIBRARY-MISSING',id); bad3++; }
  if(bad3){console.log('FAILED: library lists have '+bad3+' problem(s)');bad=bad3;}
  else console.log('LIBRARY OK (all '+ids.size+' books shown)');
}catch(e){console.log('LIBRARY CHECK FAIL',e.message);bad++;}
console.log(bad?`FAILED: ${bad} file(s)`:'ALL BOOK FILES PARSE');
process.exit(bad?1:0);
