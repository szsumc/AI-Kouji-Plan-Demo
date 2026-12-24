const $ = (selector) => document.querySelector(selector);
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
));
const selected = (value, expected) => value === expected ? ' selected' : '';
const option = (value, label, current) => '<option value="' + esc(value) + '"' + selected(value, current) + '>' + esc(label) + '</option>';
const spanDate = (start, end) => fullDate(start) + ' – ' + fullDate(end);
function fullDate(offset) {
  const date = new Date(Date.UTC(2026, 11, 7 + offset));
  return date.toISOString().slice(0, 10).replaceAll('-', '/');
}
const dayInput = (offset) => fullDate(offset).replaceAll('/', '-');
const dayOffset = (value) => (Date.parse(value + 'T00:00:00Z') - Date.UTC(2026, 11, 7)) / 86400000;
function countPlanDays(start, end, isRest) {
  let days = 0;
  for (let date = start; date <= end; date++) {
    if (!isRest(date)) days++;
  }
  return days;
}
function dateLabel(date) {
  return '<time class="date-label" datetime="'+date.replaceAll('/','-')+'"><span>'+date.slice(0,5)+'</span><span>'+date.slice(5)+'</span></time>';
}
const p = (label, tone = '') => '<span class="pill ' + tone + '">' + esc(label) + '</span>';
function button(label, action, kind = '', argument = '', disabled = false) {
  return '<button type="button" class="btn ' + kind + '" data-action="' + esc(action) + '" data-arg="' + esc(argument) + '"' + (disabled ? ' disabled' : '') + '>' + esc(label) + '</button>';
}
const link = (label, route, kind = '') => '<a class="btn ' + kind + '" href="#' + route + '">' + esc(label) + '</a>';
const field = (label, control, wide = false) => '<label class="field' + (wide ? ' full' : '') + '"><span class="label">' + esc(label) + '</span>' + control + '</label>';
const select = (name, entries, current, extra = '') => '<select name="' + name + '" ' + extra + '>' + entries.map((entry) => Array.isArray(entry) ? option(...entry, current) : option(entry, entry, current)).join('') + '</select>';
const pair = (title, value) => '<dt>' + esc(title) + '</dt><dd>' + esc(value) + '</dd>';
const actions = (...items) => '<div class="actions">' + items.join('') + '</div>';
const notice = (message, kind = '', action = '') => '<div class="notice ' + kind + '"><span>' + esc(message) + '</span>' + action + '</div>';
const panel = (title, body, controls = '') => '<section class="card"><div class="card-title"><h2>' + esc(title) + '</h2>' + controls + '</div>' + body + '</section>';
const heading = (title, detail = '', controls = '') => '<div class="heading"><div><h1>' + esc(title) + '</h1>' + (detail ? '<p>' + esc(detail) + '</p>' : '') + '</div>' + controls + '</div>';
const table = (header, rows, renderHeading = (title) => '<th scope="col">' + esc(title) + '</th>') => '<div class="table-scroll"><table><thead><tr>' + header.map(renderHeading).join('') + '</tr></thead><tbody>' + (rows.length ? rows.join('') : '<tr><td class="empty" colspan="' + header.length + '">該当する項目はありません</td></tr>') + '</tbody></table></div>';
const row = (values, active = false) => '<tr' + (active ? ' class="selected"' : '') + '>' + values.map((value) => '<td>' + value + '</td>').join('') + '</tr>';
const rowLink = (label, method, value) => '<button type="button" class="row-link" data-action="' + method + '" data-arg="' + esc(value) + '">' + esc(label) + '</button>';
function tabs(items, current, action) {
  return '<div class="tabs" aria-label="表示切替">' + items.map(([key, title]) =>
    '<button type="button" class="' + (key === current ? 'active' : '') + '" aria-pressed="' + (key === current) + '" data-action="' + action + '" data-arg="' + key + '">' + esc(title) + '</button>'
  ).join('') + '</div>';
}

