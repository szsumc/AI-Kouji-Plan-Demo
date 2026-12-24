const companyNumber = company => 'SC-'+company.id.slice(1).padStart(4,'0');
const companies = [
  { id:'S001', name:'東都電設', skill:'電気工事・内装', region:'東京都・神奈川県', contact:'高橋', email:'schedule@toto.example', rating:'4.8（18件）', remote:'現地対応' },
  { id:'S002', name:'中央内装', skill:'内装工事・資材搬入・内装補修', region:'東京都', contact:'鈴木', email:'office@chuo.example', rating:'4.3（10件）', remote:'現地対応' },
  { id:'S003', name:'関西電機', skill:'電気工事', region:'大阪府・京都府', contact:'山本', email:'desk@kansai.example', rating:'評価なし', remote:'現地対応' },
  { id:'S004', name:'新都設備', skill:'空調設備', region:'全国', contact:'小林', email:'contact@shinto.example', rating:'4.5（8件）', remote:'現地対応' },
  { id:'S005', name:'光検査サービス', skill:'検査・図面照合・防水検査', region:'全国', contact:'伊藤', email:'info@hikari.example', rating:'4.7（12件）', remote:'遠隔対応可' },
  { id:'S006', name:'東湾電気サービス', skill:'電気工事', region:'東京都・神奈川県', contact:'森田 翔', email:'schedule@towan.example', rating:'4.6（14件）', remote:'現地対応' },
  { id:'S007', name:'新湾撤去サービス', skill:'設備撤去', region:'東京都・神奈川県', contact:'長谷川 誠', email:'schedule@shinwan.example', rating:'4.5（9件）', remote:'現地対応' },
  { id:'S008', name:'東央防水', skill:'防水工事', region:'東京都・神奈川県', contact:'松本 彩', email:'schedule@too-bosui.example', rating:'4.7（16件）', remote:'現地対応' },
  { id:'S009', name:'東都建具施工', skill:'建具工事', region:'東京都・神奈川県', contact:'山田 健太', email:'schedule@toto-tategu.example', rating:'4.7（15件）', remote:'現地対応' },
  { id:'S010', name:'首都圏建具サービス', skill:'建具工事', region:'全国', contact:'渡辺 直子', email:'schedule@metro-tategu.example', rating:'4.4（11件）', remote:'現地対応' },
  { id:'S011', name:'みなと床仕上', skill:'床仕上げ工事', region:'東京都・神奈川県・大阪府', contact:'小川 亮', email:'schedule@minato-floor.example', rating:'4.6（13件）', remote:'現地対応' },
  { id:'S012', name:'日本什器サポート', skill:'什器搬入・什器設置', region:'全国', contact:'橋本 美咲', email:'schedule@juki-support.example', rating:'4.5（12件）', remote:'現地対応' },
  { id:'S013', name:'東都工事清掃', skill:'工事後清掃', region:'東京都・神奈川県', contact:'吉田 春香', email:'schedule@toto-clean.example', rating:'4.4（10件）', remote:'現地対応' },
  { id:'S014', name:'東京配線工業', skill:'電気工事', region:'東京都', contact:'佐々木', email:'schedule@tokyo-wiring.example', rating:'4.2（8件）', remote:'現地対応' },
  { id:'S015', name:'東京内装仕上', skill:'内装工事', region:'東京都', contact:'山口', email:'schedule@tokyo-interior.example', rating:'4.2（6件）', remote:'現地対応' },
  { id:'S016', name:'東京防水検査', skill:'防水検査', region:'東京都', contact:'中村', email:'schedule@tokyo-inspection.example', rating:'4.2（5件）', remote:'現地対応' },
];
const waterproofInspectionId = '11';
const sampleAssignments = {
  a:[
    { id:'05', company:'中央内装', locked:true },
    { id:'06', company:'新湾撤去サービス' },
    { id:'07', company:'東都電設', locked:true },
    { id:'08', company:'中央内装' },
    { id:'09', company:'新都設備' },
    { id:'10', company:'東央防水' },
    { id:waterproofInspectionId },
    { id:'12', company:'光検査サービス' },
    { id:'13', company:'東湾電気サービス' },
    { id:'14', company:'東都電設' },
    { id:'15', company:'中央内装' },
    { id:'16', company:'東都建具施工' },
    { id:'17', company:'首都圏建具サービス' },
    { id:'18', company:'みなと床仕上' },
    { id:'19', company:'日本什器サポート' },
    { id:'20', company:'日本什器サポート' },
    { id:'21', company:'新都設備' },
    { id:'22', company:'東都電設' },
    { id:'24', company:'東都工事清掃' },
    { id:'26', company:'中央内装' },
  ].map(item=>({...item,skill:constructionSupplierSkills[item.id]})),
  b:[
    { id:'B', skill:'電気工事', company:'東都電設' },
    { id:'C', skill:'空調設備', company:'新都設備' },
  ],
};
const requests = [
  { id:'C01', project:'東京オフィス改装', stage:'電気配線', company:'東都電設', days:'2026/12/14 – 2026/12/18', previous:'2026/12/13 – 2026/12/17', status:'再確認が必要', mail:'未送信', history:[['2026/12/10 09:20','旧日程の了承を記録','2026/12/13 – 2026/12/17']] },
  { id:'C02', project:'東京オフィス改装', stage:'内装下地', company:'中央内装', days:'2026/12/14 – 2026/12/17', previous:'', status:'仮割当', mail:'未送信', history:[] },
  { id:'C03', project:'東京オフィス改装', stage:'空調配管', company:'新都設備', days:'2026/12/15 – 2026/12/18', previous:'', status:'確認依頼中', mail:'送信済み', history:[['2026/12/11 10:05','メール送信','確認依頼中']] },
  { id:'C04', project:'東京オフィス改装', stage:'壁下地検査', company:'光検査サービス', days:'2026/12/17 – 2026/12/19', previous:'', status:'仮割当', mail:'送信失敗', history:[['2026/12/11 10:12','メール送信に失敗','一時的な通信エラー']] },
  { id:'C05', project:'東京オフィス改装', stage:'資材搬入', company:'中央内装', days:'2026/12/11 – 2026/12/13', previous:'', status:'確定', mail:'送信済み', history:[['2026/12/08 14:00','了承を記録','確定']] },
].map((item,index)=>({...item,projectId:'a',taskId:['07','08','09','12','05'][index]}));
requests.push({
  id:'C06', projectId:'c', taskId:'07', project:'横浜物流倉庫 設備更新', stage:'電気配線',
  company:'東都電設', days:'2026/12/15 – 2026/12/16', previous:'', status:'確定', mail:'送信済み', history:[],
});
const tokyoSample = demoProjects.find(project=>project.id === 'a');
for (const task of demoTasks.filter(({id})=>id === '10' || (id >= '13' && id <= '22'))) {
  const {company} = sampleAssignments.a.find(item=>item.id === task.id);
  requests.push(tentativeRequest(tokyoSample,{id:task.id,phase:task.name,company,start:task.start,end:task.end}));
}
const draftCases = [
  ['normal','要確認あり'], ['ready','採用可能'], ['stale','入力変更・再計算'], ['missing','入力不足'], ['timeout','計算時間切れ'], ['none','条件を満たす案なし'], ['locked','固定条件の競合'], ['fault','一時的な障害'],
];
const draftMessages = {
  normal:['防水検査が未割当です。担当者が候補と日程を確認してください。','','代替日を確認','alternative'],
  ready:['採用前チェックで、現在の条件に適合するか確認してください。','blue','',''],
  stale:['休業日または協力会社の占有が変わりました。固定項目を保持して影響範囲を再計算します。','blue','差分を確認','draft-diff'],
  missing:['施工工程の標準日数が未入力です。テンプレートを修正してください。','red','テンプレート','open-templates'],
  timeout:['計算時間切れ。再試行するか、条件を絞ってください。','red','再試行','generate-dialog'],
  none:['条件を満たす案なし。工種、期間、地域の条件を見直してください。','red','',''],
  locked:['固定日程が前置工程の完了日と競合しています。','red','工程を確認','open-schedule'],
  fault:['一時的な障害。再試行 1 / 2。保存済みの計画に変更はありません。','blue','再試行','generate-dialog'],
};
Object.assign(state,{
  draftCase:'normal', draftTab:'assign', assignment:'07',
  request:'C01', confirmFilter:'', company:'S001', companyTab:'profile', companyQuery:'',
  confirmationLog:[], occupancyReleased:false, releaseReason:'',
});

