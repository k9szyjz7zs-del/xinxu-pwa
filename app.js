const KEY = "xinxu.checkins.v1";
const $ = id => document.getElementById(id);
const today = new Date();
const dateKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
const fmtDate = iso => new Date(`${iso}T12:00:00`).toLocaleDateString("zh-CN",{month:"long",day:"numeric",weekday:"long"});
let photoURL = null;
function load(){try{const v=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(v)?v:[]}catch{return []}}
function save(items){localStorage.setItem(KEY,JSON.stringify(items))}
function todayEntry(){return load().find(x=>x.date===dateKey(today))}
function render(){const entry=todayEntry();$("todayLabel").textContent=today.toLocaleDateString("zh-CN",{year:"numeric",month:"long",day:"numeric",weekday:"long"});$("scorePreview").textContent=entry?.anxiety??"—";$("heroNote").textContent=entry?"今日记录已保存，可以随时更新":"你的感受由你自己定义";$("startButton").textContent=entry?"更新今日记录":"开始今日记录";renderChart();renderHistory()}
function renderChart(){const records=load(), host=$("chart");host.innerHTML="";for(let offset=6;offset>=0;offset--){const d=new Date();d.setDate(d.getDate()-offset);const k=dateKey(d), e=records.find(x=>x.date===k);const col=document.createElement("div");col.className="bar-column";const bar=document.createElement("div");bar.className=`bar ${offset===0?"today":""}`;bar.style.height=e?`${Math.max(8,e.anxiety*9+4)}px`:"3px";if(e){const val=document.createElement("span");val.className="bar-value";val.textContent=e.anxiety;bar.append(val)}const day=document.createElement("span");day.className="bar-day";day.textContent=offset===0?"今天":d.toLocaleDateString("zh-CN",{weekday:"short"});col.append(bar,day);host.append(col)}}
function openCheckin(){const e=todayEntry();$("anxiety").value=e?.anxiety??4;$("anxietyOut").value=e?.anxiety??4;for(const id of ["darkness","puffiness","redness","fatigue","sleep"])$(id).value=e?.[id]??"";clearPhoto();$("checkinDialog").showModal()}
function clearPhoto(){photoURL&&URL.revokeObjectURL(photoURL);photoURL=null;$("photo").value="";$("photoPreview").hidden=true;$("photoPreview").removeAttribute("src");$("photoTitle").textContent="拍一张今日自拍";$("photoSubtitle").textContent="照片只用于本次观察，不会保存或上传"}
function renderHistory(){const list=$("historyList"),records=load().sort((a,b)=>b.date.localeCompare(a.date));list.innerHTML=records.length?"":"<p class='muted'>还没有记录。保存一次每日状态后会显示在这里。</p>";for(const e of records){const item=document.createElement("div");item.className="history-item";const left=document.createElement("div");const date=document.createElement("div");date.className="history-date";date.textContent=fmtDate(e.date);const parts=[];if(e.darkness!=="")parts.push(`眼下暗沉 ${e.darkness}/3`);if(e.puffiness!=="")parts.push(`浮肿 ${e.puffiness}/3`);if(e.redness!=="")parts.push(`发红 ${e.redness}/3`);if(e.fatigue!=="")parts.push(`疲劳 ${e.fatigue}/10`);if(e.sleep!=="")parts.push(`睡眠 ${e.sleep} 小时`);const meta=document.createElement("div");meta.className="history-meta";meta.textContent=parts.join(" · ")||"仅记录焦虑自评";left.append(date,meta);const score=document.createElement("div");score.className="history-score";score.textContent=`${e.anxiety}/10`;item.append(left,score);list.append(item)}}
function exportData(){const blob=new Blob([JSON.stringify(load(),null,2)],{type:"application/json"});const link=document.createElement("a");link.href=URL.createObjectURL(blob);link.download=`xinxu-records-${dateKey(new Date())}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);toast("记录已导出")}
function toast(text){const t=$("toast");t.textContent=text;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
$("startButton").addEventListener("click",openCheckin);
$("anxiety").addEventListener("input",e=>$("anxietyOut").value=e.target.value);
$("photo").addEventListener("change",e=>{const file=e.target.files?.[0];if(!file)return;clearPhoto();photoURL=URL.createObjectURL(file);$("photoPreview").src=photoURL;$("photoPreview").hidden=false;$("photoTitle").textContent="今日自拍已就绪";$("photoSubtitle").textContent="仅在此表单预览；关闭或保存后照片会丢弃"});
$("checkinForm").addEventListener("submit",e=>{if(e.submitter?.value!=="save")return;e.preventDefault();const records=load();const entry={date:dateKey(today),anxiety:Number($("anxiety").value),darkness:$("darkness").value,puffiness:$("puffiness").value,redness:$("redness").value,fatigue:$("fatigue").value,sleep:$("sleep").value};save([entry,...records.filter(x=>x.date!==entry.date)]);clearPhoto();$("checkinDialog").close();render();toast("今日记录已保存在本机")});
$("checkinDialog").addEventListener("close",clearPhoto);
$("historyTab").addEventListener("click",()=>$("historyDialog").showModal());$("homeTab").addEventListener("click",()=>$("historyDialog").close());$("closeHistory").addEventListener("click",()=>$("historyDialog").close());
$("settingsButton").addEventListener("click",()=>$("settingsDialog").showModal());$("closeSettings").addEventListener("click",()=>$("settingsDialog").close());
$("exportButton").addEventListener("click",exportData);$("exportSettings").addEventListener("click",exportData);
function clearAll(){if(!confirm("删除保存在本机的全部心绪记录？此操作无法撤销。"))return;localStorage.removeItem(KEY);render();$("historyDialog").close();$("settingsDialog").close();toast("本机记录已删除")}
$("clearButton").addEventListener("click",clearAll);$("clearSettings").addEventListener("click",clearAll);
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
render();
