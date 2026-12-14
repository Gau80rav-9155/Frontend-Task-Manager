const STORAGE_KEY = "taskflow_tasks_v1";
const $ = (id) => document.getElementById(id);
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || [
  {id: crypto.randomUUID(), title:"Prepare Java project documentation", description:"Write the project overview and explain the main classes.", priority:"High", due:"", completed:false},
  {id: crypto.randomUUID(), title:"Practice SQL queries", description:"Revise joins, grouping and aggregate functions.", priority:"Medium", due:"", completed:false},
  {id: crypto.randomUUID(), title:"Update GitHub repository", description:"Add a clear README and project screenshots.", priority:"Low", due:"", completed:true}
];
let currentFilter = "all";
let editingId = null;

$("today").textContent = new Intl.DateTimeFormat("en-IN",{weekday:"short",day:"numeric",month:"short"}).format(new Date());
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(tasks));render();}
function safe(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){
  const total=tasks.length, done=tasks.filter(t=>t.completed).length, active=total-done;
  $("allCount").textContent=total; $("activeCount").textContent=active; $("completedCount").textContent=done;
  $("totalStat").textContent=total; $("progressStat").textContent=active; $("doneStat").textContent=done;
  const q=$("searchInput").value.trim().toLowerCase();
  const visible=tasks.filter(t=>(currentFilter==="all"||(currentFilter==="active"&&!t.completed)||(currentFilter==="completed"&&t.completed)) && (t.title+" "+t.description).toLowerCase().includes(q));
  $("taskList").innerHTML=visible.length?visible.map(t=>`
    <article class="task-card ${t.completed?"completed":""}">
      <input class="task-check" type="checkbox" aria-label="Mark ${safe(t.title)} completed" data-action="toggle" data-id="${t.id}" ${t.completed?"checked":""}>
      <div class="task-main"><p class="task-title">${safe(t.title)}</p><p class="task-description">${safe(t.description||"No description added.")}</p>
        <div class="task-meta"><span class="pill ${t.priority.toLowerCase()}">${safe(t.priority)} priority</span>${t.due?`<span class="due">Due ${safe(t.due)}</span>`:""}</div>
      </div>
      <div class="task-actions"><button class="icon-btn" data-action="edit" data-id="${t.id}" aria-label="Edit task">✎</button><button class="icon-btn" data-action="delete" data-id="${t.id}" aria-label="Delete task">×</button></div>
    </article>`).join(""):`<div class="empty"><strong>${q?"No matching tasks":"You're all caught up!"}</strong>${q?"Try another search term.":"Add a task to get started with your day."}</div>`;
  document.querySelectorAll("[data-filter]").forEach(b=>b.classList.toggle("active",b.dataset.filter===currentFilter));
}
function openDialog(task=null){
  editingId=task?.id||null;
  $("dialogTitle").textContent=task?"Edit task":"Create a task";
  $("taskTitle").value=task?.title||""; $("taskDescription").value=task?.description||"";
  $("taskPriority").value=task?.priority||"Medium"; $("taskDue").value=task?.due||"";
  $("taskDialog").showModal(); $("taskTitle").focus();
}
function closeDialog(){$("taskDialog").close();editingId=null;}
$("openAdd").addEventListener("click",()=>openDialog());
$("closeDialog").addEventListener("click",closeDialog);
$("cancelDialog").addEventListener("click",closeDialog);
$("taskForm").addEventListener("submit",e=>{
  e.preventDefault();
  const title=$("taskTitle").value.trim(); if(!title)return;
  const data={title,description:$("taskDescription").value.trim(),priority:$("taskPriority").value,due:$("taskDue").value};
  if(editingId){tasks=tasks.map(t=>t.id===editingId?{...t,...data}:t);}
  else tasks.unshift({id:crypto.randomUUID(),...data,completed:false});
  closeDialog();save();
});
$("taskList").addEventListener("click",e=>{
  const control=e.target.closest("[data-action]"); if(!control)return;
  const {action,id}=control.dataset, task=tasks.find(t=>t.id===id); if(!task)return;
  if(action==="toggle"){task.completed=control.checked;save();}
  if(action==="edit")openDialog(task);
  if(action==="delete"&&confirm("Delete this task?")){tasks=tasks.filter(t=>t.id!==id);save();}
});
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{currentFilter=b.dataset.filter;render();}));
$("searchInput").addEventListener("input",render);
render();
