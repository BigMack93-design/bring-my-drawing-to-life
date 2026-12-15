const canvas=document.getElementById("board"),ctx=canvas.getContext("2d");
const statusEl=document.getElementById("status"),color=document.getElementById("color"),size=document.getElementById("size");
let drawing=false,history=[];
function snapshot(){history.push(canvas.toDataURL("image/png"));if(history.length>20)history.shift();}
function restore(data){const img=new Image();img.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0);};img.src=data;}
ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);snapshot();
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};}
canvas.addEventListener("pointerdown",e=>{drawing=true;canvas.setPointerCapture(e.pointerId);const p=point(e);ctx.beginPath();ctx.moveTo(p.x,p.y);});
canvas.addEventListener("pointermove",e=>{if(!drawing)return;const p=point(e);ctx.strokeStyle=color.value;ctx.lineWidth=Number(size.value);ctx.lineCap="round";ctx.lineJoin="round";ctx.lineTo(p.x,p.y);ctx.stroke();});
function finish(){if(drawing){drawing=false;snapshot();}}
canvas.addEventListener("pointerup",finish);canvas.addEventListener("pointercancel",finish);
document.getElementById("undo").onclick=()=>{if(history.length>1){history.pop();restore(history[history.length-1]);}};
document.getElementById("clear").onclick=()=>{ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);snapshot();statusEl.textContent="Canvas cleared.";};
document.getElementById("save").onclick=()=>{const a=document.createElement("a");a.download="my-drawing.png";a.href=canvas.toDataURL("image/png");a.click();};
document.getElementById("check").onclick=async()=>{statusEl.textContent="Checking the drawing. Please wait…";try{
const response=await fetch("/api/recognize",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({imageData:canvas.toDataURL("image/png")})});
const data=await response.json();statusEl.textContent=data.ok?`This looks like: ${data.label}`:(data.message||"A grown-up needs to check this drawing.");
}catch(_e){statusEl.textContent="We couldn't complete the safety check. Please try again with a grown-up.";}};