const constructionCategories = { A:'設計', B:'準備', C:'内装', D:'検査・引渡し' };
const constructionTemplateLabel = '建築工事';
const constructionSupplierSkills = {
  '05':'資材搬入',
  '06':'設備撤去',
  '07':'電気工事',
  '08':'内装工事',
  '09':'空調設備',
  '10':'防水工事',
  '11':'防水検査',
  '12':'検査',
  '13':'電気工事',
  '14':'電気工事',
  '15':'内装工事',
  '16':'建具工事',
  '17':'建具工事',
  '18':'床仕上げ工事',
  '19':'什器搬入',
  '20':'什器設置',
  '21':'空調設備',
  '22':'電気工事',
  '24':'工事後清掃',
  '26':'内装補修',
};
const manufacturingCategories = { A:'準備', B:'設備工事', C:'設備工事', D:'検査' };
const taskSeeds = [
  ['A', [
    ['現地調査', 0, 1, '完了'], ['要件確定', 1, 2, '完了'], ['図面確認', 3, 4, '完了'],
  ]],
  ['B', [
    ['着工準備', 3, 5, '完了'], ['資材搬入', 4, 5, '完了'], ['既存設備撤去', 5, 7, '進行中'],
  ]],
  ['C', [
    ['電気配線', 7, 11, '要確認'], ['内装下地', 7, 10, '並行可'], ['空調配管', 8, 11, '進行中'],
    ['防水施工', 9, 11, '計画'], ['防水検査', 12, 12, '計画'], ['壁下地検査', 10, 12, '計画'],
    ['照明器具取付', 11, 14, '計画'], ['配線試験', 12, 14, '計画'], ['内装仕上げ', 12, 16, '計画'],
    ['建具搬入', 15, 16, '計画'], ['建具取付', 16, 18, '計画'], ['床仕上げ', 15, 18, '計画'],
    ['什器搬入', 17, 18, '計画'], ['什器設置', 19, 20, '計画'], ['空調試運転', 19, 20, '計画'],
    ['照明調整', 19, 20, '計画'],
  ]],
  ['D', [
    ['安全確認', 20, 21, '計画'], ['清掃', 21, 22, '計画'],
    ['内部検査', 22, 22, '計画'], ['指摘事項補修', 23, 24, '計画'], ['施主検査', 24, 24, '計画'],
    ['引渡し資料準備', 23, 25, '計画'], ['最終確認', 26, 26, '計画'], ['引渡し', 27, 27, '計画'],
  ]],
].flatMap(([templateTaskId, tasks])=>tasks.map((task)=>[templateTaskId,...task]));
const projectNumber = sequence => 'PJ-'+String(sequence).padStart(6,'0');
const demoProjects = [
  { id:'a', title:'東京オフィス改装', template:'内装工事 v3', region:'東京都', owner:'sato@example.com', start:'2026/12/07', finish:'2027/01/03', status:'進行中', progress:'24%', alerts:2,
    customValues:{client_name:'丸の内オフィス管理株式会社',client_email:'facilities@marunouchi-office.example',site_address:'東京都千代田区丸の内',building_type:'事務所'} },
  { id:'b', title:'品川 組立ライン更新', template:'製造工程 v2', region:'東京都', owner:'tanaka@example.com', start:'2026/12/07', finish:'2026/12/16', status:'計画中', progress:'0%', alerts:0 },
  { id:'c', title:'横浜物流倉庫 設備更新', template:'設備更新 v1', region:'神奈川県', owner:'sato.naoki@example.com', start:'2026/12/08', finish:'2027/01/10', status:'進行中', progress:'18%', alerts:1,
    customValues:{client_name:'横浜物流管理株式会社',client_email:'facilities@yokohama-logistics.example',site_address:'神奈川県横浜市鶴見区大黒ふ頭',building_type:'倉庫'} },
  { id:'d', title:'大阪支店 フロア改装', template:'内装工事 v2', region:'大阪府', owner:'ito@example.com', start:'2026/12/18', finish:'2027/01/16', status:'計画中', progress:'0%', alerts:0,
    customValues:{client_name:'西都事業サービス株式会社',client_email:'osaka@saito-services.example',site_address:'大阪府大阪市北区梅田',building_type:'事務所'} },
  { id:'e', title:'川崎 計測設備導入', template:'製造工程 v2', region:'神奈川県', owner:'tanaka@example.com', start:'2026/12/03', finish:'2026/12/26', status:'進行中', progress:'52%', alerts:0 },
  { id:'f', title:'本社フロア 更新工事', template:'内装工事 v2', region:'東京都', owner:'sato@example.com', start:'2026/11/05', finish:'2026/11/29', status:'完了', progress:'100%', alerts:0,
    customValues:{client_name:'首都圏ワークプレイス株式会社',client_email:'info@metro-workplace.example',site_address:'東京都中央区日本橋',building_type:'事務所'} },
].map((project,index)=>({...project,number:projectNumber(index+1)}));
const demoTasks = taskSeeds.map(([templateTaskId, name, start, end, status], index) => ({
  id: String(index + 1).padStart(2, '0'), templateTaskId, category: constructionCategories[templateTaskId], name, start, end, status,
  assignee: index < 3 ? 'ito@example.com' : index < 18 ? 'tanaka@example.com' : 'sato.naoki@example.com',
  baseStart: index > 5 ? Math.max(0, start - 1) : start,
  baseEnd: index > 5 ? Math.max(0, end - 1) : end,
  actualStart: index < 6 ? start : null,
  actualEnd: index < 5 ? end : null,
  forecast: index === 5 ? 8 : null,
  locked: index === 2,
}));
const manufacturing = [
  ['A', '準備', 0, 2, '完了', 'ito@example.com'], ['B', '電気工事', 3, 7, '並行可', 'tanaka@example.com'],
  ['C', '設備工事', 3, 6, '並行可', 'sato@example.com'], ['D', '検査', 8, 9, '計画', ''],
].map(([id, name, start, end, status, assignee]) => ({
  id, templateTaskId:id, category:manufacturingCategories[id], name, start, end, status, assignee, baseStart: start, baseEnd: end,
  actualStart: id === 'A' ? 0 : null, actualEnd: id === 'A' ? 2 : null, forecast: null, locked: false, workDays:end-start+1,
}));
const initialRestOffsets = [5,12,19,20];
for (const task of demoTasks) {
  while (initialRestOffsets.includes(task.start)) task.start++;
  task.end = Math.max(task.start,task.end);
  while (initialRestOffsets.includes(task.end)) task.end++;
  task.workDays = countPlanDays(task.start,task.end,date=>initialRestOffsets.includes(date));
}
const roles = { admin:'管理者', lead:'工事担当者', design:'設計担当者' };
const roleFull = { ...roles, admin:'システム管理者' };
const nav = [
  ['プロジェクト', [['projects','☷','案件一覧'], ['schedule','▥','工程表'], ['draft','✧','AI工程・割当案'], ['confirm','☑︎','日程確認']]],
  ['マスタ設定', [['suppliers','🤝︎','協力会社'], ['templates','▤','工程テンプレート'], ['calendar','','稼働日カレンダー'], ['imports','⇧','設定の一括取込']]],
  ['管理', [['members','◉','メンバーと権限'], ['mail','✉','メール設定'], ['usage','◔','利用状況・請求']]],
];
const labels = Object.fromEntries(nav.flatMap(([, entries]) => entries.map(([key, , label]) => [key, label])));
const reads = new Set(['projects', 'schedule']);
const projectRoutes = new Set(['schedule', 'draft', 'confirm']);
const allProjects = structuredClone(demoProjects);
const projectReference = project => [project.number,project.title].filter(Boolean).join(' ');
const projectReferenceById = (id, fallback = '—') => {
  const project = allProjects.find(project=>project.id === id);
  return project ? projectReference(project) : fallback;
};
const projectColumns = [
  ['案件番号',item=>item.number], ['案件名',item=>item.title], ['テンプレート',item=>item.template], ['所在地',item=>item.region], ['案件責任者',item=>memberName(item.owner)],
  ['着工日',item=>item.start], ['完了予定',item=>item.finish], ['状態',item=>item.status],
  ['進捗',item=>Number.parseFloat(item.progress)], ['要対応',item=>item.alerts],
];
const sortCollator = new Intl.Collator('ja', {numeric:true});
const state = {
  route:'schedule', role:'admin', project:'a', menu:false, view:matchMedia('(max-width: 800px)').matches ? 'list' : 'gantt',
  taskSet:{ a:structuredClone(demoTasks), b:structuredClone(manufacturing) },
  task:'', filter:'all', range:0, zoom:'day', lines:{ baseline:true, current:true, actual:true },
  assigneeFilter:'',
  projectFilter:{ query:'', owner:'', status:'' }, templateIndustry:'construction', templateTab:'tasks',
  tableSort:{},
  templateStep:0, templateVersion:2, constructionVersion:3, importTab:'suppliers', importCase:'clean', importStep:0,
  activeMonth:11, restDates:{ '2026/12/12':'現場休業日', '2026/12/19':'現場休業日', '2026/12/26':'年末休業', '2026/12/27':'年末休業' },
};
const isAdmin = () => state.role === 'admin';
const canOperate = () => state.role !== 'design';
const canViewProject = (project) => Boolean(project) && (canOperate() || ['a','b'].includes(project.id));
const currentProject = () => allProjects.find((project) => project.id === state.project) || allProjects[0];
const sampleTasks = (template) => template.startsWith('製造') ? manufacturing : demoTasks;
const currentTasks = () => state.taskSet[state.project] || (state.taskSet[state.project] = structuredClone(sampleTasks(currentProject().template)));
const currentTask = () => currentTasks().find((task) => task.id === state.task);
const activeMemberOptions = () => members.filter((member) => member.status === '利用中').map((member) => [member.email, member.name]);
const memberName = (email) => members.find((member) => member.email === email)?.name || '未設定';
const matchesAssignee = (task) => !state.assigneeFilter || state.assigneeFilter === (task.assignee || 'unassigned');
const canRecordActual = (task) => Boolean(task) && (canOperate() || (task.assignee === 'ito@example.com' && ['01','02','03','A'].includes(task.id)));
const rest = (offset) => {
  const project = currentProject();
  return (project.dependencies || !project.template.startsWith('製造')) && Boolean(state.restDates[fullDate(offset)]);
};
function setPlanDates(task, start, end) {
  Object.assign(task,{start,end,workDays:Math.max(1,countPlanDays(start,end,rest))});
}
const taskTone = (status) => ({ 完了:'green', 進行中:'blue', 要確認:'red', 並行可:'blue', 計画中:'orange' })[status] || '';
function projectHeading(title, detail, controls = '') {
  const project = currentProject();
  return '<div class="project-heading">'+heading(title,'',controls)+
    '<section class="project-context" aria-label="対象案件">'+p(project.number)+'<h2>'+esc(project.title)+'</h2>'+
    '<p>'+esc(detail)+'</p></section></div>';
}

