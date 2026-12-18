// EU EPR cost calculator. Every price below is a published figure with a source
// named on the page (checked 2026-12-16). Eco-fee is an estimate range midpoint.
const COUNTRIES = {
  DE:{name:"Germany",service:149,serviceNote:"rep included",rep:0,repNote:"included",ecoBase:true,page:"germany-epr.html"},
  FR:{name:"France",service:190,serviceNote:"rep included",rep:0,repNote:"included",ecoBase:true,page:"france-epr.html"},
  ES:{name:"Spain",service:199,serviceNote:"rep included",rep:0,repNote:"included",ecoBase:true,page:"spain-epr.html"},
  AT:{name:"Austria",service:150,serviceNote:"ARA flat fee",rep:null,repNote:"quoted separately; Amazon all-in €2.50/category",ecoBase:false,page:"austria-epr.html"},
  IT:{name:"Italy",service:null,serviceNote:"USD, outside € total",rep:0,repNote:"included",ecoBase:true,page:"italy-epr.html"}
};
// orders tier -> estimated packaging kg per country per year (assumes ~0.2 kg packaging per parcel, stated on page)
const TIERS = {"lt100":{orders:50,kg:10},"100-1k":{orders:500,kg:100},"1k-10k":{orders:5000,kg:1000},"gt10k":{orders:20000,kg:4000}};
// small-seller scheme (eco) fees run about €50–€150 per country per year (industry cost breakdowns)
function ecoFee(kg){ if(kg<=20)return 50; if(kg<=200)return 100; if(kg<=2000)return 150; return 300; }
const eur = n => "€" + n.toLocaleString("en-US");

function calculate(){
  const tierVal = document.querySelector("input[name=tier]:checked").value;
  const tier = TIERS[tierVal];
  const picked = [...document.querySelectorAll(".countries input:checked")].map(i=>i.value);
  const rows = document.getElementById("rows"); rows.innerHTML = "";
  let total = 0;
  if(!picked.length){ rows.innerHTML = '<tr><td colspan="4">Pick at least one country you ship to.</td></tr>'; }
  for(const code of picked){
    const c = COUNTRIES[code];
    const eco = c.ecoBase ? ecoFee(tier.kg) : 0;
    const sub = (c.service||0) + eco;
    total += sub;
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><a href="${c.page}">${c.name}</a><br><span class="small">${c.serviceNote}</span></td>
      <td class="num">${c.service===null?"$635*":eur(c.service)}</td>
      <td class="num">${c.ecoBase?eur(eco)+"*":"in flat fee"}</td>
      <td class="num">${eur(sub)}${c.service===null?" + $635":""}</td>`;
    rows.appendChild(tr);
  }
  document.getElementById("total").textContent = eur(total) + "/yr";
  // visual sync: map highlight + fee breakdown bar
  document.querySelectorAll(".eumap .land").forEach(g=>{
    const on = picked.includes(g.dataset.code);
    g.classList.toggle("on", on); g.setAttribute("aria-pressed", on);
  });
  let regSum=0, ecoSum=0;
  for(const code of picked){ const c=COUNTRIES[code]; regSum += c.service||0; ecoSum += c.ecoBase?ecoFee(tier.kg):0; }
  const bd=document.getElementById("breakdown");
  if(bd){ bd.style.display = picked.length? "block":"none";
    const denom = Math.max(regSum+ecoSum,1);
    document.getElementById("bdReg").style.width = (regSum/denom*100)+"%";
    document.getElementById("bdEco").style.width = (ecoSum/denom*100)+"%";
    document.getElementById("bdRegAmt").textContent = eur(regSum)+" ("+Math.round(regSum/denom*100)+"%)";
    document.getElementById("bdEcoAmt").textContent = eur(ecoSum)+" ("+Math.round(ecoSum/denom*100)+"%)";
    document.getElementById("bdTotal").textContent = eur(total)+"/yr";
    const bn=[]; if(picked.includes("IT"))bn.push("Italy $635/yr USD not in bar"); if(picked.includes("AT"))bn.push("Austria rep fee quoted separately, not in bar");
    document.getElementById("bdNote").textContent = bn.join(" · ");
  }
  const notes = [];
  if(picked.includes("IT")) notes.push("Italy adds a $635/yr service fee in USD, not included in the € total above.");
  if(picked.includes("AT")) notes.push("Austria total excludes the representative fee — quoted separately.");
  document.getElementById("totalNote").textContent = notes.join(" ");
  const perOrder = picked.length ? total/(tier.orders*picked.length) : 0;
  document.getElementById("perorder").textContent = picked.length
    ? `At this volume that is about €${perOrder.toFixed(2)} of EPR fixed cost per parcel, before the representative quote for Austria and Italy's USD service fee.`
    : "";
  const saves = document.getElementById("saves"); saves.innerHTML = "";
  for(const code of picked){
    const c = COUNTRIES[code];
    const sub = (c.service||0) + (c.ecoBase?ecoFee(tier.kg):0);
    const li = document.createElement("li");
    li.innerHTML = `Blocking <strong>${c.name}</strong> saves <span class="save">${eur(sub)}/yr</span>${c.service===null?" plus the $635 service fee":""}${code==="AT"?" plus the representative fee":""} — and loses every ${c.name} order.`;
    saves.appendChild(li);
  }
  const names = picked.map(c=>COUNTRIES[c].name);
  const label = names.length ? `Register ${names.join(" + ")} at EPR EU Rep \u2192` : "Pick a country above first";
  const cta = document.getElementById("cta");
  if(cta){ cta.textContent = label;
    if(names.length){ cta.href = "https://epreurep.com/kaimomedia"; cta.classList.remove("disabled"); cta.removeAttribute("aria-disabled"); }
    else { cta.removeAttribute("href"); cta.classList.add("disabled"); cta.setAttribute("aria-disabled","true"); } }
  const sticky = document.getElementById("stickyCta");
  if(sticky){ document.getElementById("stickyLabel").textContent = names.length ? `Register ${names.join(" + ")} \u2192` : "Pick a country above";
    document.getElementById("stickyTotal").textContent = names.length ? eur(total) + "/yr" : "—";
    if(names.length){ sticky.href = "https://epreurep.com/kaimomedia"; sticky.classList.remove("disabled"); sticky.removeAttribute("aria-disabled"); }
    else { sticky.removeAttribute("href"); sticky.classList.add("disabled"); sticky.setAttribute("aria-disabled","true"); } }
  if(window.gtag) gtag("event","calculate",{countries:picked.join(","),tier:tierVal,total_eur:total});
}
document.addEventListener("DOMContentLoaded",()=>{
  document.querySelectorAll(".countries input,input[name=tier]").forEach(el=>el.addEventListener("change",calculate));
  document.querySelectorAll(".eumap .land").forEach(g=>{
    const toggle=()=>{ const box=document.querySelector(`.countries input[value="${g.dataset.code}"]`); if(box){ box.checked=!box.checked; calculate(); } };
    g.addEventListener("click",toggle);
    g.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); toggle(); } });
  });
  calculate();
  const stickyEl=document.getElementById("stickyCta"); if(stickyEl) stickyEl.classList.add("show");
  document.querySelectorAll("a[href^='http']").forEach(a=>a.addEventListener("click",()=>{
    if(window.gtag) gtag("event","outbound_click",{link_url:a.href});
  }));
});