state.tableSort.confirmation = {column:0, direction:'ascending'};

const projectDrafts = new Map();
const draftLabel = (draft) => '案 v'+draft.version;
const currentPlanVersion = (project) => project.planVersion ?? (project.id === 'a' ? 3 : 1);
const draftDateFormat = new Intl.DateTimeFormat('ja-JP', {dateStyle:'short',timeStyle:'short',timeZone:'Asia/Tokyo'});

function assignmentsForTasks(tasks, previous = []) {
  const byId = new Map(previous.map(item=>[item.id,item]));
  return tasks.map(task=>{
    const assignment = byId.get(task.id);
    const skill = task.supplierSkill ?? assignment?.skill ?? '';
    const requiresSupplier = task.supplierSkill == null ? (assignment?.requiresSupplier ?? Boolean(assignment)) : Boolean(skill);
    return { id:task.id, phase:task.name, category:task.category, start:task.start, end:task.end,
      requiresSupplier, skill, company:requiresSupplier ? assignment?.company ?? '' : '',
      locked:requiresSupplier && Boolean(assignment?.locked) };
  });
}

const isUnassignedSupplier = (item) => item.requiresSupplier && !item.company;

function draftHistory() {
  const project = currentProject();
  if (!projectDrafts.has(project.id)) {
    const versions = (project.id === 'a' ? [1,2,3] : [1]).map(version => {
      const tasks = structuredClone(project.id === 'a' && version < 3 ? demoTasks : currentTasks());
      if (project.id === 'a' && version < 3) {
        const delay = 3 - version;
        for (const task of tasks) {
          if (task.actualStart == null) {
            task.start += delay;
            task.end += delay;
          }
        }
      }
      const templateSamples = sampleAssignments[project.template.startsWith('製造') ? 'b' : 'a'];
      const requirements = sampleAssignments[project.id] ?? templateSamples.map(({id,skill})=>({id,skill}));
      const assignments = assignmentsForTasks(tasks,requirements);
      if (project.id === 'a' && version === 1) assignments.find(item=>item.id==='08').company = '';
      return { tasks, assignments, version, createdAt:'2026/12/11 09:'+(version*10), status:'下書き' };
    });
    projectDrafts.set(project.id, versions);
  }
  return projectDrafts.get(project.id);
}

const currentDraft = () => draftHistory().at(-1);

function editableDraft() {
  const draft = currentDraft();
  if (draft.status !== '採用済み' && draft.version > currentPlanVersion(currentProject())) return draft;
  const next = {...structuredClone(draft), version:draft.version+1, baseVersion:draft.version,
    createdAt:draftDateFormat.format(new Date()), status:'下書き', releaseFixedDates:false};
  draftHistory().push(next);
  return next;
}

function updateDraftDates(draft, task, start, end) {
  setPlanDates(task,start,end);
  Object.assign(draft.assignments.find(item=>item.id===task.id),{start,end});
}

