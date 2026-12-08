uiLanguage = read('azal-language-v1', 'ar') === 'en' ? 'en' : 'ar';
const interfaceTranslations = captureInterface();
const quoteCurrency = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EGP', currencyDisplay: 'code' });
const base={name:'دورة المحتوى — 20 ريلز + 4 تصاميم',months:1,goal:'زيادة الوعي بالعلامة وبناء طلب مؤهل على خدماتها',scope:'التحليل والاستراتيجية، الأفكار والسكربتات، جلستا تصوير، المونتاج، 4 تصاميم، إدارة العميل والتقارير والتعديلات.',status:'بدء التشغيل',reels:20,designs:4,shoots:2,crew:3,shootHours:7,scriptPer:.5,editPer:2.25,designPer:.5,strategy:6,ideas:4,management:6,revisions:10,extraHours:0,mode:'approved',rate:85,fixed:43903,capacity:702.67,util:75,booked:0,margin:40,offer:'',models:0,location:0,travel:0,equipment:0,outsourcing:0,other:0};
const $=id=>document.getElementById(id);const esc=s=>latinDigits(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));function read(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}}function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn('تعذر الحفظ في المتصفح', error);
  }
}
let scenarios = read('azal-scenarios-v1', []).map(scenario => ({
  ...scenario,
  name: scenario.name.replaceAll('أزال', 'أزل')
}));
function get(){let d={};Object.keys(base).forEach(k=>d[k]=$(k).type==='number'?($(k).value===''&&k==='offer'?'':Math.max(0,Number($(k).value)||0)):defaultText(k,$(k).value,'ar'));return d}function fill(d){d={...d,name:String(d.name??base.name).replaceAll('أزال','أزل')};Object.keys(base).forEach(k=>$(k).value=defaultText(k,d[k]??base[k]));render()}function calc(d){let breakdown={strategy:d.strategy,ideas:d.ideas,scripts:d.reels*d.scriptPer,filming:d.shoots*d.crew*d.shootHours,editing:d.reels*d.editPer,design:d.designs*d.designPer,management:d.management,revisions:d.revisions,extra:d.extraHours};let hours=Object.values(breakdown).reduce((a,b)=>a+b,0),billable=d.capacity*Math.min(100,d.util)/100,rate=d.mode==='derived'?(billable>0?d.fixed/billable:NaN):d.rate,direct=['models','location','travel','equipment','outsourcing','other'].reduce((a,k)=>a+d[k],0),labor=hours*rate,total=labor+direct,price=d.margin<100?total/(1-d.margin/100):NaN,offer=d.offer===''?price:d.offer,profit=offer-total,margin=offer>0?profit/offer*100:NaN,available=Math.max(0,billable*d.months-d.booked);return{breakdown,hours,rate,direct,labor,total,price,offer,profit,margin,available,over:hours>available}}
let result;
function percent(value) {
  return Number.isFinite(value) ? fmt(value) + '%' : tr('غير متاح');
}

