(() => {
  const labels = {page_view:'مرات فتح الصفحة',session_start:'جلسات الزيارة التقريبية',calculator_used:'جلسات استخدمت الحاسبة',client_preview:'معاينة العميل',management_preview:'معاينة الإدارة',client_print:'ضغط طباعة العميل',management_print:'ضغط طباعة الإدارة',scenario_saved:'حفظ سيناريو',github_click:'الضغط على GitHub'};
  const sources={direct:'مباشر / غير معروف',facebook:'Facebook',github:'GitHub',search:'محركات البحث',other:'مصادر أخرى'};
  const el=id=>document.getElementById(id);
  const n=v=>new Intl.NumberFormat('en-GB').format(v);
  function cell(row,value,tag='td'){const c=document.createElement(tag);c.textContent=value;row.append(c);return c;}
  async function load(){
    el('refresh').disabled=true;el('error').textContent='';
    try{
      const r=await fetch('/api/analytics?days='+el('days').value,{cache:'no-store'});
      if(!r.ok)throw Error(r.status===403?'سجّل الدخول بحساب المالك.':'تعذر تحميل الإحصائيات.');
      const data=await r.json(); const totals={},daily={},refs={};
      for(const row of data.rows){totals[row.event]=(totals[row.event]||0)+row.count;daily[row.day]??={};daily[row.day][row.event]=(daily[row.day][row.event]||0)+row.count;if(row.event==='page_view')refs[row.source]=(refs[row.source]||0)+row.count;}
      el('metrics').replaceChildren();
      for(const [key,label] of Object.entries(labels)){const d=document.createElement('div');const title=document.createElement('span');title.textContent=label;const v=document.createElement('strong');v.textContent=n(totals[key]||0);d.append(title,v);el('metrics').append(d);}
      el('daily').replaceChildren();el('chart').replaceChildren();
      const dates=Array.from({length:data.days},(_,i)=>new Date(new Date(data.since+'T00:00:00Z').getTime()+i*86400000).toISOString().slice(0,10));
      const max=Math.max(1,...Object.values(daily).map(d=>d.page_view||0));
      for(const day of dates){const d=daily[day]||{};const bar=document.createElement('div');bar.style.height=Math.max(1,(d.page_view||0)/max*100)+'%';bar.title=day+': '+n(d.page_view||0);el('chart').append(bar);}
      for(const day of dates.reverse()){const tr=document.createElement('tr');cell(tr,day);cell(tr,n(daily[day]?.page_view||0));cell(tr,n(daily[day]?.session_start||0));el('daily').append(tr);}
      el('sources').replaceChildren();for(const [key,label] of Object.entries(sources)){const tr=document.createElement('tr');cell(tr,label);cell(tr,n(refs[key]||0));el('sources').append(tr);}
      el('status').textContent='آخر تحديث: '+new Date(data.updated).toLocaleString('en-GB');
    }catch(e){el('error').textContent=e.message;}finally{el('refresh').disabled=false;}
  }
  el('days').addEventListener('change',load);el('refresh').addEventListener('click',load);
  el('exclude').addEventListener('click',()=>{try{sessionStorage.setItem('azal-analytics-off','1');el('exclude').textContent='زيارات هذا التبويب مستبعدة';}catch{el('error').textContent='تعذر حفظ الاختيار.';}});
  load();
})();