const unassignedInspection = () => state.project === 'a' ?
  currentDraft().assignments.find(item=>item.id===waterproofInspectionId && isUnassignedSupplier(item)) : undefined;

function advanceWorkdays(date, days, isRest = rest) {
  while (days > 0) {
    date++;
    if (!isRest(date)) days--;
  }
  return date;
}

function hasPlanProgress(task) {
  return task.actualStart != null || task.actualEnd != null || task.forecast != null;
}

function projectDependencies(project) {
  return project.dependencies ?? dependencyRows[project.template.startsWith('製造') ? 'manufacturing' : 'construction'];
}

function dependencyFinish(task) {
  return task.actualEnd ?? task.forecast ?? Math.max(task.end,task.actualStart ?? task.end);
}

function recalculateTaskDates(tasks, project, keepFixed, isRest = rest) {
  const projectStart = dayOffset(project.start.replaceAll('/','-'));
  const edges = projectDependencies(project);
  const pending = new Map();
  for (const task of tasks) {
    if (!pending.has(task.templateTaskId)) pending.set(task.templateTaskId,[]);
    pending.get(task.templateTaskId).push(task);
  }

  const completed = new Map();
  while (pending.size) {
    const group = [...pending.keys()].find(id=>
      edges.every(([predecessor,successor])=>successor !== id || completed.has(predecessor)));
    if (group == null) return '前後関係を確認してください。';
    const earliest = edges.filter(([,successor])=>successor===group)
      .reduce((start,[predecessor,,wait])=>Math.max(start,advanceWorkdays(completed.get(predecessor),wait+1,isRest)),projectStart);
    let groupEnd = -Infinity;
    for (const task of pending.get(group)) {
      if (!hasPlanProgress(task)) {
        let start = Math.max(task.start,earliest);
        while (isRest(start)) start++;
        const end = advanceWorkdays(start,task.workDays-1,isRest);
        if (keepFixed && task.locked) {
          if (start !== task.start || end > task.end) {
            return task.id+' '+task.name+' の固定日程が前後関係または稼働日と競合しています。';
          }
        } else {
          Object.assign(task,{start,end,locked:false});
        }
      }
      groupEnd = Math.max(groupEnd,dependencyFinish(task));
    }
    completed.set(group,groupEnd);
    pending.delete(group);
  }
}

function dateRangesOverlap(first, second) {
  return first.start <= second.end && second.start <= first.end;
}

function readDateRange(days) {
  const [start,end] = days.split(' – ').map(date=>dayOffset(date.replaceAll('/','-')));
  return {start,end};
}

function requestReservesCurrent(request) {
  return ['仮割当','確認依頼中','確定','再確認が必要'].includes(request.status);
}

function supplierReservations() {
  return requests.flatMap(request=>{
    const slots = [];
    if (requestReservesCurrent(request)) {
      slots.push({...readDateRange(request.days), company:request.company, previous:false});
    }
    if (request.previous && !request.released) {
      slots.push({...readDateRange(request.previous), company:request.previousCompany || request.company, previous:true});
    }
    return slots.map(slot=>({...slot, request}));
  });
}

function sameAssignment(request, project, item) {
  return request.projectId === project.id && request.taskId === item.id;
}

function supplierCoversRegion(company, region) {
  const regions = (company?.region ?? '').split(/[・、,／\s/]+/);
  return regions.includes('全国') || regions.includes(region);
}

function supplierMatch(company, item, project) {
  const normalizeSkill = skill=>skill.replace(/工事$/,'');
  if (!company || !item.skill || !company.skill.split(/[・、,／\s/]+/).map(normalizeSkill).includes(normalizeSkill(item.skill))) {
    return '工種要件に適合する協力会社を選択してください。';
  }
  return supplierCoversRegion(company,project.region) ? '' : '対応地域外です。';
}

function supplierIsUnavailable(company, item) {
  const unavailable = company.unavailable;
  return unavailable && dateRangesOverlap(item,{
    start:dayOffset(unavailable.start.replaceAll('/','-')), end:dayOffset(unavailable.end.replaceAll('/','-')),
  });
}

function findReservationConflict(slots, project, item) {
  return slots.find(slot=>slot.company === item.company && dateRangesOverlap(item,slot) &&
    !sameAssignment(slot.request,project,item));
}

function reassignDraftCompanies(tasks, assignments, project, keepFixed) {
  const reservations = supplierReservations();
  const occupied = [];
  const pending = assignments.filter((item,index)=>{
    if (!item.requiresSupplier) return false;
    if (hasPlanProgress(tasks[index]) || (keepFixed && item.locked) || !item.skill) {
      if (item.company) occupied.push(item);
      return false;
    }
    return true;
  }).sort((a,b)=>a.start-b.start);
  const ranked = [...companies].sort((a,b)=>(Number.parseFloat(b.rating)||0)-(Number.parseFloat(a.rating)||0));
  for (const item of pending) {
    const matches = ranked.filter(company=>!supplierMatch(company,item,project) &&
      !supplierIsUnavailable(company,item) &&
      !occupied.some(slot=>slot.company === company.name && dateRangesOverlap(item,slot)) &&
      !findReservationConflict(reservations,project,{...item,company:company.name}));
    const candidate = matches.find(company=>company.name===item.company) ?? matches[0];
    Object.assign(item,{company:candidate?.name ?? '',locked:false});
    if (item.company) occupied.push(item);
  }
}