function projectTabs(current) {
  return '<nav class="tabs" aria-label="案件内の画面">' + [['schedule','工程表'], ['draft','AI工程・割当案'], ['confirm','日程確認']].filter(([key]) => canOperate() || reads.has(key)).map(([key, label]) =>
    '<a href="#' + key + '" class="' + (key === current ? 'active' : '') + '"' + (key === current ? ' aria-current="page"' : '') + '>' + label + '</a>'
  ).join('') + '</nav>';
}

function sortTableRows(id, columns, items) {
  const sorting = state.tableSort[id];
  if (!sorting) return items;
  const {column, direction} = sorting;
  const value = Array.isArray(columns[column]) ? columns[column][1] : (item)=>item[column];
  const missing = (entry)=>entry == null || entry === '' || entry === '—' || Number.isNaN(entry);
  return [...items].sort((left,right)=>{
    const a = value(left);
    const b = value(right);
    if (missing(a) || missing(b)) return Number(missing(a)) - Number(missing(b));
    const order = typeof a === 'number' ? a - b : sortCollator.compare(a,b);
    return direction === 'ascending' ? order : -order;
  });
}

const sortableHeading = (id) => (column, index) => {
  const sort = state.tableSort[id];
  const direction = sort?.column === index ? sort.direction : '';
  const label = Array.isArray(column) ? column[0] : column;
  return '<th scope="col" class="sortable-heading"'+(direction?' aria-sort="'+direction+'"':'')+'>'+
    '<button type="button" data-action="table-sort" data-arg="'+id+':'+index+'">'+esc(label)+
    (direction?'<span class="sort-chevron" aria-hidden="true"></span>':'')+'</button></th>';
};