function render() {
  const inputs = get();
  result = calc(inputs);
  const pricing = result;
  save('azal-current-v1', inputs);
  const outputs = {
    price: fmt(pricing.price), total: fmt(pricing.total), profit: fmt(pricing.profit),
    actualMargin: percent(pricing.margin), hours: fmt(pricing.hours), labor: fmt(pricing.labor),
    direct: fmt(pricing.direct), effectiveRate: fmt(pricing.rate), available: fmt(pricing.available),
    activeOffer: fmt(pricing.offer)
  };
  for (const [id, value] of Object.entries(outputs)) $(id).textContent = value;
  const use = pricing.available > 0 ? pricing.hours / pricing.available * 100 : pricing.hours > 0 ? Infinity : 0;
  $('capacityPct').textContent = Number.isFinite(use) ? percent(use) : tr('لا توجد سعة');
  $('capacityBar').style.width = Math.min(100, use) + '%';
  $('capacityBar').style.background = pricing.over ? '#ffae92' : '#dafa78';
  $('rate').disabled = inputs.mode === 'derived';

  const notices = [];
  if (!Number.isFinite(pricing.total) || inputs.months <= 0 || inputs.crew < 1)
    notices.push(['bad', tr('راجع الافتراضات: يلزم مدة موجبة وعدد أفراد لا يقل عن 1 وسعة قابلة للفوترة موجبة لاستخراج المعدل.', 'Check the assumptions: enter a positive duration, at least 1 crew member and positive billable capacity to calculate the rate.')]);
  if (inputs.margin >= 100) notices.push(['bad', tr('هامش الربح يجب أن يكون أقل من 100%.', 'The target margin must be below 100%.')]);
  if (pricing.over) {
    const excess = fmt(pricing.hours - pricing.available);
    notices.push(['warn', tr(`تجاوز السعة بمقدار ${excess} ساعة فرد. قلّل النطاق أو أضف سعة أو مدد الدورة مع إعادة التسعير.`, `Capacity exceeded by ${excess} person-hours. Reduce scope, add capacity, or extend and reprice the cycle.`)]);
  }
  if (pricing.profit < 0) notices.push(['bad', tr(`نطاق غير مربح بالسعر الفعلي: الخسارة ${money(-pricing.profit)}.`, `The quoted price results in a loss of ${money(-pricing.profit)}.`)]);
  else if (pricing.margin + 0.001 < inputs.margin) notices.push(['warn', tr(`الهامش الفعلي أقل من المستهدف؛ السعر اللازم ${money(pricing.price)}.`, `Actual margin is below target. Required price: ${money(pricing.price)}.`)]);
  if (pricing.total === 0) notices.push(['warn', tr('التكلفة صفر؛ راجع ساعات التنفيذ والمصروفات قبل اعتماد العرض.', 'Cost is zero. Review production hours and expenses before approving the quote.')]);
  if (!notices.length) notices.push(['', tr('الدورة ضمن السعة المتاحة وتحقق الهامش المستهدف وفق الافتراضات الحالية.', 'The cycle fits available capacity and meets the target margin under the current assumptions.')]);
  $('alerts').innerHTML = notices.map(([className, message]) => `<div class="notice ${className}">${esc(message)}</div>`).join('');
  drawTable(inputs);
}

function scopeSummary(inputs) {
  return `${fmt(inputs.reels)} ${tr('ريلز', 'reels')} · ${fmt(inputs.designs)} ${tr('تصاميم', 'designs')}`;
}

function drawTable(inputs) {
  const rows = [{ inputs, current: true }, ...scenarios.map((inputs, index) => ({ inputs, index }))];
  $('comparison').innerHTML = rows.map(({inputs, current, index}) => {
    const pricing = calc(inputs);
    const capacity = pricing.over
      ? tr('تجاوز ', 'Over by ') + fmt(pricing.hours - pricing.available)
      : tr('متاحة');
    return `<tr>
      <td><bdi>${esc(defaultText('name', inputs.name))}</bdi>${current ? ` <span class="tag">${tr('الحالي')}</span>` : ''}</td>
      <td>${scopeSummary(inputs)}</td><td>${fmt(pricing.hours)}</td><td>${fmt(pricing.total)}</td>
      <td>${fmt(pricing.offer)}</td><td>${percent(pricing.margin)}</td>
      <td><bdi>${fmt(pricing.offer - result.offer)}</bdi></td><td>${capacity}</td>
      <td>${current ? '—' : `<button data-restore="${index}">${tr('استعادة')}</button> <button data-remove="${index}" aria-label="${tr('حذف السيناريو')}">×</button>`}</td>
    </tr>`;
  }).join('');
}

function defaultText(key, value, language = uiLanguage) {
  const templates = {
    name: 'Content cycle — 20 reels + 4 designs',
    goal: 'Increase brand awareness and generate qualified interest in the brand’s services.',
    scope: 'Strategy and analysis, concepts and scripts, two filming sessions, editing, four designs, client management, reporting and revisions.'
  };
  if (!Object.hasOwn(templates, key)) return value;
  if (value === base[key] || value === templates[key]) return language === 'en' ? templates[key] : base[key];
  return latinDigits(value);
}

Object.keys(base).forEach(k=>$(k).addEventListener('input',render));$('snapshot').onclick=()=>{scenarios.push(get());save('azal-scenarios-v1',scenarios);render()};$('clearScenarios').onclick=()=>{scenarios=[];save('azal-scenarios-v1',scenarios);render()};$('comparison').onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.restore!==undefined)fill(scenarios[+b.dataset.restore]);else{scenarios.splice(+b.dataset.remove,1);save('azal-scenarios-v1',scenarios);render()}};fill({...base,...read('azal-current-v1',{})});

const printReport = $('print-report');
let printAudience = 'client';