function buildRecalculatedDraft(keepFixed, scope, baseTasks) {
  const project = currentProject();
  const latest = currentDraft();
  const official = new Map(currentTasks().map(task=>[task.id,task]));
  const tasks = structuredClone(baseTasks);
  for (const task of tasks) {
    const progress = official.get(task.id);
    if (!progress) continue;
    const {actualStart, actualEnd, forecast, locked} = progress;
    Object.assign(task,{actualStart,actualEnd,forecast,locked});
  }
  if (scope !== 'suppliers') {
    const error = recalculateTaskDates(tasks,project,keepFixed);
    if (error) return {error};
  }
  const assignments = assignmentsForTasks(tasks,latest.assignments);
  if (scope !== 'schedule') reassignDraftCompanies(tasks,assignments,project,keepFixed);
  return {draft:{tasks, assignments, version:latest.version+1, releaseFixedDates:!keepFixed && scope !== 'suppliers',
    createdAt:draftDateFormat.format(new Date()), status:'下書き'}};
}

function recalculateDraft(keepFixed, scope = 'both') {
  const baseTasks = state.route === 'draft' ? currentDraft().tasks : currentTasks();
  const result = buildRecalculatedDraft(keepFixed,scope,baseTasks);
  if (result.draft) draftHistory().push(result.draft);
  return result;
}

function draftHistoryChanges(entries, comparison, display) {
  const compared = new Map(comparison.map(item=>[item.id,item]));
  const changes = [];
  for (const item of entries) {
    const before = display(item);
    const match = compared.get(item.id);
    const after = match && display(match);
    compared.delete(item.id);
    if (!after || before.slice(1).some((value,index)=>value !== after[index+1])) {
      changes.push([before[0],before.slice(1).join(' / '),after?.slice(1).join(' / ') ?? '—']);
    }
  }
  for (const item of compared.values()) {
    const after = display(item);
    changes.push([after[0],'—',after.slice(1).join(' / ')]);
  }
  return changes;
}

function draftHistorySections(draft, comparison) {
  return [
    {
      title:'工期', columns:['工程','計画日程'], key:'tasks',
      display:item=>[item.id+' '+item.name,spanDate(item.start,item.end)]
    },
    {
      title:'協力会社割当', columns:['工程','協力会社','作業日程','固定'], key:'assignments',
      display:item=>[item.id+' '+item.phase,item.requiresSupplier ? item.company || '未割当' : '—',
        spanDate(item.start,item.end),item.locked ? '固定' : '—']
    }
  ].map(({title, columns, key, display})=>({
    title,
    columns:comparison ? [columns[0],'表示する案','比較先'] : columns,
    rows:comparison ? draftHistoryChanges(draft[key],comparison[key],display) : draft[key].map(display)
  }));
}

function exportDraftComparison(version, compareVersion) {
  const history = draftHistory();
  const draft = history.find(item=>item.version === version);
  const comparison = history.find(item=>item.version === compareVersion && item !== draft);
  if (!draft || !comparison) return;
  const sheets = draftHistorySections(draft,comparison).map(({title, columns, rows})=>({
    title,
    rows:[['案件',currentProject().title],[columns[0],draftLabel(draft),draftLabel(comparison)],
      ...(rows.length ? rows : [['変更はありません。']])]
  }));
  downloadWorkbook('案_v'+draft.version+'-v'+comparison.version+'_比較.xlsx',sheets);
}

function showDraftHistory(version, compareVersion) {
  const history = draftHistory();
  const newest = history.at(-1);
  const draft = history.find(item=>item.version === version) ?? newest;
  const comparison = history.find(item=>item.version === compareVersion && item !== draft);
  const options = [...history].reverse().map(item=>[String(item.version),draftLabel(item)+' · '+item.status]);
  const sections = draftHistorySections(draft,comparison).map(({title, columns, rows})=>
    '<section class="stack"><h3>'+esc(title)+'</h3>'+
    (comparison && !rows.length ? '<p class="muted">変更はありません。</p>' : table(columns,rows.map(values=>row(values.map(esc)))))+
    '</section>').join('');
  showDialog('案の履歴','<div class="stack draft-history">'+
    '<div class="form-grid">'+field('表示する案',select('historyVersion',options,String(draft.version)))+
    field('比較先',select('historyCompare',[['','比較しない'],...options.filter(([id])=>id !== String(draft.version))],comparison ? String(comparison.version) : ''))+'</div>'+
    '<div class="notice blue"><span>'+esc(draftLabel(draft)+' · '+draft.createdAt+' JST · '+draft.status+
      (draft.baseVersion ? ' · 案 v'+draft.baseVersion+' から作成' : ''))+'</span></div>'+
    (draft.memo ? '<p class="mail-body">調整メモ　'+esc(draft.memo)+'</p>' : '')+
    (comparison ? '<p class="muted">'+esc(draftLabel(draft)+' と '+draftLabel(comparison)+' の変更箇所')+'</p>' : '')+
    sections+'</div>', comparison ? '比較情報EXCELに出力' : '', 'export-draft-comparison');
  const form = $('#modal form');
  for (const name of ['historyVersion','historyCompare']) {
    form.elements[name].addEventListener('change',()=>{
      showDraftHistory(Number(form.elements.historyVersion.value),Number(form.elements.historyCompare.value));
      $('#modal select[name="'+name+'"]').focus();
    });
  }
}