const sortedTable = (id, columns, items, renderRow = (item)=>row(item.map(esc))) =>
  '<div data-sort-table="'+id+'">'+table(columns,sortTableRows(id,columns,items).map(renderRow),sortableHeading(id))+'</div>';

function projectResults() {
  const {query, owner, status} = state.projectFilter;
  const filtered = allProjects.filter((item) => canViewProject(item) &&
    (!query || item.title.includes(query) || item.number.includes(query.toUpperCase())) &&
    (!owner || item.owner === owner) && (!status || item.status === status));
  const items = sortTableRows('projects',projectColumns,filtered);
  const rows = items.map((item) => row([
    esc(item.number), rowLink(item.title, 'open-project', item.id), esc(item.template), esc(item.region), esc(memberName(item.owner)),
    esc(item.start), esc(item.finish), p(item.status, taskTone(item.status)), esc(item.progress),
    item.alerts ? p(item.alerts + '件', 'orange') : '—',
    button('詳細','project-detail','small',item.id),
  ]));
  const mobile = items.map((item)=>'<article class="card mobile-item"><span class="mono">'+esc(item.number)+'</span>　'+
    rowLink(item.title,'open-project',item.id)+
    '　'+p(item.status,taskTone(item.status))+'<p>'+esc(item.template)+'　完了予定 '+esc(item.finish)+'</p>'+
    '<p>案件責任者 '+esc(memberName(item.owner))+'　進捗 '+esc(item.progress)+(item.alerts?'　要対応 '+item.alerts+' 件':'')+'</p>'+
    actions(button('詳細','project-detail','small',item.id))+'</article>').join('');
  const sortHeading = sortableHeading('projects');
  return '<div class="card desktop-table">'+table([...projectColumns,'案件詳細'],rows,
    (column,index)=>index===projectColumns.length ? '<th scope="col">案件詳細</th>' : sortHeading(column,index))+'</div>'+
    '<div class="mobile-cards">'+(mobile||'<div class="card empty">該当する案件はありません</div>')+'</div>';
}

