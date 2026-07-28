const DB=window.ITAVEMA_DB;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const money=v=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(v||0);
const cny=v=>'¥ '+new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0}).format(v||0);
const num=v=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0}).format(v||0);
const dec=v=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(v||0);
const pct=v=>new Intl.NumberFormat('pt-BR',{style:'percent',maximumFractionDigits:0}).format(v||0);
const sum=(a,f)=>a.reduce((s,r)=>s+(+r[f]||0),0);
const avg=(a,f,w=null)=>{if(!a.length)return 0;if(w){const tw=sum(a,w);return tw?a.reduce((s,r)=>s+(+r[f]||0)*(+r[w]||0),0)/tw:0}return sum(a,f)/a.length};
const group=(a,k)=>a.reduce((o,r)=>((o[r[k]]??=[]).push(r),o),{});
const last=a=>a.length?a[a.length-1]:null;
const state={year:'',state:'',city:'',brand:'',store:''};

function fillSelect(id,vals){const el=$(id);[...new Set(vals)].sort().forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v;el.appendChild(o)})}
fillSelect('#yearFilter',DB.monthly.map(r=>r.month.slice(0,4)));
fillSelect('#stateFilter',DB.monthly.map(r=>r.state));
fillSelect('#cityFilter',DB.monthly.map(r=>r.city));
fillSelect('#brandFilter',DB.monthly.map(r=>r.brand));
fillSelect('#storeFilter',DB.monthly.map(r=>r.store_name));
$('#updated').textContent=DB.generated_at;

function rows(){
 return DB.monthly.filter(r=>
  (!state.year||r.month.startsWith(state.year))&&(!state.state||r.state===state.state)&&
  (!state.city||r.city===state.city)&&(!state.brand||r.brand===state.brand)&&
  (!state.store||r.store_name===state.store)
 )
}
function bydRows(){return DB.bydControl.filter(r=>!state.year||r.month.startsWith(state.year))}
function exchangeRows(){return DB.dataExchange.filter(r=>!state.year||r.month.startsWith(state.year))}
function aggregateBrand(a){
 return Object.entries(group(a,'brand')).map(([brand,x])=>{const units=sum(x,'units_sold'),leads=sum(x,'leads'),vr=sum(x,'vehicle_revenue_brl'),sr=sum(x,'service_revenue_brl');
 return{brand,units,revenue:vr+sr,vehicleRevenue:vr,serviceRevenue:sr,margin:sum(x,'gross_margin_brl')/Math.max(vr,1),conversion:sum(x,'converted_leads')/Math.max(leads,1),ticket:vr/Math.max(units,1),
 days:avg(x,'avg_days_in_stock_sold','units_sold'),nps:avg(x,'sales_nps','units_sold'),serviceNps:avg(x,'service_nps','service_orders'),onTime:avg(x,'service_on_time_pct','service_orders'),
 aging:sum(x,'aging_60_plus_units')/Math.max(sum(x,'inventory_units'),1),inventory:sum(x,'inventory_value_brl'),ebitda:sum(x,'estimated_ebitda_brl')}}).sort((a,b)=>b.revenue-a.revenue)
}
function aggregateStore(a){
 return Object.entries(group(a,'store_id')).map(([id,x])=>{const f=x[0],units=sum(x,'units_sold'),vr=sum(x,'vehicle_revenue_brl'),sr=sum(x,'service_revenue_brl'),leads=sum(x,'leads');
 return{id,name:f.store_name,brand:f.brand,state:f.state,city:f.city,units,revenue:vr+sr,margin:sum(x,'gross_margin_brl')/Math.max(vr,1),conversion:sum(x,'converted_leads')/Math.max(leads,1),
 days:avg(x,'avg_days_in_stock_sold','units_sold'),nps:avg(x,'sales_nps','units_sold'),ebitda:sum(x,'estimated_ebitda_brl')}}).sort((a,b)=>b.revenue-a.revenue)
}
function kpis(items){return items.map(x=>`<div class="kpi ${x.cls||''}"><div class="label">${x.label}</div><div class="value" title="${x.value}">${x.value}</div><div class="hint">${x.hint||''}</div></div>`).join('')}
function bars(el,data,label,value,format=money,cls=''){
 if(!data.length){$(el).innerHTML='<p class="muted">Sem dados no recorte.</p>';return}
 const max=Math.max(...data.map(value),1);$(el).innerHTML=data.map(d=>`<div class="barrow" data-tip="${label(d)} • ${format(value(d))}"><span>${label(d)}</span><div class="bartrack"><div class="barfill ${cls}" style="width:${Math.max(2,value(d)/max*100)}%"></div></div><span class="barvalue">${format(value(d))}</span></div>`).join('');tips()
}
function line(el,points,series){
 if(!points.length){$(el).innerHTML='<p class="muted">Sem dados.</p>';return}
 const w=760,h=245,p=34,max=Math.max(...points.flatMap(d=>series.map(s=>+d[s.field]||0)),1);
 const x=i=>p+(w-2*p)*(i/Math.max(1,points.length-1)),y=v=>h-p-(h-2*p)*v/max;
 const colors=['var(--primary)','var(--accent)','var(--purple)','var(--warning)'];
 const paths=series.map((s,si)=>`<path d="${points.map((d,i)=>(i?'L':'M')+x(i)+','+y(+d[s.field]||0)).join(' ')}" fill="none" stroke="${colors[si%colors.length]}" stroke-width="${si===0?4:2.5}" stroke-linecap="round"/>`).join('');
 const dots=points.map((d,i)=>`<circle cx="${x(i)}" cy="${y(+d[series[0].field]||0)}" r="4.5" fill="${colors[0]}" data-tip="${d.month} • ${series.map(s=>s.label+': '+s.format(+d[s.field]||0)).join(' • ')}"></circle>`).join('');
 const labels=points.filter((_,i)=>i%Math.ceil(points.length/6)===0||i===points.length-1).map(d=>{const i=points.indexOf(d);return`<text x="${x(i)}" y="${h-7}" text-anchor="middle" class="axislabel">${d.month.slice(5)}/${d.month.slice(2,4)}</text>`}).join('');
 const legend=series.map((s,i)=>`<span style="margin-right:12px;color:${colors[i]}">● ${s.label}</span>`).join('');
 $(el).innerHTML=`<div style="font-size:10px;margin-bottom:4px">${legend}</div><svg viewBox="0 0 ${w} ${h}" class="line-svg"><line x1="${p}" y1="${h-p}" x2="${w-p}" y2="${h-p}" stroke="var(--line)"/>${paths}${dots}${labels}</svg>`;tips()
}
function table(el,headers,data){$(el).innerHTML=`<thead><tr>${headers.map(h=>`<th>${h[0]}</th>`).join('')}</tr></thead><tbody>${data.map(r=>`<tr>${headers.map(h=>`<td>${h[1](r)}</td>`).join('')}</tr>`).join('')}</tbody>`}
function tips(){const t=$('#tooltip');$$('[data-tip]').forEach(e=>{e.onmousemove=ev=>{t.textContent=e.dataset.tip;t.style.opacity=1;t.style.left=ev.clientX+'px';t.style.top=ev.clientY+'px'};e.onmouseleave=()=>t.style.opacity=0})}
function statusBadge(s){return `<span class="badge ${s==='Green'?'green':s==='Amber'?'amber':'red'}">${s}</span>`}