function draft() {
  const active = currentDraft();
  const {assignments} = active;
  const current = assignments.find((item) => item.id === state.assignment) ?? assignments[0];
  const requiredCount = assignments.filter((item) => item.requiresSupplier).length;
  const unassignedCount = assignments.filter(isUnassignedSupplier).length;
  const internalCount = assignments.length - requiredCount;
  const canAdopt = active.status !== '採用済み';
  let [message, tone, actionLabel, action] = draftMessages[state.draftCase];
  if (!canAdopt) {
    [message, tone, actionLabel, action] = ['現在計画 v'+currentPlanVersion(currentProject())+' として採用済みです。','green','',''];
  } else if (active.needsReview) {
    [message, tone, actionLabel, action] = ['過去の案を引き継ぎました。採用前に現在の条件で確認してください。','blue','採用前チェック','adopt-draft'];
  } else if (state.draftCase === 'normal' && !unassignedInspection()) {
    [message, tone, actionLabel, action] = [unassignedCount ?
      '協力会社が未割当の工程があります。' : '工期と協力会社案を確認してください。','blue','',''];
  }
  const controls = actions(button('AI案を作成','generate-dialog'),button('再計画をプレビュー','reschedule'),
    button('下書きを保存','save-draft'),
    button('採用前チェック','adopt-draft','primary','',!canAdopt));
  const mode = '<div class="toolbar">' + p(draftLabel(active),'blue') +
    button('案の履歴','draft-history','small') +
    p('協力会社の割当 '+(requiredCount - unassignedCount)+'/'+requiredCount) +
    p('未割当 '+unassignedCount+'件',unassignedCount ? 'orange' : '') +
    p('社内工程 '+internalCount+'件') +
    (active.baseVersion ? '<span class="muted">案 v'+active.baseVersion+' から作成</span>' : '') +
    '<label class="push muted small">表示サンプル　' + select('scenario',draftCases,state.draftCase,'data-change="draft-case"') + '</label></div>';
  const resultLabel = item=>item.requiresSupplier ? (item.company ? '候補あり' : '未割当') : '—';
  const columns = [
    ['分類',item=>item.category], ['工程',item=>item.id+' '+item.phase], ['工種要件',item=>item.skill], ['作業日',item=>item.start],
    ['協力会社',item=>item.company], ['確認結果',resultLabel], ['固定',item=>Number(item.locked)],
  ];
  const body = state.draftTab === 'plan' ? taskTable(active.tasks,'draft-tasks','draft-task-edit') :
    '<div class="split"><div class="card">' + sortedTable('draft-assignments',columns,assignments,(item) =>
      row([esc(item.category),rowLink(item.id+' '+item.phase,'assignment',item.id),esc(item.skill || '—'),spanDate(item.start,item.end),esc(item.company || '—'),
        item.requiresSupplier ? p(resultLabel(item),isUnassignedSupplier(item) ? 'orange' : 'green') : '—',
        item.locked ? p('固定') : '—'],item.id===current?.id)
    ) + '</div>' + (current ? assignmentDetail(current) : '') + '</div>';
  return projectHeading('AI工程・割当案','工期と協力会社をまとめてレビュー',controls) + projectTabs('draft') +
    '<div class="stack">' + mode + notice(message,tone,actionLabel ? button(actionLabel,action,'small') : '') +
    tabs([['plan','工程案'],['assign','協力会社案']],state.draftTab,'draft-tab') + body + '</div>';
}

function assignmentDetail(item) {
  if (!item.requiresSupplier) {
    const task = currentDraft().tasks.find(task=>task.id===item.id);
    return panel(item.id+' '+item.phase,'<div class="pad"><dl class="detail-grid">'+
      pair('確認結果','—')+pair('工程担当者',memberName(task?.assignee))+
      pair('作業期間',spanDate(item.start,item.end))+'</dl></div>');
  }
  const reasons = state.project === 'a' && item.id === '07' && item.company === '東都電設' ?
    '<div class="detail-section"><h3>候補の根拠</h3><dl class="detail-grid">' +
    pair('対応工種','電気工事・内装') + pair('対応地域','東京都') + pair('登録日程','システム上の重複なし') + pair('過去評価','4.8 / 5（18件）') +
    '</dl></div><div class="detail-section"><h3>候補から外れた会社</h3><ul class="short-list"><li>関西電機 · 対応地域外</li><li>東浜電工 · 別案件で予約済み</li></ul></div>' :
    '';
  return panel(item.id+' '+item.phase,'<div class="pad stack"><dl class="detail-grid">'+
    pair('工種要件',item.skill || '—')+
    pair('協力会社',item.company || '未割当')+pair('作業期間',spanDate(item.start,item.end))+pair('回答','協力会社未確認')+'</dl>' + reasons +
    actions(button(item.company ? '候補を変更' : '協力会社を割り当て','replace-assignment','small'),
      button(item.locked ? '固定を解除' : '固定する','lock-assignment','small'),
      item === unassignedInspection() ? button('代替日','alternative','small') : '') + '</div>');
}

function showPlanRecalculation() {
  showDialog('計画再計算','<div class="stack"><div class="card pad"><div class="form-grid">'+
    field('生成対象',select('scope',[['both','工期と協力会社'],['schedule','工期のみ'],['suppliers','協力会社のみ']],'both'))+
    field('固定項目',select('fixed',[['keep','固定を維持する'],['release','固定を解除して再計算する']],'keep'))+
    field('調整メモ（任意）','<textarea name="memo" placeholder="例：現場の休業日が変更されたため"></textarea>',true)+
    '</div></div><p class="muted">'+esc(projectReference(currentProject()))+
    ' · 対象は案件内の全工程です。実績または完了見込日が登録済みの工程は日程と割当を維持します。</p>'+
    '<p id="form-error" role="alert" hidden></p></div>','AI再計算する','recalculate-plan');
}

function showAlternative() {
  const item = unassignedInspection();
  if (!item) return;
  showDialog('代替日を確認',
    '<div class="stack">'+notice('防水検査を翌日へ移すと候補会社が見つかります。','blue')+
    table(['工程','当初案','代替日'],[row(['防水検査',spanDate(item.start,item.end),spanDate(item.start+1,item.end+1)])])+
    '</div>','代替日で再計算','use-alternative');
}