function projectList() {
  const {query, owner, status} = state.projectFilter;
  const office = allProjects.find(item=>item.id==='a');
  return heading('案件一覧', '担当案件と工程の進捗', canOperate() ? button('＋ 案件を作成','new-project','primary') : '') +
    '<div class="stack">' + (office ? notice('対応が必要な案件　'+projectReference(office)+' · 日程確認 2 件', 'blue') : '') +
    '<form class="toolbar" data-form="project-filter"><input type="search" name="query" aria-label="案件番号・案件名" placeholder="案件番号・案件名で検索" value="' + esc(query) + '">' +
    select('owner',[['','案件責任者すべて'],...activeMemberOptions()],owner,'aria-label="案件責任者"') +
    select('status',[['','状態すべて'],'進行中','計画中','完了'],status,'aria-label="状態"') +
    '<button class="btn primary" type="submit">絞り込み</button>' + button('クリア','project-clear','ghost') + '</form>' +
    '<div class="project-results" data-sort-table="projects">'+projectResults()+'</div></div>';
}

function projectStandardFields(template, project) {
  const owner = project?.owner ?? 'sato@example.com';
  const ownerOptions = activeMemberOptions();
  if (!ownerOptions.some(([id])=>id===owner)) ownerOptions.push([owner,memberName(owner)]);
  return '<section class="project-form-section stack"><h3>基本項目</h3><div class="form-grid">'+
    field('案件名','<input name="title" required maxlength="60" value="'+esc(project?.title ?? '')+'">',true)+
    field('工程テンプレート',project ? '<input value="'+esc(template)+'" readonly>' :
      select('template',availableProjectTemplates(),template))+
    field('都道府県',select('region',['東京都','神奈川県','大阪府'],project?.region ?? '東京都'))+
    field('着工日','<input name="start" type="date" value="'+esc(project?.start.replaceAll('/','-') ?? '2026-12-07')+'" required>')+
    field('案件責任者',select('owner',ownerOptions,owner))+'</div>'+
    (project ? '<p class="muted">各工程の日程は「工程表」で調整できます。</p>' : '')+'</section>';
}

