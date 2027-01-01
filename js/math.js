/* מחוללי התרגילים.
   המקור: https://github.com/gblotman/gimel-math-t2 (index.html, גרסה 7). קוד השאלות הועתק משם כמו שהוא;
   רק העטיפה בתחילת הקובץ ובסופו שייכת למשחק הזה. התשובות עצמן (לוח מקשים, טבלה, שעון, סרטוט) נמצאות ב-js/answers.js. */
const MathQ = (() => {
/* ================== utilities ================== */
const R=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const P=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const eq=s=>`<span class="eq" dir="ltr">${s}</span>`;
const fmt=n=>n>=1000?n.toLocaleString('en-US'):String(n);
const digits=n=>[Math.floor(n/100)%10,Math.floor(n/10)%10,n%10];
/* all the multiplication tables, 1 to 10 */
const tables=()=>[1,2,3,4,5,6,7,8,9,10];
const tab=(min=1)=>R(min,10);
/* ================== question builders ================== */
function numQ(o){return Object.assign({type:'num'},o)}
function choiceQ(o){return Object.assign({type:'choice'},o)}

/* ---------- 1. place value ---------- */
const PLACES=[{n:'מאות',s:'מאה אחת',v:100},{n:'עשרות',s:'עשרת אחת',v:10},{n:'יחידות',s:'יחידה אחת',v:1}];
/* number cards and packed tennis balls, from [hundreds, tens, units] */
const cardsHTML=(c,mix)=>{const l=[100,10,1].flatMap((v,i)=>Array(c[i]).fill(v));return `<div class="ncards">${(mix?shuffle(l):l).map(v=>`<span class="nc c${v}">${v}</span>`).join('')}</div>`};
const packsHTML=([h,t,u])=>`<div class="packs">${h?`<div>${'<i class="bx" style="font-style:normal">100</i>'.repeat(h)}</div>`:''}${t?`<div>${'<i class="tb" style="font-style:normal">10</i>'.repeat(t)}</div>`:''}${u?`<div class="bls">${'<i class="bl"></i>'.repeat(u)}</div>`:''}</div>`;
/* a board: rows of squares. {h}=heading, {l}=row label, {g}=number that is given, {v}=number to fill in, hd=in the heading colour */
function boardHTML(m,cols,solved){
  return `<div class="tbl brd"${solved?'':' id="tbl"'} style="--cols:${cols}">${m.map((row,r)=>row.map((x,c)=>x.op?`<b class="op1">${x.op}</b>`:x.h!==undefined?`<small>${x.h}</small>`:x.l!==undefined?`<span class="lb">${x.l}</span>`:
    x.v!==undefined&&!solved?`<button class="cel ${x.hd?'h':''}" data-r="${r}" data-c="${c}" aria-label="שורה ${r+1}, טור ${c+1}"></button>`:`<b class="${x.hd?'h':''}">${x.v!==undefined?x.v:x.g}</b>`).join('')).join('')}</div>`}
/* ord = the order the squares are filled in; the other fields are those of a normal question */
function boardQ(o){const want={};o.m.forEach((row,r)=>row.forEach((x,c)=>{if(x.v!==undefined)want[r+','+c]=String(x.v)}));
  return Object.assign({type:'table',board:true,want,ansTxt:o.answer===undefined?`כך נראה הלוח המלא:${boardHTML(o.m,o.cols,true)}`:undefined,
    visual:`<div class="vcol tblwrap">${o.top||''}${boardHTML(o.m,o.cols)}<div class="vnote">✓ עובר למשבצת הבאה, ובסוף בודק</div></div>`},o)}
const PVH=[{h:'מאות'},{h:'עשרות'},{h:'יחידות'},{l:''}],PVC='repeat(3,56px) 96px';
function genPV(sub){
  if(sub==='riddle'){const dbl=Math.random()<.4;let h,t,u,d;do{u=R(1,7);d=R(2,6);if(dbl){h=2*u;t=R(0,9)}else{t=u+d;h=R(1,9)}}while(h>9||t>9||h===t&&t===u);const n=h*100+t*10+u,S=h+t+u;
    return numQ({key:'prd'+n+dbl,prompt:`אני מספר תלת-ספרתי. ספרת היחידות שלי היא <span class="hl">${u}</span>. ${dbl?'ספרת המאות שלי <span class="hl">גדולה ממנה פי 2</span>':`ספרת העשרות שלי <span class="hl">גדולה ממנה ב-${d}</span>`}. סכום שלוש הספרות שלי הוא <span class="hl">${S}</span>. מי אני?`,answer:n,
      hints:['מציירים שלוש משבצות: מאות, עשרות, יחידות. כותבים קודם את הספרה שכבר ידועה.',dbl?`ספרת המאות: ${eq('2 × '+u)}.`:`ספרת העשרות: ${eq(u+' + '+d)}.`,`מחברים את שתי הספרות שמצאתם. כמה חסר עד ${S}?`],
      explain:`${dbl?`ספרת המאות: ${eq(`2 × ${u} = ${h}`)}. ספרת העשרות: ${eq(`${S} − ${u} − ${h} = ${t}`)}`:`ספרת העשרות: ${eq(`${u} + ${d} = ${t}`)}. ספרת המאות: ${eq(`${S} − ${u} − ${t} = ${h}`)}`}. המספר הוא <b>${n}</b>.`});}
  if(sub==='back'){/* 222 = ? − 10 */
    const d=P([1,10,100]),op=P(['+','−']);let n,x;do{n=P([R(111,989),R(2,9)*111,R(2,9)*100]);x=op==='+'?n-d:n+d}while(x<100||x>999);
    return numQ({key:'pbk'+n+op+d,prompt:'איזה מספר חסר?',visual:`<div class="bignum">${n} = <span class="slot">?</span> ${op} ${d}</div>`,answer:x,
      hints:[`התוצאה כתובה כאן בצד שמאל: היה מספר, ${op==='+'?'הוסיפו לו':'הורידו ממנו'} ${d}, והגיעו ל-${n}.`,`אז המספר החסר ${op==='+'?'קטן':'גדול'} מ-${n}.`,`איזו ספרה משתנה? חושבים על ${d===1?'היחידות':d===10?'העשרות':'המאות'}, ואם צריך – ממירים.`],
      explain:`${eq(`${n} ${op==='+'?'−':'+'} ${d} = <b>${x}</b>`)} ובדיקה: ${eq(`${x} ${op} ${d} = ${n}`)}`});}
  if(sub==='exch'||sub==='exchH'){/* 400 = 3 hundreds, 9 tens and ? units */
    const h=R(3,9),v=sub==='exchH'?2:R(0,1),t=v===0?0:R(1,8),u=v===2?R(1,8):0,n=h*100+t*10+u,un=v!==1,ans=un?u+10:t+10,q='<span class="slot">?</span>';
    const H=un?(t?h:h-1):h-1,Te=un?(t?t-1:9):0,parts=un?`${H} מאות, ${Te===1?'עשרת אחת':Te+' עשרות'} ו-? יחידות`:`${H} מאות ו-? עשרות`;
    return numQ({key:'pex'+n+v,prompt:`השלימו: <span class="hl">${n}</span> זה<br>${parts.replace('?',`<b class="hl">?</b>`)}`,answer:ans,
      hints:['אפשר לפרק מספר גם בדרך אחרת, לא רק לפי הספרות שלו.',un?'פרטו עשרת אחת. כמה יחידות מקבלים במקומה?':'פרטו מאה אחת. כמה עשרות מקבלים במקומה?',un?`כמה שווים ${H} מאות ו${Te===1?'עשרת אחת':'-'+Te+' עשרות'} ביחד? כמה חסר עד ${n}?`:`כמה שוות ${H} מאות? כמה חסר עד ${n}, וכמה עשרות זה?`],
      explain:un?`${eq(`${H*100} + ${Te*10} + ${ans} = ${n}`)}, לכן חסרות <b>${ans}</b> יחידות.`:`${ans} עשרות הן ${ans*10}: ${eq(`${H*100} + ${ans*10} = ${n}`)}, לכן חסרות <b>${ans}</b> עשרות.`});}
  if(sub==='packs'){const h=R(0,3),t=Math.random()<.6?R(10,14):R(2,9),u=R(1,9),ans=h*100+t*10+u;
    return numQ({key:'ppk'+[h,t,u],prompt:'בכל קופסה 10 כדורים, ובכל ארגז 10 קופסאות. <span class="hl">כמה כדורים</span> יש כאן?',visual:packsHTML([h,t,u]),answer:ans,
      hints:['סופרים כל סוג בנפרד: כמה ארגזים? כמה קופסאות? כמה כדורים בודדים?','כל קופסה היא עשרת אחת, וכל ארגז הוא מאה אחת.',t>9?'יש כאן 10 קופסאות או יותר! 10 קופסאות ממלאות ארגז שלם, שהוא 100 כדורים.':'מחברים מאות, עשרות ויחידות.'],
      explain:eq([h*100,t*10,u].filter(Boolean).join(' + ')+' = <b>'+ans+'</b>')});}
  if(sub==='cards'){const h=R(1,3),t=R(1,4),u=R(1,5),n=h*100+t*10+u,yes=Math.random()<.5;
    const c=yes?P([[h-1,t+10,u],[h,t-1,u+10],[h,t,u]]):P([[h-1,t+9,u],[h,t,u+10],[h,t-1,u+9],...(t!==u?[[h,u,t]]:[]),[h-1,t+11,u]]),v=c[0]*100+c[1]*10+c[2];
    return choiceQ({key:'pcd'+n+c,prompt:`האם הכרטיסים מתאימים למספר <span class="hl">${n}</span>?`,visual:cardsHTML(c,true),choices:[{label:'כן, מתאימים',value:'y'},{label:'לא מתאימים',value:'n'}],answer:v===n?'y':'n',
      hints:['סופרים כמה כרטיסים יש מכל סוג: 100, 10 ו-1.','אפשר להמיר: 10 כרטיסים של 1 שווים כרטיס אחד של 10, ו-10 כרטיסים של 10 שווים כרטיס אחד של 100.',`מחשבים כמה שווים כל הכרטיסים ביחד, ומשווים ל-${n}.`],
      explain:`${eq([c[0]*100,c[1]*10,c[2]].filter(Boolean).join(' + ')+' = <b>'+v+'</b>')}. ${v===n?'הכרטיסים מתאימים.':`זה לא ${n}.`}`});}
  if(sub==='desc'){const h=R(2,9),t=R(3,9),u=R(2,9),n=h*100+t*10+u;
    const good=P([[`${h*10+t} עשרות ו-${u} יחידות`,`${h*10+t} עשרות הן ${(h*10+t)*10}`],[`${h} מאות ו-${t*10+u} יחידות`,`${h} מאות הן ${h*100}`],[`${h} מאות, ${t-1} עשרות ו-${u+10} יחידות`,`${t-1} עשרות ו-${u+10} יחידות הן ${t*10+u}`]]);
    const bad=shuffle([`${h} מאות ו-${t*10+u} עשרות`,`${n} מאות`,`${h*10+t} יחידות ו-${u} עשרות`,`${h} מאות, ${t} עשרות ו-${u+10} יחידות`,`${h*10+t} מאות ו-${u} יחידות`]).slice(0,3);
    return choiceQ({key:'pds'+n+good[0],prompt:`איזה תיאור מתאים למספר <span class="hl">${n}</span>?`,c1:true,choices:shuffle([good[0],...bad]).map(x=>({label:x,value:x})),answer:good[0],
      hints:['אפשר לתאר אותו מספר בכמה דרכים, לא רק לפי הספרות שלו.','10 יחידות = עשרת אחת. 10 עשרות = מאה אחת.','מחשבים כל תיאור: מאות כפול 100, עשרות כפול 10, ומוסיפים את היחידות.'],
      explain:`${good[1]}, ולכן <b>${good[0]}</b> הן ${n}.`});}
  if(sub==='conv'){const h=R(2,8),t=R(9,17),u=R(10,18),t1=t+1,ans=(h+1)*100+(t1-10)*10+u-10;
    return boardQ({key:'pcv'+[h,t,u],prompt:`<span class="hl">${u} יחידות, ${t} עשרות ו-${h} מאות</span>. ממירים קודם את היחידות ואחר כך את העשרות. השלימו:`,answer:ans,cols:PVC,
      m:[PVH,[{g:h},{g:t},{g:u},{l:'לפני ההמרה'}],[{v:h},{v:t1},{v:u-10},{l:'אחרי המרת היחידות'}],[{v:h+1},{v:t1-10},{v:u-10},{l:'אחרי המרת העשרות'}]],ord:['2,2','2,1','2,0','3,2','3,1','3,0'],
      hints:['בכל המרה לוקחים 10 מטור אחד, ומוסיפים 1 לטור הבא משמאל.',`שורה ראשונה: מ-${u} יחידות לוקחים 10. נשארות ${u-10} יחידות, והעשרות <b>גדלות</b> ב-1.`,'שורה שנייה: עכשיו לוקחים 10 מהעשרות, והמאות גדלות ב-1. היחידות לא משתנות.'],
      explain:`אחרי המרת היחידות: ${h} מאות, ${t1} עשרות, ${u-10} יחידות.<br>אחרי המרת העשרות: ${h+1} מאות, ${t1-10} עשרות, ${u-10} יחידות. המספר הוא <b>${ans}</b>.`});}
  if(sub==='digit'){
    const n=R(101,999),pl=P(PLACES),ans=Math.floor(n/pl.v)%10,[h,t,u]=digits(n);
    return numQ({key:'pd'+n+pl.v,prompt:`מהי <span class="hl">ספרת ה${pl.n}</span> במספר?`,
      visual:`<div class="bignum">${n}</div>`,answer:ans,
      hints:['נפרק את המספר לשלושה מקומות: מאות | עשרות | יחידות.',
        'ספרת היחידות היא הספרה הכי ימנית. משמאלה – העשרות, והכי שמאלית – המאות.',
        `במספר ${n} יש שלוש ספרות. איזו מהן יושבת במקום של ה${pl.n}?`],
      explain:`במספר ${n} יש ${h} מאות, ${t} עשרות ו-${u} יחידות. ספרת ה${pl.n} היא <b>${ans}</b>.`});
  }
  if(sub==='compose'||sub==='composeH'){const hard=sub==='composeH';
    const h=R(1,9);let t,u;
    if(hard){const zt=Math.random()<.5;t=zt?0:R(1,9);u=zt?R(1,9):0}else{t=Math.random()<.2?0:R(0,9);u=Math.random()<.2?0:R(0,9)}
    const parts=[[h,0],[t,1],[u,2]].filter(p=>p[0]>0);
    const ord=hard?parts.slice().reverse():Math.random()<.6?shuffle(parts):parts;
    const txt=ord.map(([c,i])=>c===1?PLACES[i].s:`${c} ${PLACES[i].n}`);
    const list=txt.length>1?txt.slice(0,-1).join(', ')+' ו'+txt[txt.length-1]:txt[0];
    const ans=h*100+t*10+u,hasZero=t===0||u===0;
    return numQ({key:'pc'+ans+ord.map(p=>p[1]).join(''),prompt:`איזה מספר בנוי מ: <span class="hl">${list}</span>?`,answer:ans,
      hints:['נכתוב קודם את המאות, אחריהן את העשרות ובסוף את היחידות.',
        'שימו לב! בשאלה הסדר לא תמיד מסודר – נחפש כל מקום בנפרד.',
        hasZero?'אם חסר מקום (למשל אין עשרות) – כותבים בו את הספרה 0.':'אפשר לצייר טבלה: מאות | עשרות | יחידות, ולמלא כל משבצת.'],
      explain:`${h} מאות, ${t} עשרות ו-${u} יחידות – זה המספר <b>${ans}</b>.`});
  }
  if(sub==='value'){
    let n;do{n=R(123,987)}while(new Set(String(n)).size<3||String(n).includes('0'));
    const i=R(0,2),d=digits(n)[i],pl=PLACES[i],ans=d*pl.v;
    let e;do{e=R(2,9)}while(e===d);
    return numQ({key:'pvv'+n+i,prompt:`מה <span class="hl">הערך</span> של הספרה ${d} במספר?`,visual:`<div class="bignum">${n}</div>`,answer:ans,
      hints:[`נבדוק באיזה מקום עומדת הספרה ${d}: יחידות, עשרות או מאות?`,
        'ספרה במקום העשרות שווה פי 10 ממנה, ובמקום המאות – פי 100.',
        `למשל: הספרה ${e} במקום המאות שווה ${e*100}, ובמקום העשרות – ${e*10}.`],
      explain:`הספרה ${d} נמצאת במקום ה${pl.n}, לכן הערך שלה הוא <b>${ans}</b>.`});
  }
  if(sub==='expand'){
    const h=R(1,9),t=R(0,9),u=R(0,9),ans=h*100+t*10+u;
    let parts=[h*100,t*10,u].filter(x=>x>0);if(parts.length<2){parts=[h*100,(t||3)*10];}
    const sum=parts.reduce((a,b)=>a+b,0);const ord=Math.random()<.5?shuffle(parts):parts;
    return numQ({key:'pe'+ord.join('+'),prompt:'כמה זה?',visual:`<div class="bignum" style="font-size:clamp(26px,7vw,40px)">${ord.join(' + ')} = <span class="slot">?</span></div>`,answer:sum,
      hints:['כל מספר כאן שייך למקום אחר: מאות, עשרות או יחידות.',
        'נמצא מי המאות, מי העשרות ומי היחידות – ונכתוב אותן זו ליד זו.',
        'אם אין עשרות או אין יחידות – כותבים 0 במקום שלהן.'],
      explain:`${ord.join(' + ')} = <b>${sum}</b>`});
  }
  if(sub==='blocks'){
    const h=R(1,3),t=R(0,9),u=R(1,9),ans=h*100+t*10+u;
    const vis=`<div class="vcol"><div class="blocks">
      <div class="bgroup">${'<div class="hund"></div>'.repeat(h)}</div>
      ${t?`<div class="bgroup">${'<div class="ten"></div>'.repeat(t)}</div>`:''}
      <div class="units">${'<div class="unit"></div>'.repeat(u)}</div></div>
      <div class="vnote"><i class="sw h"></i> ריבוע = 100 &nbsp; <i class="sw t"></i> מקל = 10 &nbsp; <i class="sw u"></i> קובייה = 1</div></div>`;
    return numQ({key:'pb'+ans,prompt:'איזה מספר מוצג בקוביות?',visual:vis,answer:ans,
      hints:['נספור כל סוג בנפרד: כמה ריבועים? כמה מקלות? כמה קוביות קטנות?',
        'כל ריבוע גדול שווה 100, כל מקל שווה 10 וכל קובייה קטנה שווה 1.',
        'עכשיו נבנה את המספר: ספרת המאות, ספרת העשרות, ספרת היחידות.'],
      explain:`${h===1?'ריבוע אחד':h+' ריבועים'} = ${h*100}, ${t===1?'מקל אחד':t+' מקלות'} = ${t*10}, ${u===1?'קובייה אחת':u+' קוביות'} = ${u}. ביחד: <b>${ans}</b>.`});
  }
  if(sub==='compare'){
    const a=R(110,989);let b;const m=R(0,9);const [h,t,u]=digits(a);
    if(m<3)b=h*100+((t+R(1,9))%10)*10+u;
    else if(m<6)b=h*100+t*10+((u+R(1,9))%10);
    else if(m<8&&t!==u)b=h*100+u*10+t;
    else if(m<9)b=a;
    else b=((h+R(1,8))%9+1)*100+R(0,99);
    const ans=a<b?'<':a>b?'>':'=';
    return choiceQ({key:'pcmp'+a+'_'+b,prompt:'איזה סימן מתאים במקום העיגול?',
      visual:`<div class="bignum">${a} <span class="slot">?</span> ${b}</div>`,
      choices:['<','>','='].map(s=>({label:eq(s==='<'?'&lt;':s==='>'?'&gt;':'='),value:s,big:true})),answer:ans,
      hints:['נשווה קודם את ספרות המאות – למי שיש יותר מאות, הוא הגדול.',
        'אם המאות שוות – נשווה את העשרות. אם גם הן שוות – את היחידות.',
        'הצד הפתוח של הסימן (הפה של התנין) תמיד פונה אל המספר הגדול.'],
      explain:`${eq(a+' '+(ans==='<'?'&lt;':ans==='>'?'&gt;':'=')+' '+b)}`+(ans==='='?' – המספרים שווים.':` – המספר ${Math.max(a,b)} גדול יותר.`)});
  }
  if(sub==='compareExp'){
    const h=R(1,9);let t=R(0,9),u=R(0,9);const z=R(0,2);if(z===0)t=0;else if(z===1)u=0;if(t===0&&u===0)u=R(1,9);
    const val=h*100+t*10+u,ord=shuffle([h*100,t*10,u].filter(x=>x>0));
    const m=R(0,3);let b;
    if(m===0)b=val;
    else if(m===1&&t!==u)b=h*100+u*10+t;
    else do{b=val+P([10,-10,1,-1,100,-100,9,-9])}while(b<100||b>999||b===val);
    const swap=Math.random()<.5,L=swap?String(b):ord.join(' + '),Rt=swap?ord.join(' + '):String(b);
    const lv=swap?b:val,rv=swap?val:b,ans=lv<rv?'<':lv>rv?'>':'=',sym=ans==='<'?'&lt;':ans==='>'?'&gt;':'=';
    return choiceQ({key:'pce'+L+'_'+Rt,prompt:'איזה סימן מתאים במקום העיגול?',
      visual:`<div class="bignum long">${L} <span class="slot">?</span> ${Rt}</div>`,
      choices:['<','>','='].map(s=>({label:eq(s==='<'?'&lt;':s==='>'?'&gt;':'='),value:s,big:true})),answer:ans,
      hints:['נהפוך קודם את התרגיל למספר רגיל: מי המאות, מי העשרות ומי היחידות?',
        'שימו לב: הסדר בתרגיל מבולבל, ואם חסר מקום – כותבים בו 0!',
        'הצד הפתוח של הסימן (הפה של התנין) תמיד פונה אל המספר הגדול.'],
      explain:`${eq(ord.join(' + ')+' = '+val)}, לכן ${eq(L+' '+sym+' '+Rt)}`});
  }
  if(sub==='plusminus'||sub==='plusminusH'){const hard=sub==='plusminusH';
    const d=hard?P([1,10]):P([1,10,100]),up=Math.random()<.55;let n;
    if(hard){/* always crosses a ten or a hundred */
      if(d===1)n=up?R(1,8)*100+99:R(1,9)*100;
      else n=up?R(1,8)*100+90+R(0,9):R(1,9)*100+R(0,9);
    }else{
    if(d===1)n=up?R(10,98)*10+9:R(11,99)*10;
    else if(d===10)n=up?R(1,8)*100+90+R(0,9):R(1,9)*100+R(0,9);
    else n=up?R(100,899):R(200,999);
    if(Math.random()<.35)n=d===100?R(100,899):R(101,989);}
    const ans=up?n+d:n-d;
    const prompt=d===1?(up?`איזה מספר בא <span class="hl">מיד אחרי</span> ${n}?`:`איזה מספר בא <span class="hl">מיד לפני</span> ${n}?`)
      :`מהו המספר ש<span class="hl">${up?'גדול':'קטן'} ב-${d}</span> מ-${n}?`;
    const plName=d===1?'היחידות':d===10?'העשרות':'המאות';
    return numQ({key:'ppm'+n+(up?'+':'-')+d,prompt,answer:ans,
      hints:[`כש${up?'מוסיפים':'מחסירים'} ${d}, משתנה ספרת ${plName}.`,
        up?'זהירות: אם הספרה היא 9 ומוסיפים עוד אחד – עוברים לעשרת או למאה הבאה!':'זהירות: אם הספרה היא 0 ומחסירים – צריך "לשבור" עשרת או מאה!',
        `אפשר לבדוק בעזרת ספירה ${up?'קדימה':'אחורה'} בקפיצות של ${d}.`],
      explain:`${eq(n+(up?' + ':' − ')+d+' = '+ans)}`});
  }
  if(sub==='build'){
    const big=Math.random()<.5,withZero=!big&&Math.random()<.4;
    let ds;do{ds=withZero?[0,R(1,9),R(1,9)]:[R(1,9),R(1,9),R(1,9)]}while(new Set(ds).size<3);
    const srt=ds.slice().sort((a,b)=>a-b);let ans;
    if(big)ans=+srt.slice().reverse().join('');
    else if(withZero)ans=srt[1]*100+srt[0]*10+srt[2];
    else ans=+srt.join('');
    const h=[big?'כדי לקבל מספר גדול – נשים את הספרה הגדולה ביותר במקום המאות.':'כדי לקבל מספר קטן – נשים את הספרה הקטנה ביותר במקום המאות.',
      'אחר כך נבחר את הספרה המתאימה למקום העשרות, ואת מה שנשאר – ליחידות.'];
    h.push(withZero?'שימו לב: מספר תלת-ספרתי לא יכול להתחיל ב-0!':'משתמשים בכל ספרה פעם אחת בדיוק.');
    return numQ({key:'pbd'+(big?'B':'S')+shuffle(ds).sort().join(''),prompt:`מהו המספר התלת-ספרתי <span class="hl">${big?'הגדול':'הקטן'} ביותר</span> שאפשר לבנות מהספרות האלה (כל ספרה פעם אחת)?`,
      visual:`<div class="digit-tiles">${shuffle(ds).map(x=>`<b>${x}</b>`).join('')}</div>`,answer:ans,hints:h,
      explain:`המספר ה${big?'גדול':'קטן'} ביותר הוא <b>${ans}</b>.`});
  }
  if(sub==='wordsAny')return genPV(Math.random()<.5?'words':'toWords');
  if(sub==='words'){
    const h=R(1,9),m=R(0,5),t=m===0?0:m===1?1:R(2,9),u=Math.random()<.2?0:R(1,9),n=h*100+t*10+u;
    return numQ({key:'pw'+n,prompt:'כתבו את המספר בספרות:',visual:`<div class="wordnum">${numWords(n)}</div>`,answer:n,
      hints:['נמצא קודם כמה מאות יש – זו הספרה הראשונה (משמאל).','אחר כך נבדוק כמה עשרות וכמה יחידות. "שתים עשרה", למשל, זה עשרת אחת ו-2 יחידות.',
        'אם חסר מקום – למשל אין עשרות – כותבים בו 0!'],
      explain:`${numWords(n)} = <b>${n}</b>`});
  }
  if(sub==='toWords'){
    let n;do{n=R(101,999)}while(n%10===0&&Math.random()<.6);const [h,t,u]=digits(n);
    const alt=new Set([n]),cands=shuffle([h*100+u*10+t,(h%9+1)*100+t*10+u,h*100+u,h*100+t*10,h*100+(t+1)%10*10+u,(h===1?2:h-1)*100+t*10+u,u?u*100+t*10+h:n]);
    for(const c of cands){if(alt.size>=4)break;if(c>=100&&c<=999)alt.add(c)}
    while(alt.size<4)alt.add(R(101,999));
    return choiceQ({key:'ptw'+n,prompt:'איך כותבים את המספר הזה במילים?',visual:`<div class="bignum">${n}</div>`,
      choices:shuffle([...alt]).map(x=>({label:`<span class="wlab">${numWords(x)}</span>`,value:x})),answer:n,
      hints:[`נתחיל מהמאות: ${h} מאות – איך אומרים את זה?`,`עכשיו העשרות והיחידות: ${t*10+u}.`,'נבדוק כל תשובה מילה אחרי מילה – יש תשובות שדומות מאוד!'],
      explain:`${n} = <b>${numWords(n)}</b>`});
  }
  if(sub==='valueWhich'){
    const d=R(1,9),i=R(0,2),pl=PLACES[i];
    const mk=j=>{let x;do{const ds=[R(1,9),R(0,9),R(0,9)];ds[j]=d;x=ds[0]*100+ds[1]*10+ds[2]}while(digits(x).filter(y=>y===d).length!==1);return x};
    const right=mk(i),set=new Set([right]),others=[0,1,2].filter(j=>j!==i);
    while(set.size<4)set.add(mk(P(others)));
    return choiceQ({key:'pvw'+[...set].sort().join(',')+i,prompt:`באיזה מספר <span class="hl">הערך</span> של הספרה ${d} הוא <span class="hl">${d*pl.v}</span>?`,
      choices:shuffle([...set]).map(x=>({label:String(x),value:x})),answer:right,
      hints:[`${d*pl.v} זה ${d} ${pl.n}. אז הספרה ${d} צריכה לעמוד במקום ה${pl.n}.`,'נזכור: יחידות – הספרה הכי ימנית, עשרות – באמצע, מאות – הכי שמאלית.',`נבדוק בכל מספר: איפה עומדת הספרה ${d}?`],
      explain:`במספר ${right} הספרה ${d} נמצאת במקום ה${pl.n}, לכן הערך שלה הוא <b>${d*pl.v}</b>.`});
  }
  if(sub==='between'){
    const a=R(110,940),gap=P([10,10,20,8]),b=a+gap,right=R(a+1,b-1);
    const set=new Set([right]),pool=shuffle([a,b,a-1,b+1,a-10,b+10,a-100+R(1,gap-1),a+100+R(1,gap-1),b+R(2,9)]);
    for(const x of pool){if(set.size>=4)break;if(x>=100&&x<=999&&(x<=a||x>=b))set.add(x)}
    return choiceQ({key:'pbt'+a+'_'+[...set].sort().join(','),prompt:'איזה מספר מתאים במקום סימן השאלה?',
      visual:`<div class="bignum long">${a} &lt; <span class="slot">?</span> &lt; ${b}</div>`,
      choices:shuffle([...set]).map(x=>({label:String(x),value:x})),answer:right,
      hints:[`המספר צריך להיות גדול מ-${a} וגם קטן מ-${b}.`,`שימו לב: ${a} ו-${b} עצמם לא מתאימים – הסימן הוא "קטן מ", לא "שווה".`,'נשווה כל מספר לפי הסדר: מאות, אחר כך עשרות, ובסוף יחידות.'],
      explain:`${eq(a+' &lt; '+right+' &lt; '+b)} – לכן התשובה היא <b>${right}</b>.`});
  }
  if(sub==='hundreds'){
    let n;do{n=R(101,989)}while(n%100===0);const lo=Math.floor(n/100)*100,hi=lo+100,askLo=Math.random()<.5;
    return numQ({key:'phd'+n+askLo,prompt:'כתבו את <span class="hl">המאה השלמה</span> החסרה:',
      visual:`<div class="bignum long">${askLo?'<span class="slot">?</span>':lo} &lt; ${n} &lt; ${askLo?hi:'<span class="slot">?</span>'}</div>`,answer:askLo?lo:hi,
      hints:['מאה שלמה היא מספר שנגמר ב-00, כמו 300 או 700.',`כמה מאות שלמות יש במספר ${n}? (ספרת המאות שלו היא ${digits(n)[0]})`,askLo?'מחפשים את המאה השלמה שבאה ממש לפני המספר.':'מחפשים את המאה השלמה שבאה ממש אחרי המספר.'],
      explain:`${eq(lo+' &lt; '+n+' &lt; '+hi)} – התשובה היא <b>${askLo?lo:hi}</b>.`});
  }
  if(sub==='money'||sub==='moneyH'){const many=c=>c.reduce((a,b)=>a+b,0);
    const kinds=[[100,'note'],[50,'note'],[20,'note'],[10,'coin'],[5,'coin'],[2,'coin'],[1,'coin']];
    let cnt,sum;do{cnt=kinds.map(([v])=>v>=50?R(0,3):Math.random()<.55?R(1,3):0);sum=cnt.reduce((s,c,i)=>s+c*kinds[i][0],0)}while(sum<30||sum>999||cnt.filter(Boolean).length<3||(sub==='money'?many(cnt)>6||cnt[1]>1:many(cnt)<8||cnt[1]<2));
    const items=kinds.flatMap(([v,k],i)=>Array(cnt[i]).fill(`<span class="${k} m${v}">${v}</span>`)).join('');
    const parts=kinds.map(([v],i)=>cnt[i]?`${cnt[i]}×${v}`:'').filter(Boolean);
    return numQ({key:'pmo'+cnt.join(','),prompt:'כמה שקלים יש בארנק?',visual:`<div class="vcol"><div class="wallet">${items}</div><div class="vnote">השטרות והמטבעות בשקלים ₪</div></div>`,answer:sum,
      hints:['נתחיל מהשטרות הגדולים ונתקדם אל המטבעות הקטנים.','נקבץ כסף מאותו סוג: כמה שטרות של 100? כמה של 50? וכן הלאה.','אפשר לחבר קודם מאות, אחר כך עשרות ובסוף יחידות.'],
      explain:`${eq(parts.join(' + '))} = <b>${sum}</b> ₪`});
  }
  if(sub==='regroup'){/* 3 hundreds, 14 tens, 5 units */
    const h=R(0,8),t=R(11,19),u=R(0,9),ans=h*100+t*10+u,parts=[h?(h===1?PLACES[0].s:h+' מאות'):'',t+' עשרות',u?(u===1?PLACES[2].s:u+' יחידות'):''].filter(Boolean);
    return numQ({key:'prg'+ans+h,prompt:`איזה מספר בנוי מ: <span class="hl">${parts.length>1?parts.slice(0,-1).join(', ')+' ו'+(/^\d/.test(parts[parts.length-1])?'-':'')+parts[parts.length-1]:parts[0]}</span>?`,answer:ans,
      hints:['שימו לב: יש כאן יותר מ-9 עשרות! זה לא נכנס בספרה אחת.','10 עשרות הן מאה אחת. נמיר 10 עשרות למאה.',`${t} עשרות = מאה אחת ועוד ${t-10===1?'עשרת אחת':t-10+' עשרות'}.`],
      explain:`${t} עשרות = ${t*10}. ${eq([h*100,t*10,u].filter(Boolean).join(' + ')+' = <b>'+ans+'</b>')}`});
  }
  if(sub==='to1000'){
    const v=R(0,3),a=v<2?R(1,9)*100:R(11,89)*10;
    if(v===0){const n=R(1,9)*10,z=R(0,1);return numQ({key:'pth'+n+z,prompt:z?'כמה <span class="hl">עשרות</span> יש ב-1,000?':`כמה <span class="hl">עשרות</span> יש בסך הכל ב-${n*10}?`,answer:z?100:n,
      hints:['במאה אחת יש 10 עשרות.','כמה מאות יש במספר? בכל אחת מהן 10 עשרות.','אפשר גם לחשוב: כמה מטבעות של 10 ₪ צריך כדי לשלם את הסכום הזה?'],explain:z?'ב-1,000 יש 10 מאות, ובכל מאה 10 עשרות: <b>100</b> עשרות.':`ב-${n*10} יש ${n/10} מאות, ובכל מאה 10 עשרות: <b>${n}</b> עשרות.`});}
    return numQ({key:'pto'+a,prompt:'השלימו ל-1,000:',visual:`<div class="bignum">${a} + <span class="slot">?</span> = 1,000</div>`,answer:1000-a,
      hints:['1,000 זה 10 מאות.',a%100?`קופצים קודם למאה השלמה: כמה חסר מ-${a} עד ${fmt(Math.ceil(a/100)*100)}?`:`ב-${a} יש ${a/100} מאות. כמה מאות חסרות עד 10 מאות?`,a%100?'ומהמאה השלמה: כמה מאות חסרות עד 1,000? מחברים את שתי הקפיצות.':'אחרי שמוצאים כמה מאות חסרות, כותבים אותן כמספר.'],
      explain:eq(`${a} + ${1000-a} = 1,000`)});
  }
  if(sub==='props'||sub==='propsE'){
    const P4=[
      ['שכל הספרות שלו זהות',x=>{const[a,b,c]=digits(x);return x>=100&&a===b&&b===c},()=>R(1,9)*111],
      ['שספרת העשרות שלו היא 6',x=>digits(x)[1]===6&&x>=100,()=>R(1,9)*100+60+R(0,9)],
      ['שספרת המאות שלו גדולה מספרת היחידות ב-2',x=>x>=100&&digits(x)[0]-digits(x)[2]===2,()=>{const h=R(2,9);return h*100+R(0,9)*10+h-2}],
      ['שהוא תלת-ספרתי וזוגי',x=>x>=100&&x%2===0,()=>R(50,499)*2],
      ['שספרת היחידות שלו היא 0 וספרת המאות 5',x=>x>=500&&x<600&&x%10===0,()=>500+R(0,9)*10],
      ['שסכום הספרות שלו הוא 10',x=>x>=100&&digits(x).reduce((a,b)=>a+b,0)===10,()=>{let x;do{x=R(101,999)}while(digits(x).reduce((a,b)=>a+b,0)!==10);return x}]];
    const [txt,ok,mk]=P((sub==='props'?[2,5]:[0,1,3,4]).map(i=>P4[i])),right=mk(),set=new Set([right]);let g=0;
    while(set.size<4&&g++<500){const near=P([right+R(1,9),right-R(1,9),right+10*R(1,5),right-10*R(1,5),+String(right).split('').reverse().join(''),R(30,999),R(100,999)]);if(near>=10&&near<=999&&!ok(near))set.add(near)}
    while(set.size<4){const x=R(10,999);if(!ok(x))set.add(x)}
    return choiceQ({key:'ppr'+txt+[...set].sort().join(','),prompt:`איזה מספר הוא מספר <span class="hl">${txt}</span>?`,
      choices:shuffle([...set]).map(x=>({label:String(x),value:x})),answer:right,
      hints:['נקרא שוב את התנאי בעיון – מה בדיוק צריך לבדוק?','נבדוק כל מספר בנפרד: נפרק אותו למאות, עשרות ויחידות.','אם מספר לא מתאים לתנאי – נפסול אותו ונמשיך למספר הבא.'],
      explain:`המספר <b>${right}</b> הוא מספר ${txt}.`});
  }
}
/* Hebrew words for 1..999 (feminine counting form, as in the workbooks) */
function numWords(n){
  const H=['','מאה','מאתיים','שלוש מאות','ארבע מאות','חמש מאות','שש מאות','שבע מאות','שמונה מאות','תשע מאות'];
  const T=['','עשר','עשרים','שלושים','ארבעים','חמישים','שישים','שבעים','שמונים','תשעים'];
  const U=['','אחת','שתיים','שלוש','ארבע','חמש','שש','שבע','שמונה','תשע'];
  const TEEN=['עשר','אחת עשרה','שתים עשרה','שלוש עשרה','ארבע עשרה','חמש עשרה','שש עשרה','שבע עשרה','שמונה עשרה','תשע עשרה'];
  const [h,t,u]=digits(n);let rest='';
  if(t===1)rest=TEEN[u];else if(t&&u)rest=T[t]+' ו'+U[u];else rest=T[t]||U[u];
  if(!h)return rest;if(!rest)return H[h];
  return H[h]+' '+(t>=2&&u?rest:'ו'+rest);
}

const vertHTML=(a,b,op)=>{const w=Math.max(String(a).length,String(b).length)+2;const pad=x=>String(x).padStart(w,' ');
  return `<div class="vert"><span>${pad(a)}</span><span>${op}${pad(b).slice(1)}</span><span class="ln">${' '.repeat(w)}</span></div>`};
/* ---------- 2. add & subtract up to 1,000, with carrying / borrowing ---------- */
const PN=['המאות','העשרות','היחידות'];
const carries=(a,b)=>{const A=digits(a),B=digits(b);let c=0,n=0;for(let i=2;i>=0;i--){c=A[i]+B[i]+c>9?1:0;n+=c}return n};
const borrows=(a,b)=>{const A=digits(a),B=digits(b);let c=0,n=0;for(let i=2;i>=0;i--){c=A[i]-c<B[i]?1:0;n+=c}return n};
/* always at least one carry, never above 999 */
function carryAdd(min=1){let a,b;do{a=R(105,889);b=Math.random()<.25?R(15,99):R(105,889)}while(a+b>999||carries(a,b)<min);return[a,b]}
/* always at least one borrow; borrowing across a 0 (804 − 367) is kept for challenge questions */
function carrySub(){let a,b;do{a=R(121,989);b=Math.random()<.25?R(15,99):R(105,889)}while(b>=a-9||!borrows(a,b)||digits(a)[1]===0&&a%10<b%10);return[a,b]}
/* the exercise in columns, as in the workbook; hide=[row,col] replaces one digit by a question mark */
function colHTML(a,b,op,res,hide){
  const row=(n,r)=>{const s=String(n).padStart(3,' ');return [...s].map((c,i)=>hide&&hide[0]===r&&hide[1]===i?'<b class="q">?</b>':`<b>${c.trim()}</b>`).join('')};
  return `<div class="colx"><span></span><small>מאות</small><small>עשרות</small><small>יחידות</small><span></span>${row(a,0)}<span class="op">${op}</span>${row(b,1)}<span></span><div class="res">${res===undefined?'<b></b><b></b><b></b>':row(res,2)}</div></div>`}
function colSteps(a,b,op){const A=digits(a),B=digits(b);let c=0;const out=[];
  for(let i=2;i>=0;i--){let s;
    if(op==='+'){const t=A[i]+B[i]+c;if(!t&&i===0)break;s=eq(`${A[i]} + ${B[i]}${c?' + 1':''} = ${t}`)+(t>9?` – כותבים ${t-10} ומעבירים 1`:'');c=t>9?1:0}
    else{const top=A[i]-c,br=top<B[i];if(!top&&!B[i]&&i===0)break;s=(c?`נשארו ${top<0?'0, וצריך לפרוט':top}. `:'')+eq(`${br?top+10:top} − ${B[i]} = ${(br?top+10:top)-B[i]}`)+(br?' (אחרי פריטה)':'');c=br?1:0}
    out.push(`${PN[i]}: ${s}`)}
  return out.join('<br>')}
const colExplain=(a,b,op)=>`${colSteps(a,b,op)}<br>${eq(`${a} ${op} ${b} = <b>${op==='+'?a+b:a-b}</b>`)}`;
const addHints=(a,b)=>['מתחילים תמיד מהיחידות, אחר כך עשרות ובסוף מאות.','אם בטור יצא 10 או יותר – כותבים רק את היחידות של התוצאה, ומעבירים 1 לטור הבא משמאל. לא לשכוח להוסיף אותו!',
  `טור היחידות: ${eq(digits(a)[2]+' + '+digits(b)[2])}. ${digits(a)[2]+digits(b)[2]>9?'יש כאן המרה!':'כאן אין המרה, אבל בטור אחר יש.'}`];
const subHints=(a,b)=>['מתחילים תמיד מהיחידות, אחר כך עשרות ובסוף מאות.','אם הספרה למעלה קטנה מהספרה למטה – פורטים: לוקחים 1 מהטור שמשמאל ומקבלים עוד 10.',
  `טור היחידות: ${digits(a)[2]<digits(b)[2]?`מ-${digits(a)[2]} אי אפשר להחסיר ${digits(b)[2]}, אז פורטים עשרת אחת ומקבלים ${digits(a)[2]+10}.`:`${eq(digits(a)[2]+' − '+digits(b)[2])}. כאן לא צריך לפרוט, אבל בטור אחר כן.`}`];
/* the slip of taking 1 away when converting, instead of adding it to the next column on the left: 323 + 249 → 552, 175 + 283 → 347 */
function slip(a,b){const A=digits(a),B=digits(b),S=A.map((x,i)=>x+B[i]);if(S[2]>9){S[2]-=10;S[1]--}if(S[1]>9){S[1]-=10;S[2]--}
  return S.some(x=>x<0||x>9)?0:S[0]*100+S[1]*10+S[2]}
/* typical wrong results: forgetting the carry, or always taking small from big in each column */
function wrongResults(a,b,op){const A=digits(a),B=digits(b),ans=op==='+'?a+b:a-b;
  const naive=A.reduce((s,d,i)=>s*10+(op==='+'?(d+B[i])%10:Math.abs(d-B[i])),0);
  return [...new Set([...(op==='+'?shuffle([naive,slip(a,b)]):[naive]),...shuffle(op==='+'?[ans-10,ans-100,ans+10,ans+1]:[ans+10,ans+100,ans-10,ans-1])])].filter(x=>x!==ans&&x>0&&x<=1000)}
/* the workbook table: the child writes every digit in its own square. copy = the two numbers are copied in too */
const COLN=['מאות','עשרות','יחידות'];
function tableHTML(a,b,copy){
  const cel=(r,c)=>`<button class="cel" data-r="${r}" data-c="${c}" aria-label="${COLN[c]}, ${['המספר הראשון','המספר השני','התוצאה'][r]}"></button>`;
  const row=(n,r)=>copy?[0,1,2].map(c=>cel(r,c)).join(''):[...String(n).padStart(3,' ')].map(x=>`<b>${x.trim()}</b>`).join('');
  const cry=c=>`<button class="cry" data-cry="${c}" aria-label="המרה לטור ה${COLN[c]}"></button>`;
  return `<div class="vcol tblwrap"><div class="bignum long">${a} + ${b} = <span class="tres" id="tres"></span></div>
    <div class="colx tbl" id="tbl"><span></span>${cry(0)}${cry(1)}<span></span><span></span>${COLN.map(n=>`<small>${n}</small>`).join('')}<span></span>${row(a,0)}<span class="op">+</span>${row(b,1)}<span></span><div class="res">${[0,1,2].map(c=>cel(2,c)).join('')}</div></div>
    <div class="vnote">יצא 10 או יותר? רושמים 1 בריבוע הקטן</div></div>`}
/* jumps on a number line; the places we land on are question marks.
   הקפיצה הראשונה תמיד הגדולה, ולכן היא הרחבה. חיבור הולך ימינה וחיסור שמאלה, וראש החץ מראה לאן. (ב-gimel-math-t2 הקפיצה הגדולה בחיסור צרה מהקטנה) */
function lineSVG(a,j,op){const up=op==='+',X=up?[40,240,345]:[360,160,55],arc=(p,q,l)=>{const m=(p+q)/2,t=Math.atan2(50,q-m),w=s=>`${(q-13*Math.cos(t+s)).toFixed(1)} ${(64-13*Math.sin(t+s)).toFixed(1)}`;
    return `<path d="M${p} 64 Q${m} 14 ${q} 64 M${w(.5)} L${q} 64 L${w(-.5)}" fill="none" stroke="#2b62c9" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><text x="${m}" y="29" text-anchor="middle" font-size="19" font-weight="800" fill="#2b62c9">${op}${l}</text>`};
  return `<svg class="nline" viewBox="0 0 400 112" direction="ltr" aria-hidden="true"><path d="M8 74 H388 M378 67 L390 74 L378 81" fill="none" stroke="#1b2856" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${arc(X[0],X[1],j[0])}${arc(X[1],X[2],j[1])}${X.map((x,i)=>`<path d="M${x} 67 V81" stroke="#1b2856" stroke-width="3"/><text x="${x}" y="103" text-anchor="middle" font-size="20" font-weight="800" fill="${i?'#d2302c':'#1b2856'}">${i?'?':a}</text>`).join('')}</svg>`}
/* hanging mobiles: both arms weigh the same */
const SHP={heart:(x,y)=>`<path d="M${x} ${y+13} C${x-22} ${y-2} ${x-12} ${y-17} ${x} ${y-7} C${x+12} ${y-17} ${x+22} ${y-2} ${x} ${y+13}Z" fill="#e4572e"/>`,tri:(x,y)=>`<path d="M${x} ${y-13} L${x+15} ${y+12} H${x-15}Z" fill="#1f7f55"/>`,
  pent:(x,y)=>`<path d="M${x} ${y-14} L${x+15} ${y-3} L${x+9} ${y+13} H${x-9} L${x-15} ${y-3}Z" fill="#4b3aa0"/>`};
const hang=(x,L,Rr)=>{const side=(px,l)=>`<path d="M${px} 26 V${40+(l.length-1)*31}" stroke="#d99a1c" stroke-width="3"/>${l.map((k,i)=>SHP[k](px,52+i*31)).join('')}`;
  return `<path d="M${x} 4 V20 M${x-45} 26 Q${x-45} 20 ${x-37} 20 H${x+37} Q${x+45} 20 ${x+45} 26" fill="none" stroke="#d99a1c" stroke-width="4" stroke-linecap="round"/>${side(x-45,L)}${side(x+45,Rr)}`};
function genAdd(sub){
  if(sub==='after'){/* the columns are already added; what is the number after converting? */
    let a,b;do{[a,b]=carryAdd()}while(carries(a,b)!==1||!slip(a,b));const A=digits(a),B=digits(b),S=A.map((x,i)=>x+B[i]),i=S.findIndex(x=>x>9),ans=a+b,w=[...new Set([slip(a,b),...wrongResults(a,b,'+')])].filter(x=>x!==ans).slice(0,3);
    return choiceQ({key:'caf'+a+'+'+b,prompt:`חיברנו כל טור בנפרד, ויצאו ${S[i]} ב${PN[i].slice(1)}. <span class="hl">מה המספר אחרי ההמרה?</span>`,visual:`<div class="vcol"><div class="bignum long">${a} + ${b}</div>${boardHTML([PVH,[{g:S[0]},{g:S[1]},{g:S[2]},{l:'לפני ההמרה'}]],PVC,true)}</div>`,
      choices:shuffle([ans,...w]).map(x=>({label:String(x),value:x,big:true})),answer:ans,
      hints:[`${S[i]} לא נכנס בספרה אחת, אז לוקחים ממנו 10.`,`10 ${PN[i].slice(1)} הן ${i===2?'עשרת אחת':'מאה אחת'}. לאיזה טור היא עוברת?`,`בטור ${PN[i-1]} <b>מוסיפים</b> 1, כי קיבלנו עוד ${i===2?'עשרת':'מאה'}. הטור השלישי לא משתנה.`],
      explain:`ב${PN[i].slice(1)} נשארים ${S[i]-10}, וב${PN[i-1].slice(1)} יש עכשיו ${eq(`${S[i-1]} + 1 = ${S[i-1]+1}`)}. המספר הוא <b>${ans}</b>.`});}
  if(sub==='range'){/* the sum between 400 and 550 / a three-digit difference below 200 */
    const sum=Math.random()<.5,lo=sum?R(4,7)*100:100,hi=sum?lo+150:200,val=e=>e[1]==='+'?e[0]+e[2]:e[0]-e[2],t=e=>e.join(' ');
    const mk=v=>{if(sum){const p=R(101,v-101);return[p,'+',v-p]}const q=R(103,960-v);return[v+q,'−',q]},opts=(sum?[R(lo+15,hi-15),R(lo-130,lo-20),R(hi+20,hi+130),R(hi+20,hi+130)]:[R(110,190),R(35,90),R(215,330),R(215,400)]).map(mk);
    if(new Set(opts.map(t)).size<4)return genAdd(sub);
    return choiceQ({key:'crg'+lo+opts.map(t),prompt:sum?`באיזה תרגיל הסכום הוא <span class="hl">בין ${lo} ל-${hi}</span>?`:'באיזה תרגיל ההפרש הוא <span class="hl">תלת-ספרתי וקטן מ-200</span>?',choices:shuffle(opts).map(e=>({label:eq(t(e)),value:t(e)})),answer:t(opts[0]),
      hints:[sum?'סכום הוא התוצאה של תרגיל חיבור.':'הפרש הוא התוצאה של תרגיל חיסור. תלת-ספרתי = 100 או יותר.','מסתכלים קודם על המאות ופוסלים תשובות שבטוח לא מתאימות.','את מה שנשאר פותרים במדויק במאונך ובודקים.'],explain:opts.map(e=>eq(t(e)+' = '+val(e))).join('<br>')});}
  if(sub==='sumConv'){let a,b;do{[a,b]=carryAdd()}while(carries(a,b)!==1);const A=digits(a),B=digits(b),S=A.map((x,i)=>x+B[i]),F=digits(a+b),i=S.findIndex(x=>x>9);
    return boardQ({key:'csc'+a+'+'+b,prompt:'חברו כל טור בנפרד, ואחר כך המירו:',answer:a+b,cols:PVC,top:`<div class="bignum long">${a} + ${b}</div>`,
      m:[PVH,[{v:S[0]},{v:S[1]},{v:S[2]},{l:'לפני ההמרה'}],[{v:F[0]},{v:F[1]},{v:F[2]},{l:'אחרי ההמרה'}]],ord:['1,2','1,1','1,0','2,2','2,1','2,0'],
      hints:['בשורה הראשונה מחברים כל טור לבד. מותר לכתוב במשבצת גם מספר כמו 12!',`בטור ${PN[i]} יצא ${S[i]}. זה 10 או יותר, אז צריך להמיר.`,`לוקחים 10 מטור ${PN[i]}, ובטור הבא משמאל <b>מוסיפים</b> 1.`],
      explain:`לפני ההמרה: ${S[0]} מאות, ${S[1]} עשרות, ${S[2]} יחידות.<br>${S[i]} ב${PN[i].slice(1)}: נשארים ${S[i]-10}, ומוסיפים 1 ל${PN[i-1].slice(1)}. ${eq(`${a} + ${b} = <b>${a+b}</b>`)}`});}
  if(sub==='board'){const st=P([1,10,100]),sr=P([1,10,100].filter(x=>x!==st)),r=R(11,45)*10+(Math.random()<.4?R(1,8):0),c=R(10,Math.floor((980-r-sr-2*st)/10))*10,C=[c,c+st,c+2*st],W=[r,r+sr],hid=Math.random()<.6,k=R(0,2),k2=R(0,2);
    return boardQ({key:'cbd'+[r,c,st,sr,hid,k,k2],prompt:'השלימו את לוח החיבור:',cols:'repeat(4,66px)',
      m:[[{op:'+'},...C.map(g=>({g,hd:true}))],[{g:W[0],hd:true},...C.map((x,i)=>i===k2?{g:W[0]+x}:{v:W[0]+x})],[hid?{v:W[1],hd:true}:{g:W[1],hd:true},...C.map((x,i)=>i===k?{g:W[1]+x}:{v:W[1]+x})]],
      ord:['1,1','1,2','1,3','2,0','2,1','2,2','2,3'],hints:['בכל משבצת כותבים את הסכום של המספר בתחילת השורה והמספר בראש הטור.','שימו לב מה משתנה בין הטורים. אם המספר בראש הטור גדל, גם הסכום גדל באותה כמות!',hid?`איך מוצאים מספר חסר בתחילת השורה? מהסכום ${W[1]+C[k]} מחסירים את ${C[k]}.`:`למשל: ${eq(`${W[0]} + ${C[0]}`)}.`],
      explain:`בכל טור המספרים גדלים ב-${st}, ובשורה השנייה הם גדולים ב-${sr}.`});}
  if(sub==='line'){const op=P(['+','−']),two=Math.random()<.6;let a,j;do{j=two?[R(1,5)*100,R(2,9)*10]:[R(2,9)*10,R(2,9)];a=R(105,960)}while(op==='+'?a+j[0]+j[1]>999:a-j[0]-j[1]<20);
    const b=j[0]+j[1],d=op==='+'?1:-1,mid=a+d*j[0],ans=a+d*b;
    return numQ({key:'cln'+a+op+b,prompt:'פתרו בעזרת הקפיצות על ישר המספרים:',visual:`<div class="vcol"><div class="bignum long">${a} ${op} ${b} = <span class="slot">?</span></div>${lineSVG(a,j,op)}</div>`,answer:ans,
      hints:[`מפרקים את ${b} לשתי קפיצות: ${j[0]} ועוד ${j[1]}.`,`קפיצה ראשונה: ${eq(`${a} ${op} ${j[0]}`)}. לאן הגענו?`,`מהמקום שהגענו אליו ${d>0?'קופצים קדימה':'קופצים אחורה'} עוד ${j[1]}.`],
      explain:`${eq(`${a} ${op} ${j[0]} = ${mid}`)}, &nbsp; ${eq(`${mid} ${op} ${j[1]} = <b>${ans}</b>`)}`});}
  if(sub==='same'){let a,b,x;do{[a,b]=carryAdd();x=R(3,18)*10+P([0,0,5,7])}while(b<100||a+x>890||b-x<60||a+x===b);const S=a+b,mk=v=>{let p;do{p=R(105,v-60)}while(p===a||p===b);return[p,v-p]},good=[a+x,b-x];
    const opts=[good,...shuffle([S+10,S-10,S+100,S-100,S+1]).filter(v=>v<=999&&v>250).slice(0,3).map(mk)],t=e=>`${e[0]} + ${e[1]}`;
    return choiceQ({key:'csm'+t([a,b])+t(good),prompt:`לאיזה תרגיל יש <span class="hl">אותה תוצאה</span> כמו ל-${eq(t([a,b]))}?`,choices:shuffle(opts).map(e=>({label:eq(t(e)),value:t(e)})),answer:t(good),
      hints:['פותרים קודם את התרגיל שבשאלה.',`התוצאה היא ${S}. עכשיו בודקים את ספרת היחידות בכל תשובה: אפשר לפסול מי שלא מתאים.`,'אם מספר אחד גדל והשני קטן באותה כמות, התוצאה לא משתנה!'],explain:`${eq(t([a,b])+' = '+S)}, &nbsp; ${eq(t(good)+' = '+S)}`});}
  if(sub==='over'){const lim=R(3,7)*100,big=Math.random()<.6,mk=v=>{if(Math.random()<.5){const p=R(100,v-40);return[p,'+',v-p]}const q=R(30,Math.min(400,985-v));return[v+q,'−',q]};
    const yes=()=>big?R(lim+25,lim+190):R(lim-190,lim-25),no=()=>big?R(lim-190,lim-25):R(lim+25,lim+190),opts=[mk(yes()),mk(no()),mk(no()),mk(no())],t=e=>e.join(' '),val=e=>e[1]==='+'?e[0]+e[2]:e[0]-e[2];if(new Set(opts.map(t)).size<4)return genAdd(sub);
    return choiceQ({key:'cov'+lim+opts.map(t),prompt:`באיזה תרגיל התוצאה <span class="hl">${big?'גדולה':'קטנה'} מ-${lim}</span>? נסו בלי לחשב במדויק:`,choices:shuffle(opts).map(e=>({label:eq(t(e)),value:t(e)})),answer:t(opts[0]),
      hints:['מסתכלים קודם על המאות: בערך כמה ייצא?','אפשר לעגל כל מספר למאה או לעשרת הקרובה ולחשב בראש.','אם יצא קרוב ל-'+lim+', מחשבים את התרגיל הזה במדויק.'],explain:opts.map(e=>eq(t(e)+' = '+val(e))).join('<br>')});}
  if(sub==='take'){const need=Math.random()<.5,un=Math.random()<.5;let h,t,u,k;do{h=R(1,3);t=R(0,6);u=R(0,7);k=R(2,6)}while((un?u<k:t<k)!==need||(un&&need&&!t));const n=h*100+t*10+u,w=un?k:k*10;
    return choiceQ({key:'ctk'+n+'-'+w,prompt:`אלה הכרטיסים שלנו, ומוציאים <span class="hl">${k} ${un?'יחידות':'עשרות'}</span>. האם צריך המרה?`,visual:`<div class="vcol">${cardsHTML([h,t,u])}</div>`,choices:[{label:'כן, צריך המרה',value:'y'},{label:'לא צריך',value:'n'}],answer:need?'y':'n',
      hints:[`סופרים: כמה כרטיסים של ${un?1:10} יש לנו?`,`אפשר להוציא ${k} כרטיסים כאלה בלי לפרוט?`,un?'אם אין מספיק יחידות, ממירים עשרת אחת ל-10 יחידות.':'אם אין מספיק עשרות, ממירים מאה אחת ל-10 עשרות.'],
      explain:`יש ${un?u:t} כרטיסים של ${un?1:10}, וצריך להוציא ${k}. ${need?'אין מספיק, אז <b>צריך המרה</b>.':'יש מספיק, אז <b>לא צריך המרה</b>.'} ${eq(`${n} − ${w} = ${n-w}`)}`});}
  if(sub==='mobile'){const p=R(2,3),a=R(102,p===3?162:240),t=a*p,ans=t*2,H=Array(p).fill('heart');
    return numQ({key:'cmb'+a+p,prompt:'שני הצדדים של כל מתלה שווים. כמה שווה <span class="hl">המחומש הסגול</span>?',answer:ans,
      visual:`<div class="vcol"><svg class="mobile" viewBox="0 0 380 135" direction="ltr" aria-hidden="true">${hang(70,H,['tri'])}${hang(215,['pent'],['tri','tri'])}${SHP.heart(300,50)}<text x="322" y="57" font-size="22" font-weight="800" fill="#1b2856">= ${a}</text>${SHP.pent(300,95)}<text x="322" y="102" font-size="22" font-weight="800" fill="#d2302c">= ?</text></svg></div>`,
      hints:['מתחילים מהמתלה שיש בו לבבות, כי את הלב אנחנו כבר יודעים.',`משולש אחד שווה ${p} לבבות: ${eq(Array(p).fill(a).join(' + '))}.`,'המחומש שווה שני משולשים. מחברים את המשולש לעצמו.'],
      explain:`משולש: ${eq(Array(p).fill(a).join(' + ')+' = '+t)}<br>מחומש: ${eq(`${t} + ${t} = <b>${ans}</b>`)}`});}
  if(sub==='ineq'){const lo=R(1,6)*10,hi=lo+10,b=R(12,80)*10,x=R(lo+1,hi-1),S='<svg viewBox="-17 -17 34 34" width="1em" height="1em" style="vertical-align:-.12em"><path d="M0-14L15-3L9 13H-9L-15-3Z" fill="#6fa8e8"/></svg>';
    return choiceQ({key:'civ'+[b,lo,x],prompt:'איזה מספר יכול להתאים לצורה <span class="hl">בשתי השורות</span>?',visual:`<div class="vcol"><div class="bignum long">${S} &lt; ${hi}</div><div class="bignum long">${b} + ${S} &gt; ${b+lo}</div></div>`,
      choices:shuffle([x,lo,hi,Math.random()<.5?lo-R(1,8):hi+R(1,9)]).map(v=>({label:String(v),value:v})),answer:x,
      hints:['המספר צריך להתאים לשתי השורות, לא רק לאחת.',`שורה ראשונה: המספר קטן מ-${hi}, אז ${hi} עצמו לא מתאים.`,`שורה שנייה: ${eq(`${b} + ${lo} = ${b+lo}`)}, אבל צריך <b>יותר</b> מ-${b+lo}.`],explain:`המספר גדול מ-${lo} וקטן מ-${hi}, לכן <b>${x}</b> מתאים: ${eq(`${b} + ${x} = ${b+x}`)}.`});}
  if(sub==='tabAdd'||sub==='tabCopy'){const[a,b]=carryAdd(),copy=sub==='tabCopy';
    return{type:'table',key:'ct'+copy+a+'+'+b,a,b,copy,answer:a+b,prompt:copy?'העתיקו את התרגיל לטבלה ופתרו:':'פתרו את התרגיל בטבלה:',visual:tableHTML(a,b,copy),
      hints:[(copy?'כותבים יחידות מתחת ליחידות, עשרות מתחת לעשרות ומאות מתחת למאות. ':'')+addHints(a,b)[0].replace('מתחילים תמיד','פותרים תמיד'),...addHints(a,b).slice(1)],explain:colExplain(a,b,'+')};}
  const big=(a,b,op,cls='')=>`<div class="bignum ${cls}">${a} ${op} ${b} = <span class="slot">?</span></div>`;
  if(sub==='colAdd'||sub==='rowAdd'){const[a,b]=carryAdd(),col=sub==='colAdd';
    return numQ({key:'c+'+a+'+'+b,prompt:col?'פתרו את התרגיל במאונך:':'פתרו את התרגיל:',visual:col?colHTML(a,b,'+'):big(a,b,'+'),answer:a+b,
      hints:col?addHints(a,b):['כדאי לכתוב את התרגיל במחברת במאונך:<br>'+vertHTML(a,b,'+'),...addHints(a,b).slice(1)],explain:colExplain(a,b,'+')});}
  if(sub==='colSub'||sub==='rowSub'){const[a,b]=carrySub(),col=sub==='colSub';
    return numQ({key:'c-'+a+'-'+b,prompt:col?'פתרו את התרגיל במאונך:':'פתרו את התרגיל:',visual:col?colHTML(a,b,'−'):big(a,b,'−'),answer:a-b,
      hints:col?subHints(a,b):['כדאי לכתוב את התרגיל במחברת במאונך:<br>'+vertHTML(a,b,'−'),...subHints(a,b).slice(1)],explain:colExplain(a,b,'−')});}
  if(sub==='tens'){/* 380 + 50, 420 − 60: crossing a hundred in the head */
    const plus=Math.random()<.5;let a,b;do{a=R(11,97)*10;b=R(2,9)*10}while(plus?a%100+b<=100||a+b>1000:a%100>=b||a-b<10);
    const step=plus?100-a%100:a%100,mid=plus?a+step:a-step,op=plus?'+':'−',ans=plus?a+b:a-b;
    return numQ({key:'ct'+a+op+b,prompt:'פתרו את התרגיל:',visual:big(a,b,op),answer:ans,
      hints:[`אפשר לחשוב בעשרות: ${a} זה ${a/10} עשרות, ו-${b} זה ${b/10} עשרות.`,step?`אפשר לעצור במאה השלמה: מ-${a} ${plus?'עולים':'יורדים'} קודם ל-${fmt(mid)}.`:'מתחילים ממאה שלמה, אז צריך לפרוט מאה אחת ל-10 עשרות.',step?`כדי להגיע ל-${fmt(mid)} השתמשנו ב-${step} מתוך ה-${b}. כמה עוד נשאר?`:`מ-10 עשרות מורידים ${b/10} עשרות.`],
      explain:step?`${eq(`${a} ${op} ${step} = ${fmt(mid)}`)}, &nbsp; ${eq(`${fmt(mid)} ${op} ${b-step} = ${fmt(ans)}`)}`:eq(`${a} ${op} ${b} = ${ans}`)});}
  if(sub==='miss'){const[a,b]=carryAdd(),c=a+b;
    return numQ({key:'cm'+a+'_'+c,prompt:'איזה מספר חסר?',visual:`<div class="bignum">${a} + <span class="slot">?</span> = ${c}</div>`,answer:b,
      hints:[`השאלה היא: כמה צריך להוסיף ל-${a} כדי להגיע ל-${c}?`,`חיבור וחיסור הם פעולות הפוכות, אז אפשר לפתור: ${eq(c+' − '+a)}.`,'נכתוב את תרגיל החיסור במאונך. שימו לב אם צריך לפרוט!'],
      explain:`${eq(c+' − '+a+' = '+b)} ובדיקה: ${eq(a+' + '+b+' = '+c)}`});}
  if(sub==='missFirst'){const[a,b]=carrySub(),c=a-b;
    return numQ({key:'cmf'+b+'_'+c,prompt:'איזה מספר חסר?',visual:`<div class="bignum"><span class="slot">?</span> − ${b} = ${c}</div>`,answer:a,
      hints:[`היה מספר, הורידו ממנו ${b} ונשארו ${c}. המספר שהיה בהתחלה גדול משניהם.`,'חיבור וחיסור הם פעולות הפוכות: מה קורה אם מחזירים את מה שהורידו?',`נפתור: ${eq(c+' + '+b)}.`],
      explain:`${eq(c+' + '+b+' = '+a)} ובדיקה: ${eq(a+' − '+b+' = '+c)}`});}
  if(sub==='pick'){const op=P(['+','−']),[a,b]=op==='+'?carryAdd():carrySub(),ans=op==='+'?a+b:a-b;
    return choiceQ({key:'cp'+a+op+b,prompt:'מהי התוצאה הנכונה?',visual:colHTML(a,b,op),choices:shuffle([ans,...wrongResults(a,b,op).slice(0,3)]).map(x=>({label:String(x),value:x})),answer:ans,
      hints:[op==='+'?'שימו לב להמרה: מי ששוכח להוסיף את ה-1 שעבר מקבל תוצאה קטנה מדי.':'זהירות: לא מחליפים בין הספרות! אם למעלה יש פחות, פורטים.',...(op==='+'?addHints:subHints)(a,b).slice(1)],explain:colExplain(a,b,op)});}
  if(sub==='check'){const op=P(['+','−']),[a,b]=op==='+'?carryAdd():carrySub(),ans=op==='+'?a+b:a-b,truth=Math.random()<.45,shown=truth?ans:wrongResults(a,b,op)[0],p=per();
    return choiceQ({key:'cc'+a+op+b+'='+shown,prompt:`${p.n} ${G(p,'פתר','פתרה')} את התרגיל. האם ${G(p,'הוא צדק','היא צדקה')}?`,visual:colHTML(a,b,op,shown),
      choices:[{label:'כן, נכון',value:'y'},{label:'לא, יש טעות',value:'n'}],answer:truth?'y':'n',
      hints:['נפתור את התרגיל בעצמנו, טור אחרי טור, ונשווה.',op==='+'?'בודקים במיוחד: האם זכרו להוסיף את ה-1 שעבר?':'בודקים במיוחד: האם פרטו איפה שצריך, והאם זכרו שנשאר אחד פחות?',(op==='+'?addHints:subHints)(a,b)[2]],explain:colExplain(a,b,op)});}
  if(sub==='digit'||sub==='digitH'){const op=sub==='digit'?'+':'−',[a,b]=op==='+'?carryAdd():carrySub(),res=op==='+'?a+b:a-b;
    const rows=[a,b,res].map(n=>String(n).padStart(3,' ')),opts=[];rows.forEach((s,r)=>[...s].forEach((c,i)=>{if(c!==' '&&r<2&&!(i===0&&c==='0'))opts.push([r,i])}));
    const h=P(opts),ans=+rows[h[0]][h[1]];
    return numQ({key:'cd'+a+op+b+h,prompt:'איזו <span class="hl">ספרה</span> מסתתרת מאחורי סימן השאלה?',visual:colHTML(a,b,op,res,h),answer:ans,
      hints:[`הספרה החסרה נמצאת בטור ${PN[h[1]]}. ${h[1]===2?'זה הטור הראשון שפותרים, אז אין מה לזכור מטור קודם.':'נסתכל קודם על הטורים שמימין לה.'}`,h[1]===2?(op==='+'?'שימו לב: אולי התוצאה של הטור גדולה מ-9, ורק היחידות שלה נכתבו.':'שימו לב: אולי היה צריך לפרוט עשרת ולקבל עוד 10.'):op==='+'?'האם עבר 1 מהטור הקודם? אם כן, צריך לזכור אותו.':'האם פרטו מהטור הזה בשביל הטור שמימינו? אם כן, נשאר בו אחד פחות.','נסו ספרה, פתרו את כל התרגיל ובדקו אם התוצאה מתאימה.'],
      explain:`הספרה החסרה היא <b>${ans}</b>.<br>${colExplain(a,b,op)}`});}
  if(sub==='zeros'){/* 804 − 367, 500 − 238, 1,000 − 450 */
    let a,b;if(Math.random()<.3){a=1000;do{b=R(112,889)}while(b%10===0)}else{do{a=R(2,9)*100+(Math.random()<.4?0:R(1,8));b=R(112,889)}while(b>=a-20||a%10>=b%10)}
    const up=Math.ceil(b/100)*100,s1=up-b,s2=a-up;
    return numQ({key:'cz'+a+'-'+b,prompt:'פתרו את התרגיל:',visual:big(fmt(a),b,'−'),answer:a-b,
      hints:['יש כאן 0 באמצע, והוא קצת טריקי. אפשר לפתור בקפיצות במקום לפרוט!',`נחשב כמה חסר מ-${b} עד ${fmt(a)}. קופצים קודם למאה השלמה הבאה.`,`קפיצה ראשונה: מ-${b} עד ${fmt(up)}. קפיצה שנייה: משם עד ${fmt(a)}. ואז מחברים את הקפיצות.`],
      explain:`${s1?`מ-${b} עד ${fmt(up)}: ${s1}. `:''}${s2?`מ-${fmt(up)} עד ${fmt(a)}: ${s2}. `:''}ביחד: ${eq(`${fmt(a)} − ${b} = <b>${a-b}</b>`)}`});}
  if(sub==='chain'){let a,b,c,mid,ans,o;do{o=P(['+','−']);[a,b]=carryAdd();mid=a+b;c=R(105,450);ans=o==='+'?mid+c:mid-c}while(ans>999||ans<20||(o==='+'?!carries(mid,c):!borrows(mid,c)||digits(mid)[1]===0));
    const txt=`${a} + ${b} ${o} ${c}`;
    return numQ({key:'cch'+txt,prompt:'פתרו את התרגיל:',visual:`<div class="bignum long">${txt} = <span class="slot">?</span></div>`,answer:ans,
      hints:['פותרים לפי הסדר, משמאל לימין.',`שלב 1: ${eq(a+' + '+b)}. כדאי לכתוב במאונך.`,`שלב 2: ${o==='+'?'לתוצאה מוסיפים':'מהתוצאה מחסירים'} ${c}. שוב במאונך.`],
      explain:`${eq(`${a} + ${b} = ${mid}`)}, &nbsp; ${eq(`${mid} ${o} ${c} = ${ans}`)}`});}
  if(sub==='cmpNoCalc'){/* 716 + 222 ? 717 + 212 – answer without computing */
    let L,Rr,lv,rv,why;const v=R(0,4);
    for(let g=0;g<400;g++){
      const a=R(110,700),b=R(110,280),s=P([1,2,3,10,20,100]),s2=P([1,2,3,10,20,100].filter(x=>x!==s)),sg=P([1,-1]);
      if(v===0){L=[a,'+',b];Rr=[b,'+',a];why='בחיבור מותר להחליף את הסדר – התוצאה לא משתנה.'}
      else if(v===1){L=[a,'+',b];Rr=[a+sg*s,'+',b];why=`בתרגיל הימני המספר הראשון ${sg>0?'גדל':'קטן'} ב-${s}, והשני לא השתנה.`}
      else if(v===2){L=[a,'+',b];Rr=[a+sg*s,'+',b-sg*s2];why=`בתרגיל הימני מספר אחד ${sg>0?'גדל':'קטן'} ב-${s} והשני ${sg>0?'קטן':'גדל'} ב-${s2} – השינוי הגדול יותר קובע.`}
      else if(v===3){L=[a+b,'−',b];Rr=[a+b,'−',b+sg*s];why=`מחסירים מאותו מספר. מי שמחסיר יותר – נשאר לו פחות.`}
      else{L=[a+b,'−',b];Rr=[a+b+sg*s,'−',b];why=`מחסירים אותו מספר, אבל בתרגיל הימני המספר הראשון ${sg>0?'גדל':'קטן'} ב-${s}.`}
      const val=e=>e[1]==='+'?e[0]+e[2]:e[0]-e[2];lv=val(L);rv=val(Rr);
      if([...L,...Rr].every(x=>typeof x==='string'||x>0&&x<=999)&&lv<=999&&rv<=999&&lv>0&&rv>0)break;}
    const lt=L.join(' '),rt=Rr.join(' '),ans=lv<rv?'<':lv>rv?'>':'=',sym=ans==='<'?'&lt;':ans==='>'?'&gt;':'=';
    return choiceQ({key:'acn'+lt+'|'+rt,prompt:'<span class="hl">בלי לחשב</span>: איזה סימן מתאים במקום העיגול?',
      visual:`<div class="bignum long">${lt} <span class="slot">?</span> ${rt}</div>`,
      choices:['<','>','='].map(s=>({label:eq(s==='<'?'&lt;':s==='>'?'&gt;':'='),value:s,big:true})),answer:ans,
      hints:['נשווה את המספרים בשני הצדדים: מה דומה? מה השתנה?','בחיבור – אם מספר גדל, גם התוצאה גדלה. בחיסור – אם מחסירים יותר, התוצאה קטנה.','הצד הפתוח של הסימן (הפה של התנין) פונה אל הצד הגדול.'],
      explain:`${why} לכן ${eq(lt+' '+sym+' '+rt)} (${lv} ${sym} ${rv}).`});}
}

/* ---------- 3. multiply & divide ---------- */
function multHints(a,b){
  const h=[`${eq(a+' × '+b)} זה ${a} קבוצות של ${b} (או ${b} קבוצות של ${a}).`];
  if(b>=6&&a!==5&&b!==9)h.push(`נתחיל מתרגיל קל יותר: ${eq(a+' × 5')}, ואז נוסיף עוד ${b-5} פעמים ${a}.`);
  else if(b===9)h.push(`טריק: ${eq(a+' × 10')} ופחות ${a} אחד.`);
  else if(a>=6&&b!==5)h.push(`נתחיל מתרגיל קל יותר: ${eq('5 × '+b)}, ואז נוסיף עוד ${a-5} פעמים ${b}.`);
  else h.push(`אפשר לספור בקפיצות של ${b}: ${b}, ${b*2}... ולספור ${a} קפיצות.`);
  h.push(`אפשר להחליף סדר: ${eq(a+' × '+b+' = '+b+' × '+a)} – אולי אחד מהם קל יותר לזכור?`);
  return h;
}
/* shapes made of matchsticks, k on every side */
function sticksSVG(n){const one=k=>{const r=14+k*13,cx=[34,128,256][k-1],cy=72,v=Array.from({length:n},(_,i)=>{const a=-Math.PI/2+(n===4?Math.PI/4:0)+i*2*Math.PI/n;return[cx+r*Math.cos(a),cy+r*Math.sin(a)]});
    return v.map((p,i)=>{const q=v[(i+1)%n];return Array.from({length:k},(_,j)=>{const f=x=>[p[0]+(q[0]-p[0])*x,p[1]+(q[1]-p[1])*x].map(z=>z.toFixed(1)).join(' ');return `<path d="M${f((j+.09)/k)} L${f((j+.91)/k)}" stroke="#1f7f55" stroke-width="5" stroke-linecap="round"/>`}).join('')}).join('')+`<text x="${cx}" y="145" text-anchor="middle" font-size="18" font-weight="800" fill="#1b2856">${k}</text>`};
  return `<svg class="nline" viewBox="0 10 324 140" direction="ltr" aria-hidden="true">${[1,2,3].map(one).join('')}</svg>`}
function genMul(sub){
  if(sub==='bal'){/* 4 × 9 = 6 × ? */
    let c,d,a;do{c=R(2,10);d=R(2,10);a=R(2,10)}while(c*d<12||c*d%a||a===c||a===d||c*d/a>10||c*d/a<2);const x=c*d/a;
    return numQ({key:'mbl'+c+'x'+d+'_'+a,prompt:'איזה מספר חסר, כדי ששני הצדדים יהיו שווים?',visual:`<div class="bignum long">${c} × ${d} = ${a} × <span class="slot">?</span></div>`,answer:x,
      hints:['הסימן = אומר ששני הצדדים שווים. הצד השמאלי אינו התשובה!',`פותרים קודם את הצד המלא: ${eq(`${c} × ${d}`)}.`,`עכשיו שואלים: ${a} כפול כמה שווה ${c*d}?`],explain:`${eq(`${c} × ${d} = ${c*d}`)}, &nbsp; ${eq(`${a} × <b>${x}</b> = ${c*d}`)}`});}
  if(sub==='sticks'){const n=P([3,3,4,5,6]),k=R(4,10),nm={3:'משולש',4:'ריבוע',5:'מחומש',6:'משושה'}[n];
    return numQ({key:'mst'+n+'x'+k,prompt:`כל ${nm} בנוי מגפרורים. כמה גפרורים יהיו ב${nm} <span class="hl">מספר ${k}</span>?`,visual:`<div class="vcol">${sticksSVG(n)}</div>`,answer:n*k,
      hints:[`כמה גפרורים יש בכל צלע בצורה מספר 1? ובצורה מספר 2? ובצורה מספר 3?`,`בצורה מספר ${k} יהיו ${k} גפרורים בכל צלע.`,`ל${nm} יש ${n} צלעות שוות. איזה תרגיל כפל מתאים?`],explain:`${n} צלעות, ${k} גפרורים בכל צלע: ${eq(`${n} × ${k} = <b>${n*k}</b>`)}`});}
  if(sub==='beads'){const N=P([12,14,15,16,18,20,21,24,25,27,28,30]),L=[2,3,4,5,6,7],good=P(L.filter(x=>N%x===0)),bad=shuffle(L.filter(x=>N%x)).slice(0,2),col=['#2b62c9','#ffcb2e','#1f7f55','#8a5cc7'];
    const pat=n=>`<svg viewBox="0 0 ${n*26} 26" style="height:28px;width:${n*28}px;max-width:100%" direction="ltr" aria-label="${n} חרוזים">${Array.from({length:n},(_,i)=>`<circle cx="${13+i*26}" cy="13" r="10.5" fill="${i?P(col):'#e4572e'}" stroke="#1b2856" stroke-width="2"/>`).join('')}</svg>`;
    return choiceQ({key:'mbe'+N+[good,...bad],prompt:`בשרשרת סגורה יש <span class="hl">${N} חרוזים</span>, והדגם חוזר שוב ושוב עד הסוף. איזה דגם מתאים?`,c1:true,choices:shuffle([good,...bad]).map(n=>({label:pat(n),value:n})),answer:good,
      hints:['הדגם צריך לחזור פעמים שלמות, בלי חרוזים מיותרים. הצבעים לא משנים.','סופרים כמה חרוזים יש בכל דגם.',`בודקים: האם מגיעים בדיוק ל-${N} בקפיצות של מספר החרוזים בדגם?`],
      explain:`בדגם המתאים יש ${good} חרוזים, והוא חוזר ${N/good} פעמים: ${eq(`${good} × ${N/good} = ${N}`)}.`});}
  if(sub==='board'){const w=shuffle(tables().filter(x=>x>1)).slice(0,2);while(w.length<2){const x=R(2,9);if(!w.includes(x))w.push(x)}
    const C=shuffle([2,3,4,5,6,7,8,9,10]).slice(0,3),k=R(0,2),r0=R(0,1);if(Math.random()<.3)C[(k+1)%3]=0;const g=(k+2)%3;
    const cell=(r,c)=>c===k&&r===r0||c===g&&r!==r0?{g:w[r]*C[c]}:{v:w[r]*C[c]};
    return boardQ({key:'mbd'+w+'|'+C+k+r0,prompt:'השלימו את לוח הכפל:',cols:'repeat(4,62px)',m:[[{op:'×'},...C.map((x,i)=>i===k?{v:x,hd:true}:{g:x,hd:true})],...w.map((x,r)=>[{g:x,hd:true},...C.map((_,c)=>cell(r,c))])],
      ord:['0,'+(k+1),'1,1','1,2','1,3','2,1','2,2','2,3'],hints:['בכל משבצת כותבים את המכפלה של המספר בתחילת השורה והמספר בראש הטור.',`המספר החסר למעלה: ${w[r0]} כפול כמה שווה ${w[r0]*C[k]}?`,C.includes(0)?'כל מספר כפול 0 שווה 0.':'אם לא זוכרים תרגיל, אפשר לספור בקפיצות.'],
      explain:`המספר החסר למעלה: ${eq(`${w[r0]} × ${C[k]} = ${w[r0]*C[k]}`)}.`});}
  const a=tab(),b=Math.random()<.85?R(2,10):R(1,10),c=a*b;
  if(sub==='prod'){const [x,y]=Math.random()<.5?[a,b]:[b,a];
    return numQ({key:'m'+x+'x'+y,prompt:'פתרו את התרגיל:',visual:`<div class="bignum">${x} × ${y} = <span class="slot">?</span></div>`,answer:c,hints:multHints(x,y),explain:`${eq(x+' × '+y+' = '+c)}`});}
  const divH=[`חילוק הוא "כפל הפוך": איזה מספר כפול ${a} שווה ${c}?`,`נספור בקפיצות של ${a} עד שנגיע ל-${c}, ונספור כמה קפיצות עשינו.`,`${eq(a+' × 5 = '+a*5)}. האם ${c} גדול או קטן מזה? זה יעזור לנחש מהר.`];
  if(sub==='div'){if(a===1&&Math.random()<.7)return genMul('div');
    return numQ({key:'d'+c+'/'+a,prompt:'פתרו את התרגיל:',visual:`<div class="bignum">${c} : ${a} = <span class="slot">?</span></div>`,answer:b,hints:divH,explain:`${eq(c+' : '+a+' = '+b)} כי ${eq(a+' × '+b+' = '+c)}`});}
  if(sub==='missing'){const left=Math.random()<.5;
    return numQ({key:'mm'+a+'_'+c+left,prompt:'איזה מספר חסר?',visual:`<div class="bignum">${left?`<span class="slot">?</span> × ${a}`:`${a} × <span class="slot">?</span>`} = ${c}</div>`,answer:b,hints:divH,explain:`${eq(a+' × '+b+' = '+c)}, לכן המספר החסר הוא <b>${b}</b>.`});}
  if(sub==='array'){const r=R(2,6),k=R(2,8);
    return numQ({key:'ma'+r+'x'+k,prompt:'כמה עיגולים יש <span class="hl">בסך הכל</span>?',visual:`<div class="dots" style="grid-template-columns:repeat(${k},22px)">${'<i></i>'.repeat(r*k)}</div>`,answer:r*k,
      hints:['כמה שורות יש? וכמה עיגולים יש בכל שורה?','נכתוב תרגיל כפל: מספר השורות × מספר העיגולים בשורה.','אפשר גם לחבר שורה אחרי שורה – אבל כפל יותר מהיר!'],
      explain:`${r} שורות, ${k} עיגולים בכל שורה: ${eq(r+' × '+k+' = '+r*k)}`});}
  if(sub==='tf'){const truth=Math.random()<.45;let shown=c;
    if(!truth){const d=P([-a,a,-1,1,-2,2,10,-10]);shown=c+d;if(shown<=0||shown===c)shown=c+a;}
    return choiceQ({key:'mt'+a+'x'+b+'='+shown,prompt:'האם התרגיל נכון?',visual:`<div class="bignum">${a} × ${b} = ${shown}</div>`,
      choices:[{label:'נכון',value:'y'},{label:'לא נכון',value:'n'}],answer:truth?'y':'n',hints:multHints(a,b),
      explain:`${eq(a+' × '+b+' = '+c)}, לכן התרגיל ${truth?'<b>נכון</b>':'<b>לא נכון</b>'}.`});}
  if(sub==='which'){
    const opts=new Map([[a+'×'+b,1]]);let tries=0;
    while(opts.size<4&&tries++<100){const x=R(2,10),y=R(2,10);if(x*y!==c&&Math.abs(x*y-c)<=12)opts.set(x+'×'+y,0)}
    while(opts.size<4){const x=R(2,10),y=R(2,10);if(x*y!==c)opts.set(x+'×'+y,0)}
    return choiceQ({key:'mw'+c+'_'+a,prompt:`איזה תרגיל שווה ל-<span class="hl">${c}</span>?`,
      choices:shuffle([...opts.keys()]).map(k=>({label:eq(k.replace('×',' × ')),value:k})),answer:a+'×'+b,
      hints:['נבדוק כל תרגיל בנפרד – מה התוצאה שלו?','אפשר לפסול מהר תרגילים שהתוצאה שלהם רחוקה מדי.','אם מתלבטים – אפשר לספור בקפיצות.'],
      explain:`${eq(a+' × '+b+' = '+c)}`});}
  if(sub==='chainMul'){const e=mulChain(),{val,steps}=evalSteps(e),txt=exprTxt(e);
    const has10=e.nums.includes(2)&&e.nums.includes(5);
    return numQ({key:'mc'+txt,prompt:'פתרו את התרגיל:',visual:`<div class="bignum long">${txt} = <span class="slot">?</span></div>`,answer:val,
      hints:['פותרים שלב אחר שלב: כופלים שני מספרים, ואת התוצאה כופלים במספר הבא.',
        'בתרגיל שיש בו רק כפל – מותר לשנות את הסדר ולכפול קודם את מה שנוח!',
        has10?`חפשו את 2 ואת 5: ${eq('2 × 5 = 10')}, וכפל ב-10 זה קל!`:e.nums.includes(1)?'כפל ב-1 לא משנה את המספר – אפשר לדלג עליו':'כתבו מעל כל שלב את התוצאה שלו (קשת ⌒), והמשיכו ממנה.'],
      explain:steps.map(s=>eq(s)).join(', &nbsp;')});}
  if(sub==='chainMD'||sub==='chainMD3'){const e=mdChain(sub==='chainMD3'?3:2),{val,steps}=evalSteps(e),txt=exprTxt(e);
    return numQ({key:'mcd'+txt,prompt:'פתרו את התרגיל:',visual:`<div class="bignum long">${txt} = <span class="slot">?</span></div>`,answer:val,
      hints:['בתרגיל שיש בו רק כפל וחילוק – פותרים <b>לפי הסדר, משמאל לימין</b> →',
        `נתחיל מ-${eq(e.nums[0]+' '+e.ops[0]+' '+e.nums[1])} – כמה זה?`,
        'את התוצאה ממשיכים לפעולה הבאה. כתבו אותה מעל התרגיל (קשת ⌒) כדי לא לשכוח.'],
      explain:steps.map(s=>eq(s)).join(', &nbsp;')});}
  if(sub==='cmpExpr'){let L,Rr;
    if(Math.random()<.35){/* can be answered without computing */
      const v=R(0,3),x=R(2,9);
      if(v===0){const y=R(2,9);L={nums:[x,y,1],ops:['×','×']};Rr={nums:[x,y,1,1],ops:['×','×','×']}}
      else if(v===1){let y;do{y=R(2,9)}while(x*y>50);const k=P([2,3].filter(k=>x*y*k<=100));L={nums:[x,y,k],ops:['×','×']};Rr={nums:[x,y,1],ops:['×','×']}}
      else if(v===2){let y,z;do{y=R(2,6);z=R(2,5)}while(x*y*z>100||z===x);L={nums:[x,y,z],ops:['×','×']};Rr={nums:[z,y,x],ops:['×','×']}}
      else{const k=R(2,5),q=R(2,5);L={nums:[q*k,k,k],ops:['×',':']};Rr={nums:[q*k,k,k],ops:[':','×']}}
      if(Math.random()<.5)[L,Rr]=[Rr,L];
    }else{
      L=Math.random()<.6?mdChain(2):mulChain();const lv=evalSteps(L).val,same=Math.random()<.3;
      for(let i=0;i<300;i++){Rr=Math.random()<.6?mdChain(2):mulChain();const rv=evalSteps(Rr).val;
        if(exprTxt(Rr)!==exprTxt(L)&&(same?rv===lv:rv!==lv&&Math.abs(rv-lv)<=20))break;}
    }
    const lv=evalSteps(L).val,rv=evalSteps(Rr).val,lt=exprTxt(L),rt=exprTxt(Rr);
    const ans=lv<rv?'<':lv>rv?'>':'=',sym=ans==='<'?'&lt;':ans==='>'?'&gt;':'=';
    return choiceQ({key:'mx'+lt+'|'+rt,prompt:'איזה סימן מתאים במקום העיגול?',
      visual:`<div class="bignum long">${lt} <span class="slot">?</span> ${rt}</div>`,
      choices:['<','>','='].map(s=>({label:eq(s==='<'?'&lt;':s==='>'?'&gt;':'='),value:s,big:true})),answer:ans,
      hints:['נחשב כל צד בנפרד – לפי הסדר, משמאל לימין →',
        'לפעמים אפשר לענות בלי לחשב: כפל ב-1 לא משנה את המספר, ובכפל מותר להחליף סדר!',
        'הצד הפתוח של הסימן (הפה של התנין) פונה אל הצד הגדול.'],
      explain:`${eq(lt+' = '+lv)}, &nbsp; ${eq(rt+' = '+rv)}, לכן ${eq(lt+' '+sym+' '+rt)}`});}
  if(sub==='family'){if(a===1)return genMul('family');const [x,y]=Math.random()<.5?[a,b]:[b,a],d=Math.random()<.5?x:y;
    return numQ({key:'mf'+c+'/'+d,prompt:'היעזרו בתרגיל הכפל ופתרו את תרגיל החילוק:',
      visual:`<div class="vcol"><div class="bignum" style="font-size:clamp(24px,6vw,34px);opacity:.75">${x} × ${y} = ${c}</div><div class="bignum">${c} : ${d} = <span class="slot">?</span></div></div>`,answer:c/d,
      hints:['כפל וחילוק הם "משפחה" – אותם שלושה מספרים מופיעים בשניהם!',`בתרגיל הכפל יש את המספרים ${x}, ${y} ו-${c}.`,`${c} מחולק ל-${d} – מי המספר השלישי מהמשפחה?`],
      explain:`${eq(x+' × '+y+' = '+c)}, לכן ${eq(c+' : '+d+' = '+c/d)}`});}
  if(sub==='missingDiv'){if(a===1)return genMul('missingDiv');const v=Math.random()<.5;
    return numQ({key:'mdv'+c+'_'+a+v,prompt:'איזה מספר חסר?',visual:`<div class="bignum">${v?`${c} : <span class="slot">?</span> = ${b}`:`<span class="slot">?</span> : ${a} = ${b}`}</div>`,answer:v?a:c,
      hints:v?[`השאלה היא: ל-${c} מחלקים לכמה קבוצות, כדי שבכל אחת יהיו ${b}?`,`נהפוך לכפל: ${eq(b+' × ? = '+c)}.`,`נספור בקפיצות של ${b} עד ${c}.`]
        :['השאלה היא: איזה מספר, כשמחלקים אותו, נותן את התוצאה?',`נהפוך לכפל: ${eq(b+' × '+a+' = ?')}.`,'בחילוק – המספר הראשון הוא תמיד הגדול ביותר.'],
      explain:v?`${eq(c+' : '+a+' = '+b)} כי ${eq(a+' × '+b+' = '+c)}`:`${eq(b+' × '+a+' = '+c)}, לכן ${eq(c+' : '+a+' = '+b)}`});}
  if(sub==='multipleOf'||sub==='notMultiple'){const not=sub==='notMultiple',k=tab(3);
    const isM=x=>x%k===0,pick=m=>{let x;do{x=R(Math.max(2,k),Math.min(100,k*10+5))}while(isM(x)!==m||x===k);return x};
    const right=pick(!not),set=new Set([right]);while(set.size<4)set.add(pick(not));
    return choiceQ({key:'mo'+k+not+[...set].sort().join(','),prompt:`איזה מספר <span class="hl">${not?'אינו ':''}כפולה של ${k}</span>?`,
      choices:shuffle([...set]).map(x=>({label:String(x),value:x})),answer:right,
      hints:[`כפולות של ${k} הן המספרים שמקבלים בספירה בקפיצות של ${k}: ${k}, ${2*k}, ${3*k}...`,`אפשר לבדוק: האם יש מספר שכפול ${k} שווה למספר הזה?`,`נעבור על לוח הכפל של ${k} עד ${10*k}.`],
      explain:`${not?`${right} לא נמצא בלוח הכפל של ${k}`:eq(k+' × '+right/k+' = '+right)} – התשובה היא <b>${right}</b>.`});}
  if(sub==='ineqMul'){const k=Math.max(2,a),big=Math.random()<.5;let m,lim;
    do{m=R(2,9);lim=k*m}while(lim>100);const ans=big?m-1:m+1;
    return numQ({key:'mi'+k+'_'+lim+big,prompt:`מהו המספר <span class="hl">${big?'הגדול':'הקטן'} ביותר</span> שאפשר לכתוב במקום סימן השאלה?`,
      visual:`<div class="bignum">${k} × <span class="slot">?</span> ${big?'&lt;':'&gt;'} ${lim}</div>`,answer:ans,
      hints:[`נפתור קודם את המשוואה: ${eq(k+' × ? = '+lim)}.`,`${eq(k+' × '+m+' = '+lim)} – אבל צריך תוצאה ${big?'קטנה':'גדולה'} מ-${lim}, לא שווה!`,`ננסה את המספר ${big?'הקטן':'הגדול'} ב-1.`],
      explain:`${eq(k+' × '+m+' = '+lim)}, לכן ${eq(k+' × '+ans+' = '+k*ans)} ${big?'&lt;':'&gt;'} ${lim}. התשובה: <b>${ans}</b>.`});}
  if(sub==='commut'){const good=mulChain(),set=new Map([[exprTxt(good),1]]);let g=0;
    while(set.size<4&&g++<200){const e=mdChain(2);set.set(exprTxt(e),0)}
    const right=exprTxt(good);
    return choiceQ({key:'mcm'+[...set.keys()].sort().join('|'),prompt:'באיזה תרגיל <span class="hl">מותר לשנות את סדר הפתרון</span>?',
      choices:shuffle([...set.keys()]).map(t=>({label:eq(t),value:t})),answer:right,
      hints:['מותר לשנות את הסדר רק כשיש בתרגיל פעולה אחת שמתחלפת: רק כפל (או רק חיבור).','כשיש בתרגיל חילוק – פותרים לפי הסדר, משמאל לימין, ואסור לשנות!','נחפש את התרגיל שיש בו רק סימני ×.'],
      explain:`בתרגיל ${eq(right)} יש רק כפל, לכן מותר לשנות בו את הסדר. ${eq(right+' = '+evalSteps(good).val)}`});}
}
/* chains of × and : – solved in order, left to right */
const exprTxt=e=>e.nums.map((n,i)=>i?`${e.ops[i-1]} ${n}`:n).join(' ');
function evalSteps(e){let cur=e.nums[0];const steps=[];
  e.ops.forEach((o,i)=>{const n=e.nums[i+1],r=o==='×'?cur*n:cur/n;steps.push(`${cur} ${o} ${n} = ${r}`);cur=r});return{val:cur,steps}}
function mulChain(){let nums;
  for(let t=0;t<200;t++){nums=Math.random()<.5?[2,5,R(2,9)]:[R(2,6),R(2,5),R(2,4)];
    if(Math.random()<.25)nums.push(1);nums=shuffle(nums);if(nums.reduce((a,b)=>a*b,1)<=100)break;}
  return {nums,ops:nums.slice(1).map(()=>'×')};
}
function mdChain(nOps){const D=[2,3,4,5,6,7,8,9,10];
  for(let t=0;t<500;t++){let cur=R(2,10)*R(2,10);const nums=[cur],ops=[];
    for(let i=0;i<nOps;i++){
      const divs=D.filter(d=>cur%d===0&&cur/d<=10),muls=cur<=10?D.filter(m=>cur*m<=100):[];
      const opts=[...(divs.length?[':']:[]),...(muls.length?['×']:[])];if(!opts.length)break;
      const o=P(opts),n=o===':'?P(divs):P(muls);ops.push(o);nums.push(n);cur=o===':'?cur/n:cur*n;}
    if(ops.length===nOps&&ops.includes(':')&&(ops.includes('×')||Math.random()<.25))return{nums,ops};}
  return {nums:[8,2,6],ops:[':','×']};
}


/* ---------- 4. order of operations ---------- */
/* tokens: numbers, + − × : and parentheses. Returns the value and every step in the right order */
function solveTok(tok){tok=tok.slice();const steps=[];let ok=true;
  while(tok.length>1){
    let lo=tok.lastIndexOf('('),hi;if(lo<0){lo=-1;hi=tok.length}else hi=tok.indexOf(')',lo);
    if(hi-lo===2){tok.splice(lo,3,tok[lo+1]);continue}
    let i=-1;for(let k=lo+1;k<hi;k++)if(tok[k]==='×'||tok[k]===':'){i=k;break}
    if(i<0)i=lo+2;
    const x=tok[i-1],y=tok[i+1],o=tok[i],r=o==='+'?x+y:o==='−'?x-y:o==='×'?x*y:x/y;
    if(r<0||!Number.isInteger(r))ok=false;
    steps.push({t:`${x} ${o} ${y}`,r,o});tok.splice(i-1,3,r)}
  return{val:tok[0],steps,ok}}
const tokTxt=t=>t.join(' ').replace(/\( /g,'(').replace(/ \)/g,')');
/* what you get by wrongly going from left to right and ignoring everything else */
function naive(tok){const t=tok.filter(x=>x!=='('&&x!==')');let v=t[0];for(let i=1;i<t.length;i+=2)v=t[i]==='+'?v+t[i+1]:t[i]==='−'?v-t[i+1]:t[i]==='×'?v*t[i+1]:v/t[i+1];return v}
const f=()=>R(2,9);
const EX={
  mul:[()=>[R(2,40),'+',f(),'×',f()],()=>[R(20,90),'−',f(),'×',f()],()=>{const c=f();return[R(2,40),'+',c*f(),':',c]},()=>{const c=f();return[R(11,50),'−',c*f(),':',c]}],
  mulB:[()=>[f(),'×',f(),'+',R(2,30)],()=>[f(),'×',f(),'−',R(2,30)],()=>{const c=f();return[c*f(),':',c,'+',R(2,40)]}],
  par:[()=>['(',R(1,9),'+',R(1,9),')','×',f()],()=>[f(),'×','(',R(3,15),'−',R(1,9),')'],()=>['(',R(4,50),'+',R(2,40),')',':',f()],()=>['(',R(12,60),'−',R(2,30),')',':',f()],()=>[R(20,90),'−','(',R(3,40),'+',R(3,40),')'],()=>[R(12,81),':','(',R(1,8),'+',R(1,8),')']],
  left:[()=>[R(20,90),'−',R(5,40),'+',R(5,30)],()=>[R(40,99),'−',R(5,30),'−',R(5,30)],()=>{const c=f();return[c*f(),':',c,'×',f()]}],
  two:[()=>[f(),'×',f(),'+',f(),'×',f()],()=>[f(),'×',f(),'−',f(),'×',f()],()=>{const c=f();return[c*f(),':',c,'+',f(),'×',f()]}],
  long:[()=>[R(2,30),'+','(',R(4,15),'−',R(1,9),')','×',f()],()=>['(',R(1,9),'+',R(1,9),')','×',f(),'−',R(2,30)],()=>[R(30,90),'−',f(),'×','(',R(1,6),'+',R(1,6),')'],()=>{const c=f();return[f(),'×',f(),'−','(',c*f(),':',c,'+',R(1,9),')']}],
  first:[()=>[R(2,30),'+',f(),'×',f(),'−',R(2,20)],()=>{const c=f();return[R(12,40),'−',c*f(),':',c,'+',R(2,20)]},()=>[f(),'×','(',R(2,8),'+',R(1,6),')','−',R(2,20)],()=>[R(30,90),'−','(',R(2,8),'+',R(1,6),')','×',f()]]
};
/* every step is a whole number, products stay inside the times table and nothing goes above 100 */
function mkTok(kind){for(;;){const t=P(EX[kind])(),s=solveTok(t);if(s.ok&&s.val>0&&s.val<=100&&s.steps.every(x=>{const[a,o,b]=x.t.split(' ');return x.r>0&&x.r<=100&&+a>0&&+b>0&&(o!=='×'||+a<=10&&+b<=10)&&(o!==':'||+b<=10&&x.r<=10&&+b>1)}))return t}}
const ORD='הסדר: קודם <b>סוגריים</b>, אחר כך <b>כפל וחילוק</b>, ובסוף <b>חיבור וחיסור</b>.';
const stepsTxt=t=>solveTok(t).steps.map(s=>eq(`${s.t} = ${s.r}`)).join(', &nbsp; ');
const opsWhy=t=>t.includes('(')?'יש כאן סוגריים – מה שבתוכם נפתר ראשון.':t.some(x=>x==='×'||x===':')?(t.some(x=>x==='+'||x==='−')?'אין סוגריים, אז כפל וחילוק קודמים לחיבור ולחיסור – גם אם הם לא ראשונים בתרגיל!':'יש כאן רק כפל וחילוק. הם שווים בחשיבות, אז פותרים משמאל לימין.'):'יש כאן רק חיבור וחיסור. הם שווים בחשיבות, אז פותרים משמאל לימין.';
function genOps(sub){
  if(sub==='bigPar'||sub==='bigParH'){let t,s;do{const a=R(300,995),b=sub==='bigPar'?P([R(2,9)*10,R(1,4)*100]):R(121,480),c=sub==='bigPar'?(b>=100?R(1,9)*10:R(2,9)):R(102,390);
      t=P([[a,'−','(',b,'+',c,')'],[a,'−','(',b,'−',c,')'],[a,'+','(',b,'−',c,')'],...(sub==='bigPar'?[[a,'−',b,'+',c],[a,'−',b,'−',c]]:[])]);s=solveTok(t)}while(!s.ok||s.val<20||s.steps.some(x=>x.r>999||x.r<1));
    const txt=tokTxt(t);return numQ({key:'obp'+txt,prompt:'פתרו לפי סדר פעולות החשבון:',visual:`<div class="bignum long">${txt} = <span class="slot">?</span></div>`,answer:s.val,
      hints:[t.includes('(')?'כשיש סוגריים, פותרים קודם את מה שבתוכם.':'אין סוגריים, ויש רק חיבור וחיסור. פותרים לפי הסדר, משמאל לימין.',`מתחילים מ-${eq(s.steps[0].t)}. אפשר לכתוב את התוצאה מעל, עם קשת ⌒.`,`עכשיו פותרים את התרגיל שהתקבל: ${eq(s.steps[1].t)}.`],explain:stepsTxt(t)});}
  const KIND={mul:'mul',mulB:'mulB',par:'par',left:'left',two:'two',long:'long'};
  if(KIND[sub]){const t=mkTok(KIND[sub]),s=solveTok(t),txt=tokTxt(t);
    return numQ({key:'o'+txt,prompt:'פתרו לפי סדר פעולות החשבון:',visual:`<div class="bignum long">${txt} = <span class="slot">?</span></div>`,answer:s.val,tok:t,
      hints:[ORD,opsWhy(t),`מתחילים מ-${eq(s.steps[0].t)}. כתבו את התוצאה והמשיכו ממנה.`],explain:stepsTxt(t)});}
  if(sub==='first'){const t=mkTok('first'),s=solveTok(t),flat=[];
    for(let i=1;i<t.length-1;i++)if('+−×:'.includes(t[i])&&typeof t[i-1]==='number'&&typeof t[i+1]==='number')flat.push(`${t[i-1]} ${t[i]} ${t[i+1]}`);
    const set=[...new Set(flat)];if(set.length<2)return genOps(sub);
    return choiceQ({key:'of'+tokTxt(t),prompt:'איזה חלק פותרים <span class="hl">ראשון</span>?',visual:`<div class="bignum long">${tokTxt(t)}</div>`,
      choices:shuffle(set).map(x=>({label:eq(x),value:x})),answer:s.steps[0].t,
      hints:['לא תמיד מתחילים מההתחלה! נחפש קודם את הפעולה הכי חשובה.',ORD,t.includes('(')?'יש כאן סוגריים?':'אין כאן סוגריים. יש כפל או חילוק?'],explain:`${ORD}<br>${stepsTxt(t)}`});}
  if(sub==='check'){let t,s,w;do{t=mkTok(P(['mul','mul','par']));s=solveTok(t);w=naive(t)}while(w===s.val||w<0||!Number.isInteger(w));
    const truth=Math.random()<.45,p=per(),shown=truth?s.val:w,txt=tokTxt(t);
    return choiceQ({key:'oc'+txt+shown,prompt:`${p.n} ${G(p,'פתר','פתרה')} את התרגיל. האם ${G(p,'הוא צדק','היא צדקה')}?`,visual:`<div class="bignum long">${txt} = ${shown}</div>`,
      choices:[{label:'כן, נכון',value:'y'},{label:'לא, יש טעות',value:'n'}],answer:truth?'y':'n',
      hints:[ORD,opsWhy(t),'נפתור בעצמנו לפי הסדר הנכון ונשווה לתוצאה שכתובה.'],explain:`${stepsTxt(t)}. ${truth?'התוצאה נכונה.':`מי שפותר בסדר הלא נכון מקבל ${w}, וזו טעות.`}`});}
  if(sub==='cmp'){/* the same numbers with and without parentheses */
    let L,Q,l,r;do{const a=R(2,20),b=f(),c=R(2,6),v=R(0,2);
      if(v===0){L=['(',a,'+',b,')','×',c];Q=[a,'+',b,'×',c]}else if(v===1){L=[a+20,'−','(',b,'+',c,')'];Q=[a+20,'−',b,'+',c]}else{L=[a,'+','(',b,'×',c,')'];Q=[a,'+',b,'×',c]}
      if(Math.random()<.5)[L,Q]=[Q,L];l=solveTok(L);r=solveTok(Q)}while(!l.ok||!r.ok||l.val>100||r.val>100||[...l.steps,...r.steps].some(s=>s.o==='×'&&+s.t.split(' ')[0]>10));
    const ans=l.val<r.val?'<':l.val>r.val?'>':'=',h=s=>s==='<'?'&lt;':s==='>'?'&gt;':'=';
    return choiceQ({key:'ox'+tokTxt(L)+'|'+tokTxt(Q),prompt:'איזה סימן מתאים במקום העיגול?',visual:`<div class="bignum long">${tokTxt(L)} <span class="slot">?</span> ${tokTxt(Q)}</div>`,
      choices:['<','>','='].map(s=>({label:eq(h(s)),value:s,big:true})),answer:ans,hints:['המספרים זהים בשני הצדדים. מה עושים הסוגריים?',ORD,'נפתור כל צד בנפרד ונשווה.'],
      explain:`${eq(tokTxt(L)+' = '+l.val)}, &nbsp; ${eq(tokTxt(Q)+' = '+r.val)}, לכן הסימן הוא ${eq(h(ans))}`});}
  if(sub==='pick'){let opts,v;for(;;){const a=R(2,9),b=R(2,9),c=R(2,6);opts=[['(',a,'+',b,')','×',c],[a,'+',b,'×',c],[a,'×',b,'+',c],[a,'×','(',b,'+',c,')']];v=opts.map(solveTok);
      if(new Set(v.map(x=>x.val)).size===4&&v.every(x=>x.val<=100&&x.steps.every(s=>s.o!=='×'||s.t.split(' × ').every(n=>+n<=10))))break}
    const i=R(0,3);
    return choiceQ({key:'op'+opts.map(tokTxt).join('|')+i,prompt:`איזה תרגיל שווה ל-<span class="hl">${v[i].val}</span>?`,choices:shuffle([0,1,2,3]).map(k=>({label:eq(tokTxt(opts[k])),value:k})),answer:i,
      hints:['המספרים דומים בכל התרגילים, אבל הסדר משנה את התוצאה!',ORD,'נפתור תרגיל אחרי תרגיל ונכתוב את התוצאה של כל אחד.'],explain:`${stepsTxt(opts[i])}`});}
  if(sub==='where'){/* where do the parentheses go? */
    let a,b,c,d,o,v;for(;;){a=R(2,8);b=R(2,6);c=R(4,9);d=R(1,c-2);o=[['(',a,'+',b,')','×',c,'−',d],[a,'+',b,'×','(',c,'−',d,')'],['(',a,'+',b,')','×','(',c,'−',d,')']];v=o.map(solveTok);
      const plain=solveTok([a,'+',b,'×',c,'−',d]).val;if(v.every(x=>x.ok&&x.val<=100&&x.steps.every(s=>s.o!=='×'||s.t.split(' × ').every(n=>+n<=10)))&&new Set([plain,...v.map(x=>x.val)]).size===4)break}
    const i=R(0,2);
    return choiceQ({key:'ow'+[a,b,c,d,i],prompt:`איפה צריך לשים סוגריים כדי שהתוצאה תהיה <span class="hl">${v[i].val}</span>?`,visual:`<div class="bignum long">${a} + ${b} × ${c} − ${d} = ${v[i].val}</div>`,c1:true,
      choices:shuffle([0,1,2]).map(k=>({label:eq(tokTxt(o[k])),value:k})),answer:i,hints:['הסוגריים קובעים מה פותרים קודם, ולכן הם משנים את התוצאה.','נבדוק כל אפשרות: קודם מה שבסוגריים, אחר כך כפל, ובסוף חיבור וחיסור.','אם יש שני זוגות סוגריים, פותרים את שניהם ורק אז כופלים.'],
      explain:`${stepsTxt(o[i])}`});}
  if(sub==='miss'){const v=R(0,2),x=f(),c=R(2,9);let a,txt,res,h;
    if(v===0){a=R(2,30);res=a+x*c;txt=`${a} + <span class="slot">?</span> × ${c} = ${res}`;h=[`נכסה את הכפל ביד: ${a} ועוד כמה שווה ${res}?`,`${eq(res+' − '+a+' = '+(res-a))}, אז הכפל צריך להיות שווה ${res-a}.`]}
    else if(v===1){a=R(1,9);if(x+a>10)return genOps(sub);res=(x+a)*c;txt=`(<span class="slot">?</span> + ${a}) × ${c} = ${res}`;h=[`נכסה את הסוגריים ביד: כמה כפול ${c} שווה ${res}?`,`${eq(res+' : '+c+' = '+(x+a))}, אז מה שבתוך הסוגריים צריך להיות שווה ${x+a}.`]}
    else{a=R(1,Math.min(30,x*c-1));res=x*c-a;txt=`<span class="slot">?</span> × ${c} − ${a} = ${res}`;h=[`נכסה את הכפל ביד: כמה פחות ${a} שווה ${res}?`,`${eq(res+' + '+a+' = '+(res+a))}, אז הכפל צריך להיות שווה ${res+a}.`]}
    const full=txt.replace(/<span.*?<\/span>/,`<b>${x}</b>`);
    return numQ({key:'om'+txt,prompt:'איזה מספר חסר?',visual:`<div class="bignum long">${txt}</div>`,answer:x,hints:['אפשר לעבוד מהסוף להתחלה, או לנסות מספר ולבדוק.',...h],explain:`${eq(full)}`});}
  if(sub==='story'){const p=per(),k=R(2,6),c=R(2,9);let t,good,bad;
    if(Math.random()<.5){const m=R(k*c+3,99);t=`ל${p.n} היו ${m} ₪. ${G(p,'הוא קנה','היא קנתה')} ${k} עטים, כל עט ב-${c} ₪. כמה כסף נשאר?`;good=[m,'−',k,'×',c];bad=[['(',m,'−',k,')','×',c],[m,'+',k,'×',c]]}
    else{const b=R(2,9);t=`בכל שקית יש ${c} תפוחים ו-${b} אגסים. כמה פירות יש ב-${k} שקיות?`;good=[k,'×','(',c,'+',b,')'];bad=[[k,'×',c,'+',b],[k,'+',c,'+',b]]}
    return choiceQ({key:'os'+t,isWord:true,c1:true,prompt:`<span style="font-weight:500">${t.replace(/(\d+)/g,'<span class="hl">$1</span>')}</span><br><b>איזה תרגיל מתאים לסיפור?</b>`,
      choices:shuffle([good,...bad]).map(x=>({label:eq(tokTxt(x)),value:tokTxt(x)})),answer:tokTxt(good),
      hints:['מה צריך לחשב קודם בסיפור?',ORD,'נבדוק בכל תרגיל: מה נפתר ראשון, והאם זה מתאים לסיפור?'],explain:`${eq(tokTxt(good)+' = '+solveTok(good).val)}. ${stepsTxt(good)}`});}
}

/* ---------- 6. time ---------- */
const p2=n=>String(n).padStart(2,'0'),T=t=>`${Math.floor(t/60)}:${p2(t%60)}`;/* t = minutes since midnight */
const HN=['שתים עשרה','אחת','שתיים','שלוש','ארבע','חמש','שש','שבע','שמונה','תשע','עשר','אחת עשרה'];
function timeWords(t){const h=Math.floor(t/60)%12,m=t%60,n=HN[h],x=HN[(h+1)%12];
  return {0:`${n} בדיוק`,5:`${n} וחמש דקות`,10:`${n} ועשר דקות`,15:`${n} ורבע`,20:`${n} ועשרים דקות`,25:`${n} עשרים וחמש`,30:`${n} וחצי`,35:`${n} שלושים וחמש`,40:`עשרים דקות ל${x}`,45:`רבע ל${x}`,50:`עשר דקות ל${x}`,55:`חמש דקות ל${x}`}[m]}
/* the hour hand moves with the minutes, as on a real clock */
function clockSVG(t,cls=''){let s='',N='';
  for(let i=0;i<60;i++){const a=pt(i%5?53:51,90-i*6),b=pt(56,90-i*6);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#1b2856" stroke-width="${i%5?.8:2}"/>`}
  for(let i=1;i<=12;i++){const[x,y]=pt(41,90-i*30);N+=`<text x="${x}" y="${(y+4.6).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#1b2856" stroke="#fff" stroke-width="3" paint-order="stroke">${i}</text>`}
  const m=pt(51,90-t%60*6),h=pt(27,90-(t%720)/2);
  return `<svg viewBox="-62 -62 124 124" class="${cls}"><circle r="58" fill="#fff" stroke="#1f7f55" stroke-width="4"/>${s}
   <line class="hh" x1="0" y1="0" x2="${h[0]}" y2="${h[1]}" stroke="#d2302c" stroke-width="6.5" stroke-linecap="round"/><line class="mh" x1="0" y1="0" x2="${m[0]}" y2="${m[1]}" stroke="#2b62c9" stroke-width="4" stroke-linecap="round"/><circle r="4.5" fill="#1b2856"/><g pointer-events="none">${N}</g></svg>`}
const digi=s=>`<div class="digi" dir="ltr">${s}</div>`;
const HANDS='<div class="vnote"><i class="sw hr"></i> מחוג קצר = שעות &nbsp; <i class="sw mn"></i> מחוג ארוך = דקות</div>';
/* typed time: 7:35 is entered as 735; a 12-hour and a 24-hour answer are both fine unless exact is set */
function timeQ(o){const t=o.at,exact=o.exact;return numQ(Object.assign({time:true,answer:Math.floor(t/60)*100+t%60,
  ok:v=>{const h=Math.floor(v/100),m=v%100;return m===t%60&&h<24&&(exact?h===Math.floor(t/60):h%12===Math.floor(t/60)%12)}},o))}
const rt=(step=5)=>R(1,12)*60%720+R(0,60/step-1)*step+(0);
const show12=t=>T(t<60?t+720:t);
const minHint=t=>`המחוג הארוך מצביע ליד המספר ${t%60===0?12:Math.floor(t%60/5)||12}. כל מספר על השעון שווה 5 דקות, אז סופרים בקפיצות של 5.`;
/* start on a round 5 minutes; stories happen between 7:00 and 21:00 */
const ACT=[['שיעור','השיעור',0],['סרט','הסרט',0],['חוג שחייה','החוג',0],['משחק כדורסל','המשחק',0],['הצגה','ההצגה',1],['מסיבה','המסיבה',1],['טיול','הטיול',0]];
const jump=(s,e)=>{const next=Math.ceil((s+1)/60)*60;if(e<=next)return `מ-${T(s)} עד ${T(e)}: <b>${e-s}</b> דקות.`;const a=next-s,b=e-next;return `מ-${T(s)} עד ${T(next)}: ${a} דקות.${b?` מ-${T(next)} עד ${T(e)}: ${b} דקות. ביחד ${eq(`${a} + ${b} = <b>${a+b}</b>`)}`:''}`};
const durTxt=d=>{const h=Math.floor(d/60),m=d%60,H=h===1?'שעה':h===2?'שעתיים':h+' שעות';return !h?`${m} דקות`:!m?H:`${H} ו-${m} דקות`};
/* ---- נוסף במשחק הזה, לא מ-gimel-math-t2: שני שעונים דיגיטליים, הקדים או איחר, ושעת התחלה אפשרית ---- */
const EVT=[['הלימודים בבית הספר מתחילים',480],['חוג הכדורגל מתחיל',1020],['שיעור המוזיקה מתחיל',600],['ההצגה מתחילה',1050],['האוטובוס לטיול יוצא',510]];
/* הדרך מהספר: דקות עד השעה הקרובה, שעות שלמות, ועוד הדקות שנשארו */
const hops=(s,e)=>{const n=Math.ceil((s+1)/60)*60,l=Math.floor(e/60)*60;if(n>e)return `השעה לא התחלפה, אז מסתכלים רק על הדקות: ${eq(`${e%60} − ${s%60} = <b>${e-s}</b>`)}.`;
  const a=n-s,h=l-n,b=e-l,L=[`מ-${T(s)} עד ${T(n)}: ${a} דקות.`];if(h)L.push(`מ-${T(n)} עד ${T(l)}: ${durTxt(h)}.`);if(b)L.push(`מ-${T(l)} עד ${T(e)}: ${b} דקות.`,`הדקות ביחד: ${eq(`${a} + ${b} = ${a+b}`)}${a+b>60?`, שהן ${durTxt(a+b)}`:a+b===60?', שהן שעה':''}.`);return L.join(' ')+` בסך הכול <b>${durTxt(e-s)}</b>.`};
const digi2=(s,e)=>`<div class="digi2"><div><b>התחלה</b>${digi(T(s))}</div><div><b>סיום</b>${digi(T(e))}</div></div>`;
function genTimeX(sub){
  if(sub==='digi'||sub==='digiH'){const hard=sub==='digiH';let s,e,d;do{s=hard?R(420,1140):R(84,228)*5+(R(0,1)?R(1,4):0);d=hard?R(61,185):R(2,11)*5+(R(0,1)?R(1,4):0);e=s+d}while(d%60===0||hard&&(s%60===0||s%60+d%60<61));
    const n=Math.ceil((s+1)/60)*60,o={key:'tdg'+s+'_'+e,visual:digi2(s,e),ansTxt:`התשובה הנכונה: <b>${durTxt(d)}</b>`,explain:hops(s,e),
      hints:[n>e?'השעה לא התחלפה, אז מסתכלים רק על הדקות.':`קופצים קודם לשעה השלמה הקרובה: כמה דקות מ-${T(s)} עד ${T(n)}?`,n>e?`כמה דקות עוברות מ-${s%60} עד ${e%60}?`:n===e?'הסיום הוא בדיוק בשעה שלמה, אז קפיצה אחת מספיקה.':hard?`עכשיו סופרים שעות שלמות, מ-${T(n)} עד ${T(Math.floor(e/60)*60)}.`:`כמה דקות עוברות מ-${T(n)} עד ${T(e)}?`,hard?'מחברים את הדקות מההתחלה ומהסוף. אם יצאו 60 או יותר, יש כאן עוד שעה.':n>=e?'בודקים: שעת ההתחלה ועוד התשובה נותנות את שעת הסיום?':'מחברים את שתי הקפיצות. בודקים שהתשובה הגיונית.']};
    return hard?numQ({...o,time:true,at:d,answer:Math.floor(d/60)*100+d%60,ok:v=>v===Math.floor(d/60)*100+d%60||d<100&&v===d,prompt:'מה <span class="hl">משך הזמן</span> מההתחלה עד הסיום?',tip:'שעות ואז דקות: 215 זה שעתיים ו-15 דקות'}):numQ({...o,answer:d,prompt:'כמה <span class="hl">דקות</span> עברו מההתחלה עד הסיום?'});}
  if(sub==='early'||sub==='arrive'){const p=per(),[txt,t]=P(EVT),late=R(0,2)===0,d=P([5,10,15,20,25,30,35,40,R(3,19)]),at=late?t+d:t-d,w=x=>x?G(p,'איחר','איחרה'):G(p,'הקדים','הקדימה');
    if(sub==='arrive')return timeQ({key:'tar'+t+'_'+at,at,prompt:`${txt} בשעה <span class="hl">${T(t)}</span>. ${p.n} ${w(late)} ב-<span class="hl">${d}</span> דקות. באיזו שעה ${G(p,'הגיע','הגיעה')} ${p.n}?`,
      hints:[late?'מי שמאחר מגיע אחרי שעת ההתחלה.':'מי שמקדים מגיע לפני שעת ההתחלה.',late?`מתחילים מ-${T(t)} ומוסיפים ${d} דקות.`:`מתחילים מ-${T(t)} וחוזרים ${d} דקות אחורה.`,late?'הדקות גדלות.':'לפני שעה שלמה יש 60 דקות של השעה הקודמת.'],
      explain:late?`${T(t)} ועוד ${d} דקות = <b>${T(at)}</b>.`:`${T(t)} פחות ${d} דקות = <b>${T(at)}</b>. בדיקה: מ-${T(at)} עד ${T(t)} יש ${d} דקות.`});
    const x=d===30?20:Math.abs(60-d),c=[[late,d],[!late,d],[late,x],[!late,x]];
    return choiceQ({key:'tel'+t+'_'+at,prompt:`${txt} בשעה <span class="hl">${T(t)}</span>. ${p.n} ${G(p,'הגיע','הגיעה')} בשעה שבשעון. ${G(p,'הוא הקדים או איחר','היא הקדימה או איחרה')}, ובכמה?`,visual:digi(T(at)),
      choices:shuffle(c).map(([l,m])=>({label:`${w(l)} ב-${m} דקות`,value:(l?1:-1)*m})),answer:(late?1:-1)*d,
      hints:[`${T(at)} זה לפני ${T(t)}, או אחרי?`,'לפני שעת ההתחלה = הקדמה. אחרי שעת ההתחלה = איחור.',late?`כמה דקות עברו מ-${T(t)} עד ${T(at)}?`:`כמה דקות נשארו מ-${T(at)} עד ${T(t)}?`],
      explain:`${T(at)} ${late?'אחרי':'לפני'} ${T(t)}, וההפרש הוא ${d} דקות. ${p.n} <b>${w(late)} ב-${d} דקות</b>.`});}
  /* window: משחק באורך ידוע, שהתחיל אחרי A והסתיים לפני B */
  const[p,q]=two(),d=P([40,50,70,80,90]),A=R(28,34)*30,gap=P([15,20,25]),B=A+d+gap,ok=A+R(1,gap/5-1)*5,wrong=new Set(shuffle([A-10,A-20]).slice(0,1).concat(shuffle([A+gap+5,A+gap+15,A+gap+30]).slice(0,2)));
  return choiceQ({key:'twn'+[A,B,d,ok],isWord:true,prompt:`<span style="font-weight:500">${p.n} ו${q.n} שיחקו בפארק במשך <span class="hl">${durTxt(d)}</span>. הם התחילו אחרי <span class="hl">${T(A)}</span> וסיימו לפני <span class="hl">${T(B)}</span>. באיזו שעה ייתכן שהם התחילו?</span>`,
    choices:shuffle([ok,...wrong]).map(x=>({label:`<span dir="ltr">${T(x)}</span>`,value:x})),answer:ok,
    hints:[`התחילו אחרי ${T(A)}. איזו תשובה מוקדמת מדי?`,`מוסיפים ${durTxt(d)} לכל שעה, ומקבלים את שעת הסיום.`,`שעת הסיום צריכה להיות לפני ${T(B)}.`],
    explain:`אם התחילו ב-${T(ok)}, סיימו ב-${T(ok+d)}. ${T(ok)} זה אחרי ${T(A)}, ו-${T(ok+d)} זה לפני ${T(B)}, אז <b>${T(ok)}</b> אפשרי.`});
}
function genTime(sub){
  if(sub==='later'||sub==='laterH'){const hrd=sub==='laterH',t=R(12,143)*5,back=Math.random()<(hrd?.5:.15),d=P(hrd?[35,40,45,50,56,75,90]:[10,15,20,30,60]),x=((back?t-d:t+d)+720)%720,at=x<60?x+720:x,m=t%60,over=back?m<d:m+d>=60;
    return timeQ({key:'tlt'+t+(back?'-':'+')+d,at,prompt:`${back?'מה הייתה השעה':'מה תהיה השעה'} <span class="hl">${back?'לפני':'בעוד'} ${durTxt(d)}</span>?`,visual:`<div class="vcol"><div class="clock">${clockSVG(t)}</div>${HANDS}</div>`,
      hints:['קודם קוראים את השעה שהשעון מראה עכשיו.',`עכשיו השעה ${show12(t)}. ${back?'חוזרים אחורה':'מתקדמים'} ${durTxt(d)}.`,d>=60?'60 דקות הן שעה שלמה: רק השעה משתנה, ואז ממשיכים עם הדקות שנשארו.':over?'עוצרים קודם בשעה השלמה, ואז ממשיכים עם הדקות שנשארו.':'נשארים באותה שעה, ורק הדקות משתנות.'],
      explain:`${show12(t)} ${back?'פחות':'ועוד'} ${durTxt(d)} = <b>${show12(at)}</b>.`});}
  if(['digi','digiH','early','arrive','window'].includes(sub))return genTimeX(sub);
  if(sub==='seq'){const st=P([35,45,75,80,90,100]),a=R(4,27)*15,at=a+3*st;
    return timeQ({key:'tsq'+a+'_'+st,at,prompt:'השעונים מתקדמים כל פעם <span class="hl">באותו זמן</span>. מה תהיה השעה בשעון הרביעי?',visual:`<div class="clocks3">${[0,1,2].map(i=>`<div class="angbox"><span class="alabel">${i+1}</span>${clockSVG(a+i*st)}</div>`).join('')}</div>`,
      hints:['כותבים את השעה שבכל שעון.',`כמה זמן עבר מהשעון הראשון (${show12(a)}) לשני (${show12(a+st)})?`,`בכל פעם עוברים ${durTxt(st)}. מוסיפים אותם לשעון השלישי.`],explain:`בכל פעם עוברים ${durTxt(st)}: ${[0,1,2].map(i=>show12(a+i*st)).join(', ')}, ואז <b>${show12(at)}</b>.`});}
  if(sub==='read'||sub==='readH'){let t;do{t=sub==='read'?rt():rt(1)}while(sub==='readH'&&t%5===0);
    const h=Math.floor(t/60)||12,late=t%60>=30;
    return timeQ({key:'tr'+t,at:t<60?t+720:t,prompt:'מה השעה?',visual:`<div class="vcol"><div class="clock">${clockSVG(t)}</div>${HANDS}</div>`,
      hints:['קודם קוראים את המחוג הקצר (שעות), ואחר כך את הארוך (דקות).',late?'זהירות: המחוג הקצר כבר קרוב לשעה הבאה, אבל היא עוד לא הגיעה. קוראים את השעה שהוא כבר עבר.':'המחוג הקצר מראה את השעה שהוא עבר (או עומד עליה).',minHint(t)+(t%5?' ואז סופרים עוד כמה קווים קטנים.':'')],
      explain:`המחוג הקצר עבר את ${h}, והארוך מראה ${t%60} דקות. השעה היא <b>${show12(t)}</b>.`});}
  if(sub==='which'){const t=rt(),h=Math.floor(t/60),m=t%60,cand=[(h+1)%12*60+m,h*60+(m+30)%60,(Math.floor(m/5)%12)*60+(h%12)*5,h*60+(m+5)%60,(h+11)%12*60+m];
    const set=[t];for(const c of shuffle(cand))if(set.length<3&&!set.includes(c))set.push(c);const o=shuffle(set),L=['א','ב','ג'];
    return choiceQ({key:'tw'+t+o,prompt:'איזה שעון מחוגים מראה את השעה הזו?',c3:true,visual:`<div class="vcol">${digi(show12(t))}<div class="clocks3">${o.map((x,i)=>`<div class="angbox"><span class="alabel">${L[i]}</span>${clockSVG(x)}</div>`).join('')}</div></div>`,
      choices:o.map((x,i)=>({label:'שעון '+L[i],value:x})),answer:t,hints:['בשעון דיגיטלי: משמאל לנקודתיים השעה, מימין הדקות.',`${m} דקות: לאיזה מספר צריך להצביע המחוג הארוך? סופרים בקפיצות של 5 מ-12.`,'עכשיו בודקים את המחוג הקצר: הוא צריך להיות על השעה, או אחריה בדרך לשעה הבאה.'],
      explain:`ב-${show12(t)} המחוג הארוך (דקות) על ${m/5||12}, והקצר ${m?`בין ${h||12} ל-${h+1}`:`על ${h||12}`}. זה שעון ${L[o.indexOf(t)]}.`});}
  if(sub==='words'){const t=rt();return timeQ({key:'tws'+t,at:t<60?t+720:t,prompt:'כתבו את השעה כמו בשעון דיגיטלי:',visual:`<div class="wordnum">${timeWords(t)}</div>`,
      hints:['רבע שעה = 15 דקות, חצי שעה = 30 דקות.',t%60>=40?'"ל..." אומר שהשעה עוד לא הגיעה! מורידים את הדקות מהשעה הבאה.':'קודם כותבים את השעה, ואחריה את הדקות.','בשעה שלמה יש 60 דקות. אפשר לדמיין את המחוגים על השעון.'],
      explain:`${timeWords(t)} = <b>${show12(t)}</b>`});}
  if(sub==='toWords'){const t=rt(),h=Math.floor(t/60),m=t%60,set=new Set([t]);for(const c of shuffle([(h+1)%12*60+m,(h+11)%12*60+m,h*60+(60-m)%60,(h+1)%12*60+(60-m)%60,h*60+(m+15)%60,h*60+(m+30)%60]))if(set.size<4)set.add(c);
    return choiceQ({key:'ttw'+t,prompt:'איך אומרים את השעה הזו?',visual:`<div class="clock">${clockSVG(t)}</div>`,choices:shuffle([...set]).map(x=>({label:`<span class="wlab">${timeWords(x)}</span>`,value:x})),answer:t,
      hints:['המחוג הקצר מראה שעות והארוך מראה דקות.',minHint(t),'כשהמחוג הארוך בצד שמאל של השעון, השעה הבאה מתקרבת.'],explain:`השעה ${show12(t)} – <b>${timeWords(t)}</b>.`});}
  if(sub==='set'){const t=rt();let start;do{start=R(1,11)*60}while(start===t);
    return{type:'clock',key:'ts'+t,answer:t,start,prompt:`כוונו את השעון לשעה <span class="hl">${show12(t)}</span>. גררו את המחוגים:`,
      visual:`<div class="vcol"><div class="clock setclock">${clockSVG(start)}</div><div class="setbtns"><button class="toolbtn" data-add="60">+ שעה</button><button class="toolbtn" data-add="5">+ 5 דקות</button></div>${HANDS}</div>`,
      hints:['נתחיל מהמחוג הארוך (דקות): כל מספר על השעון שווה 5 דקות.',`${t%60} דקות: סופרים בקפיצות של 5, החל מ-12.`,'עכשיו נזיז את המחוג הקצר לשעה. הוא זז קצת גם לבד, כי כשהדקות עוברות הוא מתקדם לשעה הבאה.'],
      explain:`המחוג הארוך צריך להיות על ${t%60/5||12}, והקצר ${t%60?`בין ${Math.floor(t/60)||12} ל-${Math.floor(t/60)+1}`:`על ${Math.floor(t/60)||12}`}.`}}
  if(sub==='h24'){const h=R(1,11),m=P([0,15,30,45,R(0,11)*5]),part=h<=3?'בצהריים':h<=5?'אחר הצהריים':h<=8?'בערב':'בלילה',t=(h+12)*60+m;
    if(Math.random()<.5)return timeQ({key:'t24'+t,at:t,exact:true,prompt:`השעה ${h}:${p2(m)} ${part}. איך היא נראית בשעון דיגיטלי של <span class="hl">24 שעות</span>?`,
      hints:['ביממה יש 24 שעות. אחרי 12 בצהריים השעון ממשיך לספור: 13, 14, 15...','כדי לעבור לשעון של 24 שעות, מוסיפים 12 לשעה. הדקות לא משתנות.',`השעה כאן היא ${h}. נחשב: ${eq(h+' + 12')}.`],explain:`${eq(`${h} + 12 = ${h+12}`)}, לכן השעה היא <b>${T(t)}</b>.`});
    return timeQ({key:'t12'+t,at:h*60+m,exact:true,prompt:'השעון הדיגיטלי מראה את השעה הזו. איזו שעה זו בשעון של <span class="hl">12 שעות</span>?',visual:digi(T(t)),
      hints:['אחרי 12 בצהריים: 13 זה 1, 14 זה 2, וכן הלאה.','כדי לעבור לשעון של 12 שעות, מחסירים 12 מהשעה. הדקות לא משתנות.',`נחשב: ${eq(h+12+' − 12')}.`],explain:`${eq(`${h+12} − 12 = ${h}`)}, לכן השעה היא <b>${h}:${p2(m)}</b> ${part}.`});}
  if(sub==='units'){const k=R(2,5),x=R(1,11)*5,U=[
      [`כמה <span class="hl">דקות</span> יש ב${k===2?'שעתיים':`-${k} שעות`}?`,k*60,`בכל שעה יש 60 דקות: ${eq(`${k} × 60 = ${k*60}`)}`,'בכל שעה יש 60 דקות.'],
      [`כמה <span class="hl">דקות</span> יש בשעה ו-${x} דקות?`,60+x,eq(`60 + ${x} = ${60+x}`),'בשעה אחת יש 60 דקות, ואז מוסיפים עוד.'],
      [`${60+x} דקות הן שעה אחת ועוד כמה <span class="hl">דקות</span>?`,x,eq(`${60+x} − 60 = ${x}`),'שעה אחת היא 60 דקות. מורידים אותה ובודקים מה נשאר.'],
      ['כמה <span class="hl">דקות</span> יש בחצי שעה?',30,'שעה היא 60 דקות, וחצי ממנה זה 30.','בשעה יש 60 דקות. מה החצי?'],['כמה <span class="hl">דקות</span> יש ברבע שעה?',15,'שעה היא 60 דקות: '+eq('60 : 4 = 15'),'מחלקים שעה של 60 דקות ל-4 חלקים שווים.'],
      ['כמה <span class="hl">דקות</span> יש בשלושת רבעי שעה?',45,'רבע שעה = 15 דקות: '+eq('3 × 15 = 45'),'רבע שעה זה 15 דקות. כאן יש 3 רבעים.'],
      ['כמה <span class="hl">שעות</span> יש ביממה?',24,'יממה היא יום ולילה ביחד: 24 שעות.','יממה היא יום ולילה ביחד. המחוג הקצר מסתובב בה פעמיים.'],
      [`${k*60} דקות הן כמה <span class="hl">שעות</span>?`,k,`60 דקות = שעה: ${eq(`${k} × 60 = ${k*60}`)}`,'סופרים בקפיצות של 60 דקות.']];
    const i=R(0,2)?R(0,2):R(3,7),q=U[i];return numQ({key:'tu'+q[0],prompt:q[0],answer:q[1],hints:[q[3],'אפשר לדמיין את המחוג הארוך: סיבוב שלם = שעה אחת = 60 דקות.','נכתוב תרגיל ונפתור. בודקים שהתשובה הגיונית.'],explain:q[2]});}
  if(sub==='dur'||sub==='durH'){const hard=sub==='durH',A=P(ACT),d=hard?R(14,34)*5:R(3,11)*5,s=R(84,228)*5,e=s+d;if(d%60===0)return genTime(sub);
    const txt=`${A[0]} ${A[2]?'התחילה':'התחיל'} בשעה ${T(s)} ${A[2]?'והסתיימה':'והסתיים'} בשעה ${T(e)}.`;
    if(!hard)return numQ({key:'td'+s+'_'+e,prompt:`${txt} כמה <span class="hl">דקות</span> ${A[2]?'נמשכה':'נמשך'} ${A[1]}?`,answer:d,
      hints:['נספור כמה זמן עבר מההתחלה עד הסוף.',Math.floor(s/60)===Math.floor(e/60)?'השעה לא השתנתה, אז מסתכלים רק על הדקות.':`קופצים קודם לשעה השלמה: כמה דקות מ-${T(s)} עד ${T(Math.ceil((s+1)/60)*60)}?`,'אפשר לספור בקפיצות של 5 או 10 דקות על שעון.'],explain:jump(s,e)});
    const set=new Set([d]);for(const c of shuffle([d+60,d-60,d+10,d-10,d+30].filter(x=>x>0)))if(set.size<4)set.add(c);
    return choiceQ({key:'tdh'+s+'_'+e,prompt:`${txt} כמה זמן ${A[2]?'נמשכה':'נמשך'} ${A[1]}?`,choices:shuffle([...set]).map(x=>({label:durTxt(x),value:x})),answer:d,
      hints:['סופרים קודם שעות שלמות, ואחר כך את הדקות שנשארו.',`שעה אחת אחרי ${T(s)} השעון מראה ${T(s+60)}.`,`כמה עוד נשאר עד ${T(e)}?`],explain:`${Math.floor(d/60)===1?'שעה':'שעתיים'} אחרי ${T(s)} זה ${T(s+Math.floor(d/60)*60)}, ומשם עוד ${d%60} דקות עד ${T(e)}. ביחד: <b>${durTxt(d)}</b>.`});}
  if(sub==='end'||sub==='endH'||sub==='start'){const A=P(ACT),st=sub==='start',d=st?R(5,17)*5:P(sub==='endH'?[65,70,75,80,85,90,100,110]:[15,20,25,30,35,40,45,50,60]),s=R(84,222)*5,e=s+d;
    if(!st)return timeQ({key:'te'+s+'_'+d,at:e,prompt:`${A[0]} ${A[2]?'התחילה':'התחיל'} בשעה <span class="hl">${T(s)}</span> ${A[2]?'ונמשכה':'ונמשך'} <span class="hl">${durTxt(d)}</span>. באיזו שעה ${A[2]?'הסתיימה':'הסתיים'} ${A[1]}?`,
      hints:['הזמן מתקדם, אז השעה בסוף מאוחרת יותר.',d>=60?'מוסיפים קודם שעה שלמה, ואחר כך את הדקות שנשארו (אם יש).':`כמה דקות חסרות מ-${T(s)} עד השעה השלמה הבאה?`,'זכרו: אחרי 59 דקות מתחילה שעה חדשה. אין שעה עם 60 דקות או יותר!'],
      explain:`${T(s)} ועוד ${durTxt(d)} = <b>${T(e)}</b>. ${s%60+d%60>=60?`(${eq(`${s%60} + ${d%60} = ${s%60+d%60}`)} דקות, שהן שעה ו-${s%60+d%60-60} דקות)`:''}`});
    return timeQ({key:'tst'+e+'_'+d,at:s,prompt:`${A[0]} ${A[2]?'הסתיימה':'הסתיים'} בשעה <span class="hl">${T(e)}</span> ${A[2]?'ונמשכה':'ונמשך'} <span class="hl">${durTxt(d)}</span>. באיזו שעה ${A[2]?'התחילה':'התחיל'} ${A[1]}?`,
      hints:['ההתחלה הייתה לפני הסוף, אז חוזרים אחורה בזמן.',d>=60?'חוזרים קודם שעה שלמה אחורה, ואחר כך את הדקות שנשארו.':`אפשר לחזור קודם לשעה השלמה: ${T(Math.floor(e/60)*60)}.`,'בדיקה: אם מתחילים בשעה שמצאתם ומוסיפים את הזמן, מגיעים לסוף?'],
      explain:`${T(e)} פחות ${durTxt(d)} = <b>${T(s)}</b>. בדיקה: ${T(s)} ועוד ${durTxt(d)} = ${T(e)}.`});}
  if(sub==='two'){const p=per(),s=R(84,204)*5,a=R(3,9)*5,b=R(3,9)*5;return timeQ({key:'t2'+[s,a,b],at:s+a+b,isWord:true,
      prompt:`<span style="font-weight:500">${p.n} ${G(p,'התחיל','התחילה')} להכין שיעורים בשעה <span class="hl">${T(s)}</span>. החשבון לקח <span class="hl">${a}</span> דקות, והקריאה <span class="hl">${b}</span> דקות. באיזו שעה ${G(p,'סיים','סיימה')} ${p.n}?</span>`,
      hints:['שני שלבים: כמה זמן לקחו שני הדברים ביחד?',`${eq(a+' + '+b)} – האם זה יותר משעה?`,'מוסיפים את הזמן לשעת ההתחלה. זכרו: 60 דקות = שעה.'],explain:`${eq(`${a} + ${b} = ${a+b}`)} דקות. ${T(s)} ועוד ${durTxt(a+b)} = <b>${T(s+a+b)}</b>.`});}
}
/* ---------- 7. word problems ---------- */
const PEOPLE=[['נועה',1],['דניאל',0],['מאיה',1],['איתי',0],['תמר',1],['יונתן',0],['שירה',1],['עומרי',0],['הילה',1],['אורי',0],['ליה',1],['רועי',0],['יעל',1],['נדב',0],['אביגיל',1],['אריאל',0]].map(([n,f])=>({n,f}));
const per=()=>P(PEOPLE);
const two=()=>{const a=per();let b;do{b=per()}while(b===a);return[a,b]};
const G=(p,m,f)=>p.f?f:m;
const WP=[
 ()=>{const p=per();const[a,b]=carryAdd();return{t:`ל${p.n} היו ${a} מדבקות. ${G(p,'הוא קיבל','היא קיבלה')} מסבתא עוד ${b} מדבקות. כמה מדבקות יש ל${p.n} עכשיו?`,ans:a+b,h:'כשמקבלים עוד – הכמות גדלה או קטנה? איזו פעולה מתאימה?',ex:`${a} + ${b} = ${a+b}`}},
 ()=>{const p=per();const[a,b]=carrySub();return{t:`ל${p.n} היו ${a} גולות. ${G(p,'הוא נתן','היא נתנה')} לחברים ${b} גולות. כמה גולות נשארו ל${p.n}?`,ans:a-b,h:'כשנותנים – הכמות קטנה. איזו פעולה מתאימה?',ex:`${a} − ${b} = ${a-b}`}},
 ()=>{const p=per(),a=tab(2),b=R(2,10);return{t:`בכל קופסה יש ${a} עפרונות. ${p.n} ${G(p,'קנה','קנתה')} ${b} קופסאות. כמה עפרונות ${G(p,'קנה','קנתה')} ${p.n} בסך הכל?`,ans:a*b,h:'יש כאן כמה קבוצות שוות. איך מחשבים מהר כמה יש בכל הקבוצות יחד?',ex:`${b} × ${a} = ${a*b}`}},
 ()=>{const p=per(),a=tab(2),b=R(2,10);return{t:`${p.n} ${G(p,'אפה','אפתה')} ${a*b} עוגיות ${G(p,'וחילק','וחילקה')} אותן שווה בשווה בין ${a} חברים. כמה עוגיות קיבל כל חבר?`,ans:b,h:'מחלקים שווה בשווה – איזו פעולה זו?',ex:`${a*b} : ${a} = ${b}`}},
 ()=>{const a=R(2,6),b=R(3,7);return{t:`בכיתה יש ${a*b} ילדים. המורה מחלקת אותם לקבוצות של ${a} ילדים. כמה קבוצות יהיו?`,ans:b,h:'בכל קבוצה יש אותו מספר ילדים. כמה קבוצות כאלה אפשר ליצור? (רמז: חילוק)',ex:`${a*b} : ${a} = ${b}`}},
 ()=>{const[p,q]=two();const[a,b]=carrySub();return{t:`ל${p.n} יש ${a} קלפים ול${q.n} יש ${b} קלפים. כמה קלפים יותר יש ל${p.n} מאשר ל${q.n}?`,ans:a-b,h:'"כמה יותר" – מחפשים את ההפרש בין שני המספרים.',ex:`${a} − ${b} = ${a-b}`}},
 ()=>{const p=per();let a,b;do{a=R(12,55);b=R(13,45)}while(a+b>100);return{t:`${p.n} ${G(p,'קנה','קנתה')} ספר ב-${a} ₪ ומשחק ב-${b} ₪. כמה ${G(p,'שילם','שילמה')} ${p.n} בסך הכל?`,ans:a+b,h:'קונים שני דברים – צריך לחשב את המחיר של שניהם יחד.',ex:`${a} + ${b} = ${a+b}`}},
 ()=>{const p=per(),bill=P([50,100]),x=R(11,bill-6);return{t:`ל${p.n} היה שטר של ${bill} ₪. ${G(p,'הוא קנה','היא קנתה')} כדור ב-${x} ₪. כמה עודף ${G(p,'קיבל','קיבלה')} ${p.n}?`,ans:bill-x,h:'העודף הוא מה שנשאר מהשטר אחרי שמשלמים.',ex:`${bill} − ${x} = ${bill-x}`}},
 ()=>{const[a,b]=carryAdd();return{t:`בספריית בית הספר היו ${a} ספרים. קנו עוד ${b} ספרים חדשים. כמה ספרים יש עכשיו בספרייה?`,ans:a+b,h:'הוסיפו ספרים לספרייה – המספר גדל. (אפשר לחבר מאות, עשרות ויחידות בנפרד)',ex:`${a} + ${b} = ${a+b}`}},
 ()=>{const[a,b]=carrySub();return{t:`ביום שישי הגיעו לגן החיות ${a} מבקרים. בצהריים ${b} מבקרים הלכו הביתה. כמה מבקרים נשארו בגן החיות?`,ans:a-b,h:'חלק מהמבקרים הלכו – המספר קטן. (אפשר לחסר מאות, עשרות ויחידות בנפרד)',ex:`${a} − ${b} = ${a-b}`}},
 ()=>{const it=[[4,k=>`בחניה עומדות ${k} מכוניות. לכל מכונית יש 4 גלגלים. כמה גלגלים יש לכל המכוניות יחד?`],[2,k=>`בחצר עומדים ${k} זוגות אופניים. לכל אופניים יש 2 גלגלים. כמה גלגלים יש בסך הכל?`],[3,k=>`בגן יש ${k} תלת-אופנים. לכל תלת-אופן יש 3 גלגלים. כמה גלגלים יש לכולם יחד?`],[8,k=>`על הקיר יש ${k} עכבישים. לכל עכביש יש 8 רגליים. כמה רגליים יש לכל העכבישים יחד?`],[6,k=>`בגינה יש ${k} חיפושיות. לכל חיפושית יש 6 רגליים. כמה רגליים יש לכולן יחד?`]];
   const ok=it.filter(x=>tables().includes(x[0]));const [m,f]=P(ok.length?ok:it);const k=R(2,10);return{t:f(k),ans:m*k,h:'לכל אחד יש אותו מספר – אלה קבוצות שוות. איזו פעולה מתאימה לקבוצות שוות?',ex:`${k} × ${m} = ${m*k}`}},
 ()=>{const a=tab(2),b=R(2,10);return{t:`באולם יש ${b} שורות של כיסאות. בכל שורה יש ${a} כיסאות. כמה כיסאות יש באולם?`,ans:a*b,h:'כל השורות שוות – כמה שורות? כמה בכל שורה?',ex:`${b} × ${a} = ${a*b}`}},
 ()=>{const p=per();let a,b;do{a=R(2,6);b=tab(2)}while(a*b<10);const x=R(2,a*b-3);return{t:`${p.n} ${G(p,'קנה','קנתה')} ${a} חבילות בלונים. בכל חבילה יש ${b} בלונים. ${x} בלונים התפוצצו. כמה בלונים שלמים נשארו?`,ans:a*b-x,h:'יש כאן שני שלבים: קודם נחשב כמה בלונים היו בכלל, ואחר כך כמה נשארו.',ex:`${a} × ${b} = ${a*b}, &nbsp; ${a*b} − ${x} = ${a*b-x}`}},
 ()=>{let a,b,c;do{a=R(15,48);b=R(5,a-5);c=R(5,30)}while(a-b+c>100);return{t:`באוטובוס היו ${a} נוסעים. בתחנה ירדו ${b} נוסעים ועלו ${c} נוסעים חדשים. כמה נוסעים יש עכשיו באוטובוס?`,ans:a-b+c,h:'שני שלבים: מה קורה למספר כשנוסעים יורדים? ומה קורה כשעולים?',ex:`${a} − ${b} = ${a-b}, &nbsp; ${a-b} + ${c} = ${a-b+c}`}},
 ()=>{const p=per(),a=tab(2),b=R(2,10);return{t:`בספר יש ${a*b} עמודים. ${p.n} ${G(p,'קורא','קוראת')} ${a} עמודים בכל יום. בכמה ימים ${G(p,'יסיים','תסיים')} ${p.n} את הספר?`,ans:b,h:'כל יום קוראים אותה כמות עמודים. כמה "קבוצות" כאלה יש בספר?',ex:`${a*b} : ${a} = ${b}`}},
 ()=>{const[p,q]=two();const k=P([2,3,4,5]),a=R(3,10);return{t:`ל${p.n} יש ${a} צדפים. ל${q.n} יש פי ${k} צדפים מאשר ל${p.n}. כמה צדפים יש ל${q.n}?`,ans:a*k,h:`"פי ${k}" אומר שהכמות של ${p.n} חוזרת ${k} פעמים.`,ex:`${a} × ${k} = ${a*k}`}},
 ()=>{const[a,b]=carryAdd();return{t:`בחנות הצעצועים נמכרו ${a} צעצועים ביום ראשון ו-${b} צעצועים ביום שני. כמה צעצועים נמכרו בשני הימים יחד?`,ans:a+b,h:'"בשני הימים יחד" – מחברים את שתי הכמויות.',ex:`${a} + ${b} = ${a+b}`}},
 ()=>{const c=P([6,10,4,5,8].filter(x=>tables().includes(x)).concat([6])),k=R(2,9);return{t:`במחירון של המזנון: בקבוק מים עולה ${c} ₪. כמה עולים ${k} בקבוקי מים?`,ans:c*k,h:`כל בקבוק עולה אותו מחיר – ${k} פעמים ${c}.`,ex:`${k} × ${c} = ${c*k}`}},
 ()=>{const c=P([6,10,4,5,8].filter(x=>tables().includes(x)).concat([6])),k=R(2,9);return{t:`בקבוק מיץ עולה ${c} ₪. בכל הבקבוקים שקנינו שילמנו ${c*k} ₪. כמה בקבוקים קנינו?`,ans:k,h:`כמה פעמים ${c} נכנס ב-${c*k}? (רמז: חילוק)`,ex:`${c*k} : ${c} = ${k}`}},
 ()=>{const p=per(),e=P([2,3,4]),k=R(2,9);return{t:`במתכון של ${p.n} צריך ${e} ביצים כדי לאפות עוגה אחת. כמה ביצים צריך כדי לאפות ${k} עוגות?`,ans:e*k,h:`לכל עוגה ${e} ביצים – ${k} עוגות זה ${k} קבוצות שוות.`,ex:`${k} × ${e} = ${e*k}`}},
 ()=>{const p=per();const[a,b]=carrySub();return{t:`בספרייה של ${p.n} היו ${a} ספרים. השאילו ${b} ספרים. כמה ספרים נשארו בספרייה?`,ans:a-b,h:'השאילו ספרים – הם יצאו מהספרייה, ולכן נשארו פחות.',ex:`${a} − ${b} = ${a-b}`}},
 ()=>{const p=per(),s=R(84,216)*5,d=R(3,11)*5;return{t:`${p.n} ${G(p,'יצא','יצאה')} מהבית בשעה ${T(s)} ${G(p,'והגיע','והגיעה')} לסבתא בשעה ${T(s+d)}. כמה דקות נמשכה הדרך?`,ans:d,h:'כמה זמן עבר מהיציאה עד ההגעה? אפשר לקפוץ קודם לשעה השלמה.',ex:`${T(s)} → ${T(s+d)}`}},
 ()=>{const p=per(),m=P([10,15,20]),k=R(2,m===20?5:6);return{t:`${p.n} ${G(p,'מתאמן','מתאמנת')} בנגינה ${m} דקות בכל יום. כמה דקות ${G(p,'הוא מתאמן','היא מתאמנת')} ב-${k} ימים?`,ans:k*m,h:'בכל יום אותו מספר דקות – אלה קבוצות שוות.',ex:`${k} × ${m} = ${k*m}`}},
 ()=>{const[a,b]=carryAdd();return{t:`לפארק המים הגיעו ${a} מבקרים בחודש יולי ו-${b} מבקרים בחודש אוגוסט. כמה מבקרים הגיעו בשני החודשים יחד?`,ans:a+b,h:'"בשני החודשים יחד" – מחברים את שתי הכמויות.',ex:`${a} + ${b} = ${a+b}`}},
 ()=>{const a=R(115,680),b=R(3,9)*10+R(3,9);return{t:`ביום ראשון יצאו מהמפעל ${a} כדורי טניס. ביום שני יצאו ${b} כדורים יותר מאשר ביום ראשון. כמה כדורים יצאו ביום שני?`,ans:a+b,h:'"יותר מ..." – ביום שני הכמות גדולה יותר. איזו פעולה מתאימה?',ex:`${a} + ${b} = ${a+b}`}},
];
/* harder (two-step) word problems – used at the end of a round */
const WPH=[
 ()=>{const p=per(),bill=P([50,100]);let k,c;do{k=R(2,6);c=R(2,10)}while(k*c>bill-5);return{t:`${p.n} ${G(p,'קנה','קנתה')} ${k} מחברות. כל מחברת עולה ${c} ₪. ${G(p,'הוא שילם','היא שילמה')} בשטר של ${bill} ₪. כמה עודף ${G(p,'קיבל','קיבלה')} ${p.n}?`,ans:bill-k*c,h:'שני שלבים: קודם נחשב כמה עולות כל המחברות יחד, ואחר כך כמה עודף.',ex:`${k} × ${c} = ${k*c}, &nbsp; ${bill} − ${k*c} = ${bill-k*c}`}},
 ()=>{const p=per();let x,y,k;do{x=R(5,40);y=P([2,3,4,5,10]);k=R(2,8)}while(x+y*k>100);return{t:`בקופה של ${p.n} יש ${x} ₪. בכל שבוע ${G(p,'הוא מוסיף','היא מוסיפה')} לקופה ${y} ₪. כמה כסף יהיה בקופה אחרי ${k} שבועות?`,ans:x+y*k,h:'שני שלבים: כמה כסף נוסף בכל השבועות יחד? ואז נוסיף את מה שהיה בקופה בהתחלה.',ex:`${k} × ${y} = ${y*k}, &nbsp; ${x} + ${y*k} = ${x+y*k}`}},
 ()=>{const p=per();let a,b,c;do{a=R(11,39);c=R(1,3)*10+(10-a%10);b=R(11,35)}while(a%10===0||b%10===0||a+b+c>100);return{t:`${p.n} ${G(p,'קרא','קראה')} ספר: ביום ראשון ${a} עמודים, ביום שני ${b} עמודים וביום שלישי ${c} עמודים. כמה עמודים ${G(p,'קרא','קראה')} ${p.n} בסך הכל?`,ans:a+b+c,h:'מחברים שלושה מספרים. טיפ: חפשו שני מספרים שביחד נותנים מספר עגול!',ex:`${a} + ${c} = ${a+c}, &nbsp; ${a+c} + ${b} = ${a+b+c}`}},
 ()=>{const p=per(),k=R(2,5),a=Math.max(3,tab(2)),x=R(2,a-1);return{t:`${p.n} ${G(p,'חילק','חילקה')} ${a*k} סוכריות שווה בשווה בין ${k} חברים. כל חבר אכל ${x} סוכריות. כמה סוכריות נשארו לכל חבר?`,ans:a-x,h:'שני שלבים: קודם נמצא כמה סוכריות קיבל כל חבר (חילוק), ואחר כך כמה נשארו לו.',ex:`${a*k} : ${k} = ${a}, &nbsp; ${a} − ${x} = ${a-x}`}},
 ()=>{const[b,c]=carryAdd();return{t:`אחרי שהשאילו מהספרייה ${b} ספרים, נשארו בה ${c} ספרים. כמה ספרים היו בספרייה בהתחלה?`,ans:b+c,h:'בהתחלה היו גם הספרים שנשארו וגם הספרים שהשאילו. איזו פעולה מתאימה?',ex:`${c} + ${b} = ${b+c}`}},
 ()=>{const g=P([3,4,5,6]),n=R(4,9),f=P([2,3]);return{t:`לקראת הטיול ביער, ${g*n} ילדים הסתדרו בקבוצות של ${g}. כל קבוצה קיבלה ${f} פנסים. כמה פנסים חולקו בסך הכל?`,ans:n*f,h:'שני שלבים: קודם נמצא כמה קבוצות יש (חילוק), ואחר כך כמה פנסים קיבלו כל הקבוצות (כפל).',ex:`${g*n} : ${g} = ${n}, &nbsp; ${n} × ${f} = ${n*f}`}},
 ()=>{const p=per(),k=P([2,4,6,8,10]);return{t:`${p.n} רוצה לאפות ${k} עוגות. לכל עוגה צריך 3 ביצים, ובכל קרטון יש 6 ביצים. כמה קרטונים של ביצים ${G(p,'הוא צריך','היא צריכה')}?`,ans:k*3/6,h:'שני שלבים: קודם נחשב כמה ביצים צריך בסך הכל, ואחר כך כמה קרטונים של 6.',ex:`${k} × 3 = ${k*3}, &nbsp; ${k*3} : 6 = ${k/2}`}},
 ()=>{const[p,q]=two();let a,b;do{a=R(115,390);b=R(15,190)}while(2*a+b>999||!carries(a,b));return{t:`ל${p.n} יש ${a} בולים. ל${q.n} יש ${b} בולים יותר מאשר ל${p.n}. כמה בולים יש לשניהם יחד?`,ans:a+a+b,h:`שני שלבים: קודם נמצא כמה בולים יש ל${q.n}, ואחר כך נחבר את של שניהם.`,ex:`${a} + ${b} = ${a+b}, &nbsp; ${a} + ${a+b} = ${2*a+b}`}},
 ()=>{let a,b,c;do{[a,b]=carryAdd();c=R(105,400)}while(c>=a+b-20||!borrows(a+b,c));return{t:`במגרש הכדורגל ישבו ${a} אוהדים ביציע הצפוני ו-${b} אוהדים ביציע הדרומי. במחצית ${c} אוהדים הלכו הביתה. כמה אוהדים נשארו?`,ans:a+b-c,h:'שני שלבים: קודם נמצא כמה אוהדים היו בשני היציעים, ואחר כך נוריד את מי שהלך.',ex:`${a} + ${b} = ${a+b}, &nbsp; ${a+b} − ${c} = ${a+b-c}`}},
 ()=>{let a,k,m;do{a=R(125,480);k=R(3,9);m=R(4,10)}while(!borrows(a,k*m));return{t:`בספר יש ${a} עמודים. ירדן קראה ${m} עמודים בכל יום במשך ${k} ימים. כמה עמודים נשארו לה לקרוא?`,ans:a-k*m,h:'שני שלבים: כמה עמודים כבר קראה? וכמה נשארו מתוך כל הספר?',ex:`${k} × ${m} = ${k*m}, &nbsp; ${a} − ${k*m} = ${a-k*m}`}},
 ()=>{let a,b,k;do{k=R(2,8);a=R(2,9);b=R(2,9)}while(a+b>10||a===b);return{t:`בכל שולחן יושבים ${a} בנים ו-${b} בנות. בחדר האוכל יש ${k} שולחנות כאלה. כמה ילדים יושבים בחדר האוכל?`,ans:k*(a+b),h:'שני שלבים: כמה ילדים יושבים בשולחן אחד? וכמה בכל השולחנות?',ex:`${k} × (${a} + ${b}) = ${k} × ${a+b} = ${k*(a+b)}`}},
];
/* "which exercise matches the story?" – choose, no need to solve */
const WOP=[
 ()=>{const p=per(),k=P([2,3,4,5]),b=R(3,9);return{t:`ל${p.n} יש ${k*b} קלפים. ${G(p,'הוא חילק','היא חילקה')} אותם שווה בשווה בין ${k} חברים. כמה קלפים קיבל כל חבר?`,a:k*b,b:k,op:':'}},
 ()=>{const k=R(3,8),b=R(2,9);return{t:`בכל שקית יש ${b} סוכריות. כמה סוכריות יש ב-${k} שקיות?`,a:k,b,op:'×'}},
 ()=>{const p=per(),a=R(12,60),b=R(3,9);return{t:`ל${p.n} היו ${a} בלונים. ${b} בלונים עפו. כמה בלונים נשארו?`,a,b,op:'−'}},
 ()=>{const p=per(),a=R(12,60),b=R(3,9);return{t:`ל${p.n} היו ${a} גולות, ${G(p,'והוא קיבל','והיא קיבלה')} עוד ${b} גולות. כמה גולות יש ל${p.n} עכשיו?`,a,b,op:'+'}},
 ()=>{const g=R(3,6),n=R(3,8);return{t:`${g*n} ילדים מתחלקים לקבוצות של ${g} ילדים. כמה קבוצות יהיו?`,a:g*n,b:g,op:':'}},
 ()=>{const r=R(3,8),c=R(3,9);return{t:`בגינה יש ${r} שורות של עציצים, ובכל שורה ${c} עציצים. כמה עציצים יש בגינה?`,a:r,b:c,op:'×'}},
];
/* stories for the same two numbers; the child picks the one that fits the exercise */
const WFIT={'+':[(a,b)=>`בבוקר הגיעו לפארק ${a} מבקרים, ובצהריים הגיעו עוד ${b}. כמה מבקרים הגיעו בסך הכל?`,(a,b)=>`בקופסה אחת ${a} חרוזים, ובקופסה שנייה ${b} חרוזים. כמה חרוזים יש בשתי הקופסאות?`,(a,b)=>`באולם הגדול יש ${a} כיסאות. באולם הקטן יש ${b} כיסאות. כמה כיסאות יש בשני האולמות?`],
  '−':[(a,b)=>`בחנות היו ${a} כדורים, ומכרו ${b} מהם. כמה כדורים נשארו?`,(a,b)=>`בספר יש ${a} עמודים, וליה כבר קראה ${b}. כמה עמודים נשארו לה?`,(a,b)=>`בגינה ${a} פרחים אדומים ו-${b} פרחים צהובים. בכמה יש יותר פרחים אדומים?`]};
function genWord(sub){
  if(sub==='fit'){const op=P(['+','−']);let a,b;do{[a,b]=op==='+'?carryAdd():carrySub()}while(a<=b);const x=`${a} ${op} ${b}`,good=P(WFIT[op])(a,b),bad=shuffle(WFIT[op==='+'?'−':'+']).slice(0,2).map(f=>f(a,b));
    return choiceQ({key:'wf'+x+good.slice(0,9),isWord:true,prompt:'איזה סיפור מתאים לתרגיל?',visual:`<div class="bignum long">${x}</div>`,c1:true,choices:shuffle([good,...bad]).map(t=>({label:`<span style="font-size:18px;font-weight:600">${t}</span>`,value:t})),answer:good,
      hints:['המספרים זהים בכל הסיפורים. מה קורה בכל אחד מהם?',op==='+'?'בתרגיל יש חיבור: מחפשים סיפור שבו מצרפים יחד.':'בתרגיל יש חיסור: מחפשים סיפור שבו משהו יורד, או ששואלים בכמה יותר.','אפשר לשאול על כל סיפור: האם התשובה תהיה גדולה או קטנה מ-'+a+'?'],
      explain:`${good}<br>${eq(`${x} = <b>${op==='+'?a+b:a-b}</b>`)}`});}
  if(sub==='parts'){/* part b uses the answer of part a */
    const more=Math.random()<.6,W=P([['כדורים','נשלחו'],['כרטיסים','נמכרו'],['עוגיות','נאפו']]);let a,b,c;do{a=R(125,480);b=R(15,98);c=more?a+b:a-b}while(a+c>999||!(more?carries(a,b):borrows(a,b))||!carries(a,c)||c<100);
    return boardQ({key:'wp'+a+more+b+W[0],isWord:true,prompt:`<span style="font-weight:500">ביום ראשון ${W[1]} <span class="hl">${a}</span> ${W[0]}. ביום שני ${W[1]} <span class="hl">${b}</span> ${W[0]} <b>${more?'יותר':'פחות'}</b> מביום ראשון.</span>`,
      cols:'104px 190px',m:[[{v:c},{l:`א. כמה ${W[0]} ${W[1]} ביום שני?`}],[{v:a+c},{l:`ב. כמה ${W[0]} ${W[1]} בשני הימים יחד?`}]],ord:['0,0','1,0'],
      hints:[`${more?'"יותר" – מוסיפים':'"פחות" – מחסירים'} למספר של יום ראשון, וכך מוצאים את יום שני.`.replace('מחסירים למספר','מחסירים מהמספר'),'בסעיף ב צריך את שני הימים: גם יום ראשון וגם יום שני.',`סעיף א: ${eq(`${a} ${more?'+':'−'} ${b}`)}. בסעיף ב מחברים את התשובה של סעיף א ל-${a}.`],
      explain:`א. ${eq(`${a} ${more?'+':'−'} ${b} = <b>${c}</b>`)}<br>ב. ${eq(`${a} + ${c} = <b>${a+c}</b>`)}`});}
  if(sub==='op'){const w=P(WOP)(),t=w.t.replace(/(\d+)/g,'<span class="hl">$1</span>');
    const mk=o=>`${w.a} ${o} ${w.b}`,right=mk(w.op),ops=shuffle(['+','−','×',':'].filter(o=>o!==w.op&&!(o===':'&&w.a%w.b))).slice(0,2);
    const val=o=>o==='+'?w.a+w.b:o==='−'?w.a-w.b:o==='×'?w.a*w.b:w.a/w.b;
    return choiceQ({key:'wo'+w.t,prompt:`<span style="font-weight:500">${t}</span><br><b>איזה תרגיל מתאים לסיפור?</b>`,isWord:true,
      choices:shuffle([w.op,...ops]).map(o=>({label:eq(mk(o)),value:mk(o)})),answer:right,c3:true,
      hints:['נקרא שוב לאט: מה קורה בסיפור?','מקבלים עוד ← חיבור. נותנים / הולך לאיבוד ← חיסור. קבוצות שוות ← כפל. מחלקים שווה בשווה ← חילוק.','אפשר לבדוק: האם התוצאה של התרגיל הגיונית בסיפור?'],
      explain:`התרגיל המתאים: ${eq(right+' = '+val(w.op))}`});}
  const w=(typeof sub==='string'?WPH[+sub.slice(1)]:WP[sub])();const t=w.t.replace(/(\d+)/g,'<span class="hl">$1</span>');
  return numQ({key:'w'+w.t,prompt:`<span style="font-weight:500">${t}</span>`,answer:w.ans,isWord:true,
    hints:['נקרא שוב לאט: מה אנחנו יודעים? ומה שואלים?',w.h,'נכתוב תרגיל עם המספרים מהסיפור ונפתור אותו. אפשר גם לצייר!'],
    explain:`התרגיל: ${eq(w.ex)} ← התשובה: <b>${w.ans}</b>`});
}

/* ---------- 5. angles ---------- */
const ANG={acute:'חדה',right:'ישרה',obtuse:'קהה',straight:'שטוחה'};
const ANGEX='זווית <b>ישרה</b> – בדיוק כמו פינת דף. זווית <b>חדה</b> – צרה יותר מפינת דף. זווית <b>קהה</b> – רחבה יותר מפינת דף.';
const rad=d=>d*Math.PI/180;
const pt=(L,d)=>[+(L*Math.cos(rad(d))).toFixed(1),+(-L*Math.sin(rad(d))).toFixed(1)];
function angleSVG(deg,rot,L1,L2,color='#2b62c9',box=0){
  const p1=pt(L1,rot),p2=pt(L2,rot+deg),ar=24,a1=pt(ar,rot),a2=pt(ar,rot+deg),c=46;
  const q1=pt(c,rot),q3=pt(c,rot+90),q2=[q1[0]+q3[0],q1[1]+q3[1]];
  const xs=[0,p1[0],p2[0],q1[0],q2[0],q3[0]],ys=[0,p1[1],p2[1],q1[1],q2[1],q3[1]],pad=16;
  let mx=Math.min(...xs)-pad,my=Math.min(...ys)-pad,w=Math.max(...xs)-mx+pad,h=Math.max(...ys)-my+pad;if(box){mx=my=-box;w=h=2*box}
  return `<svg viewBox="${mx.toFixed(0)} ${my.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}">
   <polygon class="corner" points="0,0 ${q1} ${q2} ${q3}"/>
   <path d="M0 0 L${a1} A${ar} ${ar} 0 0 0 ${a2} Z" fill="${color}" fill-opacity=".22" stroke="${color}" stroke-width="2"/>
   <line x1="0" y1="0" x2="${p1[0]}" y2="${p1[1]}" stroke="#1b2856" stroke-width="6" stroke-linecap="round"/>
   <line x1="0" y1="0" x2="${p2[0]}" y2="${p2[1]}" stroke="#1b2856" stroke-width="6" stroke-linecap="round"/>
   <circle r="6" fill="${color}"/></svg>`;
}
const cornerBtn='<button class="toolbtn" data-corner>פינת דף לבדיקה</button>';
/* ההפרש הקטן ביותר בין שתי זוויות שמשווים, כדי שיראו אותו בעין גם כשהן מסובבות ובאורך שונה.
   ככל שהזוויות רחבות יותר קשה יותר להבחין, ולכן ההפרש גדל איתן: 18 מעלות לפחות באתגר, 30 בשאלה רגילה */
const seen=(a,b,hard)=>Math.abs(a-b)>=Math.max(hard?18:30,Math.min(a,b)*(hard?.18:.25));
const randAng=t=>t==='right'?90:t==='acute'?R(22,70):R(110,160);
/* triangles named by their angles. The drawing is turned at random, and no angle is close enough to 90° to be confusing */
const TRI={acute:'חד זוויות',right:'ישר זווית',obtuse:'קהה זווית'},TRIEX='יש זווית ישרה – <b>ישר זווית</b>. יש זווית קהה – <b>קהה זווית</b>. כל שלוש הזוויות חדות – <b>חד זוויות</b>.';
function triPts(k){let a,b,c;do{a=k==='right'?90:k==='obtuse'?R(110,132):R(44,70);b=k==='acute'?R(44,70):R(22,62);c=180-a-b}while(c<22||k==='acute'&&(c<44||c>70));
  const S=x=>Math.sin(rad(x)),r=R(0,359),raw=[[0,0],[S(c),0],[S(b)*Math.cos(rad(a)),S(b)*S(a)]].map(([x,y])=>[x*Math.cos(rad(r))-y*S(r),x*S(r)+y*Math.cos(rad(r))]);
  const X=raw.map(p=>p[0]),Y=raw.map(p=>p[1]),x0=Math.min(...X),y0=Math.min(...Y),w=Math.max(...X)-x0,h=Math.max(...Y)-y0,z=Math.min(168/w,128/h);
  return raw.map(([x,y])=>[+(100+(x-x0-w/2)*z).toFixed(2),+(80+(y-y0-h/2)*z).toFixed(2)])}
const triSVG=(p,f='#f6cfcf')=>`<svg viewBox="0 0 200 160"><polygon points="${p.map(v=>v.join(',')).join(' ')}" fill="${f}" stroke="#1b2856" stroke-width="4" stroke-linejoin="round"/>${polyCorners(p,32)}</svg>`;
/* smallest difference between two compared angles, in degrees: regular / challenge. Also the distance kept from 90° */
const GAP=30,GAPH=20;
function genAng(sub){
  if(sub==='order'){const L=['א','ב','ג'];let ds;do{ds=[R(25,160),R(25,160),R(25,160)]}while(!seen(ds[0],ds[1],true)||!seen(ds[1],ds[2],true)||!seen(ds[0],ds[2],true));
    const txt=o=>o.map(i=>L[i]).join(', '),right=[0,1,2].sort((a,b)=>ds[a]-ds[b]),all=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].map(txt).filter(x=>x!==txt(right));
    return choiceQ({key:'gor'+ds.join('_'),prompt:'סדרו את הזוויות <span class="hl">מהקטנה לגדולה</span>:',visual:`<div class="vcol corner-scope"><div class="angs three">${ds.map((d,i)=>`<div class="angbox"><span class="alabel">${L[i]}</span>${angleSVG(d,R(0,3)*90+R(-20,20),R(60,95),R(60,95),['#2b62c9','#c77700','#1f7f55'][i],110)}</div>`).join('')}</div>${cornerBtn}</div>`,
      choices:shuffle([txt(right),...shuffle(all).slice(0,3)]).map(x=>({label:x,value:x})),answer:txt(right),
      hints:['מוצאים קודם את הזווית הכי סגורה, ואחר כך את הכי פתוחה.','אפשר להשוות כל זווית לפינת דף: מי צרה ממנה ומי רחבה ממנה?','אורך הקרניים לא משנה, רק הפתיחה ביניהן.'],explain:`מהקטנה לגדולה: <b>${txt(right)}</b>.`});}
  if(sub==='tri'||sub==='triCount'){const k=P(['acute','right','obtuse']),p=triPts(k),cnt=sub==='triCount',vis=`<div class="vcol corner-scope"><div class="shape">${triSVG(p)}</div>${cornerBtn}</div>`;
    if(cnt)return choiceQ({key:'gtc'+p,prompt:'כמה <span class="hl">זוויות חדות</span> יש במשולש?',visual:vis,c3:true,choices:[1,2,3].map(x=>({label:String(x),value:x,big:true})),answer:k==='acute'?3:2,
      hints:['בודקים כל פינה בנפרד.',ANGEX,'לחצו על "פינת דף" כדי להשוות כל זווית לזווית ישרה.'],explain:`זה משולש <b>${TRI[k]}</b>, ויש בו ${k==='acute'?'<b>3</b> זוויות חדות.':`<b>2</b> זוויות חדות וזווית ${ANG[k]} אחת.`}`});
    return choiceQ({key:'gtr'+p,prompt:'איזה משולש זה, לפי הזוויות שלו?',visual:vis,c3:true,choices:['acute','right','obtuse'].map(x=>({label:TRI[x],value:x})),answer:k,
      hints:['מחפשים את הזווית הכי גדולה במשולש.',TRIEX,'לחצו על "פינת דף" ובדקו את הזווית הגדולה.'],explain:`המשולש <b>${TRI[k]}</b>. ${TRIEX}`});}
  if(sub==='triPick'||sub==='triGroup'){const o=shuffle(['acute','right','obtuse']),k=P(o),L=['א','ב','ג'],grp=sub==='triGroup',P3=o.map(triPts),ex=grp?[triPts(k),triPts(k)]:[];
    const three=`<div class="tris">${P3.map((p,i)=>`<div class="angbox"><span class="alabel">${L[i]}</span>${triSVG(p,'#fff')}</div>`).join('')}</div>`;
    return choiceQ({key:'gtp'+P3+k+grp,prompt:grp?'שני המשולשים במסגרת הם <span class="hl">מאותו סוג</span> לפי הזוויות. איזה משולש מתאים להם?':`איזה משולש הוא <span class="hl">${TRI[k]}</span>?`,c3:true,
      visual:`<div class="vcol corner-scope">${grp?`<div class="tgrp">${ex.map(p=>triSVG(p,'#fff')).join('')}</div>`:''}${three}${cornerBtn}</div>`,choices:L.map((l,i)=>({label:'משולש '+l,value:o[i]})),answer:k,
      hints:[grp?'קודם מגלים: איזה סוג זווית גדולה יש בשני המשולשים שבמסגרת?':'בכל משולש מסתכלים על הזווית הכי גדולה.',TRIEX,'לחצו על "פינת דף" ובדקו את הזווית הגדולה בכל משולש.'],explain:`משולש ${L[o.indexOf(k)]} הוא <b>${TRI[k]}</b>${grp?', כמו שני המשולשים במסגרת':''}. ${TRIEX}`});}
  if(sub==='triDot'){/* on a dot grid: which third point makes a right-angled triangle? */
    const g=[];for(let y=0;y<4;y++)for(let x=0;x<4;x++)g.push([x,y]);let A,B,good,bad;
    const ang=(p,q,r)=>{const u=[q[0]-p[0],q[1]-p[1]],w=[r[0]-p[0],r[1]-p[1]];return Math.acos(Math.max(-1,Math.min(1,(u[0]*w[0]+u[1]*w[1])/Math.hypot(...u)/Math.hypot(...w))))*180/Math.PI},mx=c=>Math.max(ang(A,B,c),ang(B,A,c),ang(c,A,B));
    do{A=P(g);B=P(g);if(A===B)continue;const rest=g.filter(c=>c!==A&&c!==B&&Math.abs((B[0]-A[0])*(c[1]-A[1])-(B[1]-A[1])*(c[0]-A[0]))>0);good=rest.filter(c=>Math.abs(mx(c)-90)<.01);bad=rest.filter(c=>Math.abs(mx(c)-90)>=GAPH-2)}while(A===B||!good.length||bad.length<2||Math.hypot(B[0]-A[0],B[1]-A[1])<1.9);
    const o=shuffle([P(good),...shuffle(bad).slice(0,2)]),L=['א','ב','ג'],i=o.findIndex(c=>good.includes(c)),q=p=>[24+p[0]*48,24+p[1]*48],l=(a,b,d='')=>`<path d="M${q(a)} L${q(b)}" stroke="${d?'#1f7f55':'#1b2856'}" stroke-width="4" stroke-linecap="round" ${d}/>`;
    const svg=full=>`<svg viewBox="0 0 192 192">${g.map(p=>`<circle cx="${q(p)[0]}" cy="${q(p)[1]}" r="3.5" fill="#55608a"/>`).join('')}${full?l(A,o[i],'data-x')+l(B,o[i],'data-x'):''}${l(A,B)}${[A,B].map(p=>`<circle cx="${q(p)[0]}" cy="${q(p)[1]}" r="6" fill="#1b2856"/>`).join('')}${o.map((p,j)=>`<circle cx="${q(p)[0]}" cy="${q(p)[1]}" r="13" fill="#ffcb2e" stroke="#1b2856" stroke-width="2"/><text x="${q(p)[0]}" y="${q(p)[1]+6}" text-anchor="middle" font-size="17" font-weight="800" fill="#1b2856">${L[j]}</text>`).join('')}</svg>`;
    return choiceQ({key:'gtd'+[A,B,...o],prompt:'לאיזו נקודה נחבר את שני קצות הקו, כדי לקבל <span class="hl">משולש ישר זווית</span>?',visual:`<div class="shape dots">${svg()}</div>`,c3:true,choices:L.map((x,j)=>({label:'נקודה '+x,value:j})),answer:i,
      hints:['מדמיינים את שני הקווים החדשים לכל נקודה. איפה נוצרת פינה של דף?','הזווית הישרה יכולה להיות באחד הקצוות של הקו, או בנקודה החדשה.','אפשר להניח פינת דף אמיתית על המסך ולבדוק.'],explain:`עם נקודה <b>${L[i]}</b> מקבלים משולש ישר זווית:<div class="shape dots">${svg(true)}</div>`});}
  if(sub==='clockH'){/* נוסף במשחק הזה: בחצי השעה גם המחוג הקצר זז, ולכן 3:30 היא זווית חדה */
    const h=P([1,2,3,4,7,8,9,10]),x=Math.abs(180-(h*30+15)),t=x<90?'acute':'obtuse';
    return choiceQ({key:'gkh'+h,prompt:`השעון מראה את השעה ${h}:30. איזו זווית יוצרים <span class="hl">שני המחוגים</span>?`,visual:`<div class="clock">${clockSVG(h*60+30)}</div>`,
      choices:['acute','right','obtuse'].map(k=>({label:'זווית '+ANG[k],value:k})),answer:t,c3:true,
      hints:['זהירות: בחצי השעה המחוג הקצר כבר עבר את השעה, והוא נמצא באמצע הדרך לשעה הבאה.','רבע מהשעון (3 "קפיצות" של שעה) יוצר בדיוק פינה של דף. בין המחוגים יש יותר מזה או פחות?',ANGEX],
      explain:`בשעה ${h}:30 המחוג הארוך על 6, והקצר באמצע הדרך בין ${h} ל-${h+1}. ביניהם יש ${x<90?'פחות':'יותר'} מרבע שעון, ולכן זו <b>זווית ${ANG[t]}</b>.`});}
  if(sub==='name'){const t=P(['acute','right','obtuse','acute','obtuse']),d=randAng(t),rot=R(0,359)*(Math.random()<.5?1:0)||R(0,3)*90,L1=R(70,105),L2=R(55,105);
    return choiceQ({key:'gn'+d+'_'+rot,prompt:'איזו זווית זו?',visual:`<div class="vcol corner-scope"><div class="angbox">${angleSVG(d,rot,L1,L2)}</div>${cornerBtn}</div>`,
      choices:['acute','right','obtuse'].map(k=>({label:'זווית '+ANG[k],value:k})),answer:t,c3:true,
      hints:['נשווה את הזווית לפינה של דף: היא צרה יותר, רחבה יותר, או בדיוק כמוה?','לחצו על הכפתור "פינת דף" – הוא מניח פינת דף על הזווית.',ANGEX],
      explain:`זו <b>זווית ${ANG[t]}</b>. ${ANGEX}`});}
  if(sub==='compare'||sub==='compareH'){const hard=sub==='compareH';let d1,d2;const eqCase=Math.random()<(hard?.15:.2);
    if(eqCase){d1=d2=90}else if(hard){do{d1=R(30,150);d2=d1+P([-1,1])*R(18,28)}while(d2<25||d2>160||!seen(d1,d2,true))}else{do{d1=R(25,160);d2=R(25,160)}while(!seen(d1,d2))}
    const big=d1>d2?1:2;const longArms=(hard||Math.random()<.65)?(big===1?2:1):(big);
    const L=i=>i===longArms?R(90,110):R(45,60);
    const ans=eqCase?'eq':d1>d2?'a':'b';
    const vis=`<div class="vcol corner-scope"><div class="angs"><div class="angbox"><span class="alabel">א</span>${angleSVG(d1,R(0,3)*90+R(-20,20),L(1),L(1),'#d2302c',118)}</div><div class="angbox"><span class="alabel">ב</span>${angleSVG(d2,R(0,3)*90+R(-20,20),L(2),L(2),'#1f7f55',118)}</div></div>${cornerBtn}</div>`;
    return choiceQ({key:'gc'+d1+'_'+d2,prompt:'איזו זווית <span class="hl">גדולה יותר</span>?',visual:vis,
      choices:[{label:'זווית א',value:'a'},{label:'זווית ב',value:'b'},{label:'הן שוות',value:'eq'}],answer:ans,c3:true,
      hints:['גודל הזווית נקבע לפי הפתיחה בין שתי הקרניים – לא לפי האורך שלהן!','דמיינו שהזוויות הן פה של תנין: איזה פה פתוח יותר?','אפשר להשוות כל זווית לפינת דף: מי צרה ממנה ומי רחבה ממנה?'],
      explain:eqCase?'שתי הזוויות הן זוויות ישרות, לכן <b>הן שוות</b> – גם אם הקרניים באורך שונה.':`זווית ${ans==='a'?'א':'ב'} <b>פתוחה יותר</b>, לכן היא גדולה יותר. אורך הקרניים לא משנה!`});}
  if(sub==='pick'){const types=shuffle(['acute','right','obtuse']),target=P(types),labels=['א','ב','ג'];
    const ds=types.map(randAng);
    const vis=`<div class="vcol corner-scope"><div class="angs three">${types.map((t,i)=>`<div class="angbox"><span class="alabel">${labels[i]}</span>${angleSVG(ds[i],R(0,3)*90,R(80,100),R(80,100),['#2b62c9','#c77700','#1f7f55'][i])}</div>`).join('')}</div>${cornerBtn}</div>`;
    return choiceQ({key:'gp'+ds.join('_')+target,prompt:`איזו מהזוויות היא <span class="hl">זווית ${ANG[target]}</span>?`,visual:vis,
      choices:labels.map((l,i)=>({label:'זווית '+l,value:types[i]})),answer:target,c3:true,
      hints:[ANGEX,'לחצו על "פינת דף" ובדקו כל זווית.','נפסול קודם את הזוויות שבטוח לא מתאימות.'],
      explain:`זווית ${labels[types.indexOf(target)]} היא <b>זווית ${ANG[target]}</b>. ${ANGEX}`});}
  if(sub==='draw'){const t=P(['acute','right','obtuse']);const start=t==='acute'?R(120,150):t==='obtuse'?R(30,60):P([R(30,55),R(125,150)]);
    return {type:'draw',key:'gd'+t+start,target:t,start,prompt:`סרטטו <span class="hl">זווית ${ANG[t]}</span>: גררו את העיגול הכחול כדי לסובב את הקרן.`,
      visual:`<div class="vcol corner-scope"><div class="drawbox vcol"><svg id="drawsvg" viewBox="-130 -128 260 146">
        <polygon class="corner" points="0,0 50,0 50,-50 0,-50"/>
        <path id="dArc" fill="#2b62c9" fill-opacity=".22" stroke="#2b62c9" stroke-width="2"/>
        <path id="dSq" d="M18 0 L18 -18 L0 -18" fill="none" stroke="#d2302c" stroke-width="3" opacity="0"/>
        <line x1="0" y1="0" x2="118" y2="0" stroke="#1b2856" stroke-width="7" stroke-linecap="round"/>
        <line id="dArm" x1="0" y1="0" stroke="#2b62c9" stroke-width="7" stroke-linecap="round"/>
        <circle r="7" fill="#1b2856"/>
        <circle id="dRing" class="handle-ring" r="16" fill="#2b62c9"/>
        <circle id="dHandle" r="16" fill="#2b62c9" stroke="#fff" stroke-width="4"/></svg>
        <input type="range" id="drawRange" min="5" max="175" step="1" aria-label="גודל הזווית"></div>${cornerBtn}</div>`,
      hints:[ANGEX,'לחצו על "פינת דף" – היא תופיע ליד הקרן הכהה.',t==='right'?'כשהזווית ישרה בדיוק – יופיע סימן של ריבוע קטן ליד הקודקוד ⌐':'צריך שהקרן הכחולה תהיה רחוקה ברור מפינת הדף – לא קרוב מדי אליה.'],
      explain:`${ANGEX}`};}
  if(sub==='clock'){const h=P([1,2,3,4,5,7,8,9,10,11,3,9]);const deg=Math.min(h,12-h)*30;const t=deg===90?'right':deg<90?'acute':'obtuse';
    let nums='';for(let i=1;i<=12;i++){const [x,y]=pt(42,90-i*30);nums+=`<text x="${x}" y="${y+5}" text-anchor="middle" font-size="13" font-weight="800" fill="#1b2856">${i}</text>`}
    const hp=pt(30,90-h*30);
    const vis=`<div class="clock"><svg viewBox="-62 -62 124 124"><circle r="58" fill="#fff" stroke="#1f7f55" stroke-width="5"/>${nums}
      <line x1="0" y1="0" x2="0" y2="-46" stroke="#2b62c9" stroke-width="5" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="${hp[0]}" y2="${hp[1]}" stroke="#d2302c" stroke-width="7" stroke-linecap="round"/><circle r="5" fill="#1b2856"/></svg></div>`;
    return choiceQ({key:'gk'+h,prompt:`השעון מראה את השעה ${h}:00. איזו זווית יוצרים <span class="hl">שני המחוגים</span>?`,visual:vis,
      choices:['acute','right','obtuse'].map(k=>({label:'זווית '+ANG[k],value:k})),answer:t,c3:true,
      hints:['נסתכל רק על שני המחוגים – הם שתי הקרניים של הזווית, והמרכז הוא הקודקוד.','רבע מהשעון (3 "קפיצות" של שעה) יוצר בדיוק פינה של דף.',ANGEX],
      explain:`בשעה ${h}:00 המחוגים יוצרים <b>זווית ${ANG[t]}</b>. רבע שעון (3 שעות) = זווית ישרה; פחות מזה – חדה; יותר – קהה.`});}
  if(sub==='shape'||sub==='poly'){/* count right / acute / obtuse angles (computed from the drawing) */
    const [nm,pts]=P(POLY),kinds=polyAngles(pts),flip=Math.random()<.5;
    const what=sub==='shape'?(Math.random()<.2?'all':'right'):P(['acute','obtuse']),ans=what==='all'?pts.length:kinds.filter(k=>k===what).length;
    const vis=`<div class="shape"><svg viewBox="0 0 200 160"><g ${flip?'transform="translate(200,0) scale(-1,1)"':''}>
      <polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="#d9f0e2" stroke="#1f7f55" stroke-width="5" stroke-linejoin="round"/>
      ${polyCorners(pts)}
      ${pts.map(p=>`<circle class="cdot" cx="${p[0]}" cy="${p[1]}" r="9"/>`).join('')}</g></svg></div>
      <div class="vnote">אפשר ללחוץ על פינה כדי לסמן שבדקתם אותה</div>`;
    const cnt=k=>kinds.filter(x=>x===k).length,summary=`${cnt('right')} ישרות, ${cnt('acute')} חדות ו-${cnt('obtuse')} קהות`;
    return numQ({key:'gs'+what+pts.join('_')+flip,prompt:what==='all'?`כמה <span class="hl">זוויות</span> יש ל${nm}?`:`כמה <span class="hl">זוויות ${ANGP[what]}</span> יש בצורה?`,
      visual:what==='all'?`<div class="vcol">${vis}</div>`:`<div class="vcol corner-scope">${vis}${cornerBtn}</div>`,answer:ans,
      hints:what==='all'?['כל פינה של הצורה היא זווית – הקודקוד שלה הוא הפינה.','נספור את הפינות, ונסמן כל פינה שספרנו.','במצולע – מספר הזוויות שווה למספר הצלעות!']
        :['נבדוק כל פינה בנפרד – ונסמן אותה כדי לא לספור פעמיים.',ANGEX,what==='right'?'אפשר גם שאין אף זווית ישרה – ואז התשובה היא 0!':'אפשר גם שאין אף זווית כזו – ואז התשובה היא 0!'],
      explain:what==='all'?`ל${nm} יש <b>${ans}</b> זוויות – כמספר הפינות שלו.`:`בצורה הזו יש <b>${ans}</b> זוויות ${ANGP[what]}. (בסך הכל: ${summary})`});}
  if(sub==='isAngle'){/* which drawing is an angle? */
    const L='stroke="#1b2856" stroke-width="6" stroke-linecap="round" fill="none"';
    const F={angle:`<path d="M20 85 L105 85 M20 85 L75 20" ${L}/><circle cx="20" cy="85" r="6" fill="#d2302c"/>`,
      gap:`<path d="M20 85 L105 85 M36 66 L80 18" ${L}/>`,
      curve:`<path d="M20 85 L105 85 M20 85 Q30 30 80 20" ${L}/>`,
      arc:`<path d="M95 25 Q15 20 25 85" ${L}/>`,
      parallel:`<path d="M20 85 L105 85 M20 45 L105 45" ${L}/>`};
    const labels=['א','ב','ג'],items=shuffle(['angle',...shuffle(['gap','curve','arc','parallel']).slice(0,2)]);
    const vis=`<div class="angs three">${items.map((k,i)=>`<div class="angbox"><span class="alabel">${labels[i]}</span><svg viewBox="0 0 125 105"><g transform="rotate(${R(-30,30)} 62 52)">${F[k]}</g></svg></div>`).join('')}</div>`;
    const right=items.indexOf('angle');
    return choiceQ({key:'gia'+items.join(),prompt:'איזה ציור הוא <span class="hl">זווית</span>?',visual:vis,
      choices:labels.map((l,i)=>({label:'ציור '+l,value:i})),answer:right,c3:true,
      hints:['זווית בנויה משני קווים ישרים (שוקיים) שיוצאים מאותה נקודה (קודקוד).','שני הקווים חייבים להיפגש בנקודה – אם יש רווח ביניהם, זו לא זווית.','קו עקום לא יכול להיות שוק של זווית – השוקיים תמיד ישרות!'],
      explain:`ציור ${labels[right]} הוא זווית: שתי שוקיים ישרות שיוצאות מאותו קודקוד.`});}
  if(sub==='name4'){const t=P(['acute','right','obtuse','straight','straight']),d=t==='straight'?180:randAng(t),rot=R(0,3)*90+R(-15,15);
    return choiceQ({key:'gn4'+d+'_'+rot,prompt:'איזו זווית זו?',visual:`<div class="vcol corner-scope"><div class="angbox">${angleSVG(d,rot,R(75,100),R(75,100))}</div>${cornerBtn}</div>`,
      choices:['acute','right','obtuse','straight'].map(k=>({label:'זווית '+ANG[k],value:k})),answer:t,
      hints:['נשווה את הזווית לפינה של דף: צרה יותר, בדיוק כמוה, או רחבה יותר?','זווית <b>שטוחה</b> נראית כמו קו ישר אחד – שתי השוקיים בכיוונים הפוכים.',ANGEX],
      explain:`זו <b>זווית ${ANG[t]}</b>. ${t==='straight'?'השוקיים שלה יוצרות קו ישר אחד.':ANGEX}`});}
  if(sub==='relation'){const O=['acute','right','obtuse','straight'];let i,j;do{i=R(0,3);j=R(0,3)}while(i===j);
    const ans=i>j?'big':'small';
    return choiceQ({key:'grl'+i+j,prompt:`השלימו: <b>זווית ${ANG[O[i]]}</b> היא ______ מ<b>זווית ${ANG[O[j]]}</b>.`,
      choices:[{label:'גדולה יותר',value:'big'},{label:'קטנה יותר',value:'small'}],answer:ans,
      hints:['נסדר את סוגי הזוויות מהקטנה לגדולה: חדה, ישרה, קהה, שטוחה.','זווית ישרה היא כמו פינת דף. חדה – צרה ממנה, קהה – רחבה ממנה.','זווית שטוחה פתוחה עד הסוף – כמו קו ישר.'],
      explain:`הסדר מהקטנה לגדולה: חדה, ישרה, קהה, שטוחה. לכן זווית ${ANG[O[i]]} <b>${ans==='big'?'גדולה':'קטנה'}</b> יותר מזווית ${ANG[O[j]]}.`});}
  if(sub==='extreme'||sub==='extremeH'){const big=Math.random()<.5,labels=['א','ב','ג'],hard=sub==='extremeH',[lo,hi]=hard?P([[25,82],[98,165]]):[25,165];let ds;
    do{ds=[R(lo,hi),R(lo,hi),R(lo,hi)]}while(!seen(ds[0],ds[1],hard)||!seen(ds[1],ds[2],hard)||!seen(ds[0],ds[2],hard));
    const target=ds.indexOf(big?Math.max(...ds):Math.min(...ds)),order=[...ds].sort((a,b)=>a-b);
    const len=d=>{const r=order.indexOf(d);return big?[95,75,50][r]:[50,75,95][r]};/* misleading arm lengths */
    const vis=`<div class="vcol corner-scope"><div class="angs three">${ds.map((d,i)=>`<div class="angbox"><span class="alabel">${labels[i]}</span>${angleSVG(d,R(0,3)*90+R(-20,20),len(d),len(d),['#2b62c9','#c77700','#1f7f55'][i],110)}</div>`).join('')}</div>${cornerBtn}</div>`;
    return choiceQ({key:'gx'+ds.join('_')+big+hard,prompt:`איזו זווית היא <span class="hl">הכי ${big?'גדולה':'קטנה'}</span>?`,visual:vis,
      choices:labels.map((l,i)=>({label:'זווית '+l,value:i})),answer:target,c3:true,
      hints:['גודל הזווית נקבע לפי הפתיחה בין השוקיים – לא לפי האורך שלהן!',`דמיינו פה של תנין: איזה פה פתוח הכי ${big?'הרבה':'מעט'}?`,'אפשר להשוות כל זווית לפינת דף.'],
      explain:`זווית ${labels[target]} ${big?'פתוחה הכי הרבה':'פתוחה הכי מעט'}, לכן היא <b>הכי ${big?'גדולה':'קטנה'}</b>. אורך השוקיים לא משנה!`});}
}
const ANGP={acute:'חדות',right:'ישרות',obtuse:'קהות'};
/* polygons for angle counting – the angle types are computed from the points, not hard-coded */
const POLY=[['ריבוע',[[30,20],[150,20],[150,140],[30,140]]],['מלבן',[[10,40],[190,40],[190,130],[10,130]]],['משולש',[[30,140],[170,140],[30,30]]],
  ['משולש',[[20,140],[180,140],[100,25]]],['משולש',[[10,140],[190,140],[60,80]]],['משולש',[[20,140],[180,140],[60,30]]],['משולש',[[10,30],[180,140],[50,140]]],
  ['מרובע',[[30,140],[185,140],[120,30],[30,30]]],['מרובע',[[15,140],[145,140],[185,40],[55,40]]],['מרובע',[[100,10],[170,80],[100,150],[30,80]]],
  ['מרובע',[[100,30],[190,80],[100,130],[10,80]]],['מרובע',[[30,140],[170,140],[140,40],[30,40]]],['מרובע',[[15,140],[185,140],[140,40],[60,40]]],
  ['מחומש',[[40,145],[160,145],[160,75],[100,15],[40,75]]],['מחומש',[[100,10],[174,64],[146,151],[54,151],[26,64]]],['מחומש',[[30,140],[170,140],[170,70],[110,20],[30,60]]],
  ['מחומש',[[100,150],[174,96],[146,9],[54,9],[26,96]]],['משושה',[[60,20],[140,20],[185,80],[140,140],[60,140],[15,80]]]];
/* a dashed "page corner" square at every vertex, lying along one side and pointing into the shape */
function polyCorners(p,c=40){const n=p.length;return p.map((v,i)=>{const A=p[(i+n-1)%n],B=p[(i+1)%n];
  const L=Math.hypot(B[0]-v[0],B[1]-v[1]),e=[(B[0]-v[0])/L,(B[1]-v[1])/L];let m=[-e[1],e[0]];
  if(m[0]*(A[0]-v[0])+m[1]*(A[1]-v[1])<0)m=[-m[0],-m[1]];
  const q=(a,b)=>`${(v[0]+a*e[0]*c+b*m[0]*c).toFixed(1)},${(v[1]+a*e[1]*c+b*m[1]*c).toFixed(1)}`;
  return `<polygon class="corner" points="${q(0,0)} ${q(1,0)} ${q(1,1)} ${q(0,1)}"/>`}).join('')}
function polyAngles(p){const n=p.length;return p.map((v,i)=>{const A=p[(i+n-1)%n],B=p[(i+1)%n],u=[A[0]-v[0],A[1]-v[1]],w=[B[0]-v[0],B[1]-v[1]];
  const d=Math.acos((u[0]*w[0]+u[1]*w[1])/Math.hypot(...u)/Math.hypot(...w))*180/Math.PI;return Math.abs(d-90)<1?'right':d<90?'acute':'obtuse'})}

/* ================== topics ================== */
const TOPICS=[
 {id:'pv',name:'המבנה העשרוני',sub:'מאות, עשרות ויחידות עד 1,000',gen:genPV,subs:['digit','compose','composeH','value','expand','blocks','compare','compareExp','plusminus','plusminusH','build','wordsAny','valueWhich','between','hundreds','money','regroup','to1000','packs','packs','cards','desc','conv','back','exch','propsE'],hard:['riddle','riddle','exchH','moneyH','props']},
 {id:'add',name:'חיבור וחיסור',sub:'עד 1,000 עם המרה',gen:genAdd,subs:['tabCopy','tabCopy','tabCopy','tabAdd','tabAdd','sumConv','sumConv','after','after','board','line','over','take','colAdd','colSub','colSub','rowAdd','rowSub','tens','miss','pick','check','cmpNoCalc','ineq'],hard:['zeros','zeros','chain','digit','digitH','mobile','range','same','missFirst']},
 {id:'mul',name:'כפל וחילוק',sub:'עד 100 – לוח הכפל',gen:genMul,subs:['prod','prod','div','div','missing','array','tf','which','family','missingDiv','multipleOf','notMultiple','board','board','sticks','chainMul','chainMD','commut'],hard:['bal','bal','chainMD3','chainMD3','cmpExpr','ineqMul','beads']},
 {id:'ops',name:'סדר פעולות חשבון',sub:'סוגריים, כפל וחילוק, חיבור וחיסור',gen:genOps,subs:['mul','mul','mulB','mulB','par','par','left','first','check','cmp','bigPar','bigPar','story'],hard:['two','bigParH','long','long','where','miss','pick']},
 {id:'ang',name:'זוויות',sub:'שיום, השוואה וסרטוט',gen:genAng,subs:['name','name','compare','pick','draw','draw','clock','shape','isAngle','name4','relation','extreme','tri','tri','triPick','triCount'],hard:['order','triDot','triGroup','compareH','poly','extremeH']},
 {id:'time',name:'מדידת זמן',sub:'שעון מחוגים, שעון דיגיטלי וחישובי זמן',gen:genTime,subs:['read','read','readH','which','words','toWords','set','set','h24','units','dur','early','arrive','later','later','end','end'],hard:['spanH','spanH','laterH','endH','durH','start','two','seq','window']},
 {id:'word',name:'שאלות מילוליות',sub:'סיפורים עם מספרים',gen:genWord,subs:[...WP.map((_,i)=>i).filter(i=>i!==12&&i!==13),'h2','op','op','op','fit','fit'],hard:[12,13,...WPH.map((_,i)=>'h'+i).filter(x=>x!=='h2'),'parts','parts','parts']},
];
/* ================== המשחק ================== */
/* הסיווג של המשחק, במקום זה של gimel-math-t2 (subs ו-hard ב-TOPICS למעלה לא בשימוש כאן).
   ב-0.38 הושוו שתי החלוקות, ונבחרה לכל סוג הרמה המתאימה יותר.
   subs = התקפה רגילה: קל עד בינוני, צעד אחד. hard = מכת על: בינוני פלוס עד קשה, כמה צעדים או מחשבה הפוכה.
   סוג שמתאים לשתי הרמות מופיע בשתיהן, ו-FIT בוחר לפי המספרים: [תנאי להתקפה רגילה, תנאי למכת על] */
const LEVELS={
 pv:{subs:['digit','compose','composeH','value','valueWhich','expand','blocks','compare','compareExp','plusminus','plusminusH','build','wordsAny','between','hundreds','money','to1000','packs','cards','propsE','back','exch'],
  hard:['riddle','riddle','exchH','moneyH','props','regroup','packs','desc','conv','to1000','build']},
 add:{subs:['tabCopy','tabCopy','tabAdd','tabAdd','sumConv','after','board','line','take','over','colAdd','colSub','colSub','rowAdd','rowSub','tens','miss','pick','check','cmpNoCalc'],
  hard:['tabCopy','colAdd','colSub','rowSub','board','miss','missFirst','same','range','digit','digitH','zeros','zeros','chain','mobile','ineq']},
 mul:{subs:['prod','prod','div','div','missing','missingDiv','array','tf','which','family','multipleOf','notMultiple','board','chainMul','chainMD','commut'],
  hard:['chainMul','chainMD3','chainMD3','bal','bal','cmpExpr','ineqMul','beads','sticks']},
 ops:{subs:['mul','mul','mulB','mulB','par','par','left','first','check','bigPar','story'],
  hard:['two','cmp','pick','bigParH','long','long','where','miss']},
 ang:{subs:['name','name','compare','pick','draw','draw','clock','shape','isAngle','name4','relation','extreme','tri','triPick','triCount'],
  hard:['compareH','extremeH','order','poly','poly','clockH','triGroup','triDot']},
 time:{subs:['read','read','readH','which','words','toWords','set','set','h24','units','dur','digi','digi','early','arrive','later','end','end'],
  hard:['durH','digiH','digiH','window','start','two','seq','arrive','endH','laterH']},
 word:{subs:[0,1,2,3,4,5,6,7,8,9,10,11,14,15,16,17,18,19,20,21,22,23,24,'h2','op','op','fit','fit'],
  hard:[5,12,13,24,'h0','h1','h3','h4','h5','h6','h7','h8','h9','h10','parts','parts']},
};
/* n = המספרים שבמפתח השאלה. one/more = המרה אחת / שתי המרות */
const conv=(q,n)=>/[−-]/.test(q.key)?borrows(n[0],n[1]):carries(n[0],n[1]),C2=[(q,n)=>conv(q,n)===1,(q,n)=>conv(q,n)>1];
const add1=[(q,n)=>carries(n[0],n[1])===1,(q,n)=>carries(n[0],n[1])>1],sub1=[(q,n)=>borrows(n[0],n[1])===1,(q,n)=>borrows(n[0],n[1])>1];
const askTens=q=>/^pto/.test(q.key)&&q.answer%100>0,has0=q=>q.key.includes('0');
const tenFirst=n=>n.includes(2)&&n.includes(5);/* 2 × 5 = 10, ומשם קל */
const FIT={
 pv:{packs:[(q,n)=>n[1]<10,(q,n)=>n[1]>=10],to1000:[q=>!askTens(q),askTens],build:[q=>!has0(q),has0]},
 add:{tabCopy:C2,tabAdd:C2,colAdd:C2,rowAdd:C2,colSub:C2,rowSub:C2,pick:C2,check:C2,miss:[(q,[a,c])=>borrows(c,a)===1,(q,[a,c])=>borrows(c,a)>1],board:[q=>q.key.includes('false'),q=>q.key.includes('true')]},
 mul:{chainMul:[(q,n)=>q.answer<=40||tenFirst(n),(q,n)=>q.answer>40&&!tenFirst(n)]},
 ang:{poly:[,q=>q.answer>0]},
 time:{digi:[(q,[s,e])=>s%5===0&&e%5===0||Math.floor(s/60)===Math.floor(e/60)],arrive:[(q,[t,a])=>Math.abs(t-a)<=20&&a%5===0,(q,[t,a])=>Math.abs(t-a)>20||a%5>0],
  endH:[,(q,[s,d])=>s%60+d%60>60],start:[,(q,[e,d])=>e%60<d%60]},
 word:{0:add1,8:add1,16:add1,23:add1,24:add1,1:sub1,5:sub1,9:sub1,20:sub1},
};
const fits=(q,topic,hard,sub)=>{const f=FIT[topic]?.[sub]?.[hard?1:0];return !f||f(q,(q.key.match(/\d+/g)||[]).map(Number))};
const T_=Object.fromEntries(TOPICS.map(t=>[t.id,{name:t.name,sub:t.sub,gen:t.gen,...LEVELS[t.id]}]));
const bags={},recent={};
/* שאלה אחת. בלי sub: עוברים על כל הסוגים לפי הסדר של שקית מעורבבת, ולא חוזרים על 40 השאלות האחרונות בנושא */
function make(topic,hard,sub){const t=T_[topic],bk=topic+(hard?'!':''),old=recent[topic]=recent[topic]||[];let q;
  if(sub===undefined){if(!bags[bk]||!bags[bk].length)bags[bk]=shuffle(hard?t.hard:t.subs);sub=bags[bk].pop()}
  for(let i=0;i<800;i++){const x=t.gen(sub);if(!x||!fits(x,topic,hard,sub))continue;q=x;if(!old.includes(x.key)||i>200)break}
  old.push(q.key);if(old.length>40)old.shift();
  q.topic=topic;q.sub=sub;q.hard=!!hard;return q}
/* fill-in table: which digit belongs in every square ("row,column") */
const tblWant=q=>q.want||Object.fromEntries([q.a,q.b,q.answer].flatMap((n,r)=>r<2&&!q.copy?[]:[...String(n).padStart(3,' ')].map((d,c)=>[r+','+c,d.trim()])));
/* a 0 in a square that should stay empty (078) is fine too */
const tblBad=(q,v)=>Object.entries(tblWant(q)).filter(([k,d])=>(v[k]||'')!==d&&!(d===''&&v[k]==='0')).map(([k])=>k);
/* v = מספר, ערך של אפשרות, דקות (שעון), מעלות (סרטוט) או {משבצת: ספרה} (טבלה) */
function isRight(q,v){
  if(q.type==='draw'){const t=v===90?'right':v<88?'acute':'obtuse';return v>=1&&t===q.target&&!(q.target==='acute'&&v>82)&&!(q.target==='obtuse'&&(v<98||v>176))}
  if(q.type==='table')return !tblBad(q,v).length;
  return q.ok?q.ok(v):v===q.answer}
/* מה מראים אחרי שהניסיונות נגמרו */
function answerText(q){const is=x=>`התשובה הנכונה: <b>${x}</b>`;
  if(q.ansTxt)return q.ansTxt;
  if(q.type==='choice')return is(q.choices.find(c=>c.value===q.answer).label);
  if(q.type==='clock')return `כך נראית השעה ${show12(q.answer)}:<div class="clock">${clockSVG(q.answer)}</div>`;
  if(q.type==='draw')return `היה צריך לסרטט <b>זווית ${ANG[q.target]}</b>.`;
  return is(q.time?T(q.at):fmt(q.answer))}
return {TOPICS:T_,make,isRight,answerText,tblWant,tblBad,pt,R,pick:P,shuffle};
})();
if (typeof module !== 'undefined') module.exports = MathQ;
