const KEY = "nezno_cleaning_requests";
const $ = (id) => document.getElementById(id);
const loginPanel = $("loginPanel"), dashboard = $("dashboard");
const isLoggedIn = () => sessionStorage.getItem("nezno_admin") === "yes";
function showDashboard() { loginPanel.hidden = true; dashboard.hidden = false; render(); }
if (isLoggedIn()) showDashboard();
$("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  if ($("login").value.trim() === "admin" && $("password").value === "clean123") {
    sessionStorage.setItem("nezno_admin", "yes"); $("loginError").textContent = ""; showDashboard();
  } else $("loginError").textContent = "Неверный логин или пароль.";
});
$("logout").addEventListener("click", () => { sessionStorage.removeItem("nezno_admin"); dashboard.hidden = true; loginPanel.hidden = false; $("password").value = ""; });
function getRequests(){ try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return []} }
function saveRequests(items){localStorage.setItem(KEY,JSON.stringify(items))}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
  const all=getRequests(), query=$("searchInput").value.toLowerCase(), filter=$("statusFilter").value;
  $("totalCount").textContent=all.length; $("newCount").textContent=all.filter(x=>x.status==="Новая").length; $("workCount").textContent=all.filter(x=>x.status==="В работе").length;
  const items=all.filter(x=>(filter==="Все"||x.status===filter)&&(`${x.name} ${x.phone}`.toLowerCase().includes(query)));
  if(!items.length){$("requestsList").innerHTML='<div class="empty">Пока нет заявок по выбранным условиям.</div>';return}
  $("requestsList").innerHTML=items.map(x=>{
    const statusClass=x.status==="В работе"?"work":x.status==="Завершена"?"done":"";
    const date=new Date(x.createdAt).toLocaleString("ru-RU");
    return `<article class="request-card"><div class="request-main"><h3>${esc(x.name)} <span class="status-pill ${statusClass}">${esc(x.status)}</span></h3><div class="request-meta">☎ ${esc(x.phone)} &nbsp;·&nbsp; ${esc(x.service)}<br>Дата: ${esc(date)}</div>${x.comment?`<div class="request-comment">${esc(x.comment)}</div>`:""}</div><div class="request-actions"><select aria-label="Статус заявки" data-status="${esc(x.id)}"><option ${x.status==="Новая"?"selected":""}>Новая</option><option ${x.status==="В работе"?"selected":""}>В работе</option><option ${x.status==="Завершена"?"selected":""}>Завершена</option></select><button class="delete-btn" data-delete="${esc(x.id)}">Удалить</button></div></article>`;
  }).join("");
  document.querySelectorAll("[data-status]").forEach(el=>el.addEventListener("change",()=>{const a=getRequests();const item=a.find(x=>x.id===el.dataset.status);if(item)item.status=el.value;saveRequests(a);render()}));
  document.querySelectorAll("[data-delete]").forEach(el=>el.addEventListener("click",()=>{if(confirm("Удалить эту заявку?")){saveRequests(getRequests().filter(x=>x.id!==el.dataset.delete));render()}}));
}
$("searchInput").addEventListener("input",render); $("statusFilter").addEventListener("change",render);
$("exportBtn").addEventListener("click",()=>{
  const rows=[["Имя","Телефон","Услуга","Комментарий","Дата","Статус"],...getRequests().map(x=>[x.name,x.phone,x.service,x.comment,new Date(x.createdAt).toLocaleString("ru-RU"),x.status])];
  const csv="\uFEFF"+rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(";")).join("\n");
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="zayavki-nezno.csv";a.click();URL.revokeObjectURL(url);
});
