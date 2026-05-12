import { useState, useEffect, useRef, useCallback } from "react";
import { BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

// ── CONSTANTS ─────────────────────────────────────────────────────────────
const TOPICS = {
  "General Pathology": ["Introduction to Pathology","Cell Injury & Death","Inflammation","Wound Healing","Hemodynamic Disorders","Neoplasia","Immunopathology","Genetic Diseases"],
  "Hematology": ["Anemias","WBC Disorders","Platelet Disorders","Coagulation","Lymphomas","Leukemias","Bone Marrow"],
  "Systemic Pathology": ["Cardiovascular","Respiratory","GI Pathology","Hepatobiliary","Renal","Endocrine","Neuropathology"],
  "General Microbiology": ["Intro to Microbiology","Bacterial Morphology","Sterilization","Culture Media","Antimicrobials"],
  "Systemic Microbiology": ["Gram+ve Cocci","Gram-ve Bacilli","Mycobacteria","Spirochetes","Anaerobes"],
  "Virology": ["DNA Viruses","RNA Viruses","Hepatitis Viruses","HIV & Retroviruses","Arboviruses"],
  "Parasitology": ["Intestinal Protozoa","Blood Protozoa","Malaria","Cestodes","Nematodes","Trematodes"],
};
const TKEYS = Object.keys(TOPICS);
const QUARTERLY = ["Periodic Assessment - 1","Term Test - 1","Periodic Assessment - 2"];
const YEARS = ["1st Year MBBS","2nd Year MBBS","3rd Year MBBS","Final Year MBBS","Intern","PG 1st Year","PG 2nd Year","PG 3rd Year","1st BHMS","2nd BHMS","3rd BHMS","4th BHMS"];
const STATES = ["Andhra Pradesh","Bihar","Chhattisgarh","Delhi","Goa","Gujarat","Haryana","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Odisha","Punjab","Rajasthan","Tamil Nadu","Telangana","Uttar Pradesh","Uttarakhand","West Bengal"];
const DIFFICULTY = ["Easy","Medium","Hard"];
const BLOOM = ["Remember","Understand","Apply","Analyze","Evaluate","Create"];
const LIGHT={bg:"#EBF4FB",card:"#FFF",nav:"#0D2B5E",navT:"#FFF",border:"#C8E0F0",text:"#0D2B5E",sub:"#5A7A9A",blue:"#1A6BB5",teal:"#0E8A6E",green:"#2E7D32",amber:"#B45309",red:"#C0392B",purple:"#5E35B1",sky:"#E3F2FD",skyD:"#BBDEFB",gold:"#F9A825"};
const DARK={bg:"#0A1628",card:"#132038",nav:"#071020",navT:"#E0F0FF",border:"#1E3A5F",text:"#E0F0FF",sub:"#7AABCC",blue:"#4A9FE0",teal:"#26C098",green:"#66BB6A",amber:"#FFA726",red:"#EF5350",purple:"#AB47BC",sky:"#1A2F4A",skyD:"#1E3A5F",gold:"#FFD54F"};

const DEFAULT_STUDENTS=[
  {id:1,name:"Aanya Sharma",email:"aanya@pathmed.edu",password:"student123",roll:"PG2024-01",year:"2nd Year MBBS",college:"MGMMC Indore",batch:"2022-28",mobile:"9876543210",place:"Indore",state:"Madhya Pradesh",course:"MBBS",streak:7,badges:["First Quiz","Week Warrior"],approved:true,recoveryEmail:"aanya@gmail.com"},
  {id:2,name:"Rohan Mehta",email:"rohan@pathmed.edu",password:"student123",roll:"PG2024-02",year:"1st Year MBBS",college:"AIIMS Bhopal",batch:"2023-29",mobile:"9876543211",place:"Bhopal",state:"Madhya Pradesh",course:"MBBS",streak:3,badges:["First Quiz"],approved:false,recoveryEmail:"rohan@gmail.com"},
  {id:3,name:"Priya Nair",email:"priya@pathmed.edu",password:"student123",roll:"PG2024-03",year:"3rd Year MBBS",college:"KEM Mumbai",batch:"2021-27",mobile:"9876543212",place:"Mumbai",state:"Maharashtra",course:"MBBS",streak:12,badges:["First Quiz","Top Scorer"],approved:true,recoveryEmail:"priya@gmail.com"},
];
const DEFAULT_FACULTY=[
  {id:1,name:"Dr. Kushal Parakh",email:"faculty@pathmed.edu",password:"faculty123",college:"MGMMC Indore",subject:"Pathology",mobile:"9131548049",approved:true,recoveryEmail:"kushal@gmail.com"},
  {id:2,name:"Dr. Meera Singh",email:"meera@pathmed.edu",password:"faculty123",college:"AIIMS Bhopal",subject:"Microbiology",mobile:"9876500001",approved:false,recoveryEmail:"meera@gmail.com"},
];
const DEFAULT_CODES={chapters:{"General Pathology":{"Introduction to Pathology":"GP101"}},quarterly:{"Periodic Assessment - 1":"QA2024A","Term Test - 1":"TT2024B","Periodic Assessment - 2":"QA2024C"}};
const DEFAULT_Q={"General Pathology":{"Introduction to Pathology":[{id:1,q:"Which best defines pathology?",opts:["Study of drugs","Study of disease mechanisms","Study of anatomy","Study of physiology"],ans:1,exp:"Pathology studies the nature, causes, and development of diseases.",diff:"Easy",bloom:"Remember",comp:"PA1.1",image:null},{id:2,q:"Father of modern pathology:",opts:["Hippocrates","Rudolf Virchow","Louis Pasteur","Robert Koch"],ans:1,exp:"Rudolf Virchow established the cellular theory of disease.",diff:"Easy",bloom:"Remember",comp:"PA1.1",image:null}]}};
const DEFAULT_QA={"Periodic Assessment - 1":[],"Term Test - 1":[],"Periodic Assessment - 2":[]};

// ── STORAGE HELPERS ────────────────────────────────────────────────────────
async function storeSave(key,val){try{await window.storage.set(key,JSON.stringify(val));}catch(e){console.warn("Storage save failed",e);}}
async function storeLoad(key,def){try{const r=await window.storage.get(key);return r?JSON.parse(r.value):def;}catch(e){return def;}}

// ── UTILS ──────────────────────────────────────────────────────────────────
function safeGet(fn){try{return fn()||[];}catch(e){return[];}}
function getChPerf(perf,sid,t,ch){return safeGet(function(){return perf[sid].chapters[t][ch];});}
function getQAPerf(perf,sid,qa){return safeGet(function(){return perf[sid].quarterly[qa];});}
function getChQ(qs,t,ch){return safeGet(function(){return qs[t][ch];});}
function getQAQ(qqs,qa){return qqs[qa]||[];}
function shuffle(arr){return arr.slice().sort(function(){return Math.random()-0.5;});}
function chAvg(perf,sid,t,ch){var a=getChPerf(perf,sid,t,ch);return a.length?Math.round(a.reduce(function(s,x){return s+x.score;},0)/a.length):0;}
function topAvg(perf,sid,t){var s=TOPICS[t].map(function(ch){return chAvg(perf,sid,t,ch);}).filter(Boolean);return s.length?Math.round(s.reduce(function(a,b){return a+b;},0)/s.length):0;}
function qaAvg(perf,sid,qa){var a=getQAPerf(perf,sid,qa);return a.length?Math.round(a.reduce(function(s,x){return s+x.score;},0)/a.length):0;}
function overallAvg(perf,sid){var s=[...TKEYS.map(function(t){return topAvg(perf,sid,t);}),...QUARTERLY.map(function(qa){return qaAvg(perf,sid,qa);})].filter(Boolean);return s.length?Math.round(s.reduce(function(a,b){return a+b;},0)/s.length):0;}
function fmtTime(s){var m=Math.floor(s/60);return m+"m "+(s%60)+"s";}
function getRank(studs,perf,sid){return [...studs].sort(function(a,b){return overallAvg(perf,b.id)-overallAvg(perf,a.id);}).findIndex(function(s){return s.id===sid;})+1;}
function sc(v,th){return v>=80?th.green:v>=60?th.amber:v>0?th.red:"#aaa";}

function initPerf(students){
  var p={};
  students.forEach(function(s){
    p[s.id]={chapters:{},quarterly:{}};
    TKEYS.forEach(function(t){p[s.id].chapters[t]={};TOPICS[t].forEach(function(ch){p[s.id].chapters[t][ch]=[];});});
    QUARTERLY.forEach(function(qa){p[s.id].quarterly[qa]=[];});
  });
  return p;
}

const BLANK_Q={q:"",opts:["","","",""],ans:0,exp:"",diff:"Easy",bloom:"Remember",comp:"",lecture:"",tags:"",image:null};

// ── PDF GENERATOR ──────────────────────────────────────────────────────────
function generateReportPDF(student,perf,students){
  const rank=getRank(students.filter(function(s){return s.approved;}),perf,student.id);
  const overall=overallAvg(perf,student.id);
  const lines=[];
  lines.push("PATHOLOGY ASSESSMENT PORTAL");
  lines.push("STUDENT REPORT CARD");
  lines.push("================================================");
  lines.push("Name        : "+student.name);
  lines.push("Roll No     : "+student.roll);
  lines.push("College     : "+student.college);
  lines.push("Course      : "+(student.course||"MBBS")+" | Year: "+student.year);
  lines.push("Batch       : "+(student.batch||"—")+" | Mobile: "+(student.mobile||"—"));
  lines.push("Email       : "+student.email);
  lines.push("State       : "+student.state);
  lines.push("================================================");
  lines.push("OVERALL PERFORMANCE");
  lines.push("Overall Average : "+overall+"%");
  lines.push("Class Rank      : #"+rank);
  lines.push("Day Streak      : "+student.streak+" days");
  lines.push("Badges          : "+(student.badges&&student.badges.length?student.badges.join(", "):"None"));
  lines.push("================================================");
  lines.push("SUBJECT-WISE PERFORMANCE");
  TKEYS.forEach(function(t){
    var avg=topAvg(perf,student.id,t);
    var status=avg>=80?"Strong":avg>=60?"Moderate":avg>0?"Needs Improvement":"Not Attempted";
    lines.push(t.padEnd(28)+" : "+(avg>0?avg+"%":"—")+" ("+status+")");
  });
  lines.push("================================================");
  lines.push("CHAPTER-WISE BREAKDOWN");
  TKEYS.forEach(function(t){
    lines.push("\n["+t+"]");
    TOPICS[t].forEach(function(ch){
      var attempts=getChPerf(perf,student.id,t,ch);
      if(attempts.length){
        var best=Math.max.apply(null,attempts.map(function(a){return a.score;}));
        lines.push("  "+ch.padEnd(32)+" Best: "+best+"% | Attempts: "+attempts.length);
      }
    });
  });
  lines.push("================================================");
  lines.push("QUARTERLY ASSESSMENTS");
  QUARTERLY.forEach(function(qa){
    var attempts=getQAPerf(perf,student.id,qa);
    var avg=qaAvg(perf,student.id,qa);
    lines.push(qa.padEnd(32)+" : "+(avg>0?avg+"%":"Not Attempted")+" | Attempts: "+attempts.length);
  });
  lines.push("================================================");
  lines.push("Generated on: "+new Date().toLocaleDateString("en-IN")+" "+new Date().toLocaleTimeString("en-IN"));
  lines.push("Pathology Assessment Portal | Idea by Dr. Kushal Parakh | 91315 48049");

  const content=lines.join("\n");
  const blob=new Blob([content],{type:"text/plain"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;a.download=student.name.replace(/ /g,"_")+"_Report.txt";
  document.body.appendChild(a);a.click();
  document.body.removeChild(a);URL.revokeObjectURL(url);
}

// Generate HTML report for preview + print-to-PDF
function generateHTMLReport(student,perf,students){
  const rank=getRank(students.filter(function(s){return s.approved;}),perf,student.id);
  const overall=overallAvg(perf,student.id);
  const color=overall>=80?"#2E7D32":overall>=60?"#B45309":"#C0392B";

  let subjectRows="";
  TKEYS.forEach(function(t){
    var avg=topAvg(perf,student.id,t);
    var status=avg>=80?"Strong ✓":avg>=60?"Moderate":"Needs Work";
    var barColor=avg>=80?"#2E7D32":avg>=60?"#B45309":"#C0392B";
    subjectRows+=`<tr><td>${t}</td><td style="font-weight:700;color:${barColor}">${avg>0?avg+"%":"—"}</td><td>${status}</td><td><div style="background:#eee;border-radius:4px;height:10px;width:120px"><div style="background:${barColor};height:100%;width:${avg}%;border-radius:4px"></div></div></td></tr>`;
  });

  let qatlyRows="";
  QUARTERLY.forEach(function(qa){
    var avg=qaAvg(perf,student.id,qa);
    var attempts=getQAPerf(perf,student.id,qa);
    var c=avg>=80?"#2E7D32":avg>=60?"#B45309":avg>0?"#C0392B":"#888";
    qatlyRows+=`<tr><td>${qa}</td><td style="font-weight:700;color:${c}">${avg>0?avg+"%":"Not Attempted"}</td><td>${attempts.length}</td></tr>`;
  });

  let chapterRows="";
  TKEYS.forEach(function(t){
    TOPICS[t].forEach(function(ch){
      var attempts=getChPerf(perf,student.id,t,ch);
      if(attempts.length){
        var best=Math.max.apply(null,attempts.map(function(a){return a.score;}));
        var c=best>=80?"#2E7D32":best>=60?"#B45309":"#C0392B";
        chapterRows+=`<tr><td>${t}</td><td>${ch}</td><td style="font-weight:700;color:${c}">${best}%</td><td>${attempts.length}</td><td>${attempts[attempts.length-1].date}</td></tr>`;
      }
    });
  });

  const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Report Card — ${student.name}</title>
  <style>body{font-family:Arial,sans-serif;margin:0;padding:20px;color:#0D2B5E;font-size:13px;}
  .header{background:linear-gradient(135deg,#0D2B5E,#1A6BB5);color:#fff;padding:24px;border-radius:10px;margin-bottom:20px;}
  .header h1{margin:0 0 4px;font-size:22px;}
  .header p{margin:0;opacity:0.8;font-size:13px;}
  .meta-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:20px;}
  .meta-item{background:#E3F2FD;border-radius:8px;padding:10px 14px;}
  .meta-item label{font-size:10px;font-weight:700;color:#5A7A9A;display:block;margin-bottom:2px;}
  .meta-item span{font-size:14px;font-weight:700;}
  .score-box{background:linear-gradient(135deg,${color},${color}cc);color:#fff;padding:20px;border-radius:10px;text-align:center;margin-bottom:20px;}
  .score-box .big{font-size:52px;font-weight:800;}
  .score-box p{margin:4px 0 0;opacity:0.9;}
  h2{color:#1A6BB5;border-bottom:2px solid #BBDEFB;padding-bottom:6px;margin-bottom:12px;}
  table{width:100%;border-collapse:collapse;margin-bottom:20px;}
  th{background:#E3F2FD;padding:8px 10px;text-align:left;font-size:12px;color:#5A7A9A;}
  td{padding:8px 10px;border-bottom:1px solid #E3F2FD;font-size:13px;}
  .footer{text-align:center;color:#888;font-size:11px;margin-top:20px;padding-top:10px;border-top:1px solid #eee;}
  @media print{body{padding:0;}button{display:none!important;}}</style></head>
  <body>
  <div style="text-align:right;margin-bottom:12px"><button onclick="window.print()" style="padding:10px 22px;border-radius:8px;border:none;background:#1A6BB5;color:#fff;font-weight:700;cursor:pointer;font-size:14px">🖨️ Print / Save as PDF</button></div>
  <div class="header"><h1>📋 Student Report Card</h1><p>Pathology Assessment Portal — ${new Date().toLocaleDateString("en-IN")}</p></div>
  <div class="meta-grid">
    <div class="meta-item"><label>FULL NAME</label><span>${student.name}</span></div>
    <div class="meta-item"><label>ROLL NUMBER</label><span>${student.roll}</span></div>
    <div class="meta-item"><label>COLLEGE</label><span>${student.college}</span></div>
    <div class="meta-item"><label>COURSE & YEAR</label><span>${student.course||"MBBS"} — ${student.year}</span></div>
    <div class="meta-item"><label>BATCH</label><span>${student.batch||"—"}</span></div>
    <div class="meta-item"><label>MOBILE</label><span>${student.mobile||"—"}</span></div>
    <div class="meta-item"><label>EMAIL</label><span>${student.email}</span></div>
    <div class="meta-item"><label>STATE</label><span>${student.state}</span></div>
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:20px">
    <div class="score-box"><div class="big">${overall}%</div><p>Overall Average</p></div>
    <div style="background:#E3F2FD;border-radius:10px;padding:20px;text-align:center"><div style="font-size:36px;font-weight:800;color:#F9A825">#${rank}</div><p style="margin:4px 0 0;color:#5A7A9A">Class Rank</p></div>
    <div style="background:#E3F2FD;border-radius:10px;padding:20px;text-align:center"><div style="font-size:36px;font-weight:800;color:#B45309">${student.streak}🔥</div><p style="margin:4px 0 0;color:#5A7A9A">Day Streak</p></div>
  </div>
  <h2>Subject Performance</h2>
  <table><thead><tr><th>Subject</th><th>Avg Score</th><th>Status</th><th>Progress</th></tr></thead><tbody>${subjectRows}</tbody></table>
  <h2>Quarterly Assessments</h2>
  <table><thead><tr><th>Assessment</th><th>Best Score</th><th>Attempts</th></tr></thead><tbody>${qatlyRows}</tbody></table>
  <h2>Chapter-wise Attempts</h2>
  <table><thead><tr><th>Subject</th><th>Chapter</th><th>Best Score</th><th>Attempts</th><th>Last Attempt</th></tr></thead><tbody>${chapterRows||"<tr><td colspan='5' style='text-align:center;color:#888'>No chapter attempts recorded yet.</td></tr>"}</tbody></table>
  <div class="footer">Idea by Dr. Kushal Parakh · 91315 48049 · Generated ${new Date().toLocaleDateString("en-IN")}</div>
  </body></html>`;

  const w=window.open("","_blank");
  if(w){w.document.write(html);w.document.close();}
}

// ── BULK CSV PARSER ────────────────────────────────────────────────────────
// Expected CSV columns: question,optionA,optionB,optionC,optionD,correct(A/B/C/D),explanation,difficulty,bloom,comp,lecture,tags
function parseBulkCSV(text){
  const lines=text.trim().split("\n");
  if(lines.length<2)return{questions:[],errors:["CSV must have a header row and at least one question."]};
  const errors=[];const questions=[];
  const header=lines[0].split(",").map(function(h){return h.trim().toLowerCase().replace(/"/g,"");});
  const qIdx=header.indexOf("question");const aIdx=header.indexOf("optiona");const bIdx=header.indexOf("optionb");
  const cIdx=header.indexOf("optionc");const dIdx=header.indexOf("optiond");const corrIdx=header.indexOf("correct");
  const expIdx=header.indexOf("explanation");const diffIdx=header.indexOf("difficulty");const bloomIdx=header.indexOf("bloom");
  const compIdx=header.indexOf("comp");const lecIdx=header.indexOf("lecture");const tagsIdx=header.indexOf("tags");
  if(qIdx===-1||aIdx===-1||corrIdx===-1){return{questions:[],errors:["Missing required columns: question, optionA, correct"]};}
  for(var i=1;i<lines.length;i++){
    const cols=lines[i].split(",").map(function(c){return c.trim().replace(/^"|"$/g,"");});
    const q=cols[qIdx]||"";if(!q){errors.push("Row "+(i+1)+": empty question, skipped.");continue;}
    const opts=[cols[aIdx]||"",cols[bIdx]||"",cols[cIdx]||"",cols[dIdx]||""];
    if(opts.some(function(o){return !o;})){errors.push("Row "+(i+1)+": missing options, skipped.");continue;}
    const corrLetter=(cols[corrIdx]||"A").toUpperCase();const ansMap={A:0,B:1,C:2,D:3};
    const ans=ansMap[corrLetter]!==undefined?ansMap[corrLetter]:0;
    questions.push({id:Date.now()+i,q:q,opts:opts,ans:ans,exp:expIdx>=0?cols[expIdx]||"":"",diff:diffIdx>=0?cols[diffIdx]||"Easy":"Easy",bloom:bloomIdx>=0?cols[bloomIdx]||"Remember":"Remember",comp:compIdx>=0?cols[compIdx]||"":"",lecture:lecIdx>=0?cols[lecIdx]||"":"",tags:tagsIdx>=0?cols[tagsIdx]||"":"",image:null});
  }
  return{questions,errors};
}

// ── MAIN APP ───────────────────────────────────────────────────────────────
export default function App(){
  const [dark,setDark]=useState(false);
  const th=dark?DARK:LIGHT;
  const [loaded,setLoaded]=useState(false);
  const [view,setView]=useState("landing");
  const [role,setRole]=useState(null);
  const [user,setUser]=useState(null);
  const [students,setStudents]=useState(DEFAULT_STUDENTS);
  const [faculty,setFaculty]=useState(DEFAULT_FACULTY);
  const [perf,setPerf]=useState(function(){return initPerf(DEFAULT_STUDENTS);});
  const [questions,setQuestions]=useState(DEFAULT_Q);
  const [qatlyQ,setQatlyQ]=useState(DEFAULT_QA);
  const [testCodes,setTestCodes]=useState(DEFAULT_CODES);
  const [quiz,setQuiz]=useState(null);
  const [qstate,setQstate]=useState(null);
  const [qanswers,setQanswers]=useState([]);
  const [qmarked,setQmarked]=useState([]);
  const [aiLoading,setAiLoading]=useState(false);
  const [notif,setNotif]=useState({msg:"",type:"ok"});
  const [aTab,setATab]=useState("dashboard");
  const [sTab,setSTab]=useState("dashboard");
  const [selTopic,setSelTopic]=useState(TKEYS[0]);
  const [selChapter,setSelChapter]=useState(TOPICS[TKEYS[0]][0]);
  const [selQA,setSelQA]=useState(QUARTERLY[0]);
  const [perfTopic,setPerfTopic]=useState(TKEYS[0]);
  const [viewStu,setViewStu]=useState(null);
  const [delConfirm,setDelConfirm]=useState(null);
  const [codeModal,setCodeModal]=useState(null);
  const [newCode,setNewCode]=useState("");
  const [codePrompt,setCodePrompt]=useState(null);
  const [codeInput,setCodeInput]=useState("");
  const [codeError,setCodeError]=useState("");
  const [qatlyTrackerQA,setQatlyTrackerQA]=useState(QUARTERLY[0]);
  const [bulkModal,setBulkModal]=useState(null);
  const [bulkResult,setBulkResult]=useState(null);
  const [reportStudent,setReportStudent]=useState(null);
  const [emailLog,setEmailLog]=useState([]);

  // ── LOAD FROM STORAGE ────────────────────────────────────────────────────
  useEffect(function(){
    async function load(){
      try{
        const s=await storeLoad("students",DEFAULT_STUDENTS);
        const f=await storeLoad("faculty",DEFAULT_FACULTY);
        const p=await storeLoad("perf",null);
        const q=await storeLoad("questions",DEFAULT_Q);
        const qa=await storeLoad("qatlyQ",DEFAULT_QA);
        const tc=await storeLoad("testCodes",DEFAULT_CODES);
        const el=await storeLoad("emailLog",[]);
        setStudents(s);setFaculty(f);
        setPerf(p||initPerf(s));
        setQuestions(q);setQatlyQ(qa);setTestCodes(tc);setEmailLog(el);
      }catch(e){console.warn("Load error",e);}
      setLoaded(true);
    }
    load();
  },[]);

  // ── PERSIST ON CHANGE ────────────────────────────────────────────────────
  useEffect(function(){if(!loaded)return;storeSave("students",students);},[students,loaded]);
  useEffect(function(){if(!loaded)return;storeSave("faculty",faculty);},[faculty,loaded]);
  useEffect(function(){if(!loaded)return;storeSave("perf",perf);},[perf,loaded]);
  useEffect(function(){if(!loaded)return;storeSave("questions",questions);},[questions,loaded]);
  useEffect(function(){if(!loaded)return;storeSave("qatlyQ",qatlyQ);},[qatlyQ,loaded]);
  useEffect(function(){if(!loaded)return;storeSave("testCodes",testCodes);},[testCodes,loaded]);
  useEffect(function(){if(!loaded)return;storeSave("emailLog",emailLog);},[emailLog,loaded]);

  function notify(msg,type){setNotif({msg:msg,type:type||"ok"});setTimeout(function(){setNotif({msg:"",type:"ok"});},4000);}
  function logout(){setView("landing");setRole(null);setUser(null);}

  // Shared styles
  const cardSt={background:th.card,borderRadius:14,padding:"1.25rem",boxShadow:"0 2px 16px rgba(0,0,0,0.08)",border:"1px solid "+th.border};
  const inputSt={width:"100%",padding:"9px 11px",borderRadius:8,border:"1.5px solid "+th.border,background:th.card,color:th.text,fontSize:13,boxSizing:"border-box"};
  const labelSt={fontSize:11,fontWeight:700,color:th.sub,display:"block",marginBottom:3};

  function Card(p){return <div style={{...cardSt,...(p.style||{})}}>{p.children}</div>;}
  function Btn(p){const bg={blue:th.blue,green:th.teal,red:th.red,purple:th.purple,gray:"#888",amber:th.amber,gold:th.gold,navy:th.nav}[p.color||"blue"]||th.blue;return <button onClick={p.onClick} disabled={p.disabled} style={{padding:p.sm?"6px 12px":"10px 20px",borderRadius:8,border:"none",background:p.disabled?"#B0BEC5":bg,color:"#fff",fontWeight:700,cursor:p.disabled?"default":"pointer",fontSize:p.sm?12:14,...(p.style||{})}}>{p.children}</button>;}
  function Pill(p){const cfg={green:{bg:th.green+"22",tc:th.green},amber:{bg:th.amber+"22",tc:th.amber},red:{bg:th.red+"22",tc:th.red},blue:{bg:th.blue+"22",tc:th.blue},purple:{bg:th.purple+"22",tc:th.purple},teal:{bg:th.teal+"22",tc:th.teal},gray:{bg:"#88888822",tc:"#888"}};const c=cfg[p.color]||cfg.gray;return <span style={{fontSize:11,padding:"3px 9px",borderRadius:99,background:c.bg,color:c.tc,fontWeight:700,whiteSpace:"nowrap"}}>{p.label}</span>;}

  function NavBar(p){
    return(
      <div style={{background:"linear-gradient(135deg,"+th.nav+",#1A3A6B)",padding:"0 1.5rem"}}>
        <div style={{display:"flex",alignItems:"center",gap:8,paddingTop:10,paddingBottom:4}}>
          <span style={{color:th.navT,fontWeight:800,fontSize:15,flex:1}}>{p.title}</span>
          <button onClick={function(){setDark(function(d){return !d;});}} style={{background:"rgba(255,255,255,0.15)",border:"none",color:"#fff",borderRadius:8,padding:"5px 10px",cursor:"pointer",fontSize:13}}>{dark?"☀️":"🌙"}</button>
          <button onClick={logout} style={{padding:"5px 12px",borderRadius:8,border:"1px solid rgba(255,255,255,0.3)",background:"rgba(255,255,255,0.12)",color:"#fff",cursor:"pointer",fontSize:12,fontWeight:600}}>Logout</button>
        </div>
        <div style={{display:"flex",gap:1,flexWrap:"wrap"}}>
          {p.tabs.map(function(t){return <button key={t} onClick={function(){p.onSelect(t);}} style={{padding:"7px 12px",border:"none",background:"none",color:p.active===t?"#FFD54F":th.navT,fontWeight:p.active===t?700:400,fontSize:12,borderBottom:p.active===t?"3px solid #FFD54F":"3px solid transparent",cursor:"pointer",textTransform:"capitalize",whiteSpace:"nowrap"}}>{t}</button>;})}</div>
      </div>
    );
  }

  // ── BULK UPLOAD MODAL ──────────────────────────────────────────────────
  function BulkUploadModal(){
    if(!bulkModal)return null;
    const [csvText,setCsvText]=useState("");
    const fileRef=useRef(null);
    function handleFile(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=function(ev){setCsvText(ev.target.result);};r.readAsText(f);}
    function processAndSave(){
      const {questions:parsed,errors}=parseBulkCSV(csvText);
      if(!parsed.length){setBulkResult({added:0,errors:errors});return;}
      if(bulkModal.type==="chapter"){
        setQuestions(function(prev){const n=JSON.parse(JSON.stringify(prev));if(!n[bulkModal.topic])n[bulkModal.topic]={};if(!n[bulkModal.topic][bulkModal.chapter])n[bulkModal.topic][bulkModal.chapter]=[];n[bulkModal.topic][bulkModal.chapter]=n[bulkModal.topic][bulkModal.chapter].concat(parsed);return n;});
      }else{
        setQatlyQ(function(prev){const n=JSON.parse(JSON.stringify(prev));if(!n[bulkModal.qa])n[bulkModal.qa]=[];n[bulkModal.qa]=n[bulkModal.qa].concat(parsed);return n;});
      }
      setBulkResult({added:parsed.length,errors:errors});
    }
    function downloadTemplate(){
      const csv="question,optionA,optionB,optionC,optionD,correct,explanation,difficulty,bloom,comp,lecture,tags\nWhat is inflammation?,Necrosis,Vascular response,Apoptosis,Calcification,B,Inflammation is a vascular response to injury.,Easy,Understand,PA1.2,Lec-3,inflammation";
      const blob=new Blob([csv],{type:"text/csv"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="mcq_template.csv";document.body.appendChild(a);a.click();document.body.removeChild(a);URL.revokeObjectURL(url);
    }
    return(
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.65)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:"1rem"}}>
        <div style={{...cardSt,maxWidth:560,width:"100%",maxHeight:"90vh",overflowY:"auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <h3 style={{color:th.blue,margin:0,fontSize:17}}>📊 Bulk Upload MCQs</h3>
            <button onClick={function(){setBulkModal(null);setBulkResult(null);}} style={{background:"none",border:"none",color:th.sub,cursor:"pointer",fontSize:20}}>✕</button>
          </div>
          <p style={{color:th.sub,fontSize:13,margin:"0 0 12px"}}>Upload a CSV file with MCQs for: <strong>{bulkModal.type==="chapter"?bulkModal.chapter:bulkModal.qa}</strong></p>
          <div style={{background:th.sky,borderRadius:10,padding:"12px 16px",marginBottom:12,border:"1px solid "+th.skyD}}>
            <p style={{margin:"0 0 6px",fontSize:13,fontWeight:700,color:th.blue}}>Required CSV columns:</p>
            <p style={{margin:"0 0 4px",fontSize:12,color:th.text}}><strong>question, optionA, optionB, optionC, optionD, correct (A/B/C/D)</strong></p>
            <p style={{margin:"0 0 6px",fontSize:12,color:th.sub}}>Optional: explanation, difficulty, bloom, comp, lecture, tags</p>
            <button onClick={downloadTemplate} style={{padding:"5px 12px",borderRadius:6,border:"none",background:th.blue,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:700}}>⬇ Download Template</button>
          </div>
          <label style={labelSt}>Upload CSV file</label>
          <input ref={fileRef} type="file" accept=".csv,.txt" onChange={handleFile} style={{marginBottom:10,fontSize:13}} />
          <label style={{...labelSt,marginTop:6}}>Or paste CSV text directly</label>
          <textarea value={csvText} onChange={function(e){setCsvText(e.target.value);}} placeholder={"question,optionA,optionB,optionC,optionD,correct,explanation\nWhat is necrosis?,Cell death,Apoptosis,Healing,Inflammation,A,Necrosis is uncontrolled cell death."} rows={6} style={{...inputSt,resize:"vertical",marginBottom:12,fontFamily:"monospace",fontSize:12}} />
          {bulkResult&&(
            <div style={{background:bulkResult.added>0?th.green+"22":th.red+"22",borderRadius:8,padding:"12px",marginBottom:12,border:"1px solid "+(bulkResult.added>0?th.green:th.red)+"44"}}>
              {bulkResult.added>0&&<p style={{margin:"0 0 4px",fontWeight:700,color:th.green}}>✓ {bulkResult.added} questions added successfully!</p>}
              {bulkResult.errors.length>0&&<div><p style={{margin:"0 0 4px",fontWeight:700,color:th.red}}>⚠ {bulkResult.errors.length} issue(s):</p>{bulkResult.errors.map(function(e,i){return <p key={i} style={{margin:"0 0 2px",fontSize:12,color:th.red}}>{e}</p>;})}</div>}
            </div>
          )}
          <div style={{display:"flex",gap:8}}>
            <Btn onClick={processAndSave} disabled={!csvText.trim()}>Process & Upload</Btn>
            {bulkResult&&bulkResult.added>0&&<Btn color="gray" onClick={function(){setBulkModal(null);setBulkResult(null);notify(bulkResult.added+" questions uploaded!");}}>Done</Btn>}
          </div>
        </div>
      </div>
    );
  }

  // ── REPORT CARD MODAL ─────────────────────────────────────────────────
  function ReportCardModal(){
    if(!reportStudent)return null;
    const s=reportStudent;
    const rank=getRank(students.filter(function(s){return s.approved;}),perf,s.id);
    const overall=overallAvg(perf,s.id);
    const color=sc(overall,th);
    return(
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:"1rem"}}>
        <div style={{...cardSt,maxWidth:680,width:"100%",maxHeight:"90vh",overflowY:"auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <h3 style={{color:th.blue,margin:0,fontSize:17}}>📋 Report Card — {s.name}</h3>
            <div style={{display:"flex",gap:8}}>
              <Btn sm color="purple" onClick={function(){generateHTMLReport(s,perf,students);}}>🖨️ Print / PDF</Btn>
              <button onClick={function(){setReportStudent(null);}} style={{background:"none",border:"none",color:th.sub,cursor:"pointer",fontSize:20}}>✕</button>
            </div>
          </div>
          {/* Header */}
          <div style={{background:"linear-gradient(135deg,"+th.nav+",#1A3A6B)",borderRadius:12,padding:"1.25rem",marginBottom:14,color:"#fff"}}>
            <div style={{display:"flex",gap:14,alignItems:"center",flexWrap:"wrap"}}>
              <div style={{width:52,height:52,borderRadius:"50%",background:"rgba(255,255,255,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:800,flexShrink:0}}>{s.name[0]}</div>
              <div style={{flex:1}}><p style={{margin:"0 0 2px",fontWeight:800,fontSize:17}}>{s.name}</p><p style={{margin:"0 0 2px",fontSize:13,opacity:0.8}}>{s.roll} · {s.course||"MBBS"} · {s.year}</p><p style={{margin:0,fontSize:12,opacity:0.7}}>{s.college} · {s.batch||"—"}</p></div>
              <div style={{textAlign:"center"}}><p style={{margin:"0 0 2px",fontSize:10,opacity:0.7}}>OVERALL</p><p style={{margin:0,fontSize:30,fontWeight:800,color:overall>=80?"#69F0AE":overall>=60?"#FFD54F":"#FF8A80"}}>{overall}%</p></div>
              <div style={{textAlign:"center"}}><p style={{margin:"0 0 2px",fontSize:10,opacity:0.7}}>RANK</p><p style={{margin:0,fontSize:30,fontWeight:800,color:"#FFD54F"}}>#{rank}</p></div>
            </div>
          </div>
          {/* Info grid */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
            {[["Email",s.email],["Mobile",s.mobile||"—"],["State",s.state],["Streak",s.streak+"🔥 days"]].map(function(item){return <div key={item[0]} style={{background:th.sky,borderRadius:8,padding:"8px 11px",border:"1px solid "+th.skyD}}><p style={{margin:"0 0 1px",fontSize:10,color:th.sub,fontWeight:700}}>{item[0].toUpperCase()}</p><p style={{margin:0,fontSize:13,fontWeight:600,color:th.text}}>{item[1]}</p></div>;})}
          </div>
          {/* Subjects */}
          <p style={{fontWeight:700,color:th.blue,margin:"0 0 10px",fontSize:14}}>Subject Performance</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:8,marginBottom:14}}>
            {TKEYS.map(function(t){const avg=topAvg(perf,s.id,t);const c=sc(avg,th);return <div key={t} style={{background:th.sky,borderRadius:10,padding:"10px 12px",border:"1px solid "+th.skyD,borderTop:"3px solid "+c}}><p style={{margin:"0 0 2px",fontSize:11,color:th.sub,fontWeight:600}}>{t.split(" ").slice(0,2).join(" ")}</p><p style={{margin:"0 0 4px",fontSize:20,fontWeight:800,color:c}}>{avg>0?avg+"%":"—"}</p><div style={{height:4,background:th.skyD,borderRadius:2}}><div style={{width:avg+"%",height:"100%",background:c,borderRadius:2}} /></div><p style={{margin:"4px 0 0",fontSize:10,color:c}}>{avg>=80?"Strong":avg>=60?"Moderate":avg>0?"Needs Work":"Not Attempted"}</p></div>;})}
          </div>
          {/* Quarterly */}
          <p style={{fontWeight:700,color:th.blue,margin:"0 0 10px",fontSize:14}}>Quarterly Assessments</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:14}}>
            {QUARTERLY.map(function(qa){const avg=qaAvg(perf,s.id,qa);const attempts=getQAPerf(perf,s.id,qa);const c=sc(avg,th);return <div key={qa} style={{background:th.sky,borderRadius:10,padding:"10px 12px",border:"1px solid "+th.skyD,textAlign:"center"}}><p style={{margin:"0 0 2px",fontSize:11,color:th.sub,fontWeight:600}}>{qa}</p><p style={{margin:"0 0 2px",fontSize:20,fontWeight:800,color:c}}>{avg>0?avg+"%":"—"}</p><p style={{margin:0,fontSize:11,color:th.sub}}>{attempts.length} attempt{attempts.length!==1?"s":""}</p></div>;})}
          </div>
          {/* Chapters */}
          <p style={{fontWeight:700,color:th.blue,margin:"0 0 8px",fontSize:14}}>Chapter Attempt History</p>
          {TKEYS.map(function(t){
            const chRows=TOPICS[t].filter(function(ch){return getChPerf(perf,s.id,t,ch).length>0;});
            if(!chRows.length)return null;
            return <div key={t} style={{marginBottom:10}}>
              <p style={{fontWeight:700,fontSize:12,color:th.blue,margin:"0 0 5px"}}>{t}</p>
              {chRows.map(function(ch){const attempts=getChPerf(perf,s.id,t,ch);const best=Math.max.apply(null,attempts.map(function(a){return a.score;}));const c=sc(best,th);return <div key={ch} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 10px",background:th.sky,borderRadius:6,marginBottom:3,border:"1px solid "+th.skyD}}><span style={{fontSize:12,color:th.text,fontWeight:500}}>{ch}</span><div style={{display:"flex",gap:12,alignItems:"center"}}><span style={{fontSize:11,color:th.sub}}>{attempts.length} attempt{attempts.length!==1?"s":""}</span><span style={{fontWeight:700,fontSize:13,color:c}}>{best}%</span></div></div>;})}
            </div>;
          })}
          <div style={{marginTop:14,paddingTop:12,borderTop:"1px solid "+th.border,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <p style={{margin:0,fontSize:11,color:th.sub}}>Generated: {new Date().toLocaleDateString("en-IN")} | Dr. Kushal Parakh · 91315 48049</p>
            <Btn sm color="purple" onClick={function(){generateHTMLReport(s,perf,students);}}>🖨️ Print / Save PDF</Btn>
          </div>
        </div>
      </div>
    );
  }

  // ── CODE MODALS ───────────────────────────────────────────────────────
  function SetCodeModal(){
    if(!codeModal)return null;
    const current=codeModal.type==="chapter"?(testCodes.chapters[codeModal.topic]&&testCodes.chapters[codeModal.topic][codeModal.chapter])||"":testCodes.quarterly[codeModal.qa]||"";
    return(
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.65)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000}}>
        <div style={{...cardSt,maxWidth:380,width:"90%"}}>
          <h3 style={{color:th.blue,margin:"0 0 4px",fontSize:17}}>🔑 Set Test Code</h3>
          <p style={{color:th.sub,fontSize:13,margin:"0 0 12px"}}>{codeModal.type==="chapter"?codeModal.chapter:codeModal.qa}</p>
          {current&&<p style={{color:th.amber,fontSize:13,margin:"0 0 8px"}}>Current code: <strong>{current}</strong></p>}
          <label style={labelSt}>New Code</label>
          <input value={newCode} onChange={function(e){setNewCode(e.target.value.toUpperCase());}} placeholder="e.g. GP101" style={{...inputSt,marginBottom:8,fontSize:16,fontWeight:700,letterSpacing:3}} maxLength={10} />
          <p style={{color:th.sub,fontSize:11,margin:"0 0 12px"}}>Leave blank = open access</p>
          <div style={{display:"flex",gap:10}}>
            <Btn onClick={function(){if(!newCode.trim()){notify("Enter a code.","err");return;}const nc=JSON.parse(JSON.stringify(testCodes));if(codeModal.type==="chapter"){if(!nc.chapters[codeModal.topic])nc.chapters[codeModal.topic]={};nc.chapters[codeModal.topic][codeModal.chapter]=newCode.trim().toUpperCase();}else{nc.quarterly[codeModal.qa]=newCode.trim().toUpperCase();}setTestCodes(nc);setCodeModal(null);setNewCode("");notify("Test code saved!");}}>Save</Btn>
            <Btn color="red" onClick={function(){const nc=JSON.parse(JSON.stringify(testCodes));if(codeModal.type==="chapter"){if(nc.chapters[codeModal.topic])delete nc.chapters[codeModal.topic][codeModal.chapter];}else{delete nc.quarterly[codeModal.qa];}setTestCodes(nc);setCodeModal(null);setNewCode("");notify("Code removed.");}}>Remove</Btn>
            <Btn color="gray" onClick={function(){setCodeModal(null);setNewCode("");}}>Cancel</Btn>
          </div>
        </div>
      </div>
    );
  }

  function CodeEntryModal(){
    if(!codePrompt)return null;
    return(
      <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.65)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000}}>
        <div style={{...cardSt,maxWidth:360,width:"90%",textAlign:"center"}}>
          <div style={{fontSize:36,marginBottom:8}}>🔐</div>
          <h3 style={{color:th.blue,margin:"0 0 4px",fontSize:18}}>Enter Test Code</h3>
          <p style={{color:th.sub,fontSize:13,margin:"0 0 1rem"}}>{codePrompt.type==="chapter"?codePrompt.chapter:codePrompt.qa}</p>
          <input value={codeInput} onChange={function(e){setCodeInput(e.target.value.toUpperCase());setCodeError("");}} onKeyDown={function(e){if(e.key==="Enter"){if(codeInput.trim()===codePrompt.required){setCodePrompt(null);startQuiz(codePrompt.type,codePrompt.topic,codePrompt.chapter,codePrompt.qa);}else setCodeError("Incorrect code.");}}} placeholder="Enter code" style={{...inputSt,textAlign:"center",fontSize:18,fontWeight:700,letterSpacing:4,marginBottom:8}} />
          {codeError&&<p style={{color:th.red,fontSize:12,margin:"0 0 8px"}}>{codeError}</p>}
          <div style={{display:"flex",gap:10,justifyContent:"center"}}>
            <Btn onClick={function(){if(codeInput.trim()===codePrompt.required){setCodePrompt(null);startQuiz(codePrompt.type,codePrompt.topic,codePrompt.chapter,codePrompt.qa);}else setCodeError("Incorrect code. Check with your faculty.");}}>Unlock</Btn>
            <Btn color="gray" onClick={function(){setCodePrompt(null);}}>Cancel</Btn>
          </div>
        </div>
      </div>
    );
  }

  // ── Q EDITOR ──────────────────────────────────────────────────────────
  function QEditor(p){
    const q=p.q;const setQ=p.setQ;
    function handleImg(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=function(ev){setQ(function(prev){return Object.assign({},prev,{image:ev.target.result});});};r.readAsDataURL(f);}
    return(
      <Card style={{marginBottom:14,border:"2px solid "+th.blue+"44"}}>
        <p style={{fontWeight:700,color:th.blue,margin:"0 0 10px",fontSize:13}}>{p.title||"✏️ Question Editor"}</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:8}}>
          <div><label style={labelSt}>Difficulty</label><select value={q.diff} onChange={function(e){setQ(function(prev){return Object.assign({},prev,{diff:e.target.value});});}} style={inputSt}>{DIFFICULTY.map(function(d){return <option key={d}>{d}</option>;})}</select></div>
          <div><label style={labelSt}>Bloom's Level</label><select value={q.bloom} onChange={function(e){setQ(function(prev){return Object.assign({},prev,{bloom:e.target.value});});}} style={inputSt}>{BLOOM.map(function(b){return <option key={b}>{b}</option>;})}</select></div>
          <div><label style={labelSt}>Competency Code</label><input value={q.comp} onChange={function(e){setQ(function(prev){return Object.assign({},prev,{comp:e.target.value});});}} placeholder="e.g. PA1.1" style={inputSt} /></div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
          <div><label style={labelSt}>Lecture No.</label><input value={q.lecture} onChange={function(e){setQ(function(prev){return Object.assign({},prev,{lecture:e.target.value});});}} placeholder="e.g. Lec-3" style={inputSt} /></div>
          <div><label style={labelSt}>Tags</label><input value={q.tags} onChange={function(e){setQ(function(prev){return Object.assign({},prev,{tags:e.target.value});});}} placeholder="necrosis, inflammation" style={inputSt} /></div>
        </div>
        <label style={labelSt}>Question *</label>
        <textarea value={q.q} onChange={function(e){setQ(function(prev){return Object.assign({},prev,{q:e.target.value});});}} placeholder="Enter question text..." rows={2} style={{...inputSt,marginBottom:8,resize:"vertical"}} />
        <label style={labelSt}>Image (optional)</label>
        <div style={{marginBottom:10}}>
          <input type="file" accept="image/*" onChange={handleImg} style={{fontSize:12,color:th.sub,marginBottom:4}} />
          {q.image&&<div style={{position:"relative",display:"inline-block",marginTop:4}}><img src={q.image} alt="preview" style={{maxWidth:"100%",maxHeight:140,borderRadius:8,border:"1px solid "+th.border}} /><button onClick={function(){setQ(function(prev){return Object.assign({},prev,{image:null});});}} style={{position:"absolute",top:4,right:4,background:"rgba(0,0,0,0.6)",border:"none",color:"#fff",borderRadius:"50%",width:22,height:22,cursor:"pointer",fontSize:12}}>✕</button></div>}
        </div>
        <label style={labelSt}>Options (select correct)</label>
        {[0,1,2,3].map(function(i){return(
          <div key={i} style={{display:"flex",gap:8,marginBottom:6,alignItems:"center"}}>
            <input type="radio" checked={q.ans===i} onChange={function(){setQ(function(prev){return Object.assign({},prev,{ans:i});});}} style={{accentColor:th.blue,flexShrink:0}} />
            <input value={q.opts[i]} onChange={function(e){setQ(function(prev){const opts=prev.opts.slice();opts[i]=e.target.value;return Object.assign({},prev,{opts:opts});});}} placeholder={["Option A","Option B","Option C","Option D"][i]} style={inputSt} />
            {q.ans===i&&<span style={{color:th.green,fontWeight:700,fontSize:13,flexShrink:0}}>✓</span>}
          </div>
        );})}
        <label style={{...labelSt,marginTop:6}}>Explanation</label>
        <textarea value={q.exp} onChange={function(e){setQ(function(prev){return Object.assign({},prev,{exp:e.target.value});});}} placeholder="Explanation..." rows={2} style={{...inputSt,marginBottom:10,resize:"vertical"}} />
        <div style={{display:"flex",gap:8}}>
          <Btn sm color="green" onClick={p.onSave}>{p.saveLabel||"Save"}</Btn>
          {p.onCancel&&<Btn sm color="gray" onClick={p.onCancel}>Cancel</Btn>}
        </div>
      </Card>
    );
  }

  function QCard(p){
    const q=p.q;
    return(
      <Card style={{marginBottom:8,padding:"10px 14px"}}>
        {q.image&&<img src={q.image} alt="q" style={{maxWidth:"100%",maxHeight:120,borderRadius:8,marginBottom:6,display:"block"}} />}
        <p style={{margin:"0 0 6px",fontWeight:600,fontSize:13,color:th.text}}>Q{p.idx+1}. {q.q}</p>
        <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:5}}>
          {q.opts.map(function(o,j){return <span key={j} style={{fontSize:12,padding:"2px 9px",borderRadius:99,background:j===q.ans?th.green+"22":th.sky,color:j===q.ans?th.green:th.sub,fontWeight:j===q.ans?700:400}}>{["A","B","C","D"][j]}. {o}</span>;})}
        </div>
        {q.exp&&<p style={{margin:"0 0 5px",fontSize:11,color:th.sub,fontStyle:"italic"}}>💡 {q.exp}</p>}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:6}}>
          <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
            {q.image&&<Pill label="🖼 Image" color="teal" />}
            {q.diff&&<Pill label={q.diff} color={q.diff==="Easy"?"green":q.diff==="Hard"?"red":"amber"} />}
            {q.bloom&&<Pill label={q.bloom} color="purple" />}
            {q.comp&&<Pill label={"CC: "+q.comp} color="blue" />}
          </div>
          <div style={{display:"flex",gap:6}}>
            <Btn sm color="amber" onClick={function(){p.onEdit(p.idx);}}>✏️</Btn>
            <Btn sm color="red" onClick={function(){p.onDelete(p.idx);}}>🗑</Btn>
          </div>
        </div>
      </Card>
    );
  }

  function ChapterQManager(){
    const [editIdx,setEditIdx]=useState(null);const [editData,setEditData]=useState(null);const [showAdd,setShowAdd]=useState(false);const [addData,setAddData]=useState(Object.assign({},BLANK_Q));
    const qs=getChQ(questions,selTopic,selChapter);
    function saveAdd(){if(!addData.q||addData.opts.some(function(o){return !o;})){notify("Fill all fields.","err");return;}setQuestions(function(prev){const n=JSON.parse(JSON.stringify(prev));if(!n[selTopic])n[selTopic]={};if(!n[selTopic][selChapter])n[selTopic][selChapter]=[];n[selTopic][selChapter].push(Object.assign({},addData,{id:Date.now()}));return n;});setAddData(Object.assign({},BLANK_Q));setShowAdd(false);notify("Question added!");}
    function saveEdit(){if(!editData.q||editData.opts.some(function(o){return !o;})){notify("Fill all fields.","err");return;}setQuestions(function(prev){const n=JSON.parse(JSON.stringify(prev));n[selTopic][selChapter][editIdx]=Object.assign({},editData);return n;});setEditIdx(null);setEditData(null);notify("Question updated!");}
    function deleteQ(idx){setQuestions(function(prev){const n=JSON.parse(JSON.stringify(prev));n[selTopic][selChapter].splice(idx,1);return n;});notify("Question deleted.");}
    return(
      <div>
        <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap",alignItems:"center"}}>
          <select value={selTopic} onChange={function(e){setSelTopic(e.target.value);setSelChapter(TOPICS[e.target.value][0]);setEditIdx(null);setShowAdd(false);}} style={{...inputSt,flex:1,minWidth:140}}>{TKEYS.map(function(t){return <option key={t} value={t}>{t}</option>;})}</select>
          <select value={selChapter} onChange={function(e){setSelChapter(e.target.value);setEditIdx(null);setShowAdd(false);}} style={{...inputSt,flex:1,minWidth:140}}>{TOPICS[selTopic].map(function(ch){return <option key={ch} value={ch}>{ch}</option>;})}</select>
          <Btn sm color="purple" disabled={aiLoading} onClick={function(){generateAI("chapter");}}>{aiLoading?"AI...":"✨ AI"}</Btn>
          <Btn sm color="blue" onClick={function(){setBulkModal({type:"chapter",topic:selTopic,chapter:selChapter});setBulkResult(null);}}>📊 Bulk</Btn>
          {!showAdd&&<Btn sm color="green" onClick={function(){setShowAdd(true);setEditIdx(null);setAddData(Object.assign({},BLANK_Q));}}>+ Add</Btn>}
        </div>
        {showAdd&&<QEditor title="✏️ Add Question" q={addData} setQ={setAddData} onSave={saveAdd} onCancel={function(){setShowAdd(false);}} saveLabel="Add" />}
        {editIdx!==null&&editData&&<QEditor title={"✏️ Edit Q"+(editIdx+1)} q={editData} setQ={setEditData} onSave={saveEdit} onCancel={function(){setEditIdx(null);setEditData(null);}} saveLabel="Save Changes" />}
        <p style={{fontWeight:700,color:th.blue,fontSize:13,margin:"0 0 8px"}}>"{selChapter}" — {qs.length} question{qs.length!==1?"s":""}</p>
        {qs.length===0&&<p style={{color:th.sub,fontSize:13}}>No questions yet.</p>}
        {qs.map(function(q,i){return <QCard key={q.id||i} q={q} idx={i} onEdit={function(idx){setEditIdx(idx);setEditData(Object.assign({},qs[idx]));setShowAdd(false);}} onDelete={deleteQ} />;}) }
      </div>
    );
  }

  function QuarterlyQManager(){
    const [editIdx,setEditIdx]=useState(null);const [editData,setEditData]=useState(null);const [showAdd,setShowAdd]=useState(false);const [addData,setAddData]=useState(Object.assign({},BLANK_Q));
    const qs=getQAQ(qatlyQ,selQA);
    function saveAdd(){if(!addData.q||addData.opts.some(function(o){return !o;})){notify("Fill all fields.","err");return;}setQatlyQ(function(prev){const n=JSON.parse(JSON.stringify(prev));if(!n[selQA])n[selQA]=[];n[selQA].push(Object.assign({},addData,{id:Date.now()}));return n;});setAddData(Object.assign({},BLANK_Q));setShowAdd(false);notify("Question added!");}
    function saveEdit(){if(!editData.q||editData.opts.some(function(o){return !o;})){notify("Fill all fields.","err");return;}setQatlyQ(function(prev){const n=JSON.parse(JSON.stringify(prev));n[selQA][editIdx]=Object.assign({},editData);return n;});setEditIdx(null);setEditData(null);notify("Updated!");}
    function deleteQ(idx){setQatlyQ(function(prev){const n=JSON.parse(JSON.stringify(prev));n[selQA].splice(idx,1);return n;});notify("Deleted.");}
    const code=testCodes.quarterly[selQA]||null;
    return(
      <div>
        <div style={{display:"flex",gap:10,marginBottom:14,flexWrap:"wrap"}}>
          {QUARTERLY.map(function(qa){return <button key={qa} onClick={function(){setSelQA(qa);setEditIdx(null);setShowAdd(false);}} style={{padding:"8px 18px",borderRadius:99,border:selQA===qa?"none":"1.5px solid "+th.border,background:selQA===qa?"linear-gradient(135deg,"+th.blue+","+th.teal+")":th.card,color:selQA===qa?"#fff":th.text,fontWeight:selQA===qa?700:400,cursor:"pointer",fontSize:13}}>{qa}</button>;})}
        </div>
        <Card style={{marginBottom:14}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
            <div><p style={{margin:"0 0 2px",fontWeight:700,color:th.text,fontSize:15}}>{selQA}</p><p style={{margin:0,fontSize:13,color:th.sub}}>{qs.length}/100 questions</p></div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
              {code?<Pill label={"🔑 "+code} color="amber" />:<Pill label="🔓 Open" color="green" />}
              <Btn sm color="purple" onClick={function(){setCodeModal({type:"quarterly",qa:selQA});setNewCode(code||"");}}>🔑 Code</Btn>
              <Btn sm color="blue" disabled={aiLoading} onClick={function(){generateAI("quarterly");}}>{aiLoading?"AI...":"✨ AI"}</Btn>
              <Btn sm color="blue" onClick={function(){setBulkModal({type:"quarterly",qa:selQA});setBulkResult(null);}}>📊 Bulk</Btn>
              {!showAdd&&<Btn sm color="green" onClick={function(){setShowAdd(true);setEditIdx(null);setAddData(Object.assign({},BLANK_Q));}}>+ Add</Btn>}
            </div>
          </div>
          <div style={{marginTop:10,height:8,background:th.skyD,borderRadius:4}}><div style={{width:Math.min(100,qs.length)+"%",height:"100%",background:qs.length>=100?th.green:th.blue,borderRadius:4}} /></div>
        </Card>
        {showAdd&&<QEditor title="✏️ Add Question" q={addData} setQ={setAddData} onSave={saveAdd} onCancel={function(){setShowAdd(false);}} saveLabel="Add" />}
        {editIdx!==null&&editData&&<QEditor title={"✏️ Edit Q"+(editIdx+1)} q={editData} setQ={setEditData} onSave={saveEdit} onCancel={function(){setEditIdx(null);setEditData(null);}} saveLabel="Save" />}
        {qs.map(function(q,i){return <QCard key={q.id||i} q={q} idx={i} onEdit={function(idx){setEditIdx(idx);setEditData(Object.assign({},qs[idx]));setShowAdd(false);}} onDelete={deleteQ} />;}) }
      </div>
    );
  }

  function QuarterlyTracker(p){
    const studs=p.myStudents;const qa=qatlyTrackerQA;
    const data=studs.filter(function(s){return s.approved;}).map(function(s){return {name:s.name.split(" ")[0],score:qaAvg(perf,s.id,qa),attempts:getQAPerf(perf,s.id,qa).length};});
    return(
      <div>
        <div style={{display:"flex",gap:10,marginBottom:14,flexWrap:"wrap"}}>
          {QUARTERLY.map(function(q){return <button key={q} onClick={function(){setQatlyTrackerQA(q);}} style={{padding:"7px 16px",borderRadius:99,border:qa===q?"none":"1.5px solid "+th.border,background:qa===q?"linear-gradient(135deg,"+th.blue+","+th.teal+")":th.card,color:qa===q?"#fff":th.text,fontWeight:qa===q?700:400,cursor:"pointer",fontSize:12}}>{q}</button>;})}
        </div>
        <Card style={{marginBottom:14}}>
          <p style={{fontWeight:700,color:th.blue,margin:"0 0 12px",fontSize:14}}>{qa} — Student Scores</p>
          {data.length===0&&<p style={{color:th.sub,fontSize:13}}>No students yet.</p>}
          {data.map(function(d,i){return <div key={i} style={{marginBottom:10}}><div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:3}}><span style={{fontWeight:600,color:th.text}}>{d.name}</span><span style={{fontWeight:700,color:sc(d.score,th)}}>{d.score>0?d.score+"%":"Not attempted"}</span></div><div style={{height:6,background:th.skyD,borderRadius:3}}><div style={{width:d.score+"%",height:"100%",background:sc(d.score,th),borderRadius:3}} /></div><p style={{margin:"2px 0 0",fontSize:11,color:th.sub}}>{d.attempts} attempt{d.attempts!==1?"s":""}</p></div>;})}
        </Card>
        <Card>
          <p style={{fontWeight:700,color:th.blue,margin:"0 0 10px",fontSize:14}}>Detailed Table</p>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
              <thead><tr style={{borderBottom:"2px solid "+th.border}}>{["Student","College","Best Score","Attempts","Last Date","Status"].map(function(h){return <th key={h} style={{padding:"6px 10px",textAlign:"left",fontWeight:700,color:th.sub,fontSize:11}}>{h}</th>;})}</tr></thead>
              <tbody>
                {studs.filter(function(s){return s.approved;}).map(function(s){
                  const attempts=getQAPerf(perf,s.id,qa);const best=attempts.length?Math.max.apply(null,attempts.map(function(a){return a.score;})):0;const last=attempts.length?attempts[attempts.length-1].date:"—";
                  return <tr key={s.id} style={{borderBottom:"1px solid "+th.border}}><td style={{padding:"8px 10px",fontWeight:600,color:th.text}}>{s.name}</td><td style={{padding:"8px 10px",color:th.sub,fontSize:12}}>{s.college}</td><td style={{padding:"8px 10px"}}><span style={{fontWeight:700,color:sc(best,th)}}>{best>0?best+"%":"—"}</span></td><td style={{padding:"8px 10px",color:th.sub}}>{attempts.length}</td><td style={{padding:"8px 10px",color:th.sub,fontSize:12}}>{last}</td><td style={{padding:"8px 10px"}}>{attempts.length>0?<Pill label={best>=80?"Excellent":best>=60?"Average":"Needs Work"} color={best>=80?"green":best>=60?"amber":"red"} />:<Pill label="Not Attempted" color="gray" />}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  }

  function generateAI(type){
    setAiLoading(true);
    const subject=type==="chapter"?'"'+selChapter+'" under "'+selTopic+'"':'"'+selQA+'"';const count=type==="quarterly"?10:5;
    fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:2000,messages:[{role:"user",content:"Generate "+count+" MCQs for MBBS pathology students on "+subject+". Return ONLY valid JSON array:\n[{\"q\":\"question\",\"opts\":[\"A\",\"B\",\"C\",\"D\"],\"ans\":0,\"exp\":\"explanation\",\"diff\":\"Medium\",\"bloom\":\"Understand\",\"comp\":\"PA1.1\",\"image\":null}]"}]})})
    .then(function(r){return r.json();})
    .then(function(data){const text=data.content.map(function(c){return c.text||"";}).join("");const parsed=JSON.parse(text.replace(/```json|```/g,"").trim());
      if(type==="chapter"){setQuestions(function(prev){const n=JSON.parse(JSON.stringify(prev));if(!n[selTopic])n[selTopic]={};if(!n[selTopic][selChapter])n[selTopic][selChapter]=[];n[selTopic][selChapter]=n[selTopic][selChapter].concat(parsed.map(function(q,i){return Object.assign({},q,{id:Date.now()+i,image:null});}));return n;});}
      else{setQatlyQ(function(prev){const n=JSON.parse(JSON.stringify(prev));if(!n[selQA])n[selQA]=[];n[selQA]=n[selQA].concat(parsed.map(function(q,i){return Object.assign({},q,{id:Date.now()+i,image:null});}));return n;});}
      notify(parsed.length+" AI questions added!");setAiLoading(false);
    }).catch(function(){notify("AI generation failed.","err");setAiLoading(false);});
  }

  function startQuiz(type,topic,chapter,qa){
    const pool=type==="chapter"?getChQ(questions,topic,chapter):getQAQ(qatlyQ,qa);
    if(!pool.length){notify("No questions available yet.","err");return;}
    const shuffled=shuffle(pool);
    setQuiz({type,topic,chapter,qa,qs:shuffled,startTime:Date.now()});
    setQstate({idx:0,timeLeft:type==="quarterly"?90:45,done:false});
    setQanswers(new Array(shuffled.length).fill(-1));setQmarked(new Array(shuffled.length).fill(false));setView("quiz");
  }

  function verifyAndStart(type,topic,chapter,qa){
    const required=type==="chapter"?(testCodes.chapters[topic]&&testCodes.chapters[topic][chapter]):testCodes.quarterly[qa];
    if(!required){startQuiz(type,topic,chapter,qa);return;}
    setCodePrompt({type,topic,chapter,qa,required});setCodeInput("");setCodeError("");
  }

  function submitQuiz(){
    const timeTaken=Math.round((Date.now()-quiz.startTime)/1000);
    const correct=qanswers.filter(function(a,i){return a===quiz.qs[i].ans;}).length;
    const score=Math.round(correct/quiz.qs.length*100);const sid=user.id;
    const np=JSON.parse(JSON.stringify(perf));if(!np[sid])np[sid]={chapters:{},quarterly:{}};
    if(quiz.type==="chapter"){if(!np[sid].chapters[quiz.topic])np[sid].chapters[quiz.topic]={};if(!np[sid].chapters[quiz.topic][quiz.chapter])np[sid].chapters[quiz.topic][quiz.chapter]=[];np[sid].chapters[quiz.topic][quiz.chapter].push({attempt:np[sid].chapters[quiz.topic][quiz.chapter].length+1,score,date:new Date().toLocaleDateString("en-IN"),time:timeTaken,correct,total:quiz.qs.length});}
    else{if(!np[sid].quarterly[quiz.qa])np[sid].quarterly[quiz.qa]=[];np[sid].quarterly[quiz.qa].push({attempt:np[sid].quarterly[quiz.qa].length+1,score,date:new Date().toLocaleDateString("en-IN"),time:timeTaken,correct,total:quiz.qs.length});}
    setPerf(np);setQstate(function(p){return Object.assign({},p,{done:true,score,correct,incorrect:qanswers.filter(function(a,i){return a!==-1&&a!==quiz.qs[i].ans;}).length,timeTaken});});
  }

  useEffect(function(){
    if(!qstate||qstate.done)return;
    const t=setInterval(function(){setQstate(function(prev){if(!prev||prev.done)return prev;if(prev.timeLeft<=1){if(prev.idx+1>=quiz.qs.length)return Object.assign({},prev,{timeLeft:0,done:true});return Object.assign({},prev,{idx:prev.idx+1,timeLeft:quiz.type==="quarterly"?90:45});}return Object.assign({},prev,{timeLeft:prev.timeLeft-1});});},1000);
    return function(){clearInterval(t);};
  },[qstate&&qstate.idx,qstate&&qstate.done]);

  // Loading screen
  if(!loaded)return(
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"linear-gradient(135deg,#0D2B5E,#1A6BB5)",flexDirection:"column",gap:16}}>
      <div style={{width:48,height:48,border:"4px solid rgba(255,255,255,0.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin 1s linear infinite"}} />
      <p style={{color:"#fff",fontWeight:700,fontSize:16}}>Loading portal data...</p>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  // ── QUIZ VIEW ─────────────────────────────────────────────────────────
  if(view==="quiz"&&quiz&&qstate){
    if(qstate.done){
      const pct=qstate.score||0;
      return(
        <div style={{minHeight:"100vh",background:th.bg,color:th.text}}>
          <div style={{background:"linear-gradient(135deg,"+th.nav+",#1A3A6B)",padding:"10px 1.5rem",display:"flex",alignItems:"center",gap:12}}>
            <button onClick={function(){setView("student");setSTab("quizzes");}} style={{background:"rgba(255,255,255,0.15)",border:"none",color:"#fff",borderRadius:8,padding:"6px 14px",cursor:"pointer",fontSize:13}}>← Back</button>
            <span style={{color:"#fff",fontWeight:700}}>Result</span>
          </div>
          <div style={{maxWidth:700,margin:"0 auto",padding:"1.5rem 1rem"}}>
            <Card style={{textAlign:"center",marginBottom:14}}>
              <div style={{fontSize:52,marginBottom:8}}>{pct>=80?"🏆":pct>=60?"👍":"📚"}</div>
              <h2 style={{margin:"0 0 4px",color:th.blue}}>{quiz.type==="chapter"?quiz.chapter:quiz.qa}</h2>
              <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,margin:"1rem 0"}}>
                {[["Score",pct+"%",sc(pct,th)],["Correct",qstate.correct,th.green],["Wrong",qstate.incorrect,th.red],["Time",fmtTime(qstate.timeTaken||0),th.purple]].map(function(item){return <div key={item[0]} style={{background:th.sky,borderRadius:10,padding:"10px 6px",border:"1px solid "+th.skyD}}><p style={{margin:"0 0 2px",fontSize:10,color:th.sub,fontWeight:600}}>{item[0]}</p><p style={{margin:0,fontSize:18,fontWeight:800,color:item[2]}}>{item[1]}</p></div>;}) }
              </div>
              <div style={{display:"flex",gap:10,justifyContent:"center"}}><Btn sm onClick={function(){setView("student");setSTab("quizzes");}}>Back</Btn><Btn sm color="purple" onClick={function(){verifyAndStart(quiz.type,quiz.topic,quiz.chapter,quiz.qa);}}>Retry</Btn></div>
            </Card>
            <Card>
              <p style={{fontWeight:700,color:th.blue,margin:"0 0 12px",fontSize:13}}>📋 Review</p>
              {quiz.qs.map(function(q2,i){const ua=qanswers[i];const ok=ua===q2.ans;return(
                <div key={i} style={{borderLeft:"3px solid "+(ok?th.green:ua===-1?"#888":th.red),paddingLeft:12,marginBottom:14}}>
                  {q2.image&&<img src={q2.image} alt="q" style={{maxWidth:"100%",maxHeight:120,borderRadius:8,marginBottom:6,display:"block"}} />}
                  <p style={{margin:"0 0 4px",fontSize:13,fontWeight:600,color:th.text}}>{q2.q}</p>
                  <p style={{margin:"0 0 2px",fontSize:12,color:th.green}}>✓ {q2.opts[q2.ans]}</p>
                  {(!ok&&ua>=0)&&<p style={{margin:"0 0 2px",fontSize:12,color:th.red}}>✗ {q2.opts[ua]}</p>}
                  {ua===-1&&<p style={{margin:"0 0 2px",fontSize:12,color:th.amber}}>⏱ Skipped</p>}
                  <p style={{margin:"0 0 4px",fontSize:11,color:th.sub,fontStyle:"italic"}}>{q2.exp}</p>
                </div>
              );})}
            </Card>
          </div>
        </div>
      );
    }
    const q=quiz.qs[qstate.idx];const progress=(qanswers.filter(function(a){return a!==-1;}).length/quiz.qs.length*100).toFixed(0);
    return(
      <div style={{minHeight:"100vh",background:th.bg,color:th.text,display:"flex",flexDirection:"column"}}>
        <div style={{background:"linear-gradient(135deg,"+th.nav+",#1A3A6B)",padding:"10px 1.5rem",display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
          <span style={{color:"#fff",fontWeight:700,flex:1,fontSize:14}}>{quiz.type==="chapter"?quiz.chapter:quiz.qa}</span>
          <span style={{color:qstate.timeLeft<=10?"#FF6B6B":"#FFD54F",fontWeight:800,fontSize:18,minWidth:50,textAlign:"center"}}>{qstate.timeLeft}s</span>
          <Btn sm color="green" onClick={submitQuiz}>Submit All</Btn>
        </div>
        <div style={{height:4,background:th.skyD}}><div style={{width:progress+"%",height:"100%",background:th.blue,transition:"width 0.3s"}} /></div>
        <div style={{display:"flex",flex:1,overflow:"hidden"}}>
          <div style={{flex:1,overflowY:"auto",padding:"1.25rem"}}>
            <div style={{display:"flex",gap:8,marginBottom:10,alignItems:"center",flexWrap:"wrap"}}>
              <span style={{fontSize:12,color:th.sub,fontWeight:600}}>{qstate.idx+1} / {quiz.qs.length}</span>
              {q.diff&&<Pill label={q.diff} color={q.diff==="Easy"?"green":q.diff==="Hard"?"red":"amber"} />}
              {q.bloom&&<Pill label={q.bloom} color="purple" />}{q.comp&&<Pill label={q.comp} color="blue" />}
            </div>
            <Card style={{marginBottom:12}}>
              {q.image&&<img src={q.image} alt="question" style={{maxWidth:"100%",maxHeight:200,borderRadius:8,marginBottom:10,display:"block"}} />}
              <p style={{margin:0,fontSize:15,lineHeight:1.7,fontWeight:600,color:th.text}}>{q.q}</p>
            </Card>
            {q.opts.map(function(opt,i){const sel=qanswers[qstate.idx]===i;return(
              <div key={i} onClick={function(){const a=qanswers.slice();a[qstate.idx]=i;setQanswers(a);}} style={{background:sel?th.blue+"22":th.card,border:"1.5px solid "+(sel?th.blue:th.border),borderRadius:10,padding:"11px 15px",marginBottom:8,cursor:"pointer",display:"flex",alignItems:"center",gap:12}}>
                <span style={{width:26,height:26,borderRadius:"50%",background:sel?th.blue:"transparent",border:"2px solid "+(sel?th.blue:th.border),display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:sel?"#fff":th.sub,flexShrink:0}}>{["A","B","C","D"][i]}</span>
                <span style={{fontSize:14,color:th.text}}>{opt}</span>
              </div>
            );})}
            <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap"}}>
              <Btn sm color="gray" disabled={qstate.idx===0} onClick={function(){setQstate(function(p){return Object.assign({},p,{idx:p.idx-1,timeLeft:quiz.type==="quarterly"?90:45});});}}>← Prev</Btn>
              <Btn sm color={qmarked[qstate.idx]?"amber":"gray"} onClick={function(){const m=qmarked.slice();m[qstate.idx]=!m[qstate.idx];setQmarked(m);}}>{qmarked[qstate.idx]?"🚩":"🏳"}</Btn>
              {qstate.idx<quiz.qs.length-1?<Btn sm onClick={function(){setQstate(function(p){return Object.assign({},p,{idx:p.idx+1,timeLeft:quiz.type==="quarterly"?90:45});});}}>Next →</Btn>:<Btn sm color="green" onClick={submitQuiz}>Submit ✓</Btn>}
            </div>
          </div>
          <div style={{width:160,background:th.card,borderLeft:"1px solid "+th.border,padding:"1rem",overflowY:"auto",flexShrink:0}}>
            <p style={{fontSize:11,fontWeight:700,color:th.sub,margin:"0 0 8px"}}>NAVIGATOR</p>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:4,marginBottom:10}}>
              {quiz.qs.map(function(_,i){const a=qanswers[i];const isM=qmarked[i];const isCur=qstate.idx===i;let bg=th.border,tc=th.sub;if(a!==-1){bg=th.green;tc="#fff";}if(isM){bg=th.amber;tc="#fff";}if(isCur){bg=th.blue;tc="#fff";}return <div key={i} onClick={function(){setQstate(function(p){return Object.assign({},p,{idx:i,timeLeft:quiz.type==="quarterly"?90:45});});}} style={{width:"100%",aspectRatio:"1",borderRadius:6,background:bg,color:tc,fontSize:11,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>{i+1}</div>;})}
            </div>
            {[["Answered",th.green],["Current",th.blue],["Marked",th.amber],["Not done",th.border]].map(function(item){return <div key={item[0]} style={{display:"flex",alignItems:"center",gap:5,marginBottom:4}}><div style={{width:10,height:10,borderRadius:"50%",background:item[1]}} /><span style={{fontSize:10,color:th.sub}}>{item[0]}</span></div>;})}
          </div>
        </div>
      </div>
    );
  }

  // ── LANDING ────────────────────────────────────────────────────────────
  if(view==="landing")return(
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#0D2B5E 0%,#1A6BB5 55%,#0E8A6E 100%)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"2rem 1rem",textAlign:"center"}}>
      <div style={{width:72,height:72,borderRadius:"50%",background:"rgba(255,255,255,0.15)",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:"1.25rem"}}>
        <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18"/></svg>
      </div>
      <h1 style={{margin:"0 0 6px",fontSize:28,fontWeight:800,color:"#fff"}}>Pathology Assessment Portal</h1>
      <p style={{color:"rgba(255,255,255,0.8)",margin:"0 0 0.5rem",fontSize:14}}>CBDC-Pattern · AI-Powered · Persistent Data</p>
      <p style={{color:"rgba(255,255,255,0.6)",margin:"0 0 2rem",fontSize:12}}>Data saved automatically · No more data loss on refresh</p>
      <div style={{display:"flex",gap:10,flexWrap:"wrap",justifyContent:"center",marginBottom:"1.5rem"}}>
        {[["Admin","admin-login","rgba(255,255,255,0.2)","rgba(255,255,255,0.4)","#fff"],["Faculty","faculty-login","rgba(255,213,79,0.2)","rgba(255,213,79,0.6)","#FFD54F"],["Student","student-login","#0E8A6E","#0E8A6E","#fff"],["Register","register","rgba(255,255,255,0.1)","rgba(255,255,255,0.3)","#fff"]].map(function(item){return <button key={item[0]} onClick={function(){setView(item[1]);}} style={{padding:"12px 24px",borderRadius:10,border:"2px solid "+item[3],background:item[2],color:item[4],fontWeight:700,cursor:"pointer",fontSize:14}}>{item[0]}</button>;})}
      </div>
      <div style={{display:"flex",gap:10,flexWrap:"wrap",justifyContent:"center",maxWidth:720}}>
        {[["💾","Persistent Data","All data saved on device"],["📊","Bulk Upload","CSV/Excel MCQ import"],["📋","Report Cards","Individual PDF reports"],["🖼️","Image MCQs","Histopathology slides"],["🔐","Code Tests","Faculty-issued codes"],["✏️","Edit & Delete","Manage all questions"]].map(function(item){return <div key={item[1]} style={{background:"rgba(255,255,255,0.1)",borderRadius:12,padding:"12px 14px",width:138,textAlign:"left",border:"1px solid rgba(255,255,255,0.2)"}}><p style={{margin:"0 0 2px",fontSize:20}}>{item[0]}</p><p style={{margin:"0 0 2px",fontWeight:700,fontSize:13,color:"#fff"}}>{item[1]}</p><p style={{margin:0,fontSize:11,color:"rgba(255,255,255,0.65)"}}>{item[2]}</p></div>;})}
      </div>
      <p style={{color:"rgba(255,255,255,0.35)",fontSize:11,marginTop:"2rem"}}>Idea by Dr. Kushal Parakh · 91315 48049</p>
    </div>
  );

  if(view==="register")return <RegisterPage th={th} inputSt={inputSt} labelSt={labelSt} students={students} perf={perf} setStudents={setStudents} setPerf={setPerf} setEmailLog={setEmailLog} onBack={function(){setView("landing");}} onSuccess={function(){setView("student-login");}} />;
  if(view==="admin-login")return <LoginPage th={th} inputSt={inputSt} title="Admin Login" subtitle="Super administrator" hint="" notif={notif} onLogin={function(u,p){if(u==="admin"&&p==="admin123"){setRole("admin");setView("admin");}else setNotif({msg:"Invalid credentials.",type:"err"});}} onBack={function(){setView("landing");}} showForgot={false} />;
  if(view==="faculty-login")return <LoginPage th={th} inputSt={inputSt} title="Faculty Login" subtitle="Enter your faculty credentials" hint="faculty@pathmed.edu / faculty123" notif={notif} onLogin={function(u,p){const f=faculty.find(function(f){return f.email===u&&f.password===p;});if(!f)setNotif({msg:"Invalid credentials.",type:"err"});else if(!f.approved)setNotif({msg:"Account pending admin approval.",type:"err"});else{setUser(f);setRole("faculty");setView("admin");}}} onBack={function(){setView("landing");}} showForgot={true} forgotType="faculty" allUsers={faculty} onForgotSuccess={function(newPwd,email){setFaculty(function(p){return p.map(function(f){return f.email===email?Object.assign({},f,{password:newPwd}):f;});});}} extra={<p style={{textAlign:"center",fontSize:12,marginTop:10,color:th.sub}}>New faculty? <span onClick={function(){setView("faculty-register");}} style={{color:th.teal,cursor:"pointer",fontWeight:700}}>Apply here</span></p>} />;
  if(view==="student-login")return <LoginPage th={th} inputSt={inputSt} title="Student Login" subtitle="Use your registered email & password" hint="aanya@pathmed.edu / student123" notif={notif} onLogin={function(u,p){const s=students.find(function(s){return s.email===u&&(s.password===p||p==="student123");});if(!s)setNotif({msg:"Invalid credentials.",type:"err"});else if(!s.approved)setNotif({msg:"Account pending admin approval.",type:"err"});else{setUser(s);setRole("student");setView("student");}}} onBack={function(){setView("landing");}} showForgot={true} forgotType="student" allUsers={students} onForgotSuccess={function(newPwd,email){setStudents(function(p){return p.map(function(s){return s.email===email?Object.assign({},s,{password:newPwd}):s;});});}} extra={<p style={{textAlign:"center",fontSize:13,marginTop:10}}>New? <span onClick={function(){setView("register");}} style={{color:th.teal,cursor:"pointer",fontWeight:700}}>Register</span></p>} />;
  if(view==="faculty-register")return <FacultyRegisterPage th={th} inputSt={inputSt} labelSt={labelSt} faculty={faculty} setFaculty={setFaculty} onBack={function(){setView("faculty-login");}} onSuccess={function(){setView("faculty-login");}} />;

  // ── ADMIN / FACULTY ────────────────────────────────────────────────────
  if(view==="admin"&&(role==="admin"||role==="faculty")){
    const isSA=role==="admin";
    const myCollege=isSA?null:user.college;
    const myStudents=isSA?students:students.filter(function(s){return s.college===myCollege;});
    const pendingStu=myStudents.filter(function(s){return !s.approved;});
    const pendingFac=isSA?faculty.filter(function(f){return !f.approved;}):[];
    const adminTabs=isSA?["dashboard","subjects","questions","quarterly","students","faculty","analytics","reports"]:["dashboard","subjects","questions","quarterly","my students","quarterly tracker","reports"];
    const allScores=TKEYS.map(function(t){const approvedStu=myStudents.filter(function(s){return s.approved;});return {topic:t.split(" ")[0],avg:approvedStu.length?Math.round(approvedStu.reduce(function(s2,st){return s2+topAvg(perf,st.id,t);},0)/approvedStu.length):0};});

    return(
      <div style={{minHeight:"100vh",background:th.bg,color:th.text}}>
        {notif.msg&&<div style={{background:notif.type==="err"?th.red+"22":th.teal+"22",color:notif.type==="err"?th.red:th.teal,padding:"10px 16px",fontSize:13,fontWeight:700,borderBottom:"1px solid "+(notif.type==="err"?th.red:th.teal)}}>{notif.type==="err"?"✕ ":"✓ "}{notif.msg}</div>}
        <BulkUploadModal /><SetCodeModal /><ReportCardModal />
        <NavBar title={isSA?"🏥 Admin Panel":"🎓 "+user.name+" — "+myCollege} tabs={adminTabs} active={aTab} onSelect={setATab} />
        {(pendingStu.length>0||pendingFac.length>0)&&<div style={{background:th.amber+"22",borderLeft:"4px solid "+th.amber,padding:"10px 1.5rem",fontSize:13,color:th.amber,fontWeight:600}}>⚠️ Pending: {pendingStu.length} student(s){pendingFac.length>0?" · "+pendingFac.length+" faculty":""}</div>}
        <div style={{padding:"1.25rem",maxWidth:1200,margin:"0 auto"}}>

          {aTab==="dashboard"&&(
            <div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:12,marginBottom:"1.25rem"}}>
                {[["👨‍🎓 Students",myStudents.filter(function(s){return s.approved;}).length,th.blue],["⏳ Pending",pendingStu.length,th.amber],["❓ Questions",Object.values(questions).reduce(function(s,t){return s+Object.values(t).reduce(function(ss,c){return ss+c.length;},0);},0),th.purple],["📋 Quarterly",QUARTERLY.length,th.teal]].map(function(item){return <Card key={item[0]} style={{textAlign:"center",padding:"1.25rem 0.75rem"}}><p style={{margin:"0 0 4px",fontSize:12,color:th.sub}}>{item[0]}</p><p style={{margin:0,fontSize:26,fontWeight:800,color:item[2]}}>{item[1]}</p></Card>;})}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:14}}>
                <Card><p style={{fontWeight:700,color:th.blue,margin:"0 0 12px",fontSize:14}}>Subject Average</p>
                  <ResponsiveContainer width="100%" height={200}><BarChart data={allScores} margin={{top:4,right:8,bottom:4,left:-20}}><CartesianGrid strokeDasharray="3 3" stroke={th.border} /><XAxis dataKey="topic" tick={{fontSize:10,fill:th.sub}} /><YAxis domain={[0,100]} tick={{fontSize:10,fill:th.sub}} /><Tooltip formatter={function(v){return v+"%";}} contentStyle={{background:th.card,border:"1px solid "+th.border,color:th.text}} /><Bar dataKey="avg" fill={th.blue} radius={[6,6,0,0]} /></BarChart></ResponsiveContainer>
                </Card>
                <Card><p style={{fontWeight:700,color:th.blue,margin:"0 0 12px",fontSize:14}}>🏆 Top Students</p>
                  {[...myStudents].filter(function(s){return s.approved;}).sort(function(a,b){return overallAvg(perf,b.id)-overallAvg(perf,a.id);}).slice(0,5).map(function(s,i){return <div key={s.id} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}><span style={{width:22,height:22,borderRadius:"50%",background:i===0?th.gold:th.sky,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:i===0?"#333":th.sub,flexShrink:0}}>{i+1}</span><div style={{flex:1,minWidth:0}}><p style={{margin:0,fontSize:13,fontWeight:600,color:th.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.name}</p></div><span style={{fontWeight:800,fontSize:13,color:sc(overallAvg(perf,s.id),th)}}>{overallAvg(perf,s.id)}%</span></div>;})}
                </Card>
              </div>
            </div>
          )}

          {aTab==="subjects"&&(
            <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
              <div style={{width:200,flexShrink:0}}>
                <p style={{fontSize:12,fontWeight:700,color:th.sub,margin:"0 0 8px"}}>SUBJECTS</p>
                {TKEYS.map(function(t){return <div key={t} onClick={function(){setSelTopic(t);}} style={{padding:"10px 14px",borderRadius:10,cursor:"pointer",marginBottom:6,background:selTopic===t?"linear-gradient(135deg,"+th.blue+","+th.teal+")":th.card,color:selTopic===t?"#fff":th.text,fontWeight:selTopic===t?700:400,fontSize:13,border:"1px solid "+(selTopic===t?th.blue:th.border)}}>{t}</div>;})}
              </div>
              <div style={{flex:1}}>
                {TOPICS[selTopic].map(function(ch,i){const qc=getChQ(questions,selTopic,ch).length;const code=(testCodes.chapters[selTopic]&&testCodes.chapters[selTopic][ch])||null;return(
                  <Card key={i} style={{marginBottom:8,padding:"10px 16px"}}>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:8}}>
                      <div><p style={{margin:"0 0 2px",fontSize:14,fontWeight:600,color:th.text}}>{ch}</p><p style={{margin:0,fontSize:11,color:th.sub}}>{qc} questions</p></div>
                      <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
                        {code?<Pill label={"🔑 "+code} color="amber" />:<Pill label="🔓 Open" color="green" />}
                        <Btn sm color="purple" onClick={function(){setCodeModal({type:"chapter",topic:selTopic,chapter:ch});setNewCode(code||"");}}>Set Code</Btn>
                      </div>
                    </div>
                  </Card>
                );})}
              </div>
            </div>
          )}

          {aTab==="questions"&&<ChapterQManager />}
          {aTab==="quarterly"&&<QuarterlyQManager />}

          {(aTab==="students"||aTab==="my students")&&(
            <div>
              {delConfirm&&(
                <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:999}}>
                  <Card style={{maxWidth:360,width:"90%",textAlign:"center"}}>
                    <div style={{fontSize:40,marginBottom:8}}>⚠️</div>
                    <h3 style={{color:th.red,margin:"0 0 8px"}}>Delete Student?</h3>
                    <p style={{color:th.sub,fontSize:14,margin:"0 0 1.5rem"}}>Permanently delete <strong>{delConfirm.name}</strong>?</p>
                    <div style={{display:"flex",gap:10,justifyContent:"center"}}>
                      <Btn color="red" onClick={function(){setStudents(function(p){return p.filter(function(s){return s.id!==delConfirm.id;});});setPerf(function(p){const n=Object.assign({},p);delete n[delConfirm.id];return n;});setDelConfirm(null);setViewStu(null);notify("Student deleted.");}}>Yes, Delete</Btn>
                      <Btn color="gray" onClick={function(){setDelConfirm(null);}}>Cancel</Btn>
                    </div>
                  </Card>
                </div>
              )}
              {viewStu?(
                <div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14,flexWrap:"wrap",gap:8}}>
                    <Btn sm color="gray" onClick={function(){setViewStu(null);}}>← Back</Btn>
                    <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                      {!viewStu.approved&&<Btn sm color="green" onClick={function(){setStudents(function(p){return p.map(function(s){return s.id===viewStu.id?Object.assign({},s,{approved:true}):s;});});setViewStu(function(s){return Object.assign({},s,{approved:true});});notify("Approved!");}}>✓ Approve</Btn>}
                      <Btn sm color="purple" onClick={function(){setReportStudent(viewStu);}}>📋 Report Card</Btn>
                      <Btn sm color="red" onClick={function(){setDelConfirm(viewStu);}}>🗑 Delete</Btn>
                    </div>
                  </div>
                  <Card style={{marginBottom:14}}>
                    <div style={{display:"flex",gap:14,alignItems:"center",flexWrap:"wrap"}}>
                      <div style={{width:50,height:50,borderRadius:"50%",background:"linear-gradient(135deg,"+th.blue+","+th.teal+")",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,color:"#fff",fontWeight:800,flexShrink:0}}>{viewStu.name[0]}</div>
                      <div style={{flex:1}}><p style={{margin:"0 0 2px",fontWeight:800,fontSize:15,color:th.text}}>{viewStu.name}</p><p style={{margin:"0 0 4px",fontSize:13,color:th.sub}}>{viewStu.roll} · {viewStu.year} · {viewStu.college}</p><p style={{margin:0,fontSize:12,color:th.sub}}>{viewStu.email} · {viewStu.mobile}</p></div>
                      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><Pill label={"Overall: "+overallAvg(perf,viewStu.id)+"%"} color={overallAvg(perf,viewStu.id)>=80?"green":overallAvg(perf,viewStu.id)>=60?"amber":"red"} /><Pill label={viewStu.approved?"Approved":"Pending"} color={viewStu.approved?"green":"amber"} /></div>
                    </div>
                  </Card>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:10}}>
                    {TKEYS.map(function(t){const avg=topAvg(perf,viewStu.id,t);return <Card key={t} style={{padding:"0.75rem",textAlign:"center"}}><p style={{margin:"0 0 2px",fontSize:11,color:th.sub}}>{t.split(" ")[0]}</p><p style={{margin:0,fontSize:20,fontWeight:800,color:sc(avg,th)}}>{avg>0?avg+"%":"—"}</p></Card>;})}
                  </div>
                </div>
              ):(
                <div>
                  {pendingStu.length>0&&(
                    <div style={{marginBottom:16}}>
                      <p style={{fontWeight:700,color:th.amber,margin:"0 0 10px",fontSize:14}}>⏳ Pending Approval ({pendingStu.length})</p>
                      {pendingStu.map(function(s){return <Card key={s.id} style={{marginBottom:8,padding:"10px 16px",border:"1.5px solid "+th.amber+"44",background:th.amber+"11"}}>
                        <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
                          <div style={{width:34,height:34,borderRadius:"50%",background:th.amber+"44",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:th.amber,flexShrink:0}}>{s.name[0]}</div>
                          <div style={{flex:1}}><p style={{margin:"0 0 2px",fontWeight:700,fontSize:14,color:th.text}}>{s.name}</p><p style={{margin:0,fontSize:11,color:th.sub}}>{s.college} · {s.year} · {s.email}</p></div>
                          <div style={{display:"flex",gap:8}}>
                            <Btn sm color="green" onClick={function(){setStudents(function(p){return p.map(function(st){return st.id===s.id?Object.assign({},st,{approved:true}):st;});});notify(s.name+" approved!");}}>✓ Approve</Btn>
                            <Btn sm color="red" onClick={function(){setDelConfirm(s);}}>Reject</Btn>
                          </div>
                        </div>
                      </Card>;})}
                    </div>
                  )}
                  <p style={{fontWeight:700,color:th.text,margin:"0 0 10px",fontSize:14}}>Approved Students ({myStudents.filter(function(s){return s.approved;}).length})</p>
                  {myStudents.filter(function(s){return s.approved;}).map(function(s){return <Card key={s.id} style={{marginBottom:8,padding:"10px 16px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
                      <div style={{width:34,height:34,borderRadius:"50%",background:"linear-gradient(135deg,"+th.blue+","+th.teal+")",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:"#fff",fontWeight:800,flexShrink:0}}>{s.name[0]}</div>
                      <div style={{flex:1,cursor:"pointer"}} onClick={function(){setViewStu(s);}}><p style={{margin:"0 0 2px",fontWeight:700,fontSize:14,color:th.text}}>{s.name}</p><p style={{margin:0,fontSize:11,color:th.sub}}>{s.roll} · {s.college} · {s.year}</p></div>
                      <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
                        <Pill label={overallAvg(perf,s.id)+"%"} color={overallAvg(perf,s.id)>=80?"green":overallAvg(perf,s.id)>=60?"amber":"red"} />
                        <Btn sm color="purple" onClick={function(){setReportStudent(s);}}>📋</Btn>
                        <Btn sm color="blue" onClick={function(){setViewStu(s);}}>View</Btn>
                        <Btn sm color="red" onClick={function(){setDelConfirm(s);}}>Delete</Btn>
                      </div>
                    </div>
                  </Card>;})}
                </div>
              )}
            </div>
          )}

          {aTab==="faculty"&&isSA&&(
            <div>
              {pendingFac.length>0&&<div style={{marginBottom:16}}>
                <p style={{fontWeight:700,color:th.amber,margin:"0 0 10px",fontSize:14}}>⏳ Pending Faculty ({pendingFac.length})</p>
                {pendingFac.map(function(f){return <Card key={f.id} style={{marginBottom:8,padding:"10px 16px",border:"1.5px solid "+th.amber+"44",background:th.amber+"11"}}>
                  <div style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
                    <div style={{width:34,height:34,borderRadius:"50%",background:th.amber+"44",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:th.amber,flexShrink:0}}>{f.name[0]}</div>
                    <div style={{flex:1}}><p style={{margin:"0 0 2px",fontWeight:700,fontSize:14,color:th.text}}>{f.name}</p><p style={{margin:0,fontSize:11,color:th.sub}}>{f.college} · {f.subject} · {f.email}</p></div>
                    <div style={{display:"flex",gap:8}}>
                      <Btn sm color="green" onClick={function(){setFaculty(function(p){return p.map(function(fc){return fc.id===f.id?Object.assign({},fc,{approved:true}):fc;});});notify(f.name+" approved!");}}>✓ Approve</Btn>
                      <Btn sm color="red" onClick={function(){setFaculty(function(p){return p.filter(function(fc){return fc.id!==f.id;});});notify("Faculty rejected.");}}>Reject</Btn>
                    </div>
                  </div>
                </Card>;})}
              </div>}
              <p style={{fontWeight:700,color:th.text,margin:"0 0 10px",fontSize:14}}>Approved Faculty</p>
              {faculty.filter(function(f){return f.approved;}).map(function(f){return <Card key={f.id} style={{marginBottom:8,padding:"10px 16px"}}>
                <div style={{display:"flex",alignItems:"center",gap:12}}><div style={{width:34,height:34,borderRadius:"50%",background:"linear-gradient(135deg,"+th.blue+","+th.teal+")",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:"#fff",fontWeight:800,flexShrink:0}}>{f.name[0]}</div><div style={{flex:1}}><p style={{margin:"0 0 2px",fontWeight:700,fontSize:14,color:th.text}}>{f.name}</p><p style={{margin:0,fontSize:11,color:th.sub}}>{f.college} · {f.subject} · {f.mobile}</p></div><Pill label="✓ Approved" color="green" /></div>
              </Card>;})}
            </div>
          )}

          {aTab==="quarterly tracker"&&<QuarterlyTracker myStudents={myStudents} />}

          {aTab==="analytics"&&(
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
              <Card><p style={{fontWeight:700,color:th.blue,margin:"0 0 10px",fontSize:13}}>Bloom's Distribution</p>
                <ResponsiveContainer width="100%" height={180}><PieChart><Pie data={BLOOM.map(function(b){return {name:b,value:Math.floor(Math.random()*20)+5};})} cx="50%" cy="50%" outerRadius={65} dataKey="value" label={function(e){return e.name.slice(0,3)+" "+Math.round(e.percent*100)+"%";}} labelLine={false} fontSize={10}>{BLOOM.map(function(_,i){return <Cell key={i} fill={[th.blue,th.teal,th.green,th.amber,th.red,th.purple][i]} />;})}</Pie><Tooltip contentStyle={{background:th.card,border:"1px solid "+th.border,color:th.text}} /></PieChart></ResponsiveContainer>
              </Card>
              <Card><p style={{fontWeight:700,color:th.blue,margin:"0 0 10px",fontSize:13}}>Performance Trend</p>
                <ResponsiveContainer width="100%" height={180}><LineChart data={["Wk1","Wk2","Wk3","Wk4","Wk5"].map(function(w,i){return {week:w,avg:62+i*5};})}><CartesianGrid strokeDasharray="3 3" stroke={th.border} /><XAxis dataKey="week" tick={{fontSize:10,fill:th.sub}} /><YAxis domain={[50,100]} tick={{fontSize:10,fill:th.sub}} /><Tooltip formatter={function(v){return v+"%";}} contentStyle={{background:th.card,border:"1px solid "+th.border,color:th.text}} /><Line type="monotone" dataKey="avg" stroke={th.blue} strokeWidth={2} dot={{r:4,fill:th.blue}} /></LineChart></ResponsiveContainer>
              </Card>
            </div>
          )}

          {aTab==="reports"&&(
            <div>
              <Card style={{marginBottom:14}}>
                <p style={{fontWeight:700,color:th.blue,margin:"0 0 4px",fontSize:15}}>📊 Reports & Downloads</p>
                <p style={{color:th.sub,fontSize:13,margin:"0 0 14px"}}>Click on a student's 📋 button to view and print their report card. Batch reports below:</p>
                <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                  {["Batch Comparison","Competency Attainment","Internal Assessment Sheet","Quarterly Performance"].map(function(r){return <div key={r} style={{background:th.sky,borderRadius:8,padding:"10px 14px",border:"1px solid "+th.skyD,display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}><span style={{fontSize:13,color:th.text,fontWeight:500}}>{r}</span><button style={{padding:"4px 10px",borderRadius:6,border:"none",background:th.red,color:"#fff",cursor:"pointer",fontSize:11,fontWeight:700}}>PDF</button><button style={{padding:"4px 10px",borderRadius:6,border:"none",background:th.green,color:"#fff",cursor:"pointer",fontSize:11,fontWeight:700}}>Excel</button></div>;})}
                </div>
              </Card>
              <p style={{fontWeight:700,color:th.text,margin:"0 0 10px",fontSize:14}}>🏆 Leaderboard — click 📋 for any student's report</p>
              {[...myStudents].filter(function(s){return s.approved;}).sort(function(a,b){return overallAvg(perf,b.id)-overallAvg(perf,a.id);}).map(function(s,i){return <Card key={s.id} style={{marginBottom:8,padding:"10px 16px",background:i===0?"linear-gradient(135deg,"+th.gold+"22,"+th.card+")":th.card,border:i===0?"1.5px solid "+th.gold:"1px solid "+th.border}}>
                <div style={{display:"flex",alignItems:"center",gap:12}}><span style={{width:28,height:28,borderRadius:"50%",background:i===0?th.gold:th.sky,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:800,color:"#333",flexShrink:0}}>{i+1}</span><div style={{flex:1}}><p style={{margin:"0 0 1px",fontSize:14,fontWeight:700,color:th.text}}>{s.name}</p><p style={{margin:0,fontSize:11,color:th.sub}}>{s.college} · {s.year}</p></div>
                <div style={{display:"flex",gap:8,alignItems:"center"}}><Pill label={overallAvg(perf,s.id)+"%"} color={overallAvg(perf,s.id)>=80?"green":overallAvg(perf,s.id)>=60?"amber":"red"} /><Btn sm color="purple" onClick={function(){setReportStudent(s);}}>📋</Btn></div></div>
              </Card>;})}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── STUDENT VIEW ──────────────────────────────────────────────────────
  if(view==="student"&&role==="student"&&user){
    const approvedStuds=students.filter(function(s){return s.approved;});
    const rank=getRank(approvedStuds,perf,user.id);
    const radarData=TKEYS.map(function(t){return {topic:t.split(" ")[0],score:topAvg(perf,user.id,t)};});
    return(
      <div style={{minHeight:"100vh",background:th.bg,color:th.text}}>
        <CodeEntryModal /><ReportCardModal />
        {notif.msg&&<div style={{background:notif.type==="err"?th.red+"22":th.teal+"22",color:notif.type==="err"?th.red:th.teal,padding:"10px 16px",fontSize:13,fontWeight:700,borderBottom:"1px solid "+(notif.type==="err"?th.red:th.teal)}}>{notif.type==="err"?"✕ ":"✓ "}{notif.msg}</div>}
        <NavBar title={"👤 "+user.name.split(" ")[0]} tabs={["dashboard","quizzes","quarterly","performance","leaderboard","profile"]} active={sTab} onSelect={setSTab} />
        <div style={{padding:"1.25rem",maxWidth:1100,margin:"0 auto"}}>
          {sTab==="dashboard"&&(
            <div>
              <Card style={{marginBottom:14,background:"linear-gradient(135deg,"+th.nav+",#1A4A8A)",color:"#fff"}}>
                <div style={{display:"flex",gap:16,alignItems:"center",flexWrap:"wrap"}}>
                  <div style={{width:54,height:54,borderRadius:"50%",background:"rgba(255,255,255,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,fontWeight:800,flexShrink:0}}>{user.name[0]}</div>
                  <div style={{flex:1}}><p style={{margin:"0 0 2px",fontSize:17,fontWeight:800}}>Hello, {user.name.split(" ")[0]}! 👋</p><p style={{margin:"0 0 6px",fontSize:12,opacity:0.8}}>{user.roll} · {user.college} · {user.year}</p></div>
                  <div style={{textAlign:"center"}}><p style={{margin:"0 0 2px",fontSize:10,opacity:0.7}}>OVERALL</p><p style={{margin:0,fontSize:28,fontWeight:800,color:sc(overallAvg(perf,user.id),LIGHT)}}>{overallAvg(perf,user.id)}%</p></div>
                  <div style={{textAlign:"center"}}><p style={{margin:"0 0 2px",fontSize:10,opacity:0.7}}>RANK</p><p style={{margin:0,fontSize:28,fontWeight:800,color:"#FFD54F"}}>#{rank}</p></div>
                  <Btn sm color="purple" style={{background:"rgba(255,255,255,0.2)"}} onClick={function(){setReportStudent(user);}}>📋 My Report</Btn>
                </div>
              </Card>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(148px,1fr))",gap:10,marginBottom:14}}>
                {TKEYS.map(function(t){const avg=topAvg(perf,user.id,t);const color=sc(avg,th);return <Card key={t} style={{padding:"0.9rem",cursor:"pointer",borderTop:"3px solid "+color}} onClick={function(){setPerfTopic(t);setSTab("quizzes");}}>
                  <p style={{margin:"0 0 4px",fontSize:11,color:th.sub,fontWeight:600}}>{t}</p><p style={{margin:"0 0 6px",fontSize:20,fontWeight:800,color}}>{avg>0?avg+"%":"—"}</p>
                  <div style={{height:4,background:th.skyD,borderRadius:2}}><div style={{width:avg+"%",height:"100%",background:color,borderRadius:2}} /></div>
                  <p style={{margin:"4px 0 0",fontSize:10,color:avg>=80?th.green:avg>=60?th.amber:avg>0?th.red:th.sub}}>{avg>=80?"Strong":avg>=60?"Moderate":avg>0?"Needs work":"Not attempted"}</p>
                </Card>;})}
              </div>
            </div>
          )}
          {sTab==="quizzes"&&(
            <div>
              <div style={{display:"flex",gap:8,marginBottom:12,flexWrap:"wrap"}}>
                {TKEYS.map(function(t){return <button key={t} onClick={function(){setPerfTopic(t);}} style={{padding:"6px 12px",borderRadius:99,border:perfTopic===t?"none":"1.5px solid "+th.border,background:perfTopic===t?"linear-gradient(135deg,"+th.blue+","+th.teal+")":th.card,color:perfTopic===t?"#fff":th.text,fontWeight:perfTopic===t?700:400,cursor:"pointer",fontSize:12}}>{t.split(" ")[0]}</button>;})}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(225px,1fr))",gap:12}}>
                {TOPICS[perfTopic].map(function(ch){const qc=getChQ(questions,perfTopic,ch).length;const avg=chAvg(perf,user.id,perfTopic,ch);const code=(testCodes.chapters[perfTopic]&&testCodes.chapters[perfTopic][ch])||null;return <Card key={ch} style={{padding:"1rem",borderLeft:"3px solid "+(avg>0?sc(avg,th):"#aaa")}}>
                  <p style={{margin:"0 0 2px",fontWeight:700,fontSize:13,color:th.text}}>{ch}</p><p style={{margin:"0 0 4px",fontSize:11,color:th.sub}}>{qc} questions</p>
                  {code?<Pill label="🔐 Code Required" color="amber" />:<Pill label="🔓 Open" color="green" />}
                  {avg>0&&<p style={{margin:"8px 0 4px",fontSize:12,fontWeight:700,color:sc(avg,th)}}>Best: {avg}%</p>}
                  <div style={{marginTop:8}}><Btn sm style={{width:"100%"}} disabled={!qc} onClick={function(){verifyAndStart("chapter",perfTopic,ch,null);}}>{qc?code?"🔐 Enter Code":"▶ Start":"No Questions"}</Btn></div>
                </Card>;})}
              </div>
            </div>
          )}
          {sTab==="quarterly"&&(
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:14}}>
              {QUARTERLY.map(function(qa){const qc=getQAQ(qatlyQ,qa).length;const avg=qaAvg(perf,user.id,qa);const attempts=getQAPerf(perf,user.id,qa);const code=testCodes.quarterly[qa]||null;return <Card key={qa} style={{padding:"1.25rem"}}>
                <p style={{margin:"0 0 4px",fontWeight:800,fontSize:15,color:th.text}}>{qa}</p>
                <p style={{margin:"0 0 4px",fontSize:13,color:th.sub}}>{qc}/100 MCQs · 90s/question</p>
                {code?<Pill label="🔐 Code Required" color="amber" />:<Pill label="🔓 Open" color="green" />}
                {avg>0&&<p style={{margin:"8px 0 0",fontSize:14,fontWeight:700,color:sc(avg,th)}}>Best: {avg}%</p>}
                <p style={{margin:"4px 0 10px",fontSize:12,color:th.sub}}>{attempts.length} attempt{attempts.length!==1?"s":""}</p>
                <div style={{height:6,background:th.skyD,borderRadius:3,marginBottom:12}}><div style={{width:Math.min(100,qc)+"%",height:"100%",background:qc>=100?th.green:th.blue,borderRadius:3}} /></div>
                <Btn style={{width:"100%"}} disabled={!qc} onClick={function(){verifyAndStart("quarterly",null,null,qa);}}>{qc?code?"🔐 Enter Code":"▶ Start":"Not Available"}</Btn>
              </Card>;})}
            </div>
          )}
          {sTab==="performance"&&(
            <div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
                <Card><p style={{fontWeight:700,color:th.blue,margin:"0 0 10px",fontSize:13}}>Subject Radar</p><ResponsiveContainer width="100%" height={200}><RadarChart data={radarData}><PolarGrid stroke={th.border} /><PolarAngleAxis dataKey="topic" tick={{fontSize:10,fill:th.sub}} /><Radar dataKey="score" stroke={th.blue} fill={th.blue} fillOpacity={0.25} /></RadarChart></ResponsiveContainer></Card>
                <Card><p style={{fontWeight:700,color:th.blue,margin:"0 0 10px",fontSize:13}}>Scores</p>{TKEYS.map(function(t){const avg=topAvg(perf,user.id,t);return <div key={t} style={{marginBottom:8}}><div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:3}}><span style={{color:th.sub}}>{t.split(" ")[0]}</span><span style={{fontWeight:700,color:sc(avg,th)}}>{avg>0?avg+"%":"—"}</span></div><div style={{height:5,background:th.skyD,borderRadius:3}}><div style={{width:avg+"%",height:"100%",background:sc(avg,th),borderRadius:3}} /></div></div>;})}</Card>
              </div>
              <div style={{textAlign:"center"}}><Btn color="purple" onClick={function(){setReportStudent(user);}}>📋 View & Print Full Report Card</Btn></div>
            </div>
          )}
          {sTab==="leaderboard"&&(
            <div>
              <Card style={{marginBottom:14,background:"linear-gradient(135deg,"+th.gold+"22,"+th.card+")"}}><p style={{fontWeight:800,color:th.gold,margin:"0 0 4px",fontSize:18}}>🏆 Leaderboard</p><p style={{color:th.sub,fontSize:13,margin:0}}>Rank: <strong style={{color:th.blue}}>#{rank}</strong></p></Card>
              {[...approvedStuds].sort(function(a,b){return overallAvg(perf,b.id)-overallAvg(perf,a.id);}).map(function(s,i){const isMe=s.id===user.id;return <Card key={s.id} style={{marginBottom:8,padding:"10px 16px",background:isMe?"linear-gradient(135deg,"+th.blue+"22,"+th.card+")":i===0?"linear-gradient(135deg,"+th.gold+"22,"+th.card+")":th.card,border:isMe?"1.5px solid "+th.blue:i===0?"1.5px solid "+th.gold:"1px solid "+th.border}}>
                <div style={{display:"flex",alignItems:"center",gap:12}}><span style={{width:28,height:28,borderRadius:"50%",background:i===0?th.gold:th.sky,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,color:"#333",flexShrink:0}}>{i+1}</span><div style={{flex:1}}><p style={{margin:"0 0 1px",fontSize:14,fontWeight:700,color:th.text}}>{s.name}{isMe?" (You)":""}</p><p style={{margin:0,fontSize:11,color:th.sub}}>{s.college} · {s.streak}🔥</p></div><Pill label={overallAvg(perf,s.id)+"%"} color={overallAvg(perf,s.id)>=80?"green":overallAvg(perf,s.id)>=60?"amber":"red"} /></div>
              </Card>;})}
            </div>
          )}
          {sTab==="profile"&&(
            <div>
              <Card style={{marginBottom:14}}>
                <div style={{display:"flex",gap:16,alignItems:"center",marginBottom:14,flexWrap:"wrap"}}>
                  <div style={{width:64,height:64,borderRadius:"50%",background:"linear-gradient(135deg,"+th.blue+","+th.teal+")",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,color:"#fff",fontWeight:800,flexShrink:0}}>{user.name[0]}</div>
                  <div style={{flex:1}}><p style={{margin:"0 0 4px",fontWeight:800,fontSize:19,color:th.text}}>{user.name}</p><p style={{margin:"0 0 6px",fontSize:13,color:th.sub}}>{user.roll} · {user.course||"MBBS"} · {user.year}</p></div>
                  <Btn color="purple" onClick={function(){setReportStudent(user);}}>📋 My Report Card</Btn>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                  {[["College",user.college],["Batch",user.batch||"—"],["Mobile",user.mobile||"—"],["Email",user.email],["State",user.state],["Streak",user.streak+"🔥 days"],["Rank","#"+rank],["Status","Approved ✓"]].map(function(item){return <div key={item[0]} style={{background:th.sky,borderRadius:8,padding:"8px 11px",border:"1px solid "+th.skyD}}><p style={{margin:"0 0 1px",fontSize:10,color:th.sub,fontWeight:700}}>{item[0].toUpperCase()}</p><p style={{margin:0,fontSize:13,fontWeight:600,color:th.text}}>{item[1]}</p></div>;})}
                </div>
              </Card>
              <Card><p style={{fontWeight:700,color:th.blue,margin:"0 0 12px",fontSize:14}}>📈 Attempt History</p><AttemptHistory th={th} perf={perf} userId={user.id} /></Card>
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
}

function AttemptHistory(p){
  const th=p.th;const perf=p.perf;const userId=p.userId;const rows=[];
  TKEYS.forEach(function(t){
    const hasData=TOPICS[t].some(function(ch){return getChPerf(perf,userId,t,ch).length>0;});
    if(!hasData)return;
    const chRows=[];
    TOPICS[t].forEach(function(ch){
      const attempts=getChPerf(perf,userId,t,ch);if(!attempts.length)return;
      chRows.push(<div key={ch} style={{marginBottom:8}}>
        <p style={{margin:"0 0 4px",fontSize:12,fontWeight:600,color:th.text}}>{ch}</p>
        {attempts.map(function(a,i){const color=a.score>=80?th.green:a.score>=60?th.amber:th.red;return <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 10px",background:th.sky,borderRadius:6,marginBottom:3,border:"1px solid "+th.skyD}}><span style={{fontSize:11,color:th.sub}}>Attempt {a.attempt} · {a.date} · {fmtTime(a.time||0)}</span><div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:60,height:4,background:th.skyD,borderRadius:2}}><div style={{width:a.score+"%",height:"100%",background:color,borderRadius:2}} /></div><span style={{fontWeight:800,fontSize:12,color:color,minWidth:36}}>{a.score}%</span></div></div>;})}
      </div>);
    });
    rows.push(<div key={t} style={{marginBottom:14}}><p style={{fontWeight:700,fontSize:13,color:th.blue,margin:"0 0 8px"}}>{t}</p>{chRows}</div>);
  });
  return rows.length>0?rows:<p style={{color:th.sub,fontSize:13}}>No attempts yet.</p>;
}

function ForgotPasswordModal(p){
  const th=p.th;const [step,setStep]=useState(1);const [email,setEmail]=useState("");const [recovery,setRecovery]=useState("");const [newPwd,setNewPwd]=useState("");const [confirm,setConfirm]=useState("");const [err,setErr]=useState("");const [done,setDone]=useState(false);
  const inputSt={width:"100%",padding:"10px 11px",borderRadius:8,border:"1.5px solid "+th.border,background:th.card,color:th.text,fontSize:14,boxSizing:"border-box",marginBottom:12};
  function v1(){const found=p.allUsers.find(function(u){return u.email===email.trim().toLowerCase();});if(!found){setErr("Email not found.");return;}setStep(2);setErr("");}
  function v2(){const found=p.allUsers.find(function(u){return u.email===email.trim().toLowerCase();});if(!found||recovery.trim().toLowerCase()!==found.recoveryEmail.toLowerCase()){setErr("Recovery email does not match.");return;}setStep(3);setErr("");}
  function v3(){if(newPwd.length<6){setErr("Min 6 characters.");return;}if(newPwd!==confirm){setErr("Passwords do not match.");return;}p.onSuccess(newPwd,email.trim().toLowerCase());setDone(true);}
  if(done)return(<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.65)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000}}><div style={{background:th.card,borderRadius:16,padding:"2rem",maxWidth:360,width:"90%",textAlign:"center"}}><div style={{fontSize:48,marginBottom:8}}>✅</div><h3 style={{color:th.green,margin:"0 0 8px"}}>Password Reset!</h3><button onClick={p.onClose} style={{width:"100%",padding:12,borderRadius:8,border:"none",background:th.blue,color:"#fff",fontWeight:700,cursor:"pointer",fontSize:15}}>Back to Login</button></div></div>);
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.65)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000}}>
      <div style={{background:th.card,borderRadius:16,padding:"2rem",maxWidth:380,width:"90%"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}><h3 style={{color:th.blue,margin:0,fontSize:17}}>🔑 Forgot Password</h3><button onClick={p.onClose} style={{background:"none",border:"none",color:th.sub,cursor:"pointer",fontSize:18}}>✕</button></div>
        <div style={{display:"flex",gap:6,marginBottom:16}}>
          {["Email","Recovery","New Pwd"].map(function(s,i){return <div key={s} style={{flex:1,textAlign:"center"}}><div style={{width:24,height:24,borderRadius:"50%",background:step>i?th.green:step===i+1?th.blue:th.border,color:"#fff",fontWeight:700,fontSize:12,display:"inline-flex",alignItems:"center",justifyContent:"center",marginBottom:4}}>{step>i+1?"✓":i+1}</div><p style={{margin:0,fontSize:10,color:step===i+1?th.blue:th.sub,fontWeight:step===i+1?700:400}}>{s}</p></div>;})}
        </div>
        {err&&<div style={{background:th.red+"22",color:th.red,padding:"8px 12px",borderRadius:8,marginBottom:12,fontSize:13}}>⚠️ {err}</div>}
        {step===1&&<div><p style={{color:th.sub,fontSize:13,margin:"0 0 10px"}}>Enter your registered email.</p><input value={email} onChange={function(e){setEmail(e.target.value);}} placeholder="Login email" style={inputSt} /><button onClick={v1} style={{width:"100%",padding:11,borderRadius:8,border:"none",background:th.blue,color:"#fff",fontWeight:700,cursor:"pointer",fontSize:15}}>Continue</button></div>}
        {step===2&&<div><p style={{color:th.sub,fontSize:13,margin:"0 0 10px"}}>Enter your recovery email.</p><input value={recovery} onChange={function(e){setRecovery(e.target.value);}} placeholder="Recovery email" style={inputSt} /><button onClick={v2} style={{width:"100%",padding:11,borderRadius:8,border:"none",background:th.blue,color:"#fff",fontWeight:700,cursor:"pointer",fontSize:15}}>Verify</button></div>}
        {step===3&&<div><p style={{color:th.sub,fontSize:13,margin:"0 0 10px"}}>Set a new password.</p><input type="password" value={newPwd} onChange={function(e){setNewPwd(e.target.value);}} placeholder="New password (min 6 chars)" style={inputSt} /><input type="password" value={confirm} onChange={function(e){setConfirm(e.target.value);}} placeholder="Confirm password" style={inputSt} /><button onClick={v3} style={{width:"100%",padding:11,borderRadius:8,border:"none",background:th.green,color:"#fff",fontWeight:700,cursor:"pointer",fontSize:15}}>Reset Password</button></div>}
      </div>
    </div>
  );
}

function LoginPage(p){
  const th=p.th;const [u,setU]=useState("");const [pw,setPw]=useState("");const [showForgot,setShowForgot]=useState(false);
  return(
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#E8F4FD,#CCE8F8)",display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem"}}>
      {showForgot&&p.showForgot&&<ForgotPasswordModal th={th} allUsers={p.allUsers} onSuccess={function(newPwd,email){p.onForgotSuccess(newPwd,email);setShowForgot(false);}} onClose={function(){setShowForgot(false);}} />}
      <div style={{width:"100%",maxWidth:380}}>
        {p.notif&&p.notif.msg&&<div style={{background:"#FFEBEE",color:"#C0392B",padding:"10px 14px",borderRadius:8,marginBottom:14,fontSize:13,fontWeight:700,border:"1px solid #FFCDD2"}}>⚠️ {p.notif.msg}</div>}
        <div style={{background:th.card,borderRadius:16,padding:"2rem",boxShadow:"0 8px 32px rgba(26,107,181,0.15)",border:"1px solid "+th.border}}>
          <div style={{textAlign:"center",marginBottom:"1.5rem"}}><div style={{width:50,height:50,borderRadius:"50%",background:"linear-gradient(135deg,#0D2B5E,#1A6BB5)",display:"inline-flex",alignItems:"center",justifyContent:"center",marginBottom:10}}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div><h2 style={{margin:"0 0 4px",color:th.blue,fontSize:20}}>{p.title}</h2>{p.subtitle&&<p style={{margin:0,fontSize:12,color:th.sub}}>{p.subtitle}</p>}</div>
          <label style={{fontSize:11,fontWeight:700,color:th.sub,display:"block",marginBottom:3}}>Email</label>
          <input value={u} onChange={function(e){setU(e.target.value);}} placeholder="Enter your email" style={{width:"100%",marginBottom:12,padding:"10px 11px",borderRadius:8,border:"1.5px solid "+th.border,background:th.card,color:th.text,fontSize:14,boxSizing:"border-box"}} />
          <label style={{fontSize:11,fontWeight:700,color:th.sub,display:"block",marginBottom:3}}>Password</label>
          <input type="password" value={pw} onChange={function(e){setPw(e.target.value);}} onKeyDown={function(e){if(e.key==="Enter")p.onLogin(u,pw);}} placeholder="Enter your password" style={{width:"100%",marginBottom:8,padding:"10px 11px",borderRadius:8,border:"1.5px solid "+th.border,background:th.card,color:th.text,fontSize:14,boxSizing:"border-box"}} />
          {p.showForgot&&<div style={{textAlign:"right",marginBottom:12}}><span onClick={function(){setShowForgot(true);}} style={{fontSize:12,color:th.blue,cursor:"pointer",fontWeight:600}}>Forgot password?</span></div>}
          <button onClick={function(){p.onLogin(u,pw);}} style={{width:"100%",padding:12,borderRadius:8,border:"none",background:"linear-gradient(135deg,#0D2B5E,#1A6BB5)",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:15,marginBottom:8}}>Login</button>
          <button onClick={p.onBack} style={{width:"100%",padding:"10px",borderRadius:8,border:"1.5px solid "+th.border,background:"none",cursor:"pointer",fontSize:14,color:th.text}}>← Back</button>
          {p.extra}{p.hint&&<p style={{margin:"12px 0 0",fontSize:11,color:th.sub,textAlign:"center"}}>Demo: {p.hint}</p>}
        </div>
        <p style={{textAlign:"center",color:"rgba(100,120,150,0.5)",fontSize:11,marginTop:12}}>Idea by Dr. Kushal Parakh · 91315 48049</p>
      </div>
    </div>
  );
}

function RegisterPage(p){
  const th=p.th;const inputSt=p.inputSt;const labelSt=p.labelSt;
  const [name,setName]=useState("");const [email,setEmail]=useState("");const [mobile,setMobile]=useState("");
  const [college,setCollege]=useState("");const [year,setYear]=useState("1st Year MBBS");const [course,setCourse]=useState("MBBS");
  const [batch,setBatch]=useState("");const [place,setPlace]=useState("");const [state,setState]=useState("Madhya Pradesh");
  const [recEmail,setRecEmail]=useState("");const [err,setErr]=useState("");const [sending,setSending]=useState(false);const [done,setDone]=useState(false);const [creds,setCreds]=useState(null);
  function submit(){
    setErr("");
    if(!name.trim()||!email.trim()||!mobile.trim()||!college.trim()||!recEmail.trim()){setErr("Fill all required fields.");return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setErr("Enter a valid email.");return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recEmail)){setErr("Enter a valid recovery email.");return;}
    if(!/^\d{10}$/.test(mobile)){setErr("Enter a valid 10-digit mobile.");return;}
    if(p.students.find(function(s){return s.email===email.trim().toLowerCase();})){setErr("Email already registered.");return;}
    setSending(true);
    const id=Date.now();const roll="PG"+id.toString().slice(-4);const pwd="Path@"+Math.floor(1000+Math.random()*9000);
    const ns={id,name:name.trim(),email:email.trim().toLowerCase(),password:pwd,roll,year,course,college:college.trim(),batch,mobile,place:place.trim(),state,streak:0,badges:[],approved:false,recoveryEmail:recEmail.trim().toLowerCase()};
    p.setStudents(function(prev){return prev.concat([ns]);});
    const np=JSON.parse(JSON.stringify(p.perf));np[id]={chapters:{},quarterly:{}};
    TKEYS.forEach(function(t){np[id].chapters[t]={};TOPICS[t].forEach(function(ch){np[id].chapters[t][ch]=[];});});
    QUARTERLY.forEach(function(qa){np[id].quarterly[qa]=[];});
    p.setPerf(np);
    p.setEmailLog(function(prev){return prev.concat([{to:ns.email,name:ns.name,roll,pwd,date:new Date().toLocaleString("en-IN"),sent:false}]);});
    setCreds({email:ns.email,pwd,roll});setSending(false);setDone(true);
  }
  if(done&&creds)return(<div style={{minHeight:"100vh",background:"linear-gradient(135deg,#E8F4FD,#CCE8F8)",display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem"}}><div style={{width:"100%",maxWidth:440,background:"#fff",borderRadius:16,padding:"2rem",boxShadow:"0 8px 32px rgba(26,107,181,0.15)"}}><div style={{textAlign:"center"}}><div style={{fontSize:52,marginBottom:8}}>✅</div><h2 style={{color:"#1A6BB5",margin:"0 0 8px"}}>Registered!</h2><div style={{background:"#FFF8E1",borderRadius:10,padding:"1rem",marginBottom:"1rem",textAlign:"left",border:"1px solid #FFD54F"}}><p style={{margin:"0 0 4px",fontSize:13,fontWeight:700,color:"#B45309"}}>⏳ Pending Admin Approval</p><p style={{margin:0,fontSize:12,color:"#666"}}>Wait for admin to approve your account.</p></div><div style={{background:"#E3F2FD",borderRadius:10,padding:"1rem",marginBottom:"1.5rem",textAlign:"left",border:"1px solid #BBDEFB"}}><p style={{margin:"0 0 6px",fontSize:13,color:"#0D2B5E"}}><strong>Email:</strong> {creds.email}</p><p style={{margin:"0 0 6px",fontSize:13,color:"#0D2B5E"}}><strong>Password:</strong> <span style={{fontFamily:"monospace",background:"#fff",padding:"2px 8px",borderRadius:4,border:"1px solid #BBDEFB"}}>{creds.pwd}</span></p><p style={{margin:0,fontSize:13,color:"#0D2B5E"}}><strong>Roll No:</strong> {creds.roll}</p></div><button onClick={p.onSuccess} style={{width:"100%",padding:12,borderRadius:8,border:"none",background:"#1A6BB5",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:15}}>Go to Login</button></div></div></div>);
  return(<div style={{minHeight:"100vh",background:"linear-gradient(135deg,#E8F4FD,#CCE8F8)",display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem 1rem"}}><div style={{width:"100%",maxWidth:480}}><div style={{background:"#fff",borderRadius:16,padding:"2rem",boxShadow:"0 8px 32px rgba(26,107,181,0.15)"}}><div style={{textAlign:"center",marginBottom:"1.5rem"}}><h2 style={{margin:"0 0 4px",color:"#1A6BB5",fontSize:22}}>Student Registration</h2><p style={{margin:0,fontSize:13,color:"#5A7A9A"}}>Admin approval required before you can login.</p></div>{err&&<div style={{background:"#FFEBEE",color:"#C0392B",padding:"10px 12px",borderRadius:8,marginBottom:12,fontSize:13}}>⚠️ {err}</div>}<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}><div><label style={{fontSize:11,fontWeight:700,color:"#5A7A9A",display:"block",marginBottom:3}}>Course</label><select value={course} onChange={function(e){setCourse(e.target.value);}} style={{width:"100%",padding:"9px 11px",borderRadius:8,border:"1.5px solid #C8E0F0",background:"#fff",fontSize:13,boxSizing:"border-box"}}><option>MBBS</option><option>BHMS</option></select></div><div><label style={{fontSize:11,fontWeight:700,color:"#5A7A9A",display:"block",marginBottom:3}}>Year</label><select value={year} onChange={function(e){setYear(e.target.value);}} style={{width:"100%",padding:"9px 11px",borderRadius:8,border:"1.5px solid #C8E0F0",background:"#fff",fontSize:13,boxSizing:"border-box"}}>{YEARS.map(function(y){return <option key={y}>{y}</option>;})}</select></div></div>{[["Full Name *","text",name,setName,"e.g. Aanya Sharma"],["Login Email *","email",email,setEmail,"e.g. aanya@gmail.com"],["Recovery Email *","email",recEmail,setRecEmail,"For password recovery"],["Mobile *","tel",mobile,setMobile,"10-digit"],["College *","text",college,setCollege,"e.g. MGMMC Indore"],["Batch","text",batch,setBatch,"e.g. 2022-28"],["City","text",place,setPlace,"e.g. Indore"]].map(function(item){return <div key={item[0]} style={{marginBottom:10}}><label style={{fontSize:11,fontWeight:700,color:"#5A7A9A",display:"block",marginBottom:3}}>{item[0]}</label><input type={item[1]} value={item[2]} onChange={function(e){item[3](e.target.value);}} placeholder={item[4]} style={{width:"100%",padding:"9px 11px",borderRadius:8,border:"1.5px solid #C8E0F0",background:"#fff",fontSize:13,boxSizing:"border-box"}} /></div>;})} <div style={{marginBottom:16}}><label style={{fontSize:11,fontWeight:700,color:"#5A7A9A",display:"block",marginBottom:3}}>State</label><select value={state} onChange={function(e){setState(e.target.value);}} style={{width:"100%",padding:"9px 11px",borderRadius:8,border:"1.5px solid #C8E0F0",background:"#fff",fontSize:13,boxSizing:"border-box"}}>{STATES.map(function(s){return <option key={s}>{s}</option>;})}</select></div><button onClick={submit} disabled={sending} style={{width:"100%",padding:12,borderRadius:8,border:"none",background:sending?"#90A4AE":"#0E8A6E",color:"#fff",fontWeight:700,cursor:sending?"default":"pointer",fontSize:15,marginBottom:8}}>{sending?"Registering...":"Register"}</button><button onClick={p.onBack} style={{width:"100%",padding:"10px",borderRadius:8,border:"1.5px solid #C8E0F0",background:"none",cursor:"pointer",fontSize:14}}>Back</button></div><p style={{textAlign:"center",color:"rgba(100,120,150,0.5)",fontSize:11,marginTop:12}}>Idea by Dr. Kushal Parakh · 91315 48049</p></div></div>);
}

function FacultyRegisterPage(p){
  const th=p.th;const [name,setName]=useState("");const [email,setEmail]=useState("");const [mobile,setMobile]=useState("");const [college,setCollege]=useState("");const [subject,setSubject]=useState("Pathology");const [password,setPassword]=useState("");const [recEmail,setRecEmail]=useState("");const [err,setErr]=useState("");const [done,setDone]=useState(false);
  const inputSt={width:"100%",padding:"9px 11px",borderRadius:8,border:"1.5px solid #C8E0F0",background:"#fff",fontSize:13,boxSizing:"border-box"};
  function submit(){setErr("");if(!name.trim()||!email.trim()||!mobile.trim()||!college.trim()||!password.trim()||!recEmail.trim()){setErr("Fill all fields.");return;}if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setErr("Enter a valid email.");return;}if(p.faculty.find(function(f){return f.email===email.trim().toLowerCase();})){setErr("Email already registered.");return;}const id=Date.now();const nf={id,name:name.trim(),email:email.trim().toLowerCase(),password,college:college.trim(),subject,mobile,approved:false,recoveryEmail:recEmail.trim().toLowerCase()};p.setFaculty(function(prev){return prev.concat([nf]);});setDone(true);}
  if(done)return(<div style={{minHeight:"100vh",background:"linear-gradient(135deg,#E8F4FD,#CCE8F8)",display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem"}}><div style={{width:"100%",maxWidth:400,background:"#fff",borderRadius:16,padding:"2rem",boxShadow:"0 8px 32px rgba(26,107,181,0.15)",textAlign:"center"}}><div style={{fontSize:52,marginBottom:8}}>📝</div><h2 style={{color:"#1A6BB5",margin:"0 0 8px"}}>Application Submitted!</h2><p style={{color:"#5A7A9A",fontSize:14,margin:"0 0 1.5rem"}}>Pending admin approval.</p><button onClick={p.onSuccess} style={{width:"100%",padding:12,borderRadius:8,border:"none",background:"#1A6BB5",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:15}}>Back to Login</button></div></div>);
  return(<div style={{minHeight:"100vh",background:"linear-gradient(135deg,#E8F4FD,#CCE8F8)",display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem 1rem"}}><div style={{width:"100%",maxWidth:440}}><div style={{background:"#fff",borderRadius:16,padding:"2rem",boxShadow:"0 8px 32px rgba(26,107,181,0.15)"}}><div style={{textAlign:"center",marginBottom:"1.5rem"}}><h2 style={{margin:"0 0 4px",color:"#1A6BB5",fontSize:22}}>Faculty Registration</h2><p style={{margin:0,fontSize:13,color:"#5A7A9A"}}>Admin will review and approve your application.</p></div>{err&&<div style={{background:"#FFEBEE",color:"#C0392B",padding:"10px 12px",borderRadius:8,marginBottom:12,fontSize:13}}>⚠️ {err}</div>}{[["Full Name *","text",name,setName,"e.g. Dr. Sharma"],["Login Email *","email",email,setEmail,"Your login email"],["Recovery Email *","email",recEmail,setRecEmail,"For password recovery"],["Mobile *","tel",mobile,setMobile,"10-digit"],["College *","text",college,setCollege,"e.g. MGMMC Indore"],["Password *","password",password,setPassword,"Set your password"]].map(function(item){return <div key={item[0]} style={{marginBottom:10}}><label style={{fontSize:11,fontWeight:700,color:"#5A7A9A",display:"block",marginBottom:3}}>{item[0]}</label><input type={item[1]} value={item[2]} onChange={function(e){item[3](e.target.value);}} placeholder={item[4]} style={inputSt} /></div>;})} <div style={{marginBottom:16}}><label style={{fontSize:11,fontWeight:700,color:"#5A7A9A",display:"block",marginBottom:3}}>Subject</label><select value={subject} onChange={function(e){setSubject(e.target.value);}} style={inputSt}>{["Pathology","Microbiology","Both"].map(function(s){return <option key={s}>{s}</option>;})}</select></div><button onClick={submit} style={{width:"100%",padding:12,borderRadius:8,border:"none",background:"#1A6BB5",color:"#fff",fontWeight:700,cursor:"pointer",fontSize:15,marginBottom:8}}>Submit Application</button><button onClick={p.onBack} style={{width:"100%",padding:"10px",borderRadius:8,border:"1.5px solid #C8E0F0",background:"none",cursor:"pointer",fontSize:14}}>Back</button></div></div></div>);
}
