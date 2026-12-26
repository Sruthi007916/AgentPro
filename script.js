const STORAGE_KEY = "agentpro_data_v1";
const $ = (s) => document.querySelector(s);
const today = new Date().toISOString().slice(0,10);
const money = (n) => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(n)||0);
const safe = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const initials = (name) => String(name||"A").split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase();
const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,6)}`;

function seedData(){
  const agents = [
    {id:"a1",code:"AG-2026-001",name:"Rajesh Kumar",email:"rajesh@insurance.demo",phone:"+91 9876543210",city:"Chennai",join:"2026-01-15",status:"Active",level:"Gold",supervisor:"Priya Sharma",target:150000,policies:18,revenue:128000},
    {id:"a2",code:"AG-2026-002",name:"Sarah Johnson",email:"sarah@insurance.demo",phone:"+91 9876543211",city:"Coimbatore",join:"2026-03-20",status:"Active",level:"Platinum",supervisor:"Priya Sharma",target:180000,policies:25,revenue:195000},
    {id:"a3",code:"AG-2026-003",name:"Arun Prakash",email:"arun@insurance.demo",phone:"+91 9876543212",city:"Trichy",join:"2026-04-10",status:"In Training",level:"Rising Star",supervisor:"Karthik Raj",target:100000,policies:8,revenue:62000},
    {id:"a4",code:"AG-2026-004",name:"Meena Devi",email:"meena@insurance.demo",phone:"+91 9876543213",city:"Madurai",join:"2026-02-05",status:"Active",level:"Silver",supervisor:"Priya Sharma",target:120000,policies:14,revenue:92000},
    {id:"a5",code:"AG-2026-005",name:"David Raj",email:"david@insurance.demo",phone:"+91 9876543214",city:"Salem",join:"2026-05-18",status:"On Leave",level:"Bronze",supervisor:"Karthik Raj",target:90000,policies:5,revenue:31000}
  ];
  return {
    agents,
    commissions:[
      {id:"c1",agentId:"a1",policy:"POL-1001",type:"First Year",premium:25000,rate:10,amount:2500,date:"2026-06-01",status:"Paid"},
      {id:"c2",agentId:"a2",policy:"POL-1002",type:"First Year",premium:40000,rate:12,amount:4800,date:"2026-06-05",status:"Paid"},
      {id:"c3",agentId:"a4",policy:"POL-1003",type:"Renewal",premium:18000,rate:5,amount:900,date:"2026-06-10",status:"Pending"},
      {id:"c4",agentId:"a1",policy:"POL-1004",type:"Bonus",premium:10000,rate:8,amount:800,date:"2026-06-12",status:"Pending"}
    ],
    trainings:[
      {id:"t1",agentId:"a1",name:"Insurance Fundamentals",date:"2026-05-20",score:92,status:"Completed"},
      {id:"t2",agentId:"a3",name:"Product Knowledge Level 1",date:"2026-06-25",score:0,status:"In Progress"},
      {id:"t3",agentId:"a2",name:"Customer Relationship Skills",date:"2026-04-18",score:88,status:"Completed"}
    ],
    incentives:[
      {id:"i1",agentId:"a2",name:"Quarterly Sales Champion",amount:5000,date:"2026-06-15",status:"Paid"},
      {id:"i2",agentId:"a1",name:"Customer Excellence Award",amount:2500,date:"2026-06-18",status:"Approved"}
    ],
    dark:false
  };
}
function loadData(){
  try{const raw=localStorage.getItem(STORAGE_KEY);if(raw){const parsed=JSON.parse(raw);return {...seedData(),...parsed};}}catch(e){console.warn("Stored data could not be read; loading sample data.",e);}
  return seedData();
}
let data=loadData();
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(data));}
function agentName(id){return data.agents.find(a=>a.id===id)?.name||"Unknown agent";}
function badge(status){return `<span class="status ${safe(status).replace(/\s/g,"\\ ")}">${safe(status)}</span>`;}
function showToast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.classList.remove("show"),2500);}
function emptyRow(cols,message="No records found"){return `<tr><td colspan="${cols}" style="text-align:center;color:var(--muted);padding:25px">${message}</td></tr>`;}
function calcAchievement(a){return a.target>0?Math.round((a.revenue/a.target)*100):0;}
function fillAgentSelect(select){$(select).innerHTML=data.agents.map(a=>`<option value="${safe(a.id)}">${safe(a.name)} (${safe(a.code)})</option>`).join("");}

function renderDashboard(){
  const active=data.agents.filter(a=>a.status==="Active").length;
  const paid=data.commissions.filter(c=>c.status==="Paid").reduce((s,c)=>s+c.amount,0);
  const avg=data.agents.length?Math.round(data.agents.reduce((s,a)=>s+calcAchievement(a),0)/data.agents.length):0;
  $("#statAgents").textContent=data.agents.length;$("#statActive").textContent=`${active} active agents`;$("#statActiveCount").textContent=active;
  $("#statPaid").textContent=money(paid);$("#statAchievement").textContent=`${avg}%`;
  const top=[...data.agents].sort((a,b)=>calcAchievement(b)-calcAchievement(a)).slice(0,4);
  $("#dashboardLeaderboard").innerHTML=top.map((a,i)=>`<div class="leader-row"><span class="rank">${i+1}</span><div class="agent-mini"><span class="avatar">${initials(a.name)}</span><span><strong>${safe(a.name)}</strong><small>${safe(a.level)} · ${safe(a.city)}</small></span></div><span class="achievement">${calcAchievement(a)}%</span></div>`).join("")||"<p class='muted'>No agents yet.</p>";
  const total=data.commissions.reduce((s,c)=>s+c.amount,0),paidTotal=data.commissions.filter(c=>c.status==="Paid").reduce((s,c)=>s+c.amount,0),pending=total-paidTotal;
  $("#commissionOverview").innerHTML=[["Paid",paidTotal,total],["Pending",pending,total]].map(([label,value,all])=>`<div class="overview-item"><span>${label}</span><strong>${money(value)}</strong><div class="progress"><span style="width:${all?Math.round(value/all*100):0}%"></span></div></div>`).join("");
  $("#recentAgents").innerHTML=[...data.agents].slice(-5).reverse().map(a=>`<tr><td><div class="person-cell"><span class="avatar">${initials(a.name)}</span><span><strong>${safe(a.name)}</strong><small>${safe(a.email)}</small></span></div></td><td>${safe(a.code)}</td><td>${safe(a.city)}</td><td>${badge(a.status)}</td><td><span class="level">${safe(a.level)}</span></td></tr>`).join("")||emptyRow(5);
}
function renderAgents(){
  const q=$("#agentSearch").value.toLowerCase(),status=$("#agentStatus").value,city=$("#agentLocation").value;
  const locations=[...new Set(data.agents.map(a=>a.city))].sort(),loc=$("#agentLocation");
  const old=loc.value;loc.innerHTML='<option value="">All locations</option>'+locations.map(x=>`<option>${safe(x)}</option>`).join("");loc.value=locations.includes(old)?old:"";
  const rows=data.agents.filter(a=>(!q||[a.name,a.code,a.email].some(v=>v.toLowerCase().includes(q)))&&(!status||a.status===status)&&(!city||a.city===city));
  $("#agentsTable").innerHTML=rows.map(a=>`<tr><td><div class="person-cell"><span class="avatar">${initials(a.name)}</span><span><strong>${safe(a.name)}</strong><small>${safe(a.email)}</small></span></div></td><td>${safe(a.code)}</td><td>${safe(a.join)}</td><td>${safe(a.city)}</td><td>${badge(a.status)}</td><td><span class="level">${safe(a.level)}</span> ${calcAchievement(a)}%</td><td><button class="action-btn" data-edit-agent="${safe(a.id)}">Edit</button><button class="action-btn danger" data-delete-agent="${safe(a.id)}">Delete</button></td></tr>`).join("")||emptyRow(7);
}
function renderCommissions(){
  const q=$("#commissionSearch").value.toLowerCase(),status=$("#commissionStatus").value;
  const rows=data.commissions.filter(c=>(!q||agentName(c.agentId).toLowerCase().includes(q)||c.policy.toLowerCase().includes(q))&&(!status||c.status===status));
  const total=data.commissions.reduce((s,c)=>s+c.amount,0),paid=data.commissions.filter(c=>c.status==="Paid").reduce((s,c)=>s+c.amount,0);
  $("#commissionTotal").textContent=money(total);$("#commissionPaid").textContent=money(paid);$("#commissionPending").textContent=money(total-paid);
  $("#commissionsTable").innerHTML=rows.map(c=>`<tr><td>${safe(agentName(c.agentId))}</td><td>${safe(c.policy)}</td><td>${safe(c.type)}</td><td><strong>${money(c.amount)}</strong></td><td>${safe(c.date)}</td><td>${badge(c.status)}</td><td>${c.status==="Pending"?`<button class="action-btn" data-pay-commission="${safe(c.id)}">Mark paid</button>`:"—"} <button class="action-btn danger" data-delete-commission="${safe(c.id)}">Delete</button></td></tr>`).join("")||emptyRow(7);
}
function renderPerformance(){
  const rows=[...data.agents].sort((a,b)=>calcAchievement(b)-calcAchievement(a));
  $("#performanceTable").innerHTML=rows.map((a,i)=>`<tr><td><span class="rank">${i+1}</span></td><td>${safe(a.name)}</td><td>${a.policies}</td><td>${money(a.revenue)}</td><td>${money(a.target)}</td><td><strong>${calcAchievement(a)}%</strong></td><td><span class="level">${safe(a.level)}</span></td></tr>`).join("")||emptyRow(7);
}
function renderTraining(){
  $("#trainingTable").innerHTML=data.trainings.map(t=>`<tr><td>${safe(agentName(t.agentId))}</td><td>${safe(t.name)}</td><td>${safe(t.date)}</td><td>${t.score}%</td><td>${badge(t.status)}</td><td><button class="action-btn danger" data-delete-training="${safe(t.id)}">Delete</button></td></tr>`).join("")||emptyRow(6);
}
function renderIncentives(){
  $("#incentivesTable").innerHTML=data.incentives.map(i=>`<tr><td>${safe(agentName(i.agentId))}</td><td>${safe(i.name)}</td><td>${money(i.amount)}</td><td>${safe(i.date)}</td><td>${badge(i.status)}</td><td><button class="action-btn danger" data-delete-incentive="${safe(i.id)}">Delete</button></td></tr>`).join("")||emptyRow(6);
}
function renderReports(){
  const policies=data.agents.reduce((s,a)=>s+a.policies,0),revenue=data.agents.reduce((s,a)=>s+a.revenue,0),pending=data.commissions.filter(c=>c.status==="Pending").reduce((s,c)=>s+c.amount,0);
  $("#reportAgents").textContent=data.agents.length;$("#reportPolicies").textContent=policies;$("#reportRevenue").textContent=money(revenue);$("#reportPending").textContent=money(pending);
  $("#reportTable").innerHTML=data.agents.map(a=>`<tr><td>${safe(a.name)}</td><td>${badge(a.status)}</td><td>${a.policies}</td><td>${money(a.revenue)}</td><td>${money(a.target)}</td><td>${calcAchievement(a)}%</td></tr>`).join("")||emptyRow(6);
}
function renderAll(){renderDashboard();renderAgents();renderCommissions();renderPerformance();renderTraining();renderIncentives();renderReports();}
function showPage(name){
  const valid=["dashboard","agents","commissions","performance","training","incentives","reports"].includes(name)?name:"dashboard";
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===`${valid}Page`));
  document.querySelectorAll(".nav-link[data-page]").forEach(a=>a.classList.toggle("active",a.dataset.page===valid));
  $("#pageHeading").textContent=valid.charAt(0).toUpperCase()+valid.slice(1);
  $("#breadcrumb").textContent=`WORKSPACE / ${valid.toUpperCase()}`;
  $("#sidebar").classList.remove("open");
  location.hash=valid;
}
function openDialog(id){const d=$(id);if(d.showModal)d.showModal();else d.setAttribute("open","");}
function closeDialogs(){document.querySelectorAll("dialog[open]").forEach(d=>d.close?d.close():d.removeAttribute("open"));}
function openAgentForm(agent=null){
  $("#agentForm").reset();$("#agentId").value=agent?.id||"";$("#agentDialogTitle").textContent=agent?"Edit agent":"Register agent";
  $("#agentName").value=agent?.name||"";$("#agentEmail").value=agent?.email||"";$("#agentPhone").value=agent?.phone||"";$("#agentCity").value=agent?.city||"";
  $("#agentJoin").value=agent?.join||today;$("#agentSupervisor").value=agent?.supervisor||"Priya Sharma";$("#agentState").value=agent?.status||"Active";$("#agentLevel").value=agent?.level||"Bronze";
  $("#agentTarget").value=agent?.target??100000;$("#agentPolicies").value=agent?.policies??0;$("#agentRevenue").value=agent?.revenue??0;$("#agentFormError").textContent="";
  openDialog("#agentDialog");
}
function setupEvents(){
  document.addEventListener("click",e=>{
    const page=e.target.closest("[data-page]");if(page){e.preventDefault();showPage(page.dataset.page);return;}
    if(e.target.closest("[data-open-agent]")){openAgentForm();return;}
    const edit=e.target.closest("[data-edit-agent]");if(edit){openAgentForm(data.agents.find(a=>a.id===edit.dataset.editAgent));return;}
    const del=e.target.closest("[data-delete-agent]");if(del){if(confirm("Delete this agent and related records?")){const id=del.dataset.deleteAgent;data.agents=data.agents.filter(a=>a.id!==id);data.commissions=data.commissions.filter(c=>c.agentId!==id);data.trainings=data.trainings.filter(t=>t.agentId!==id);data.incentives=data.incentives.filter(i=>i.agentId!==id);save();renderAll();showToast("Agent deleted.");}return;}
    const paid=e.target.closest("[data-pay-commission]");if(paid){const c=data.commissions.find(x=>x.id===paid.dataset.payCommission);if(c){c.status="Paid";save();renderAll();showToast("Commission marked as paid.");}return;}
    for(const [attr,key] of [["data-delete-commission","commissions"],["data-delete-training","trainings"],["data-delete-incentive","incentives"]]){const b=e.target.closest(`[${attr}]`);if(b){if(confirm("Delete this record?")){data[key]=data[key].filter(x=>x.id!==b.getAttribute(attr));save();renderAll();showToast("Record deleted.");}return;}}
    if(e.target.closest("[data-close-dialog]"))closeDialogs();
  });
  document.querySelectorAll(".nav-link[data-page]").forEach(a=>a.addEventListener("click",()=>showPage(a.dataset.page)));
  $("#agentSearch").addEventListener("input",renderAgents);$("#agentStatus").addEventListener("change",renderAgents);$("#agentLocation").addEventListener("change",renderAgents);
  $("#commissionSearch").addEventListener("input",renderCommissions);$("#commissionStatus").addEventListener("change",renderCommissions);
  $("#agentForm").addEventListener("submit",e=>{
    e.preventDefault();const id=$("#agentId").value,email=$("#agentEmail").value.trim().toLowerCase();
    if(data.agents.some(a=>a.email.toLowerCase()===email&&a.id!==id)){$("#agentFormError").textContent="An agent with this email already exists.";return;}
    const previous=data.agents.find(a=>a.id===id);
    const record={id:id||uid("agent"),code:previous?.code||`AG-${new Date().getFullYear()}-${String(data.agents.length+1).padStart(3,"0")}`,name:$("#agentName").value.trim(),email,phone:$("#agentPhone").value.trim(),city:$("#agentCity").value.trim(),join:$("#agentJoin").value,status:$("#agentState").value,level:$("#agentLevel").value,supervisor:$("#agentSupervisor").value.trim(),target:Number($("#agentTarget").value),policies:Number($("#agentPolicies").value),revenue:Number($("#agentRevenue").value)};
    if(previous)Object.assign(previous,record);else data.agents.push(record);save();closeDialogs();renderAll();showToast(previous?"Agent updated.":"Agent registered successfully.");
  });
  $("#addCommissionBtn").addEventListener("click",()=>{fillAgentSelect("#commissionAgent");$("#commissionDate").value=today;openDialog("#commissionDialog");});
  $("#commissionForm").addEventListener("submit",e=>{e.preventDefault();const premium=Number($("#premiumAmount").value),rate=Number($("#commissionRate").value);data.commissions.push({id:uid("com"),agentId:$("#commissionAgent").value,policy:$("#policyId").value.trim(),type:$("#commissionType").value,premium,rate,amount:Math.round(premium*rate)/100,date:$("#commissionDate").value,status:$("#commissionPayStatus").value});save();closeDialogs();renderAll();e.target.reset();showToast("Commission saved.");});
  $("#addTrainingBtn").addEventListener("click",()=>{fillAgentSelect("#trainingAgent");$("#trainingDate").value=today;openDialog("#trainingDialog");});
  $("#trainingForm").addEventListener("submit",e=>{e.preventDefault();data.trainings.push({id:uid("tr"),agentId:$("#trainingAgent").value,name:$("#trainingName").value.trim(),date:$("#trainingDate").value,score:Number($("#trainingScore").value),status:$("#trainingStatus").value});save();closeDialogs();renderAll();e.target.reset();showToast("Training record saved.");});
  $("#addIncentiveBtn").addEventListener("click",()=>{fillAgentSelect("#incentiveAgent");$("#incentiveDate").value=today;openDialog("#incentiveDialog");});
  $("#incentiveForm").addEventListener("submit",e=>{e.preventDefault();data.incentives.push({id:uid("inc"),agentId:$("#incentiveAgent").value,name:$("#incentiveName").value.trim(),amount:Number($("#incentiveAmount").value),date:$("#incentiveDate").value,status:$("#incentiveStatus").value});save();closeDialogs();renderAll();e.target.reset();showToast("Incentive saved.");});
  $("#exportCsvBtn").addEventListener("click",exportCSV);$("#exportPdfBtn").addEventListener("click",()=>window.print());
  $("#themeBtn").addEventListener("click",()=>{data.dark=!data.dark;document.body.classList.toggle("dark",data.dark);save();});
  $("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
  $("#logoutBtn").addEventListener("click",()=>{sessionStorage.removeItem("agentpro_logged_in");$("#appShell").classList.add("hidden");$("#loginScreen").classList.remove("hidden");});
  $("#loginForm").addEventListener("submit",e=>{e.preventDefault();if($("#loginEmail").value.trim().toLowerCase()==="admin@agentpro.demo"&&$("#loginPassword").value==="demo123"){sessionStorage.setItem("agentpro_logged_in","true");$("#loginError").textContent="";$("#loginScreen").classList.add("hidden");$("#appShell").classList.remove("hidden");}else{$("#loginError").textContent="Invalid demo credentials. Use admin@agentpro.demo / demo123.";}}); 
  window.addEventListener("hashchange",()=>showPage(location.hash.slice(1)));
}
function exportCSV(){
  const header=["Agent Code","Name","Email","Location","Status","Policies Sold","Revenue","Target","Achievement %"];
  const rows=data.agents.map(a=>[a.code,a.name,a.email,a.city,a.status,a.policies,a.revenue,a.target,calcAchievement(a)]);
  const csv=[header,...rows].map(row=>row.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\r\n");
  const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="agentpro-report.csv";a.click();URL.revokeObjectURL(url);showToast("CSV report exported.");
}
function init(){
  document.body.classList.toggle("dark",!!data.dark);
  setupEvents();renderAll();
  if(sessionStorage.getItem("agentpro_logged_in")==="true"){$("#loginScreen").classList.add("hidden");$("#appShell").classList.remove("hidden");}
  const page=location.hash.slice(1);if(page)showPage(page);
  save();
}
init();