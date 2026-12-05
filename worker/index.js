const EVENTS = new Set(['page_view','session_start','calculator_used','client_preview','management_preview','client_print','management_print','scenario_saved','github_click']);
const SOURCES = new Set(['direct','facebook','github','search','other']);
const headers = { 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'no-referrer' };
function json(data, status=200) { return Response.json(data, { status, headers }); }
function owner(request, env) {
  const email = request.headers.get('oai-authenticated-user-email');
  return !!env.ANALYTICS_OWNER_EMAIL && !!email && email.toLowerCase() === env.ANALYTICS_OWNER_EMAIL.toLowerCase();
}
function html(content, status=200) { return new Response(content,{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}}); }
const dashboard = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AZAL · إحصائيات الاستخدام</title><link rel="stylesheet" href="/style.css"><style>main{max-width:1100px;margin:auto;padding:32px 20px}.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}.metrics div,.box{background:#fff;border:1px solid #cbd1ca;padding:20px;margin-bottom:16px}.metrics strong{display:block;font-size:32px}table{min-width:0}th,td{text-align:start}.chart{display:flex;align-items:end;gap:4px;height:140px;overflow:hidden}.chart div{background:#00acba;min-width:3px;flex:1}a{color:inherit}button{margin:8px}#error{color:#a42436}small{line-height:1.8}</style><main><a href="/">العودة للحاسبة</a><h1>إحصائيات استخدام AZAL</h1><label>الفترة <select id="days"><option value="7">آخر 7 أيام</option><option value="30" selected>آخر 30 يوم</option><option value="90">آخر 90 يوم</option></select></label><button id="refresh">تحديث</button><button id="exclude">استبعاد زياراتي من القياس</button><p id="error" role="alert"></p><p id="status" role="status"></p><div id="metrics" class="metrics"></div><section class="box"><h2>الزيارات اليومية</h2><div id="chart" class="chart" aria-label="الزيارات اليومية"></div><div style="overflow:auto"><table><thead><tr><th>اليوم UTC</th><th>فتح الصفحة</th><th>جلسات الزيارة</th></tr></thead><tbody id="daily"></tbody></table></div></section><section class="box"><h2>مصادر الزيارة</h2><table><thead><tr><th>المصدر</th><th>فتح الصفحة</th></tr></thead><tbody id="sources"></tbody></table></section><small>الأرقام تبدأ من تفعيل القياس، وليست بيانات قديمة. الجلسة تقديرية لكل تبويب وتتجدد عند فتح الصفحة بعد 30 دقيقة من عدم التفاعل؛ ليست عدد أشخاص فريدين. استخدام الحاسبة = تعديل حقل مرة واحدة في الجلسة. الطباعة = الضغط على الزر، وليس تأكيد تنزيل PDF. لا يشمل القياس استخدام الملفات المحمّلة على جهاز المستخدم. قد تؤثر برامج الحجب والروبوتات على الأعداد. لا نحفظ أسماء العملاء أو النصوص أو الأسعار أو عناوين IP في قاعدة الإحصائيات. المصدر تصنيف عام فقط، ولا نحفظ رابط الإحالة.</small></main><script src="/dashboard.js"></script></html>`;
export default {
  async fetch(request,env) {
    const url = new URL(request.url);
    const route = url.pathname;
    if(route === '/api/usage') {
      if(request.method !== 'POST') return json({error:'Method not allowed'},405);
      if(request.headers.get('Origin') !== url.origin) return json({error:'Origin not allowed'},403);
      if(!request.headers.get('Content-Type')?.startsWith('application/json')) return json({error:'JSON required'},415);
      if(request.headers.get('DNT') === '1' || request.headers.get('Sec-GPC') === '1') return new Response(null,{status:204,headers});
      const raw=await request.text();
      if(raw.length>150) return json({error:'Payload too large'},413);
      let value; try { value=JSON.parse(raw); } catch {return json({error:'Invalid JSON'},400);}
      if(!value || Object.keys(value).some(k=>!['event','source'].includes(k)) || !EVENTS.has(value.event) || !SOURCES.has(value.source)) return json({error:'Invalid event'},400);
      if(!env.DB) return json({error:'Analytics unavailable'},503);
      try {
        await env.DB.prepare('INSERT INTO usage_daily (day,event,source,count) VALUES (?,?,?,1) ON CONFLICT(day,event,source) DO UPDATE SET count=count+1')
          .bind(new Date().toISOString().slice(0,10),value.event,value.source).run();
        return new Response(null,{status:204,headers});
      } catch {return json({error:'Analytics unavailable'},503);}
    }
    if(route === '/analytics' || route === '/api/analytics') {
      if(!owner(request,env)) {
        if(route === '/api/analytics') return json({error:'Owner sign-in required'},403);
        return html('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>لوحة المالك</title><link rel="stylesheet" href="/style.css"><main class="shell" style="padding:50px 20px"><h1>إحصائيات الاستخدام · للمالك فقط</h1><p>ادخل بحساب ChatGPT المصرّح له لعرض الإحصائيات.</p><a href="/signin-with-chatgpt?return_to=%2Fanalytics" target="_top">تسجيل الدخول باستخدام ChatGPT</a><p><a href="/">العودة للحاسبة</a></p></main></html>',403);
      }
      if(route === '/analytics') return html(dashboard);
      const days = [7,30,90].includes(Number(url.searchParams.get('days'))) ? Number(url.searchParams.get('days')) : 30;
      try {
        const since=new Date(Date.now()-(days-1)*86400000).toISOString().slice(0,10);
        const rows=await env.DB.prepare('SELECT day,event,source,count FROM usage_daily WHERE day >= ? ORDER BY day DESC,event,source').bind(since).all();
        return json({days,since,rows:rows.results,updated:new Date().toISOString()});
      } catch {return json({error:'تعذر تحميل الإحصائيات؛ أعد المحاولة لاحقًا.'},503);}
    }
    if(route === '/analytics-config.js') return new Response('window.AZAL_ANALYTICS_ENABLED = true;',{headers:{...headers,'Content-Type':'text/javascript; charset=utf-8'}});
    if(!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed',{status:405,headers});
    const asset=ASSETS[route==='/'?'/index.html':route];
    if(!asset) return new Response('Not found',{status:404,headers});
    return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0)),{headers:{...headers,'Content-Type':asset.type}});
  }
};
