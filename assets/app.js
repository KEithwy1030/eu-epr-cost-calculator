// EU EPR cost calculator. Every price below is a published figure with a source
// named on the page (checked 2026-12-16). Eco-fee is an estimate range midpoint.
const COUNTRIES = {
  DE:{name:"Germany",service:149,serviceNote:"EPR EU Rep published price, rep included",rep:0,repNote:"included",ecoBase:true,page:"germany-epr.html"},
  FR:{name:"France",service:190,serviceNote:"EPR EU Rep published price, rep included",rep:0,repNote:"included",ecoBase:true,page:"france-epr.html"},
  ES:{name:"Spain",service:199,serviceNote:"EPR EU Rep published price, rep included",rep:0,repNote:"included",ecoBase:true,page:"spain-epr.html"},
  AT:{name:"Austria",service:150,serviceNote:"ARA flat fee excl. VAT",rep:null,repNote:"local representative mandatory, quoted separately (market €235–€1,000+/yr); Amazon sellers can use Amazon's €2.50/category all-in service",ecoBase:false,page:"austria-epr.html"},
  IT:{name:"Italy",service:null,serviceNote:"published from $635/yr (Eldris, USD) — shown separately, not in the € total",rep:0,repNote:"included in that service",ecoBase:true,page:"italy-epr.html"}
};
// orders tier -> estimated packaging kg per country per year (assumes ~0.2 kg packaging per parcel, stated on page)
const TIERS = {"lt100":{orders:50,kg:10},"100-1k":{orders:500,kg:100},"1k-10k":{orders:5000,kg:1000},"gt10k":{orders:20000,kg:4000}};
// small-seller scheme (eco) fees run about €50–€150 per country per year (industry cost breakdowns)
function ecoFee(kg){ if(kg<=20)return 50; if(kg<=200)return 100; if(kg<=2000)return 150; return 300; }
const eur = n => "€" + n.toLocaleString("en-US");

function calculate(){
  const tier = TIERS[document.getElementById("tier").value];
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
    tr.innerHTML = `<td><a href="${c.page}">${c.name}</a><br><span class="small">${c.serviceNote}. Representative: ${c.repNote}.</span></td>
      <td class="num">${c.service===null?"$635*":eur(c.service)}</td>
      <td class="num">${c.ecoBase?eur(eco)+" est.":"in flat fee"}</td>
      <td class="num">${eur(sub)}${c.service===null?" + $635":""}</td>`;
    rows.appendChild(tr);
  }
  document.getElementById("total").textContent = eur(total) + " / year";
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
  if(window.gtag) gtag("event","calculate",{countries:picked.join(","),tier:document.getElementById("tier").value,total_eur:total});
}
document.addEventListener("DOMContentLoaded",()=>{
  document.querySelectorAll(".countries input,#tier").forEach(el=>el.addEventListener("change",calculate));
  calculate();
  document.querySelectorAll("a[href^='http']").forEach(a=>a.addEventListener("click",()=>{
    if(window.gtag) gtag("event","outbound_click",{link_url:a.href});
  }));
});