function money(amount) {
  return Number.isFinite(amount) ? (uiLanguage === 'en' ? quoteCurrency.format(amount) : fmt(amount) + ' ج.م') : tr('غير متاح');
}

function printTable(title, rows) {
  return `<section class="management-detail">
    <table>
      <caption>${esc(title)}</caption>
      <thead><tr><th scope="col">${tr('البند')}</th><th scope="col">${tr('القيمة')}</th></tr></thead>
      <tbody>${rows.map(([label, value, emphasized]) =>
        `<tr${emphasized ? ' class="management-total-row"' : ''}>
          <th scope="row">${esc(label)}</th><td><bdi>${esc(value)}</bdi></td>
        </tr>`).join('')}</tbody>
    </table>
  </section>`;
}

const quoteNumber = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 });
const quoteDialog = $('quote-dialog');
const optionalQuoteSections = [
  ['payment', 'Payment Terms'],
  ['timeline', 'Delivery Timeline'],
  ['notes', 'Special Notes']
];
const quoteFields = ['name', 'goal', 'scope', 'extra-services', ...optionalQuoteSections.map(([key]) => key)];
let quoteDraft;

function readQuoteFields() {
  return Object.fromEntries(quoteFields.map(key => [key, $('quote-' + key).value]));
}

function quoteInputs(inputs) {
  if (quoteDialog.open) {
    return { ...inputs, ...readQuoteFields() };
  }
  if (quoteDraft?.source === JSON.stringify(inputs)) return { ...inputs, ...quoteDraft.fields };
  return {
    ...inputs,
    name: inputs.name === base.name ? 'Content Production' : inputs.name,
    goal: inputs.goal === base.goal ? 'Increase brand awareness and generate qualified interest in the brand’s services.' : inputs.goal,
    scope: inputs.scope === base.scope ? 'Strategy and analysis, concept development and scriptwriting, filming, editing, design, client management, reporting and revisions.' : inputs.scope
  };
}

function refreshQuotePreview() {
  const inputs = get();
  $('quote-preview').innerHTML = clientQuote(quoteInputs(inputs), calc(inputs).offer);
}

function clientServices(inputs) {
  const count = (value, singular, plural = singular + 's') =>
    quoteNumber.format(value) + ' ' + (value === 1 ? singular : plural);
  const reelCount = count(inputs.reels, 'reel');
  const standard = [
    [inputs.strategy > 0, 'Strategy & Analysis', 'Analysis of the brand, audience and existing content to guide the content strategy.'],
    [inputs.ideas > 0, 'Creative Concepts', 'Development of content ideas and creative angles in line with the agreed objective.'],
    [inputs.reels > 0 && inputs.scriptPer > 0, 'Scriptwriting', 'Original scripts for ' + reelCount + '.'],
    [inputs.shoots > 0, 'Filming', 'Production of the agreed content across ' + count(inputs.shoots, 'filming session') + '.'],
    [inputs.reels > 0 && inputs.editPer > 0, 'Video Editing', 'Editing and preparation of ' + reelCount + ' for delivery.'],
    [inputs.designs > 0, 'Graphic Design', 'Design and delivery of ' + count(inputs.designs, 'design') + ' in the agreed formats.'],
    [inputs.management > 0, 'Project Coordination & Reporting', 'Project coordination, progress updates and reporting.'],
    [inputs.revisions > 0, 'Revisions', 'Revisions to the agreed deliverables based on client feedback.'],
    [inputs.models > 0, 'On-Camera Talent', 'On-camera talent for the agreed production scope.'],
    [inputs.travel > 0, 'Production Transport', 'Transport required for the agreed filming sessions.'],
    [inputs.location > 0, 'Filming Location', 'Location rental for the agreed shoot.'],
    [inputs.equipment > 0, 'Equipment Rental & Supplies', 'Production equipment rentals and purchases required for the agreed scope.'],
    [inputs.outsourcing > 0, 'External Services', 'External production services agreed for this project.']
  ];
  const additional = (inputs['extra-services'] ?? '').split(/\r?\n/).flatMap(line => {
    const [title, ...description] = line.split('|');
    return title.trim() ? [[title.trim(), description.join('|').trim() || 'Included in this quotation.']] : [];
  });
  if (inputs.other > 0 && additional.length === 0) {
    additional.push(['Other Agreed Production Items', 'Additional items as described in the scope of work.']);
  }
  return standard.filter(([included]) => included)
    .map(([, service, detail]) => [service, detail])
    .concat(additional);
}