function showProjectForm(project) {
  const template = project?.template ?? constructionTemplateLabel+' v'+state.constructionVersion;
  showDialog(project ? '案件を編集' : '案件を作成','<div class="stack project-form">'+
    (project ? '<input type="hidden" name="projectId" value="'+esc(project.id)+'">' : '')+
    projectStandardFields(template,project)+'<div id="project-custom-fields">'+customFieldSection(fieldsForTemplate(template),project?.customValues)+'</div>'+
    '<p class="form-error" id="form-error" role="alert"></p></div>',
    project ? '保存する' : '作成する',project ? 'edit-project' : 'create-project',
    project ? {cancelLabel:'キャンセル',cancelAction:'project-detail',cancelArg:project.id} : {cancelLabel:'キャンセル'});
  if (!project) {
    const form = $('#modal form');
    let selectedTemplate = template;
    const valuesByTemplate = new Map();
    form.elements.template.addEventListener('change',()=>{
      valuesByTemplate.set(selectedTemplate,Object.fromEntries(fieldsForTemplate(selectedTemplate).map(entry=>
        [entry.key,form.elements.namedItem('custom_'+entry.key)?.value ?? ''])));
      selectedTemplate=form.elements.template.value;
      $('#project-custom-fields').innerHTML=customFieldSection(fieldsForTemplate(selectedTemplate),valuesByTemplate.get(selectedTemplate));
      $('#form-error').textContent='';
    });
  }
}

function showProjectDetail(project) {
  showDialog('案件詳細','<div class="stack project-form">'+
    '<section class="project-form-section stack"><h3>基本項目</h3><dl class="detail-grid">'+
    pair('案件番号',project.number)+pair('案件名',project.title)+pair('工程テンプレート',project.template)+pair('都道府県',project.region)+
    pair('案件責任者',memberName(project.owner))+pair('着工日',project.start)+pair('完了予定',project.finish)+
    pair('状態',project.status)+pair('進捗',project.progress)+'</dl></section>'+
    customFieldSection(fieldsForTemplate(project.template),project.customValues,false)+
    (canOperate() ? '<div class="project-detail-actions">'+button('編集','project-edit','primary',project.id)+
      button('削除','project-delete','danger',project.id)+'</div>' : '')+'</div>');
}

function schedule() {
  const project = currentProject();
  const tasks = currentTasks();
  const task = currentTask();
  const visible = tasks.filter((entry) => matchesAssignee(entry) && (state.filter === 'all' ||
    (state.filter === 'warning' && entry.status === '要確認') || (state.filter === 'ongoing' && entry.status === '進行中')));
  const detail = project.template + '　·　' + project.region + '　·　案件責任者 ' + memberName(project.owner) + '　·　' + tasks.length + ' 工程　·　完了予定 ' + project.finish + '　·　現在計画 v' + currentPlanVersion(project);
  const reconfirmCount = requests.filter(request=>request.projectId === project.id && request.status === '再確認が必要').length;
  const visibleRange = spanDate(state.range,state.range + (state.zoom === 'day' ? 27 : 41));
  const split = '<div class="gantt-frame' + (task ? ' inspect' : '') + '">';
  return '<div class="schedule-page">'+
    projectHeading('工程表',detail,canOperate() ? actions(button('EXCELで出力','schedule-excel'),button('PDF印刷','schedule-print','primary')) : '') +
    projectTabs('schedule') +
    '<div class="stack">' +
    (project.id === 'a' && !project.planVersion ? notice('協力会社の日程が重複 · 電気配線', '', button('該当工程へ','task','small','07')) : '') +
    (project.planVersion && reconfirmCount ? notice('再確認が必要な割当 '+reconfirmCount+' 件','blue',
      canOperate() ? link('日程確認','confirm','small') : '') : '') +
    '<div class="toolbar" aria-label="工程表の表示設定">' +
    button('‹','range','small','previous') + button('今日','range','small','today') + button('›','range','small','next') +
    '<span class="mono">' + visibleRange + '</span>' +
    select('zoom',[['day','日表示'],['week','週表示']],state.zoom,'data-change="zoom" aria-label="表示単位"') +
    select('phase',[['all','全工程'],['warning','要確認'],['ongoing','進行中']],state.filter,'data-change="phase" aria-label="工程の絞り込み"') +
    select('assignee',[['','工程担当者すべて'],['unassigned','未設定'],...activeMemberOptions()],state.assigneeFilter,'data-change="task-assignee-filter" aria-label="工程担当者の絞り込み"') +
    '<div class="push actions">' + button('ガント','view',state.view === 'gantt' ? 'small primary' : 'small','gantt') +
    button('工程リスト','view',state.view === 'list' ? 'small primary' : 'small','list') +
    button('表示項目','tracks','small') + '</div></div>' +
    (state.view === 'gantt' ? '<p class="schedule-print-range">'+visibleRange+'</p>' : '') + split +
    (state.view === 'gantt' ? timeline(visible) : taskTable(visible)) + (task ? taskInspector(task) : '') + '</div>' +
    (state.view === 'gantt' ? '<div class="gantt-legend"><span><i></i>当初計画</span><span><i class="l-current"></i>現在計画</span><span><i class="l-actual"></i>実績</span><span><i class="l-rest"></i>休業日</span><span><i class="l-warning"></i>要確認</span></div>' : '') +
    '</div></div>';
}

