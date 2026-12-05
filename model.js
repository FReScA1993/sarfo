/* SARFO - private, local-only finance model */
(function(root){
const clone=x=>JSON.parse(JSON.stringify(x));
const month=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
const day=(d=new Date())=>`${month(d)}-${String(d.getDate()).padStart(2,'0')}`;
const shift=(m,n)=>{const [y,k]=m.split('-').map(Number);return month(new Date(y,k-1+n,1));};
const blank=()=>({version:1,months:{},rules:{},settings:{theme:'dark',hide:false,carry:false}});
const money=n=>Math.round((Number(n)||0)*100)/100;
const clean=r=>{const x=clone(r);x.paid=false;delete x.paidOn;return x;};
const uid=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;
function active(s,id,m){const rules=s.rules[id]||[];const a=rules.filter(r=>r.from<=m).sort((a,b)=>a.from.localeCompare(b.from)).at(-1);return a?.item?clone(a.item):null;}
function rule(s,id,m,item){const a=s.rules[id]||[];s.rules[id]=a.filter(x=>x.from<m);s.rules[id].push({from:m,item:item?clean(item):null});}
function countPaid(s,id,m){return Object.entries(s.months).filter(([k])=>k<m).reduce((n,[,v])=>n+(v.items.some(r=>r.id===id&&r.paid)?1:0),0);}
function scheduled(r,m){return !r.installments||!r.installmentStart||(m>=r.installmentStart&&m<shift(r.installmentStart,r.installments));}
function ensure(s,m){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m))throw Error('Invalid month');if(s.months[m])return s.months[m];let items=Object.keys(s.rules).map(id=>active(s,id,m)).filter(Boolean).filter(r=>scheduled(r,m)).map(clean);items=items.filter(r=>!r.parent||items.some(p=>p.id===r.parent&&p.type==='group'));return s.months[m]={items,savings:0,opening:0,carry:!!s.settings.carry};}
function fill(s,m){const keys=Object.keys(s.months).sort();if(keys.length&&keys[0]<m){let k=keys[0];for(let i=0;k<m&&i<1200;i++){k=shift(k,1);ensure(s,k);}}return ensure(s,m);}
function totals(s,m,seen=new Set()){const b=ensure(s,m);let opening=money(b.opening);if(b.carry&&!seen.has(m)){seen.add(m);const prev=shift(m,-1);if(s.months[prev])opening=money(opening+totals(s,prev,seen).cash);}
let income=0,received=0,budget=0,actual=0,paid=0,done=0,count=0;for(const r of b.items){const a=money(r.amount);if(r.type==='income'){income+=a;if(r.paid)received+=a;continue;}if(r.type==='group'){const kids=b.items.filter(k=>k.parent===r.id);const sum=kids.reduce((n,k)=>n+money(k.amount),0);budget+=r.fixed?a:sum;if(!kids.length&&r.fixed){actual+=a;count++;if(r.paid){paid+=a;done++;}}continue;}if(!r.parent)budget+=a;actual+=a;count++;if(r.paid){paid+=a;done++;}}
const savings=money(b.savings);return Object.fromEntries(Object.entries({opening,income,received,budget,actual,paid,savings,done,count,pending:actual-paid,cashAfterBills:opening+received-actual-savings,expected:opening+income-budget-savings,forecast:opening+income-actual-savings,cash:opening+received-paid-savings}).map(([k,v])=>[k,money(v)]));}
function upsert(s,m,row,scope='future'){const b=ensure(s,m);const at=b.items.findIndex(r=>r.id===row.id);const old=at<0?null:b.items[at];const r={...row,amount:money(row.amount),paid:!!row.paid};if(at<0)b.items.push(r);else b.items[at]=r;
if(scope==='future'){const from=shift(m,1);if(r.repeat&&r.parent){const p=b.items.find(x=>x.id===r.parent);if(p&&!p.repeat){p.repeat=true;upsert(s,m,p,'future');}}rule(s,r.id,from,r.repeat?r:null);for(const [k,v] of Object.entries(s.months)){if(k<=m)continue;const i=v.items.findIndex(x=>x.id===r.id);if(i>=0&&v.items[i].paid)continue;if(!r.repeat||!scheduled(r,k)){if(i>=0)v.items.splice(i,1);}else{const n=clean(r);if(i>=0)v.items[i]=n;else v.items.push(n);}}if(r.type==='group'&&!r.repeat&&old?.repeat!==false){for(const child of b.items.filter(x=>x.parent===r.id))upsert(s,m,{...child,repeat:false},'future');}if(r.type==='group'&&!r.repeat){for(const [k,v] of Object.entries(s.months))if(k>m)v.items=v.items.filter(x=>x.parent!==r.id||v.items.some(p=>p.id===r.id));}}
return r;}
function remove(s,m,id,scope='future'){const b=ensure(s,m);const ids=[id,...b.items.filter(r=>r.parent===id).map(r=>r.id)];b.items=b.items.filter(r=>!ids.includes(r.id));if(scope==='future'){for(const i of ids)rule(s,i,shift(m,1),null);for(const [k,v] of Object.entries(s.months))if(k>m)v.items=v.items.filter(r=>!ids.includes(r.id));}}
function toggle(s,m,id,value){const b=ensure(s,m);const r=b.items.find(x=>x.id===id);if(!r)return;const kids=b.items.filter(x=>x.parent===id);for(const x of kids.length?kids:[r]){x.paid=!!value;if(value)x.paidOn=day();else delete x.paidOn;}if(kids.length)r.paid=!!value;if(r.parent){const p=b.items.find(x=>x.id===r.parent);if(p)p.paid=b.items.filter(x=>x.parent===p.id).every(x=>x.paid);}}
function valid(s){if(!s||s.version!==1||!s.months||!s.rules||!s.settings||Array.isArray(s.months)||Array.isArray(s.rules))return false;const vr=r=>r&&typeof r.id==='string'&&typeof r.ar==='string'&&typeof r.en==='string'&&['group','expense','income'].includes(r.type)&&Number.isFinite(r.amount)&&r.amount>=0;return Object.entries(s.months).every(([k,v])=>/^\d{4}-(0[1-9]|1[0-2])$/.test(k)&&v&&Array.isArray(v.items)&&v.items.every(vr)&&new Set(v.items.map(r=>r.id)).size===v.items.length&&Number.isFinite(v.savings)&&Number.isFinite(v.opening))&&Object.values(s.rules).every(a=>Array.isArray(a)&&a.every(r=>r&&/^\d{4}-(0[1-9]|1[0-2])$/.test(r.from)&&(r.item===null||vr(r.item))));}
root.MoneyModel={clone,month,day,shift,blank,money,uid,active,rule,ensure,fill,totals,upsert,remove,toggle,valid,countPaid,clean,scheduled};if(typeof module!=='undefined')module.exports=root.MoneyModel;
})(globalThis);