function checkDraft(draft, project) {
  const official = new Map(currentTasks().map(task=>[task.id,task]));
  const tasks = draft.tasks.map(task=>{
    const current = official.get(task.id);
    return {...task, actualStart:current?.actualStart, actualEnd:current?.actualEnd, forecast:current?.forecast};
  });
  const label = item=>item.id+' '+(item.name ?? item.phase);
  const dependencyErrors = [];
  const unassigned = [];
  const occupancyErrors = [];
  const regionErrors = [];

  for (const [from,to,wait] of projectDependencies(project)) {
    const predecessors = tasks.filter(task=>task.templateTaskId === from);
    const successors = tasks.filter(task=>task.templateTaskId === to);
    for (const successor of successors) {
      const current = official.get(successor.id);
      const unchangedActual = current?.actualStart != null && successor.start === current.start && successor.end === current.end;
      const blockers = predecessors.filter(task=>{
        const priorPlan = official.get(task.id);
        const unchangedPredecessor = priorPlan?.start === task.start && priorPlan?.end === task.end;
        if (unchangedActual && unchangedPredecessor) return false;
        return successor.start < advanceWorkdays(dependencyFinish(task),wait+1);
      });
      if (!blockers.length) continue;
      const earliest = Math.max(...blockers.map(task=>advanceWorkdays(dependencyFinish(task),wait+1)));
      dependencyErrors.push(label(successor)+'：前置工程 '+blockers.map(label).join('、')+
        ' の完了と待機日数を踏まえ、'+fullDate(earliest)+' 以降に開始してください。');
    }
  }

  const slots = supplierReservations().filter(slot=>slot.request.projectId !== project.id ||
    slot.previous || slot.request.status === '確定' ||
    !draft.assignments.some(item=>item.requiresSupplier && sameAssignment(slot.request,project,item)));
  const allocated = [];
  for (const item of draft.assignments.filter(item=>item.requiresSupplier)) {
    if (isUnassignedSupplier(item)) {
      unassigned.push(label(item));
      continue;
    }
    const company = companies.find(company=>company.name === item.company);
    if (!supplierCoversRegion(company,project.region)) {
      regionErrors.push(label(item)+'：'+item.company+' の対応地域（'+(company?.region || '未登録')+
        '）に案件の所在地 '+project.region+' が含まれていません。');
    }
    const overlap = allocated.find(other=>other.company === item.company && dateRangesOverlap(other,item));
    if (overlap) {
      occupancyErrors.push(label(item)+'：'+item.company+' は '+label(overlap)+'（'+spanDate(overlap.start,overlap.end)+'）に割当済みです。');
    }
    const reserved = findReservationConflict(slots,project,item);
    if (reserved) {
      const occupiedProject = projectReferenceById(reserved.request.projectId,reserved.request.project);
      occupancyErrors.push(label(item)+'：'+item.company+' は '+occupiedProject+' ／ '+reserved.request.stage+
        '（'+spanDate(reserved.start,reserved.end)+'）で占有されています。');
    }
    allocated.push(item);
  }

  return [
    ['前後関係のある工程の日程',dependencyErrors],
    ['協力会社の未割当',unassigned],
    ['協力会社の占有重複',occupancyErrors],
    ['協力会社の対応地域',regionErrors],
  ];
}

function tentativeRequest(project, item) {
  return {id:project.id+'-'+item.id, projectId:project.id, taskId:item.id,
    project:project.title, stage:item.phase, company:item.company, days:spanDate(item.start,item.end), previous:'',
    status:'仮割当', mail:'未送信', history:[]};
}

function publishDraft(draft, project) {
  const version = Math.max(currentPlanVersion(project)+1,draft.version);
  const liveTasks = currentTasks();
  const published = {...structuredClone(draft), version, status:'採用済み', needsReview:false};
  const byId = new Map(published.tasks.map(task=>[task.id,task]));
  for (const task of liveTasks) {
    const {actualStart,actualEnd,forecast,assignee} = task;
    Object.assign(byId.get(task.id),{actualStart,actualEnd,forecast,assignee});
  }
  if (version === draft.version) Object.assign(draft,published);
  else {
    published.baseVersion = draft.version;
    draftHistory().push(published);
  }

  for (const task of liveTasks) {
    const plan = byId.get(task.id);
    Object.assign(task,{start:plan.start,end:plan.end,workDays:plan.workDays,
      locked:plan.locked || (task.locked && !draft.releaseFixedDates)});
    if (task.status === '要確認') task.status = '計画';
  }
  project.planVersion = version;
  project.finish = fullDate(Math.max(...published.tasks.map(task=>task.end)));

  const adoptedAt = draftDateFormat.format(new Date());
  let firstChanged = '';
  for (const item of published.assignments.filter(item=>item.requiresSupplier)) {
    const days = spanDate(item.start,item.end);
    const existing = requests.find(request=>sameAssignment(request,project,item));
    if (!existing) {
      const request = tentativeRequest(project,item);
      request.history.push([adoptedAt,'仮割当を登録',days]);
      requests.push(request);
      continue;
    }
    if (existing.days === days && existing.company === item.company) continue;
    const oldDays = existing.days;
    const oldCompany = existing.company;
    const held = existing.previous && !existing.released;
    if (!held) {
      existing.previous = oldDays;
      existing.previousCompany = oldCompany;
      existing.released = existing.status !== '確定';
    }
    Object.assign(existing,{company:item.company,days,status:'再確認が必要',mail:'未送信'});
    existing.history.unshift([adoptedAt,'採用により日程・割当を更新',
      oldCompany+' '+oldDays+' → '+item.company+' '+days]);
    if (!firstChanged) firstChanged = existing.id;
  }
  project.alerts = requests.filter(request=>request.projectId === project.id && request.status === '再確認が必要').length;
  return {version, firstChanged};
}