function timeline(tasks, {range=state.range, zoom=state.zoom, length=zoom === 'week' ? 6 : 28, isRest=rest, preview=false} = {}) {
  const weekly = zoom === 'week';
  const stride = weekly ? 7 : 1;
  const columns = Array.from({length}, (_, index) => range + index * stride);
  function chartBar(first, last, className, rail, title) {
    if (first == null || last == null || last < range || first >= range + length * stride) return '';
    const start = Math.max(0,Math.floor((first - range) / stride));
    const end = Math.min(length,Math.floor((last - range) / stride) + 1);
    const ranges = [];
    for (let index=start;index<end;index++) {
      if (!weekly && rail!==3 && isRest(columns[index])) continue;
      const previous=ranges.at(-1);
      if (previous?.[1]===index) previous[1]++;
      else ranges.push([index,index+1]);
    }
    return ranges.map(([from,to])=>'<span class="bar ' + className + '" style="grid-column:' + (from + 1) + '/' + (to + 1) + ';grid-row:' + rail + '" title="' + esc(title+' '+spanDate(first,last)) + '"></span>').join('');
  }
  const header = '<div class="gantt-line gantt-header"><div class="gantt-label"><span class="task-category">分類</span><span>'+
    (preview ? '工程' : '工程 / 状態')+'</span></div><div class="gantt-scale">' +
    columns.map((day) => {
      const date = fullDate(day);
      return '<div class="' + (!weekly && isRest(day) ? 'rest' : '') + '" title="' + date + '">' +
        '<time datetime="' + dayInput(day) + '" aria-label="' + date + '">' + date.slice(5) + '</time>' + (weekly ? '週' : '') + '</div>';
    }).join('') + '</div></div>';
  const rows = tasks.map((task) => '<div class="gantt-line' + (!preview && task.id === state.task ? ' selected' : '') + '"' +
    (preview ? '' : ' data-task-id="' + esc(task.id) + '"')+'>' +
    '<div class="gantt-label"><span class="task-category" title="' + esc(task.category) + '">' + esc(task.category) +
    '</span><span class="task-id">' + esc(task.id) + '</span><strong>' + (preview ? esc(task.name) : rowLink(task.name,'task',task.id)) + '</strong>'+
    (preview ? '' : '<span class="task-state">' + p(task.status,taskTone(task.status)) + '</span>') + '</div><div class="gantt-track">' +
    columns.map((day,index) => '<span class="day' + (!weekly && isRest(day) ? ' rest' : '') + '" style="grid-column:' + (index+1) + '" aria-hidden="true"></span>').join('') +
    (!preview && state.lines.baseline ? chartBar(task.baseStart,task.baseEnd,'baseline',1,'当初計画') : '') +
    (preview || state.lines.current ? chartBar(task.start,task.end,'current' + (task.status === '要確認' ? ' warning' : ''),2,preview ? '試算日程' : '現在計画') : '') +
    (!preview && state.lines.actual ? chartBar(task.actualStart,task.actualEnd ?? task.actualStart,'actual',3,'実績') : '') +
    '</div></div>').join('');
  return '<div class="card gantt-wrap" tabindex="0" aria-label="日程グリッド・横スクロール可"><div class="gantt'+(weekly?' weekly':'')+
    '" style="--column-count:'+length+'">' + header + (rows || '<div class="empty">該当する工程はありません</div>') + '</div></div>';
}