function clientQuote(inputs, offer) {
  const deliverables = [
    ['Reels', inputs.reels],
    ['Designs', inputs.designs],
    [inputs.shoots === 1 ? 'Filming Session' : 'Filming Sessions', inputs.shoots]
  ].filter(([, count]) => count > 0);
  const services = clientServices(inputs);
  const duration = inputs.months > 0 ? quoteNumber.format(inputs.months) + (inputs.months === 1 ? ' month' : ' months') : '';
  const scope = inputs.scope.trim();
  const goal = inputs.goal.trim();
  const sections = optionalQuoteSections.flatMap(([key, title]) => {
    const content = inputs[key]?.trim();
    return content ? [`<section class="quote-brief-card quote-extra-card"><h2>${title}</h2><p dir="auto">${esc(content)}</p></section>`] : [];
  });

  return `
    <header class="quote-header">
      <div class="quote-masthead">
        <div class="quote-brand" dir="ltr"><bdi>Azal</bdi><span aria-hidden="true"></span><bdi lang="ar">أَزَل</bdi></div>
        <p class="quote-label">Price Quotation</p>
      </div>
      <h1 dir="auto">${esc(inputs.name.trim() || 'Content Production')}</h1>
      ${duration ? `<p class="quote-duration">Duration <strong>${duration}</strong></p>` : ''}
    </header>
    ${goal || scope ? `<div class="quote-brief">
      ${goal ? `<section class="quote-brief-card"><h2>Project Objective</h2><p dir="auto">${esc(goal)}</p></section>` : ''}
      ${scope ? `<section class="quote-brief-card"><h2>Scope of Work</h2><p dir="auto">${esc(scope)}</p></section>` : ''}
    </div>` : ''}
    ${deliverables.length ? `<section class="quote-section"><h2>Deliverables & Production</h2>
      <dl class="quote-deliverables">${deliverables.map(([label, count]) =>
        `<div><dt>${label}</dt><dd>${quoteNumber.format(count)}</dd></div>`).join('')}</dl>
    </section>` : ''}
    ${services.length ? `<section class="quote-section quote-service-section">
      <table class="quote-services">
        <caption>Included Services</caption>
        <thead><tr><th scope="col">Service</th><th scope="col">What you receive</th></tr></thead>
        <tbody>${services.map(([service, detail]) =>
          `<tr><th scope="row" dir="auto">${esc(service)}</th><td dir="auto">${esc(detail)}</td></tr>`
        ).join('')}</tbody>
      </table>
    </section>` : ''}
    <section class="quote-total">
      <div class="quote-total-head">
        <h2>Total Quoted Price</h2>
        <p class="quote-amount"><bdi>${Number.isFinite(offer) ? quoteCurrency.format(offer) : 'Unavailable'}</bdi></p>
      </div>
    </section>
    ${sections.length ? `<div class="quote-extra">${sections.join('')}</div>` : ''}`;
}