function showAdoption() {
  const draft = currentDraft();
  if (!canOperate() || draft.status === '採用済み') return;
  const project = currentProject();
  const checks = checkDraft(draft,project);
  const passed = checks.every(([,issues])=>!issues.length);
  const version = Math.max(currentPlanVersion(project)+1,draft.version);
  const rows = checks.map(([name,issues])=>row([name,p(issues.length ? '不適合' : '適合',issues.length ? 'red' : 'green'),
    issues.length ? '<ul class="short-list">'+issues.map(issue=>'<li>'+esc(issue)+'</li>').join('')+'</ul>' : '—']));
  showDialog('採用前チェック','<div class="stack">'+
    notice(passed ? 'すべての項目が適合しました。現在計画 v'+version+' として反映できます。' :
      '不適合の項目を修正してから、もう一度チェックしてください。',passed ? 'green' : 'red')+
    table(['項目','検証結果','詳細'],rows)+
    '<input type="hidden" name="projectId" value="'+esc(project.id)+'"><input type="hidden" name="version" value="'+draft.version+'">'+
    '<p class="muted">採用後は日程確認に移動します。新規割当は仮割当、日程が変わった割当は再確認が必要になります。</p></div>',
    'サンプル案を採用','adopt',{submitDisabled:!passed});
}

function showReschedule() {
  if (!canOperate()) return;
  const {draft,error} = buildRecalculatedDraft(true,'both',currentTasks());
  state.rescheduleDraft = draft;
  if (error) {
    showDialog('再計画の差分プレビュー',notice(error,'red'));
    return;
  }
  const project = currentProject();
  const current = new Map(currentTasks().map(task=>[task.id,task]));
  const rows = draft.assignments.flatMap(item=>{
    const before = current.get(item.id);
    const dateChanged = before.start !== item.start || before.end !== item.end;
    const request = requests.find(request=>sameAssignment(request,project,item));
    if (!dateChanged && (!request || request.company === item.company)) return [];
    const impact = !item.requiresSupplier ? '—' : !item.company ? '未割当' :
      request ? '再確認が必要' : item.company;
    return [row([esc(item.id+' '+item.phase),spanDate(before.start,before.end),spanDate(item.start,item.end),esc(impact)])];
  });
  showDialog('再計画の差分プレビュー','<div class="stack">'+
    (rows.length ? table(['工程','現在計画','新しい案','協力会社への影響'],rows) : notice('工期と登録済みの割当に変更はありません。','blue'))+
    '<p class="muted">再計画の結果を下書きに保存して、採用前チェックに進めます。採用後も確認済みの旧日程は、改約の確認まで占有を維持します。</p></div>',
    '再計画を下書きに反映','apply-reschedule');
}