function taskTable(tasks, sortId = '', taskAction = 'task') {
  const planLabel = taskAction === 'draft-task-edit' ? '計画日程（案）' : '現在計画';
  const columns = [
    ['分類',task=>task.category],
    ['工程',task=>task.id+' '+task.name], ['工程担当者',task=>task.assignee ? memberName(task.assignee) : ''],
    ['状態',task=>task.status], [planLabel,task=>task.start], ['実績',task=>task.actualStart], ['完了見込日',task=>task.forecast],
  ];
  if (sortId) tasks = sortTableRows(sortId,columns,tasks);
  const mobile = tasks.map((task)=>'<article class="card mobile-item">'+p(task.category)+'　'+rowLink(task.id+' '+task.name,taskAction,task.id)+'　'+p(task.status,taskTone(task.status))+
    '<p>工程担当者 '+esc(memberName(task.assignee))+'</p>'+
    '<p>'+planLabel+' '+spanDate(task.start,task.end)+(task.forecast==null?'':'　完了見込 '+fullDate(task.forecast))+'</p>'+
    (task.actualStart==null?'':'<p>実績 '+fullDate(task.actualStart)+(task.actualEnd==null?' 進行中':' – '+fullDate(task.actualEnd))+'</p>')+'</article>').join('');
  const rows = tasks.map((task) => row([
    esc(task.category), rowLink(task.id + ' '+task.name,taskAction,task.id), esc(memberName(task.assignee)), p(task.status,taskTone(task.status)), spanDate(task.start,task.end),
    task.actualStart == null ? '—' : fullDate(task.actualStart) + ' – ' + (task.actualEnd == null ? '進行中' : fullDate(task.actualEnd)),
    task.forecast == null ? '—' : fullDate(task.forecast)
  ],taskAction==='task' && task.id===state.task));
  const grid = sortId ? table(columns,rows,sortableHeading(sortId)) : table(columns.map(([label])=>label),rows);
  const body = '<div class="card desktop-table">'+grid+'</div><div class="mobile-cards">'+(mobile||'<div class="card empty">該当する工程はありません</div>')+'</div>';
  return sortId ? '<div data-sort-table="'+sortId+'">'+body+'</div>' : body;
}

function taskInspector(task) {
  const project = currentProject();
  const dependencies = project.dependencies;
  const request = project.planVersion && requests.find(item=>sameAssignment(item,project,{id:task.id,phase:task.name}));
  const previous = dependencies ? dependencies.filter(([,successor])=>successor===task.id)
    .map(([predecessor,,wait])=>{
      const source = currentTasks().find(item=>item.id===predecessor);
      return predecessor+' '+(source?.name ?? '')+' → 待機 '+wait+' 日';
    }).join('、') || '—' :
    task.id === '07' ? '06 既存設備撤去 → 待機 0 日' : task.id === 'D' ? 'B 電気工事、C 設備工事 → 待機 0 日' : task.id === 'B' || task.id === 'C' ? 'A 準備 → 待機 0 日' : '工程テンプレートに準拠';
  const content = '<div class="pad stack"><dl class="detail-grid">' +
    pair('分類',task.category) +
    pair('工程担当者',memberName(task.assignee)) +
    pair('当初計画',spanDate(task.baseStart,task.baseEnd)) + pair('現在計画',spanDate(task.start,task.end)) +
    pair('実績',task.actualStart == null ? '未登録' : fullDate(task.actualStart)+' – '+(task.actualEnd == null ? '進行中' : fullDate(task.actualEnd))) +
    pair('完了見込日',task.forecast == null ? '—' : fullDate(task.forecast)) + pair('前置工程',previous) +
    '</dl>' + (request ? '<div class="detail-section"><h3>協力会社</h3><p>'+esc(request.company)+'　'+
      p(request.status,request.status === '再確認が必要' ? 'orange' : '')+'</p></div>' :
      project.id === 'a' && !project.planVersion && task.id === '07' ? '<div class="detail-section"><h3>協力会社</h3><p>東都電設　' +
      p('日程重複','red')+'</p><p class="muted">'+esc(projectReferenceById('c','横浜物流倉庫 設備更新'))+
      ' · 2026/12/15–2026/12/16</p></div>' : '') +
    '<div class="detail-section">' + actions(
      canRecordActual(task) ? button('実績を登録','task-edit','small','actual') : '',
      canOperate() ? button('工程担当者を変更','assign-task','small') : '',
      canOperate() ? button('下書きで日程を調整','task-edit','small','plan') : '',
      canOperate() ? button(task.locked ? '固定を解除' : '日程を固定','task-lock','small') : '',
    ) + '</div></div>';
  return '<div class="phase-card">' + panel(task.id+' '+task.name,content,button('閉じる','task','small ghost')) + '</div>';
}