function managementReport(inputs, pricing, name, notes) {
  const actualMargin = percent(pricing.margin);
  const capacityBalance = pricing.available - pricing.hours;
  const flags = [];
  if (!Number.isFinite(pricing.offer) || !Number.isFinite(pricing.total)) flags.push(tr('راجع مدخلات التسعير قبل اعتماد العرض.'));
  if (pricing.profit < 0) flags.push(tr('سعر العرض أقل من التكلفة الكاملة.'));
  if (Number.isFinite(pricing.margin) && pricing.margin + 0.001 < inputs.margin) flags.push(tr('الهامش الفعلي أقل من المستهدف.'));
  if (pricing.over) flags.push(tr(`الساعات المطلوبة تتجاوز السعة المتاحة بـ ${fmt(-capacityBalance)} ساعة فرد.`, `Required hours exceed available capacity by ${fmt(-capacityBalance)} person-hours.`));

  const metrics = [
    [tr('التكلفة الكاملة'), money(pricing.total)],
    [tr('الربح عند سعر العرض', 'Profit at quoted price'), money(pricing.profit)],
    [tr('الهامش الفعلي'), actualMargin],
    [tr('الهامش المستهدف'), percent(inputs.margin)]
  ];

  const overview = `
    <header class="quote-header">
      <div class="quote-masthead">
        <div class="quote-brand" dir="ltr"><bdi>Azal</bdi><span aria-hidden="true"></span><bdi lang="ar">أَزَل</bdi></div>
        <p class="quote-label">${tr('تقرير التسعير الداخلي · للإدارة')}</p>
      </div>
      <h1 dir="auto">${esc(name.trim() || tr('دورة إنتاج المحتوى'))}</h1>
      <p class="quote-duration">${tr('مدة الدورة')} <strong>${fmt(inputs.months)} ${tr('شهر', inputs.months === 1 ? 'month' : 'months')}</strong></p>
    </header>
    <section class="quote-total">
      <div class="quote-total-head">
        <h2>${tr('سعر العرض الفعلي')}</h2>
        <p class="quote-amount"><bdi>${esc(money(pricing.offer))}</bdi></p>
      </div>
      <p>${tr('السعر المقترح لتحقيق الهامش المستهدف:')} <strong>${esc(money(pricing.price))}</strong></p>
    </section>
    <dl class="management-metrics">${metrics.map(([label, value]) =>
      `<div class="quote-brief-card"><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
    ${flags.length ? `<section class="management-flags"><h2>${tr('تنبيهات قبل الاعتماد')}</h2><ul>${flags.map(flag =>
      `<li>${esc(flag)}</li>`).join('')}</ul></section>` : ''}
    <section class="quote-section"><h2>${tr('نطاق الدورة')}</h2>
      <div class="quote-brief">
        ${inputs.goal.trim() ? `<section class="quote-brief-card"><h3>${tr('الهدف')}</h3><p dir="auto">${esc(defaultText('goal', inputs.goal))}</p></section>` : ''}
        ${inputs.scope.trim() ? `<section class="quote-brief-card"><h3>${tr('نطاق العمل')}</h3><p dir="auto">${esc(defaultText('scope', inputs.scope))}</p></section>` : ''}
      </div>
      <p>${scopeSummary(inputs)} · ${fmt(inputs.shoots)} ${tr('جلسات تصوير', 'filming sessions')}</p>
    </section>`;

  const hourLabels = {
    strategy: tr('الاستراتيجية والتحليل', 'Strategy & Analysis'), ideas: tr('الأفكار والزوايا'), scripts: tr('كتابة السكربتات'),
    filming: tr('التصوير'), editing: tr('المونتاج'), design: tr('التصميم'),
    management: tr('إدارة العميل والتقارير'), revisions: tr('التعديلات'), extra: tr('ساعات إضافية')
  };
  return overview +
    printTable(tr('ملخص التكلفة والربحية'), [
      [tr('تكلفة ساعة الفرد'), money(pricing.rate)],
      [tr('تكلفة التنفيذ'), money(pricing.labor)],
      [tr('التكاليف المباشرة'), money(pricing.direct)],
      [tr('التكلفة الكاملة'), money(pricing.total), true],
      [tr('السعر المقترح'), money(pricing.price)],
      [tr('الربح عند سعر العرض', 'Profit at quoted price'), money(pricing.profit), true],
      [tr('الهامش المستهدف'), percent(inputs.margin)],
      [tr('الهامش الفعلي'), percent(pricing.margin)]
    ]) +
    printTable(tr('ساعات التنفيذ والسعة'), [
      ...Object.entries(pricing.breakdown).map(([key, value]) => [hourLabels[key], fmt(value)]),
      [tr('إجمالي ساعات الأفراد المطلوبة'), fmt(pricing.hours), true],
      [tr('الساعات المحجوزة خلال الدورة'), fmt(inputs.booked)],
      [tr('الساعات المتاحة قبل التنفيذ'), fmt(pricing.available)],
      [tr('رصيد السعة بعد التنفيذ'), fmt(capacityBalance), true]
    ]) +
    printTable(tr('بنود التكاليف المباشرة'), [
      [tr('الموديلز'), money(inputs.models)], [tr('الموقع'), money(inputs.location)],
      [tr('التنقلات'), money(inputs.travel)], [tr('التأجير والمشتريات'), money(inputs.equipment)],
      [tr('الخدمات الخارجية'), money(inputs.outsourcing)], [tr('أخرى'), money(inputs.other)],
      [tr('إجمالي التكاليف المباشرة'), money(pricing.direct), true]
    ]) + (notes.trim() ? `<section class="quote-brief-card quote-extra-card"><h2>${tr('ملاحظات للإدارة')}</h2><p dir="auto">${esc(notes)}</p></section>` : '');
}

function preparePrint() {
  const inputs = get();
  const pricing = calc(inputs);
  const management = printAudience === 'management' || managementDialog.open;
  printReport.classList.add('client-quote');
  printReport.classList.toggle('management-report', management);
  printReport.classList.remove('quote-centered');
  printReport.dir = management && uiLanguage === 'ar' ? 'rtl' : 'ltr';
  printReport.lang = management ? uiLanguage : 'en';
  const document = management
    ? managementReport(inputs, pricing, quoteInputs(inputs).name, $('management-notes').value)
    : clientQuote(quoteInputs(inputs), pricing.offer);
  printReport.innerHTML = '<table class="quote-pages" role="presentation"><thead><tr><td></td></tr></thead><tbody><tr><td>' +
    '<div class="quote-sheet">' + document + '</div>' +
    '</td></tr></tbody><tfoot><tr><td></td></tr></tfoot></table>';
  const sheet = printReport.querySelector('.quote-sheet');
  printReport.classList.add('quote-measuring');
  const heightMm = sheet.getBoundingClientRect().height * 25.4 / 96;
  printReport.classList.remove('quote-measuring');
  printReport.classList.toggle('quote-centered', heightMm > 0 && heightMm <= 266);
}

function printVersion(audience) {
  printAudience = audience;
  preparePrint();
  window.print();
}

$('print-client').addEventListener('click', () => {
  const inputs = quoteInputs(get());
  for (const key of quoteFields) $('quote-' + key).value = inputs[key] ?? '';
  quoteDialog.showModal();
  refreshQuotePreview();
});
for (const key of quoteFields) {
  $('quote-' + key).addEventListener('input', () => {
    quoteDraft = { source: JSON.stringify(get()), fields: readQuoteFields() };
    refreshQuotePreview();
  });
}
$('quote-print').addEventListener('click', () => printVersion('client'));
const managementDialog = $('management-dialog');
let managementSource;

function refreshManagementPreview() {
  const inputs = get();
  $('management-preview').dir = uiLanguage === 'ar' ? 'rtl' : 'ltr';
  $('management-preview').lang = uiLanguage;
  $('management-preview').innerHTML = managementReport(inputs, calc(inputs), quoteInputs(inputs).name, $('management-notes').value);
}

$('print-management').addEventListener('click', () => {
  const source = JSON.stringify(get());
  if (source !== managementSource) $('management-notes').value = '';
  managementSource = source;
  refreshManagementPreview();
  managementDialog.showModal();
});
$('management-notes').addEventListener('input', refreshManagementPreview);
$('management-print').addEventListener('click', () => printVersion('management'));
window.addEventListener('beforeprint', preparePrint);
window.addEventListener('afterprint', () => {
  printAudience = 'client';
  printReport.replaceChildren();
});

const themeToggle = $('theme-toggle');
const themeLabel = Array.from(themeToggle.childNodes).find(node => node.nodeType === 3 && node.textContent.trim());

function updateThemeLabel() {
  const dark = document.documentElement.dataset.theme === 'dark';
  const label = dark ? tr('الوضع النهاري', 'Light mode') : tr('الوضع الليلي', 'Dark mode');
  if (themeLabel) themeLabel.textContent = ' ' + label;
  themeToggle.setAttribute('aria-label', label);
}

function setDarkTheme(enabled) {
  document.documentElement.dataset.theme = enabled ? 'dark' : 'light';
  themeToggle.setAttribute('aria-pressed', String(enabled));
  updateThemeLabel();
}

setDarkTheme(read('azal-theme-v1', 'light') === 'dark');
themeToggle.addEventListener('click', () => {
  const enabled = document.documentElement.dataset.theme !== 'dark';
  setDarkTheme(enabled);
  save('azal-theme-v1', enabled ? 'dark' : 'light');
});

const languageToggle = $('language-toggle');

function applyLanguage() {
  const english = uiLanguage === 'en';
  document.documentElement.lang = uiLanguage;
  document.documentElement.dir = english ? 'ltr' : 'rtl';
  languageToggle.textContent = english ? 'العربية' : 'English';
  languageToggle.lang = english ? 'ar' : 'en';
  for (const update of interfaceTranslations) update();
  updateThemeLabel();
}

applyLanguage();
languageToggle.addEventListener('click', () => {
  const inputs = get();
  uiLanguage = uiLanguage === 'en' ? 'ar' : 'en';
  save('azal-language-v1', uiLanguage);
  applyLanguage();
  fill(inputs);
});