function exportSchedule() {
  const project = currentProject();
  const date = value=>value == null ? '' : fullDate(value);
  const rows = [
    ['案件名',project.title],
    ['案件責任者',memberName(project.owner)],
    [],
    ['分類','工程番号','工程名','工程担当者','状態','当初開始日','当初終了日','計画開始日','計画終了日','実績開始日','実績終了日','完了見込日'],
    ...currentTasks().map(task=>[task.category,task.id,task.name,memberName(task.assignee),task.status,
      date(task.baseStart),date(task.baseEnd),date(task.start),date(task.end),date(task.actualStart),date(task.actualEnd),date(task.forecast)])
  ];
  const name = project.title.replace(/[<>:"/\\|?*\x00-\x1f]/g,'_');
  downloadWorkbook('工程表_'+name+'.xlsx',[{
    title:'工程表', rows, widths:[20,12,27,18,13,15,15,15,15,15,15,15]
  }]);
}

function confirmation() {
  const project = currentProject();
  const header = projectHeading('日程確認','メールの送信と協力会社の回答 · 現在計画 v'+currentPlanVersion(project)) + projectTabs('confirm');
  const projectRequests = requests.filter(item=>item.projectId===project.id);
  const all = projectRequests.filter(item=>!state.confirmFilter || item.status === state.confirmFilter);
  const current = all.find(item=>item.id===state.request) ?? all[0];
  state.request = current?.id ?? '';
  if (!projectRequests.length) return header+'<div class="card empty">この案件の日程確認はありません。</div>';
  const toolbar = '<div class="toolbar">'+
    select('confirmFilter',[['','すべての状態'],'仮割当','確認依頼中','確定','再確認が必要','辞退','取消'],state.confirmFilter,'data-change="confirmation-filter" aria-label="確認状態"')+
    '<span class="muted">'+all.length+' 工程</span></div>';
  if (!current) return header+toolbar+'<div class="card empty">該当する工程の日程確認はありません。</div>';
  const taskLabel = item=>item.taskId+' '+item.stage;
  const taskOrder = new Map(currentTasks().map((task,index)=>[task.id,index]));
  const columns = [
    ['工程',item=>taskOrder.get(item.taskId)], ['協力会社',item=>item.company], ['作業日程',item=>item.days],
    ['確認状態',item=>item.status], ['メール',item=>item.mail],
  ];
  const tone = (status) => ({ 確定:'green', 再確認が必要:'orange', 確認依頼中:'blue', 辞退:'red', 取消:'red' })[status] || '';
  const candidate = current.previous && !current.released;
  const detail = '<div class="pad stack"><dl class="detail-grid">'+pair('案件',projectReference(project))+pair('協力会社',current.company)+
    pair('作業日程',current.days)+pair('メール',current.mail)+
    (current.previous ? pair('旧日程',(current.previousCompany && current.previousCompany !== current.company ? current.previousCompany+' · ' : '')+
      current.previous + (candidate ? '（占有中）' : '（解放済み）')) : '')+'</dl>'+
    actions(
      button(current.mail==='送信失敗' ? '再送内容を確認' : 'メールをプレビュー','mail-preview','primary','',current.mail==='送信済み'),
      button('回答を登録','reply-dialog','', '',current.mail!=='送信済み' || ['辞退','取消','確定'].includes(current.status)),
      button('確認を取消','cancel-request','danger small','',current.status==='取消'),
    ) + (candidate ? notice('旧日程は占有中', '', button('旧日程の解放を記録','release-request','small')) : '')+
    '<div class="detail-section"><h3>連絡履歴</h3>' +
    (current.history.length ? sortedTable('contact-history',['日時（JST）','操作','内容'],current.history) : '<p class="muted">履歴はありません</p>')+
    '</div></div>';
  return header+toolbar+'<div class="split equal"><div class="card">' +
    sortedTable('confirmation',columns,all,(item)=>row([
      rowLink(taskLabel(item),'request',item.id),esc(item.company),esc(item.days),p(item.status,tone(item.status)),p(item.mail,item.mail==='送信失敗' ? 'red' : '')
    ],item.id===current.id))+'</div>'+panel(taskLabel(current),detail,p(current.status,tone(current.status)))+'</div>';
}
function showMail() {
  const current = requests.find((item) => item.id===state.request);
  if (!current) return;
  const company = companies.find((item) => item.name===current.company);
  const subject = (current.previous ? '【再確認】' : '【日程確認】') + current.project + '／' + current.stage;
  const body = current.company+' ご担当者様\n\n'+current.project+' の '+current.stage+' について、下記日程のご確認をお願いします。\n\n作業期間：'+current.days+
    '\n作業場所：東京都（案件詳細参照）\n'+(current.previous ? '旧日程：'+current.previous+'\n' : '')+'\nご対応可否を本メールへの返信でお知らせください。';
  showDialog('日程確認メールのプレビュー',
    '<div class="stack"><dl class="detail-grid">'+pair('案件',projectReferenceById(current.projectId,current.project))+
    pair('宛先',company?.email || 'supplier@example.com')+pair('返信先','schedule@example.com')+pair('件名',subject)+
    '</dl><div class="mail-body">'+esc(body)+'</div>'+notice('画面確認用の送信を記録します。','blue')+'</div>',
    '送信を記録','send-mail');
}

function suppliers() {
  const company = companies.find((item)=>item.id===state.company) || companies[0];
  const filtered = companies.filter((item)=>[item.name,item.skill,item.region].some((value)=>value.includes(state.companyQuery)));
  const columns = [
    ['会社番号',companyNumber], ['会社',item=>item.name], ['工種',item=>item.skill], ['対応エリア',item=>item.region], ['評価',item=>Number.parseFloat(item.rating)],
  ];
  let detail;
  if (state.companyTab === 'availability') {
    const slots = [
      ['2026/12/13 – 2026/12/17',projectReferenceById('a','東京オフィス改装'),'旧日程・占有中','orange'],
      ['2026/12/15 – 2026/12/16',projectReferenceById('c','横浜物流倉庫 設備更新'),'仮割当','blue'],
      ['2026/12/26 – 2026/12/27','年末休業','対応不可'],
    ];
    if (company.unavailable) {
      const {start,end,reason} = company.unavailable;
      slots.push([(start+' – '+end).replaceAll('-','/'),reason,'対応不可']);
    }
    detail = '<div class="stack">'+notice('会社単位で占有を表示します。','blue')+
      sortedTable('supplier-availability',['期間','案件 / 理由','状態'],slots,([dates,reason,status,tone])=>row([esc(dates),esc(reason),p(status,tone)]))+
      (isAdmin() ? actions(button('対応不可日を追加','unavailable','small')) : '')+'</div>';
  } else if (state.companyTab === 'reviews') {
    detail = '<div class="stack"><p>総合評価　<strong>'+esc(company.rating)+'</strong></p>'+
      (company.rating === '評価なし' ? '<p class="muted">評価記録はありません。</p>' : sortedTable('supplier-reviews',['案件','品質','納期','連絡'],[
        [projectReferenceById('f','本社フロア 更新工事'),5,4,5],['品川 設備改善',5,5,5],
      ])) + actions(button('評価を登録','review-dialog','small'))+'</div>';
  } else {
    detail = '<div class="stack"><dl class="detail-grid">'+pair('会社番号',companyNumber(company))+pair('工種',company.skill)+pair('対応エリア',company.region)+
      pair('対応形態',company.remote)+pair('窓口',company.contact)+pair('メール',company.email)+'</dl>'+
      (isAdmin() ? actions(button('会社情報を編集','supplier-edit','small')) : '')+'</div>';
  }
  return heading('協力会社','工種、営業地域、占有日程と評価',isAdmin() ? button('＋ 協力会社を登録','supplier-add','primary') : '')+
    '<form class="toolbar" data-form="company-filter"><input type="search" name="query" aria-label="会社名・工種・地域" placeholder="会社名・工種・地域" value="'+esc(state.companyQuery)+'"><button class="btn">検索</button></form>'+
    '<div class="split equal"><div class="card">'+sortedTable('suppliers',columns,filtered,(entry)=>row([
      esc(companyNumber(entry)),rowLink(entry.name,'company',entry.id),esc(entry.skill),esc(entry.region),esc(entry.rating)
    ],entry.id===company.id))+'</div>'+panel(company.name,'<div class="pad">'+
    tabs([['profile','基本情報'],['availability','日程・占有'],['reviews','評価']],state.companyTab,'company-tab')+detail+'</div>')+'</div>';
}

function companyForm(company) {
  return '<div class="form-grid">'+field('会社名','<input name="name" required value="'+esc(company.name)+'">')+
    field('工種','<input name="skill" required value="'+esc(company.skill)+'">')+field('対応地域','<input name="region" required value="'+esc(company.region)+'">')+
    field('対応形態',select('remote',['現地対応','遠隔対応可'],company.remote))+field('窓口','<input name="contact" value="'+esc(company.contact)+'">')+
    field('メール','<input type="email" name="email" value="'+esc(company.email)+'">')+'</div>';
}
