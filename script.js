"use strict";
var $=function(id){return document.getElementById(id);};
function load(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v===null?d:v;}catch(e){return d;}}
var state=load("tousi039_state",{templates:[],recipients:[],queue:[],log:[]});
function save(){try{localStorage.setItem("tousi039_state",JSON.stringify(state));}catch(e){}}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function validEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);}
function fill(text,r){return String(text).split("{{name}}").join(r.name).split("{{email}}").join(r.email);}
function render(){
 $("sTemplates").textContent=state.templates.length;
 $("sRecipients").textContent=state.recipients.length;
 $("sQueued").textContent=state.queue.length;
 $("sSimulated").textContent=state.log.length;
 $("templates").innerHTML=state.templates.length?state.templates.map(function(t){
  return '<div class="item"><b>'+esc(t.name)+'</b><span class="meta">Subject: '+esc(t.subject)+'</span>'+
  '<div class="row"><button data-del-t="'+t.id+'">Delete</button></div></div>';}).join("")
  :'<div class="empty">No templates yet. Save one above or load the sample.</div>';
 $("recipients").innerHTML=state.recipients.length?state.recipients.map(function(r){
  return '<div class="item"><b>'+esc(r.name)+'</b><span class="meta">'+esc(r.email)+'</span>'+
  '<div class="row"><button data-del-r="'+r.id+'">Remove</button></div></div>';}).join("")
  :'<div class="empty">No recipients yet.</div>';
 var sel=$("cTemplate"),prev=sel.value;
 sel.innerHTML=state.templates.length?state.templates.map(function(t){
  return '<option value="'+t.id+'">'+esc(t.name)+"</option>";}).join("")
  :'<option value="">— no templates —</option>';
 if(prev&&state.templates.some(function(t){return t.id===prev;}))sel.value=prev;
 $("queue").innerHTML=state.queue.length?state.queue.map(function(q){
  var t=state.templates.filter(function(x){return x.id===q.templateId;})[0];
  return '<div class="item"><b>'+esc(t?t.name:"(deleted template)")+'</b><span class="meta">Scheduled (simulated): '+
   esc(new Date(q.when).toLocaleString())+" · "+q.count+" recipient(s)</span>"+
   '<div class="row"><button data-run-q="'+q.id+'">Simulate send</button><button data-del-q="'+q.id+'">Cancel</button></div></div>';}).join("")
  :'<div class="empty">Queue is empty. Schedule a campaign above.</div>';
 $("log").innerHTML=state.log.length?state.log.slice(0,20).map(function(l){
  return '<div class="item"><b>SIMULATED - '+esc(l.to)+'</b><span class="meta">'+esc(l.at)+
   " · subject: "+esc(l.subject)+" · not delivered (simulation)</span></div>";}).join("")
  :'<div class="empty">No simulated sends yet.</div>';
 updatePreview();
 bindDeletes();
}
function bindDeletes(){
 [["data-del-t","templates"],["data-del-r","recipients"],["data-del-q","queue"]].forEach(function(pair){
  Array.prototype.forEach.call(document.querySelectorAll("["+pair[0]+"]"),function(b){
   b.addEventListener("click",function(){var id=b.getAttribute(pair[0]);
    state[pair[1]]=state[pair[1]].filter(function(x){return x.id!==id;});save();render();});});});
 Array.prototype.forEach.call(document.querySelectorAll("[data-run-q]"),function(b){
  b.addEventListener("click",function(){runQueueItem(b.getAttribute("data-run-q"));});});
}
function currentTemplate(){return state.templates.filter(function(t){return t.id===$("cTemplate").value;})[0];}
function updatePreview(){
 var t=currentTemplate(),r=state.recipients[0];
 $("preview").textContent=(t&&r)?("Subject: "+fill(t.subject,r)+"\n\n"+fill(t.body,r))
  :"Add a template and a recipient to preview.";
}
function simulateSend(template){
 if(!template){$("cErr").textContent="Choose a template first.";return 0;}
 if(!state.recipients.length){$("cErr").textContent="Add at least one recipient first.";return 0;}
 $("cErr").textContent="";
 state.recipients.forEach(function(r){
  state.log.unshift({id:uid(),to:r.name+" <"+r.email+">",subject:fill(template.subject,r),
   at:new Date().toLocaleString()});});
 save();render();
 return state.recipients.length;
}
function runQueueItem(id){
 var q=state.queue.filter(function(x){return x.id===id;})[0];if(!q)return;
 var t=state.templates.filter(function(x){return x.id===q.templateId;})[0];
 state.queue=state.queue.filter(function(x){return x.id!==id;});
 if(t)simulateSend(t);else{save();render();}
}
$("addTemplate").addEventListener("click",function(){
 var name=$("tName").value.trim(),subject=$("tSubject").value.trim(),body=$("tBody").value.trim();
 if(!name||!subject||!body){$("tErr").textContent="Template name, subject and body are all required.";return;}
 $("tErr").textContent="";
 state.templates.push({id:uid(),name:name,subject:subject,body:body});
 $("tName").value="";$("tSubject").value="";$("tBody").value="";
 save();render();
});
$("sampleTemplate").addEventListener("click",function(){
 $("tName").value="Welcome mail";$("tSubject").value="Welcome, {{name}}!";
 $("tBody").value="Hi {{name}},\n\nThanks for joining. We will write to {{email}} only when it matters.\n\n— Team (sample template)";
 $("tErr").textContent="";
});
function addRecipient(name,email){
 name=name.trim();email=email.trim();
 if(!name)return "Recipient name is required.";
 if(!validEmail(email))return "Invalid email address: "+(email||"(empty)");
 if(state.recipients.some(function(r){return r.email.toLowerCase()===email.toLowerCase();}))
  return "Already in the list: "+email;
 state.recipients.push({id:uid(),name:name,email:email});return "";
}
$("addRecipient").addEventListener("click",function(){
 var e=addRecipient($("rName").value,$("rEmail").value);
 $("rErr").textContent=e;$("rOk").textContent=e?"":"Recipient added.";
 if(!e){$("rName").value="";$("rEmail").value="";save();render();}
});
$("importBulk").addEventListener("click",function(){
 var lines=$("bulk").value.split("\n").map(function(l){return l.trim();}).filter(Boolean);
 if(!lines.length){$("rErr").textContent="Paste at least one line to import.";return;}
 var added=0,problems=[];
 lines.forEach(function(l){var i=l.lastIndexOf(",");
  if(i<0){problems.push("No comma in: "+l);return;}
  var e=addRecipient(l.slice(0,i),l.slice(i+1));
  if(e)problems.push(e);else added++;});
 $("rErr").textContent=problems.join(" ");
 $("rOk").textContent="Imported "+added+" recipient(s)."+(problems.length?" "+problems.length+" line(s) skipped.":"");
 save();render();
});
$("samplePeople").addEventListener("click",function(){
 [["Asha","asha@example.com"],["Ravi","ravi@example.com"],["Meera","meera@example.com"]]
 .forEach(function(p){addRecipient(p[0],p[1]);});
 $("rOk").textContent="Sample recipients loaded (example.com addresses, simulation only).";
 save();render();
});
$("cTemplate").addEventListener("change",updatePreview);
$("queueBtn").addEventListener("click",function(){
 var t=currentTemplate(),when=$("cWhen").value;
 if(!t){$("cErr").textContent="Save and choose a template first.";return;}
 if(!state.recipients.length){$("cErr").textContent="Add at least one recipient first.";return;}
 if(!when){$("cErr").textContent="Pick a date and time for the simulated schedule.";return;}
 if(new Date(when).getTime()<=Date.now()){$("cErr").textContent="Schedule time must be in the future.";return;}
 $("cErr").textContent="";
 state.queue.push({id:uid(),templateId:t.id,when:when,count:state.recipients.length});
 save();render();
});
$("sendNowBtn").addEventListener("click",function(){
 var n=simulateSend(currentTemplate());
 if(n)$("cErr").textContent="";
});
$("clearLog").addEventListener("click",function(){state.log=[];save();render();});
render();
window.App039={state:function(){return state;},addRecipient:addRecipient,fill:fill,simulateSend:simulateSend,validEmail:validEmail};