function render(){
 const a=rows(),brands=aggregateBrand(a),stores=aggregateStore(a),byd=bydRows(),dq=exchangeRows();
 const revenue=sum(a,'vehicle_revenue_brl')+sum(a,'service_revenue_brl'),units=sum(a,'units_sold'),vr=sum(a,'vehicle_revenue_brl'),leads=sum(a,'leads'),converted=sum(a,'converted_leads');
 const margin=sum(a,'gross_margin_brl')/Math.max(vr,1),ebitda=sum(a,'estimated_ebitda_brl'),nps=avg(a,'sales_nps','units_sold'),days=avg(a,'avg_days_in_stock_sold','units_sold');
 const inventory=sum(a,'inventory_value_brl'),aging=sum(a,'aging_60_plus_units')/Math.max(sum(a,'inventory_units'),1),serviceRevenue=sum(a,'service_revenue_brl');
 const bydForecast=avg(byd,'forecast_accuracy_pct'),globalDq=avg(dq,'data_quality_score_pct');

 $('#execKpis').innerHTML=kpis([
  {label:'Receita total',value:money(revenue),hint:'Veículos + pós-venda',cls:'good'},
  {label:'Unidades',value:num(units),hint:'0 km e seminovos'},
  {label:'Margem bruta',value:pct(margin),hint:'Receita de veículos',cls:margin>=.105?'good':'warn'},
  {label:'EBITDA estimado',value:money(ebitda),hint:pct(ebitda/Math.max(revenue,1))+' da receita'},
  {label:'Conversão',value:pct(converted/Math.max(leads,1)),hint:num(leads)+' leads',cls:'good'},
  {label:'Ticket médio',value:money(vr/Math.max(units,1)),hint:'Venda de veículos'},
  {label:'NPS vendas',value:num(nps),hint:'Escala 0–100',cls:nps>=75?'good':'warn'},
  {label:'Dias em estoque',value:num(days),hint:'Veículos vendidos',cls:days<=40?'good':'warn'},
  {label:'Capital em estoque',value:money(inventory),hint:'Soma dos snapshots'},
  {label:'Aging 60+',value:pct(aging),hint:'Unidades envelhecidas',cls:aging<=.08?'good':'risk'},
  {label:'Receita pós-venda',value:money(serviceRevenue),hint:'Peças + mão de obra'},
  {label:'BYD forecast accuracy',value:pct(bydForecast),hint:'Brasil ↔ China',cls:bydForecast>=.90?'good':'warn'},
  {label:'Data quality global',value:pct(globalDq),hint:'Interfaces internacionais',cls:globalDq>=.97?'good':'warn'},
  {label:'SLA lead 30 min',value:pct(avg(a,'response_sla_30_pct','leads')),hint:'Velocidade de contato'},
  {label:'NPS pós-venda',value:num(avg(a,'service_nps','service_orders')),hint:'Experiência oficina'},
  {label:'Pontualidade oficina',value:pct(avg(a,'service_on_time_pct','service_orders')),hint:'Prometido x realizado'}
 ]);

 const monthlyAgg=Object.entries(group(a,'month')).map(([month,x])=>({month,revenue:sum(x,'vehicle_revenue_brl')+sum(x,'service_revenue_brl'),units:sum(x,'units_sold')})).sort((x,y)=>x.month.localeCompare(y.month));
 line('#monthlyLine',monthlyAgg,[{field:'revenue',label:'Receita',format:money},{field:'units',label:'Unidades',format:num}]);
 bars('#brandRevenue',brands,d=>d.brand,d=>d.revenue,money);
 const top=brands[0],highTicket=[...brands].sort((x,y)=>y.ticket-x.ticket)[0],risk=[...brands].sort((x,y)=>y.aging-x.aging)[0],bestMargin=[...brands].sort((x,y)=>y.margin-x.margin)[0];
 $('#executiveInsights').innerHTML=`
  <div class="insight"><b>${top?.brand||'—'}</b> lidera receita com ${top?money(top.revenue):'—'}.</div>
  <div class="insight"><b>${highTicket?.brand||'—'}</b> tem o maior ticket: ${highTicket?money(highTicket.ticket):'—'}.</div>
  <div class="insight"><b>${bestMargin?.brand||'—'}</b> lidera margem bruta: ${bestMargin?pct(bestMargin.margin):'—'}.</div>
  <div class="insight ${risk?.aging>.1?'risk':'warn'}"><b>${risk?.brand||'—'}</b> demanda atenção no aging 60+: ${risk?pct(risk.aging):'—'}.</div>`;
 $('#healthScores').innerHTML=[
  ['Conversão',converted/Math.max(leads,1)/.18],['Margem',margin/.12],['NPS',nps/85],['Giro',1-Math.min(days/90,1)],['BYD Forecast',bydForecast/.95],['Data Quality',globalDq/.98]
 ].map(([l,v])=>`<p style="font-size:11px;margin:9px 0 4px">${l}<span style="float:right">${pct(Math.min(v,1))}</span></p><div class="progress"><span style="width:${Math.max(2,Math.min(v,1)*100)}%"></span></div>`).join('');

 $('#commercialKpis').innerHTML=kpis([
  {label:'Leads',value:num(leads),hint:'Todos os canais'},
  {label:'Vendas convertidas',value:num(converted),hint:'Atribuídas ao funil'},
  {label:'Conversão',value:pct(converted/Math.max(leads,1)),hint:'Lead → venda',cls:'good'},
  {label:'Resposta média',value:num(avg(a,'avg_response_minutes','leads'))+' min',hint:'Primeiro contato'},
  {label:'SLA 30 min',value:pct(avg(a,'response_sla_30_pct','leads')),hint:'Atendimento rápido'},
  {label:'Receita por lead',value:money(vr/Math.max(leads,1)),hint:'Eficiência do funil'}
 ]);
 const contacted=Math.round(leads*.86),qualified=Math.round(contacted*.52),testDrive=Math.round(qualified*.44),proposal=Math.round(testDrive*.72);
 $('#funnel').innerHTML=[['Leads',leads],['Contatados',contacted],['Qualificados',qualified],['Test-drive',testDrive],['Propostas',proposal],['Vendas',converted]].map(([l,v])=>`<div class="fstep"><strong>${num(v)}</strong><small>${l}</small></div>`).join('');
 bars('#conversionBrand',[...brands].sort((x,y)=>y.conversion-x.conversion),d=>d.brand,d=>d.conversion,pct);
 const channels=Object.entries(group(DB.leadChannels.filter(r=>(!state.year||r.month.startsWith(state.year))&&(!state.brand||r.brand===state.brand)),'channel')).map(([channel,x])=>({channel,leads:sum(x,'leads'),converted:sum(x,'converted'),conversion:sum(x,'converted')/Math.max(sum(x,'leads'),1)})).sort((x,y)=>y.conversion-x.conversion);
 bars('#channelConversion',channels,d=>d.channel,d=>d.conversion,pct,'purple');
 table('#commercialTable',[['Loja',r=>r.name],['Marca',r=>`<span class="badge">${r.brand}</span>`],['Receita',r=>money(r.revenue)],['Unidades',r=>num(r.units)],['Conversão',r=>pct(r.conversion)],['Margem',r=>pct(r.margin)],['NPS',r=>num(r.nps)]],stores.slice(0,20));

 $('#inventoryKpis').innerHTML=kpis([
  {label:'Capital em estoque',value:money(inventory),hint:'Todos os snapshots'},
  {label:'Estoque 60+',value:pct(aging),hint:'Menor é melhor',cls:aging<=.08?'good':'risk'},
  {label:'Dias em estoque',value:num(days),hint:'Média dos vendidos'},
  {label:'Margem bruta',value:pct(margin),hint:'Proteção de rentabilidade'},
  {label:'Unidades vendidas',value:num(units),hint:'Base de giro'},
  {label:'Receita / estoque',value:dec(revenue/Math.max(inventory,1))+'x',hint:'Produtividade do capital'}
 ]);
 bars('#agingBrand',[...brands].sort((x,y)=>y.aging-x.aging),d=>d.brand,d=>d.aging,pct);
 bars('#inventoryValueBrand',[...brands].sort((x,y)=>y.inventory-x.inventory),d=>d.brand,d=>d.inventory,money,'purple');
 const scatter=stores.slice(0,22),sw=720,sh=250,p=34,maxD=Math.max(...scatter.map(d=>d.days),1),maxM=Math.max(...scatter.map(d=>d.margin),.15);
 $('#marginTurn').innerHTML=`<svg viewBox="0 0 ${sw} ${sh}" class="line-svg"><line x1="${p}" y1="${sh-p}" x2="${sw-p}" y2="${sh-p}" stroke="var(--line)"/><line x1="${p}" y1="${p}" x2="${p}" y2="${sh-p}" stroke="var(--line)"/>${scatter.map(d=>{const x=p+(sw-2*p)*d.days/maxD,y=sh-p-(sh-2*p)*d.margin/maxM;return`<circle cx="${x}" cy="${y}" r="${5+Math.sqrt(d.revenue)/2800}" fill="var(--primary)" fill-opacity=".62" data-tip="${d.name} • Margem ${pct(d.margin)} • ${num(d.days)} dias • ${money(d.revenue)}"></circle>`}).join('')}<text x="${sw/2}" y="${sh-5}" class="axislabel">Dias em estoque →</text><text x="4" y="14" class="axislabel">Margem ↑</text></svg>`;tips();
 $('#inventoryInsights').innerHTML=[...brands].sort((x,y)=>y.aging-x.aging).slice(0,4).map((b,i)=>`<div class="insight ${i===0&&b.aging>.1?'risk':'warn'}"><b>${i+1}. ${b.brand}</b> — ${pct(b.aging)} em 60+. Aplicar repricing, mídia tática, transferência, revisão de pedido e negociação de bônus.</div>`).join('');

 $('#networkKpis').innerHTML=kpis([
  {label:'Pontos operacionais',value:num(stores.length),hint:'Recorte filtrado'},
  {label:'Estados',value:num(new Set(a.map(r=>r.state)).size),hint:'Cobertura'},
  {label:'Cidades',value:num(new Set(a.map(r=>r.city)).size),hint:'Capilaridade'},
  {label:'Marcas',value:num(new Set(a.map(r=>r.brand)).size),hint:'Portfólio'},
  {label:'Receita média / loja',value:money(revenue/Math.max(stores.length,1)),hint:'Benchmark'},
  {label:'EBITDA médio / loja',value:money(ebitda/Math.max(stores.length,1)),hint:'Estimado'}
 ]);
 table('#networkTable',[['Loja',r=>r.name],['Marca',r=>r.brand],['Cidade',r=>r.city+'/'+r.state],['Unidades',r=>num(r.units)],['Receita',r=>money(r.revenue)],['Margem',r=>pct(r.margin)],['Conversão',r=>pct(r.conversion)],['NPS',r=>num(r.nps)],['EBITDA',r=>money(r.ebitda)]],stores);
 $('#storeCards').innerHTML=stores.slice(0,9).map((s,i)=>`<div class="storecard"><span class="muted">#${i+1} • ${s.brand}</span><strong>${s.name}</strong><span class="muted">${s.city}/${s.state}</span><p>${money(s.revenue)}<br><span class="muted">${num(s.units)} unidades • NPS ${num(s.nps)}</span></p></div>`).join('');

 const serviceOrders=sum(a,'service_orders'),serviceNps=avg(a,'service_nps','service_orders'),onTime=avg(a,'service_on_time_pct','service_orders'),comeback=avg(a,'service_comeback_pct','service_orders');
 $('#serviceKpis').innerHTML=kpis([
  {label:'Receita pós-venda',value:money(serviceRevenue),hint:'Peças + mão de obra'},
  {label:'Ordens de serviço',value:num(serviceOrders),hint:'Volume processado'},
  {label:'Ticket por OS',value:money(serviceRevenue/Math.max(serviceOrders,1)),hint:'Receita média'},
  {label:'NPS pós-venda',value:num(serviceNps),hint:'Escala 0–100'},
  {label:'Pontualidade',value:pct(onTime),hint:'Prazo prometido',cls:onTime>=.9?'good':'warn'},
  {label:'Retorno em 30 dias',value:pct(comeback),hint:'Menor é melhor',cls:comeback<=.05?'good':'risk'}
 ]);
 bars('#serviceRevenue',[...brands].sort((x,y)=>y.serviceRevenue-x.serviceRevenue),d=>d.brand,d=>d.serviceRevenue,money);
 bars('#serviceNps',[...brands].sort((x,y)=>y.serviceNps-x.serviceNps),d=>d.brand,d=>d.serviceNps,num,'purple');
 bars('#serviceOnTime',[...brands].sort((x,y)=>y.onTime-x.onTime),d=>d.brand,d=>d.onTime,pct);
 $('#serviceInsights').innerHTML=`
  <div class="insight">Planejar capacidade por agenda, boxes, técnicos, peças e tipo de serviço.</div>
  <div class="insight">Analisar retorno em 30 dias por causa, técnico, modelo, componente e software.</div>
  <div class="insight">Conectar revisão, garantia e recompra para elevar retenção e LTV.</div>
  <div class="insight">Para BYD, separar bateria, veículo conectado, OTA, garantia e peças críticas.</div>`;

 const mk=DB.marketing.filter(r=>(!state.year||r.month.startsWith(state.year))&&(!state.brand||r.brand===state.brand));
 const mkSpend=sum(mk,'spend_brl'),mkLeads=sum(mk,'leads'),mkSales=sum(mk,'attributed_sales'),mkRevenue=sum(mk,'attributed_revenue_brl');
 $('#marketingKpis').innerHTML=kpis([
  {label:'Investimento',value:money(mkSpend),hint:'Mídia e CRM'},
  {label:'Leads de campanha',value:num(mkLeads),hint:'Atribuídos'},
  {label:'Vendas atribuídas',value:num(mkSales),hint:'Modelo demonstrativo'},
  {label:'CPL',value:money(mkSpend/Math.max(mkLeads,1)),hint:'Custo por lead'},
  {label:'CAC mídia',value:money(mkSpend/Math.max(mkSales,1)),hint:'Custo por venda'},
  {label:'ROAS',value:dec(mkRevenue/Math.max(mkSpend,1))+'x',hint:'Receita atribuída / mídia',cls:'good'}
 ]);
 const mkChannel=Object.entries(group(mk,'channel')).map(([channel,x])=>({channel,spend:sum(x,'spend_brl'),leads:sum(x,'leads'),sales:sum(x,'attributed_sales'),revenue:sum(x,'attributed_revenue_brl')})).map(x=>({...x,cpl:x.spend/Math.max(x.leads,1),roas:x.revenue/Math.max(x.spend,1),conversion:x.sales/Math.max(x.leads,1)}));
 bars('#marketingSpend',[...mkChannel].sort((x,y)=>y.spend-x.spend),d=>d.channel,d=>d.spend,money);
 bars('#marketingRoas',[...mkChannel].sort((x,y)=>y.roas-x.roas),d=>d.channel,d=>d.roas,v=>dec(v)+'x','purple');
 bars('#marketingEfficiency',[...mkChannel].sort((x,y)=>x.cpl-y.cpl),d=>d.channel,d=>d.cpl,money);
 const bestRoas=[...mkChannel].sort((x,y)=>y.roas-x.roas)[0],bestConv=[...mkChannel].sort((x,y)=>y.conversion-x.conversion)[0],highSpend=[...mkChannel].sort((x,y)=>y.spend-x.spend)[0];
 $('#marketingInsights').innerHTML=`
  <div class="insight"><b>${bestRoas?.channel||'—'}</b> lidera ROAS: ${bestRoas?dec(bestRoas.roas)+'x':'—'}.</div>
  <div class="insight"><b>${bestConv?.channel||'—'}</b> tem a melhor conversão atribuída: ${bestConv?pct(bestConv.conversion):'—'}.</div>
  <div class="insight warn"><b>${highSpend?.channel||'—'}</b> concentra o maior investimento; validar incremento e canibalização.</div>
  <div class="insight">Ativar segmentos por modelo, propensão, região, estágio do funil, revisão e trade-in.</div>`;

 renderByd(byd,dq);
 renderDQ(dq);
 renderCopilot(a,brands,byd,dq);
 $('#roadmap').innerHTML=[
  ['0–30 dias','Fontes, contratos, master data, qualidade, Comercial e Estoque',100],
  ['31–60 dias','Customer 360, Pós-venda, Marketing, Financeiro e RLS',70],
  ['61–90 dias','BYD Control Tower, interfaces globais, forecast e lead scoring',42],
  ['91–120 dias','Garantia/bateria, ETA risk, estoque ótimo e MLOps',20]
 ].map(([p,t,v])=>`<p style="font-size:11px"><b>${p}</b> — ${t}</p><div class="progress"><span style="width:${v}%"></span></div>`).join('')
}
function renderByd(byd,dq){
 if(!byd.length){$('#bydKpis').innerHTML='';return}
 const actual=sum(byd,'sell_out_units'),target=sum(byd,'target_units'),latest=last([...byd].sort((a,b)=>a.month.localeCompare(b.month)));
 $('#bydKpis').innerHTML=kpis([
  {label:'Sell-out BYD',value:num(actual),hint:'Operação simulada'},
  {label:'Target attainment',value:pct(actual/Math.max(target,1)),hint:'Realizado / meta',cls:actual>=target?'good':'warn'},
  {label:'Forecast accuracy',value:pct(avg(byd,'forecast_accuracy_pct')),hint:'Demanda mensal',cls:'good'},
  {label:'Fill rate',value:pct(sum(byd,'dealer_received_units')/Math.max(sum(byd,'allocated_units'),1)),hint:'Dealer / alocação'},
  {label:'Lead time E2E',value:dec(avg(byd,'end_to_end_lead_time_days'))+' dias',hint:'China → dealer'},
  {label:'Cobertura estoque',value:dec(latest.inventory_coverage_days)+' dias',hint:'Última competência'},
  {label:'Aging 60+',value:pct(sum(byd,'aging_60_plus_units')/Math.max(sum(byd,'inventory_units'),1)),hint:'Estoque BYD'},
  {label:'Battery claims',value:num(avg(byd,'battery_claim_ppm'))+' ppm',hint:'Indicador demonstrativo'},
  {label:'Parts fill rate',value:pct(avg(byd,'parts_fill_rate_pct')),hint:'Disponibilidade de peças'},
  {label:'OTA completion',value:pct(avg(byd,'ota_campaign_completion_pct')),hint:'Campanhas de software'},
  {label:'Data quality',value:pct(avg(byd,'data_quality_score_pct')),hint:'Reporte global',cls:'good'},
  {label:'Report on time',value:pct(avg(byd,'hq_report_timeliness_pct')),hint:'Brasil → HQ'}
 ]);
 line('#bydTargetLine',byd,[{field:'sell_out_units',label:'Sell-out',format:num},{field:'target_units',label:'Meta',format:num},{field:'forecast_units',label:'Forecast',format:num}]);
 $('#bydFlow').innerHTML=[
  ['Produção',latest.production_plan_units],['Alocado',latest.allocated_units],['Embarcado',latest.shipped_units],
  ['Chegada porto',latest.port_arrival_units],['Desembaraçado',latest.customs_released_units],['Dealer',latest.dealer_received_units]
 ].map(([l,v])=>`<div class="flowbox"><strong>${num(v)}</strong>${l}</div>`).join('');
 const latestMonth=latest.month;
 const modelRows=DB.bydModels.filter(r=>r.month===latestMonth).sort((a,b)=>b.sell_out_units-a.sell_out_units);
 table('#bydModelTable',[['Modelo',r=>r.model],['Alocação',r=>num(r.allocation_units)],['Sell-out',r=>num(r.sell_out_units)],['Sell-through',r=>pct(r.sell_through_pct)],['Estoque',r=>num(r.inventory_units)],['Cobertura',r=>dec(r.inventory_coverage_days)+' d'],['Margem',r=>pct(r.gross_margin_pct)]],modelRows);
 $('#bydQuality').innerHTML=`
  <p style="font-size:11px">OTA concluído <span style="float:right">${pct(latest.ota_campaign_completion_pct)}</span></p><div class="progress"><span style="width:${latest.ota_campaign_completion_pct*100}%"></span></div>
  <p style="font-size:11px">Versão mais recente <span style="float:right">${pct(latest.latest_software_version_pct)}</span></p><div class="progress"><span style="width:${latest.latest_software_version_pct*100}%"></span></div>
  <p style="font-size:11px">Peças disponíveis <span style="float:right">${pct(latest.parts_fill_rate_pct)}</span></p><div class="progress"><span style="width:${latest.parts_fill_rate_pct*100}%"></span></div>
  <div class="insight"><b>${num(latest.battery_claim_ppm)} ppm</b> de reclamações de bateria no cenário.</div>
  <div class="insight ${latest.homologation_open_items>4?'warn':''}"><b>${num(latest.homologation_open_items)}</b> itens de homologação em aberto.</div>`;
 line('#bydLeadTime',byd,[{field:'end_to_end_lead_time_days',label:'Lead time E2E',format:v=>dec(v)+' d'},{field:'inventory_coverage_days',label:'Cobertura',format:v=>dec(v)+' d'}]);
 $('#bydCostInsights').innerHTML=`
  <div class="insight"><b>Custo de fábrica:</b> ${cny(latest.ex_factory_cost_cny_demo)} no cenário.</div>
  <div class="insight"><b>Câmbio de referência demonstrativo:</b> ${dec(latest.cny_brl_reference_demo)} BRL/CNY.</div>
  <div class="insight"><b>Logística:</b> ${money(latest.logistics_cost_brl_demo)} • <b>tributos/desembaraço:</b> ${money(latest.customs_tax_cost_brl_demo)}.</div>
  <div class="insight warn"><b>Landed cost:</b> ${money(latest.landed_cost_brl_demo)}. Simular câmbio, frete, volume e mix antes de definir preço e margem.</div>`;
}
function renderDQ(dq){
 const interfaces=new Set(dq.map(r=>r.interface_id)).size,critical=dq.filter(r=>r.status==='Red').length,personal=new Set(dq.filter(r=>!['No','No – aggregated'].includes(r.contains_personal_data)).map(r=>r.interface_id)).size;
 $('#dqKpis').innerHTML=kpis([
  {label:'Interfaces',value:num(interfaces),hint:'Brasil ↔ China'},
  {label:'Data quality',value:pct(avg(dq,'data_quality_score_pct')),hint:'Índice composto',cls:'good'},
  {label:'Completude',value:pct(avg(dq,'completeness_pct')),hint:'Registros recebidos'},
  {label:'Validade',value:pct(avg(dq,'validity_pct')),hint:'Regras de domínio'},
  {label:'Pontualidade',value:pct(avg(dq,'timeliness_pct')),hint:'Dentro da janela'},
  {label:'Reconciliação',value:pct(avg(dq,'reconciliation_pct')),hint:'Origem x destino'},
  {label:'Latência média',value:dec(avg(dq,'avg_latency_hours'))+' h',hint:'Entrega da interface'},
  {label:'Cargas críticas',value:num(critical),hint:'Status vermelho',cls:critical?'risk':'good'},
  {label:'Interfaces sensíveis',value:num(personal),hint:'Potencial/pseudonimizado'},
  {label:'Schema pass',value:pct(dq.filter(r=>r.schema_pass==='Yes').length/Math.max(dq.length,1)),hint:'Contrato técnico'},
  {label:'Recebidas da China',value:num(new Set(dq.filter(r=>r.direction.startsWith('China')).map(r=>r.interface_id)).size),hint:'Inbound'},
  {label:'Enviadas ao HQ',value:num(new Set(dq.filter(r=>r.direction.startsWith('Brazil')).map(r=>r.interface_id)).size),hint:'Outbound'}
 ]);
 const dir=Object.entries(group(dq,'direction')).map(([direction,x])=>({direction,quality:avg(x,'data_quality_score_pct'),latency:avg(x,'avg_latency_hours')}));
 bars('#dqDirection',dir,d=>d.direction,d=>d.quality,pct);
 const latestMonth=[...new Set(dq.map(r=>r.month))].sort().pop(),latest=dq.filter(r=>r.month===latestMonth).sort((a,b)=>b.avg_latency_hours-a.avg_latency_hours);
 bars('#dqLatency',latest.slice(0,10),d=>d.interface_id.replace('CN_','').replace('BR_',''),d=>d.avg_latency_hours,v=>dec(v)+' h','purple');
 const interfaceSummary=Object.entries(group(dq,'interface_id')).map(([id,x])=>{const f=x[0];return{id,name:f.interface_name,direction:f.direction,domain:f.domain,quality:avg(x,'data_quality_score_pct'),latency:avg(x,'avg_latency_hours'),incidents:sum(x,'incidents'),status:x.some(r=>r.status==='Red')?'Red':x.some(r=>r.status==='Amber')?'Amber':'Green',personal:f.contains_personal_data,ownerBr:f.owner_br,ownerCn:f.owner_cn}}).sort((a,b)=>a.status.localeCompare(b.status)||a.quality-b.quality);
 table('#dqTable',[['Interface',r=>r.id],['Descrição',r=>r.name],['Direção',r=>r.direction],['Domínio',r=>r.domain],['Qualidade',r=>pct(r.quality)],['Latência',r=>dec(r.latency)+' h'],['Incidentes',r=>num(r.incidents)],['Status',r=>statusBadge(r.status)],['Dados pessoais',r=>r.personal],['Owner BR',r=>r.ownerBr],['Owner CN',r=>r.ownerCn]],interfaceSummary)
}
function renderCopilot(a,brands,byd,dq){
 const answer=q=>{
  const top=brands[0],risk=[...brands].sort((x,y)=>y.aging-x.aging)[0],latest=last([...byd].sort((x,y)=>x.month.localeCompare(y.month))),crit=dq.filter(r=>r.status==='Red').length;
  if(q==='priority')return `<b>Prioridade:</b> proteger margem e giro. ${risk?.brand||'A marca crítica'} concentra ${risk?pct(risk.aging):'—'} de estoque 60+; combinar repricing, transferência e mídia. Em paralelo, manter SLA de leads e pós-venda para não trocar margem por volume.`;
  if(q==='byd')return `<b>BYD:</b> o último ciclo atingiu ${latest?pct(latest.sell_out_units/latest.target_units):'—'} da meta, com ${latest?pct(latest.forecast_accuracy_pct):'—'} de acurácia e ${latest?dec(latest.end_to_end_lead_time_days):'—'} dias China→dealer. O foco deve ser sincronizar alocação, ETA, cobertura e mix por modelo.`;
  if(q==='stock')return `<b>Estoque:</b> ${risk?.brand||'—'} lidera o risco de aging. A melhor ação é separar excesso estrutural de atraso comercial, olhando cobertura, forecast bias, margem, região e custo de transferência.`;
  if(q==='growth')return `<b>Crescimento:</b> ${top?.brand||'—'} lidera receita. Para crescer com qualidade, acompanhar receita incremental, margem, CAC, capacidade de oficina, peças e capital em estoque — não apenas unidades.`;
  return `<b>Dados:</b> existem ${crit} cargas críticas no recorte e qualidade média de ${pct(avg(dq,'data_quality_score_pct'))}. Bloquear publicação Gold quando schema, completude, pontualidade ou reconciliação estiverem fora do contrato.`;
 };
 $$('.chip').forEach(b=>b.onclick=()=>$('#copilotAnswer').innerHTML=answer(b.dataset.question))
}
['year','state','city','brand','store'].forEach(k=>$('#'+k+'Filter').onchange=e=>{state[k]=e.target.value;render()});
$('#clearBtn').onclick=()=>{Object.keys(state).forEach(k=>state[k]='');$$('.filters select').forEach(s=>s.value='');render()};
$('#themeBtn').onclick=()=>document.body.classList.toggle('dark');
$('#langBtn').onclick=()=>alert('O dashboard permanece em PT-BR; o dicionário de reporte PT/EN está no arquivo docs/byd_hq_reporting_dictionary.csv.');
$$('.navbtn').forEach(b=>b.onclick=()=>{$$('.navbtn').forEach(x=>x.classList.remove('active'));b.classList.add('active');$$('.page').forEach(p=>p.classList.remove('active'));$('#'+b.dataset.page).classList.add('active');$('#pageTitle').textContent=b.querySelector('b').textContent;window.scrollTo(0,0)});
render();
