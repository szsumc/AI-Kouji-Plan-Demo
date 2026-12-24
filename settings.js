const factoryRows = [
  {id:'A',category:manufacturingCategories.A,name:'準備',duration:3,skill:'—'},
  {id:'B',category:manufacturingCategories.B,name:'電気工事',duration:5,skill:'電気工事'},
  {id:'C',category:manufacturingCategories.C,name:'設備工事',duration:4,skill:'設備工事'},
  {id:'D',category:manufacturingCategories.D,name:'検査',duration:2,skill:'検査'},
];
function processNumber(index) {
  let number = index+1;
  let label = '';
  while (number > 0) {
    number--;
    label = String.fromCharCode(65+number%26)+label;
    number = Math.floor(number/26);
  }
  return label;
}

const constructionRows = demoTasks.map((task,index)=>({
  id:processNumber(index), category:task.category, name:task.name, duration:task.workDays,
  startOffset:countPlanDays(0,task.start-1,date=>initialRestOffsets.includes(date)),
  skill:constructionSupplierSkills[task.id] ?? '—',
}));
const dependencyRows = {
  manufacturing:[['A','B',0],['A','C',0],['B','D',0],['C','D',0]],
  construction:[['A','B',0],['B','C',1],['C','D',0]],
};
const constructionDependencies = [
  ['A','B',0], ['B','C',0], ['B','D',0],
  ['D','E',0], ['C','F',0], ['D','F',0],
  ['F','G',0], ['F','H',0], ['F','I',0], ['F','J',0],
  ['J','K',0], ['H','L',0], ['G','M',0], ['G','N',0],
  ['K','O',0], ['L','O',0], ['E','P',0],
  ['P','Q',0], ['O','Q',0], ['O','R',0],
  ['E','S',0], ['S','T',0], ['R','T',0],
  ['I','U',0], ['M','V',0], ['N','V',0],
  ['Q','W',0], ['T','W',0], ['W','X',0],
  ['X','Y',0], ['U','Y',0], ['V','Y',0],
  ['Y','Z',0], ['Z','AA',0], ['Y','AB',0],
  ['AA','AC',0], ['AB','AC',0], ['AC','AD',0],
];
const constructionCustomFields = [
  {industry:'construction',name:'施主名',key:'client_name',type:'テキスト',required:'いいえ',width:'half',group:'施主情報',options:''},
  {industry:'construction',name:'施主メール',key:'client_email',type:'テキスト',required:'いいえ',width:'half',group:'施主情報',options:''},
  {industry:'construction',name:'施工場所',key:'site_address',type:'テキスト',required:'いいえ',width:'full',group:'建物情報',options:''},
  {industry:'construction',name:'建物種別',key:'building_type',type:'選択肢',required:'いいえ',width:'half',group:'建物情報',
    options:'住宅（戸建）,住宅（マンション）,事務所,工場,倉庫'},
];
const manufacturingCustomFields = [
  {industry:'manufacturing',name:'ロット番号',key:'batch_no',type:'テキスト',required:'いいえ',width:'half',group:'製造情報',options:''},
];
const members = [
  { name:'佐藤 遥', email:'sato@example.com', role:'admin', areas:'すべての案件', status:'利用中' },
  { name:'田中 健', email:'tanaka@example.com', role:'lead', areas:'東京・品川', status:'利用中' },
  { name:'伊藤 美咲', email:'ito@example.com', role:'design', areas:'東京・品川の設計工程', status:'利用中' },
  { name:'佐藤 直樹', email:'sato.naoki@example.com', role:'lead', areas:'東京・横浜', status:'利用中' },
  { name:'小林 悠', email:'kobayashi@example.com', role:'lead', areas:'横浜', status:'招待中' },
];
Object.assign(state,{
  selectedMember:0, templateDraft:false, templateEditing:null, publishedTemplateCategories:{},
  customFields:structuredClone([...constructionCustomFields,...manufacturingCustomFields]), customFieldDrafts:{},
  publishedCustomFields:{
    ...Object.fromEntries([constructionTemplateLabel+' v'+state.constructionVersion,'内装工事 v2','内装工事 v3','設備更新 v1']
      .map(template=>[template,structuredClone(constructionCustomFields)])),
    ['製造工程 v'+state.templateVersion]:structuredClone(manufacturingCustomFields),
  },
  publishedConstructionRows:structuredClone(constructionRows),
  publishedManufacturingRows:structuredClone(factoryRows),
  mailSettings:{ name:'工程計画 日程調整', address:'schedule@example.com', reply:'schedule@example.com', subject:'【日程確認】{{案件名}}／{{工種}}' },
  usageUsed:247, usageLimit:300, usageAdded:false, usagePeriod:'2026/12',
  calendarMode:'default', importFile:'', templateFiles:{ manufacturing:'', construction:'' }, bulkApplied:false,
});
const steps = (items, current) => '<div class="steps">' + items.map((label,index)=>'<span class="step'+(index===current?' current':'')+'"><b>'+(index+1)+'</b>'+esc(label)+'</span>').join('')+'</div>';
const additionalTemplates = new Map();
const activeAdditionalTemplate = () => additionalTemplates.get(state.templateIndustry);
const templateLabel = () => activeAdditionalTemplate()?.name ??
  (state.templateIndustry === 'manufacturing' ? '製造工程' : constructionTemplateLabel);
const templateRows = () => activeAdditionalTemplate()?.rows ??
  (state.templateIndustry === 'manufacturing' ? factoryRows : constructionRows);
const templateDeps = () => activeAdditionalTemplate()?.dependencies ??
  (state.templateIndustry === 'manufacturing' ? dependencyRows.manufacturing : constructionDependencies);
const currentCustomFields = () => state.customFields.filter(item=>item.industry===state.templateIndustry);
const fieldsForTemplate = template => state.publishedCustomFields[template] ?? [];

function templateChoices() {
  return [['construction',constructionTemplateLabel],['manufacturing','製造工程'],
    ...Array.from(additionalTemplates,([key,template])=>[key,template.name])];
}

function availableProjectTemplates() {
  const options = [constructionTemplateLabel+' v'+state.constructionVersion,'製造工程 v'+state.templateVersion,'設備更新 v1'];
  for (const template of additionalTemplates.values()) {
    const latest = template.versions.at(-1);
    if (latest) options.push(template.name+' v'+latest.version);
  }
  return options;
}

function additionalTemplateVersion(label) {
  for (const template of additionalTemplates.values()) {
    const version = template.versions.find(version=>template.name+' v'+version.version === label);
    if (version) return version;
  }
}

function templateCopySource(key) {
  const additional = additionalTemplates.get(key);
  if (additional) {
    const latest = additional.versions.at(-1);
    return {rows:latest?.rows ?? additional.rows, dependencies:latest?.dependencies ?? additional.dependencies,
      fields:latest ? fieldsForTemplate(additional.name+' v'+latest.version) : state.customFields.filter(field=>field.industry === key),
      nextTaskIndex:additional.nextTaskIndex};
  }
  if (key === 'construction') return {rows:state.publishedConstructionRows, dependencies:constructionDependencies,
    fields:fieldsForTemplate(constructionTemplateLabel+' v'+state.constructionVersion)};
  if (key === 'manufacturing') return {rows:state.publishedManufacturingRows, dependencies:dependencyRows.manufacturing,
    fields:fieldsForTemplate('製造工程 v'+state.templateVersion)};
}

const customOptions = entry => [...new Set(entry.options.split(/[,、]/).map(option=>option.trim()).filter(Boolean))];
const numberPattern = '[0-9]+([.][0-9]+)?|[.][0-9]+';

function customFieldSection(fields, values = {}, editable = true) {
  const groups = new Map();
  for (const entry of fields) {
    if (!groups.has(entry.group)) groups.set(entry.group,[]);
    groups.get(entry.group).push(entry);
  }
  const sections = [...groups].map(([group, items])=>{
    const inputs = items.map(entry=>{
      const value = Object.hasOwn(values,entry.key) ? values[entry.key] : '';
      if (!editable) return '<div class="field'+(entry.width==='full'?' full':'')+'"><span class="label">'+esc(entry.name)+'</span>'+
        '<span class="custom-field-value">'+esc(value || '—')+'</span></div>';
      const name = 'custom_'+entry.key;
      const required = entry.required==='はい' ? ' required' : '';
      const control = entry.type==='選択肢' ?
        select(name,[['','選択してください'],...customOptions(entry)],value,required) :
        '<input name="'+esc(name)+'" type="'+(entry.type==='日付'?'date':'text')+'" value="'+esc(value)+'"'+required+
        (entry.type==='数値' ? ' inputmode="decimal" pattern="'+numberPattern+'" data-project-number title="半角数字と小数点で入力してください。"' : '')+'>';
      return field(entry.name+(required?'（必須）':''),control,entry.width==='full');
    }).join('');
    return '<div class="custom-field-group">'+(group ? '<h4>'+esc(group)+'</h4>' : '')+'<div class="form-grid">'+inputs+'</div></div>';
  }).join('');
  return '<section class="project-form-section stack"><h3>カスタム項目</h3>'+
    (sections || '<p class="muted">このテンプレートにカスタム項目はありません。</p>')+'</section>';
}

function customFieldSettings() {
  const fields = currentCustomFields();
  const rows = fields.map((entry,index)=>row([
    esc(entry.name),esc(entry.key),esc(entry.type),esc(entry.required),esc(entry.group || '—'),
    entry.width==='full' ? '全幅' : '半幅',
    actions(button('上へ','move-custom-field','small','up:'+entry.key,index===0),
      button('下へ','move-custom-field','small','down:'+entry.key,index===fields.length-1)),
    button('編集','custom-field','small',entry.key),
  ]));
  return '<div class="pad stack">'+
    '<p class="muted">新版を公開すると、その版を使用する新規案件の入力画面に反映されます。</p>'+
    actions(button('＋ 項目を追加','custom-field','primary small'),button('入力画面をプレビュー','custom-field-preview','small'))+
    table(['表示名','識別子','入力形式','必須','グループ','幅','表示順','編集'],rows)+'</div>';
}

const isTemplateRestDay = date=>Boolean(state.restDates[fullDate(date)]);

function constructionSchedule(rows, projectStart, dependencies = constructionDependencies) {
  const isRest = isTemplateRestDay;
  let first = projectStart;
  while (isRest(first)) first++;
  const tasks = rows.map(({id,category,name,duration,startOffset = 0,skill})=>{
    const start = advanceWorkdays(first,startOffset,isRest);
    const end = advanceWorkdays(start,duration-1,isRest);
    return {id,templateTaskId:id,category,name,start,end,baseStart:start,baseEnd:end,workDays:duration,
      supplierSkill:skill==='—' ? '' : skill.trim(),status:'計画',assignee:'',actualStart:null,actualEnd:null,forecast:null,locked:false};
  });
  const error = recalculateTaskDates(tasks,{start:fullDate(projectStart),dependencies},false,isRest);
  if (error) return {error};
  for (const task of tasks) Object.assign(task,{baseStart:task.start,baseEnd:task.end});
  return {tasks};
}

function templates() {
  const additional = activeAdditionalTemplate();
  const factory = state.templateIndustry === 'manufacturing';
  const title = templateLabel();
  const version = additional ? additional.versions.length : factory ? state.templateVersion : state.constructionVersion;
  const hasDraft = (additional ? additional.dirty : state.templateDraft) || state.customFieldDrafts[state.templateIndustry];
  const draftStatus = hasDraft ? p('下書き','orange') : p('公開中','green');
  const rows = templateRows();
  let content;
  if (state.templateTab === 'dependencies') {
    const labels = new Map(rows.map(({id,name})=>[id,id+' '+name]));
    const dependencyRows = templateDeps().map(([prev,next,wait],index)=>{
      const values = [esc(labels.get(prev) ?? prev),esc(labels.get(next) ?? next),wait+' 日'];
      if (additional) values.push(actions(button('編集','edit-template-dependency','small',index),
        button('削除','remove-template-dependency','small danger',index)));
      return row(values);
    });
    content = (additional ? '<div class="pad">'+button('＋ 前後関係を追加','edit-template-dependency','small','',rows.length<2)+'</div>' : '')+
      (dependencyRows.length ? table(['前置工程','後続工程','待機日数（稼働日）',...(additional ? ['修正'] : [])],dependencyRows) :
        '<p class="pad muted">前後関係はありません。</p>');
  } else if (state.templateTab === 'custom') {
    content = customFieldSettings();
  } else if (state.templateTab === 'versions') {
    const projectUsing = number=>allProjects.filter(project=>project.template===title+' v'+number).map(projectReference).join('、') || '—';
    if (additional) {
      const versions = [...additional.versions].reverse().map(entry=>row(['v'+entry.version,
        entry.version===version ? p('公開中','green') : p('過去版'),esc(projectUsing(entry.version)),esc(entry.notes || '—')]));
      content = versions.length ? table(['バージョン','状態','利用中の案件','変更メモ'],versions) :
        '<p class="pad muted">公開済みのバージョンはありません。</p>';
    } else content = table(['バージョン','状態','利用中の案件','操作'],[
      row(['v'+version,p('公開中','green'),esc(factory ? projectReferenceById('b','品川 組立ライン更新') : projectUsing(version)),button('アップグレード差分','upgrade-template','small')]),
      row(['v'+(version-1),p('過去版'),esc(factory ? projectReferenceById('e','川崎 計測設備導入') : projectUsing(version-1)),'閲覧のみ']),
    ]);
  } else {
    content = (additional ? '<div class="pad">'+button('＋ 工程を追加','edit-template-task','small')+'</div>' : '')+
      (rows.length ? table(['分類','工程番号','工程名','標準工期',...(factory ? [] : ['着工オフセット']), '協力会社の工種要件','修正'],
        rows.map(({id,category,name,duration,startOffset,skill})=>
          row([esc(category),esc(id),esc(name),duration+' 日',...(factory ? [] : [(startOffset ?? 0)+' 日']),
            esc(skill),actions(button('編集','edit-template-task','small',id),
              additional ? button('削除','remove-template-task','small danger',id) : '')]))) :
        '<p class="pad muted">工程がありません。「＋ 工程を追加」から登録してください。</p>');
  }
  const file = state.templateFiles[state.templateIndustry];
  const importStep = additional ? '' : '<div class="push">'+steps(['Excel を準備','取込プレビュー','試算・公開'],state.templateStep)+'</div>';
  const importCard = additional ? '' :
    '<div class="card pad stack"><div class="actions"><label class="field"><span class="label">Excel ファイル（.xlsx）</span><input type="file" accept=".xlsx" data-file="template" aria-label="工程テンプレート Excel"></label>'+
    button('正常なサンプル','template-sample','small','clean')+button('エラーのサンプル','template-sample','small','error')+'</div>'+
    '<p class="muted">「工程一覧」の「分類」は必須です。分類ごとに同じ名前を入力してください。</p>'+
    (file ? '<p class="mono">'+esc(file)+'</p>' : '')+
    (state.templateStep===1 ? state.templateError ?
      notice('工程一覧 · 4 行「分類」：分類を入力してください。','red',button('修正済みの例を読み込む','template-sample','small','clean'))+
      notice('前後関係 · 5 行「後続工程」：循環依存を検出しました。','red') :
      notice('検証済み。追加 1、変更 2、削除 0。既存案件は選択済みの版を維持します。','green',button('下書きに取り込む','import-template','primary')) : '')+'</div>';
  const controls = actions(additional ? '' : button('Excel テンプレート','template-book'),
    button('＋ 新規テンプレート','new-template','primary'));
  return heading('工程テンプレート','業種ごとの分類、工程、依存関係、待機日数を設定',controls) +
    '<div class="stack"><div class="toolbar">'+select('industry',templateChoices(),state.templateIndustry,'data-change="industry" aria-label="工程テンプレート"')+
    draftStatus + (additional ? '' : button('現行版を確認','template-book','small','current')) + importStep+'</div>'+
    importCard +
    panel(title+(version ? ' · v'+version : ''), '<div class="pad">'+
      tabs([['tasks','工程一覧'],['dependencies','前後関係'],['custom','カスタム項目'],['versions','バージョン']],state.templateTab,'template-tab')+'</div>'+content,
      actions(button('試算プレビュー','template-forecast','small','',!rows.length),
        button(version ? '新版を公開' : '初版を公開','publish-template','primary small','',!hasDraft || !rows.length)))+'</div>';
}

function showWorkbook(kind) {
  const bulk = kind === 'bulk';
  showDialog(bulk ? '一括取込ブックの構成' : '工程テンプレートの Excel 構成',
    '<div class="stack"><p class="muted">画面確認用にシートと列の構成を表示しています。</p>'+
    table(['シート','主な列'],bulk ? [
      row(['協力会社','会社番号、工種、都道府県、メール']),
      row(['稼働日カレンダー','カレンダー番号、日付、区分、備考']),
    ] : [
      row(['工程一覧','工程番号、分類（必須）、工程名、標準工期、着工オフセット、協力会社の工種要件']),
      row(['前後関係','前置工程番号、後続工程番号、待機日数（稼働日）']),
    ])+'</div>','サンプルの取込へ',bulk?'bulk-clean':'template-clean');
}

function imports() {
  const clean = state.importCase === 'clean';
  const descriptions = {suppliers:'協力会社',calendar:'稼働日カレンダー'};
  const results = {
    suppliers:[['5','S001 / 東都電設','対応地域','東京都','東京都・神奈川県','更新'],['6','S006','会社名','—','三葉塗装','追加']],
    calendar:[['5','K01 / 2026/12/26','区分','稼働日','休業日','更新']],
  };
  const errors = {
    suppliers:[['協力会社','12','会社番号','S001 が重複しています']],
    calendar:[['稼働日カレンダー','5','日付','2026/02/30 は無効です']],
  };
  const preview = clean ?
    table(['行','識別子','列','変更前','変更後','状態'],results[state.importTab].map((item)=>row(item.map(esc)))) :
    table(['シート','行','列','エラー'],errors[state.importTab].map((item)=>row(item.map(esc))));
  return heading('設定の一括取込','協力会社と稼働日カレンダーの追加・更新',button('Excel テンプレート','bulk-book','primary'))+
    '<div class="stack"><div class="card pad stack">'+steps(['ファイル選択','検証・差分','適用'],state.importStep)+
    '<p class="muted">必要なシートだけ入力できます。登録済みのデータは更新し、新しいデータは追加します。Excel に記載のない既存データは保持します。</p>'+
    '<div class="actions"><label class="field"><span class="label">一括取込 Excel（.xlsx）</span><input type="file" accept=".xlsx" data-file="bulk"></label>'+
    button('正常なサンプル','bulk-sample','small','clean')+button('エラーのサンプル','bulk-sample','small','error')+
    '</div>'+(state.importFile ? '<p>'+esc(state.importFile)+'</p>' : '')+'</div>'+
    (state.importStep===0 ? '<div class="card empty">Excel を選択するか、サンプルで検証画面を確認できます。</div>' :
      state.importStep===2 ? notice('サンプル設定を適用しました。稼働日変更の影響を '+projectReferenceById('a','東京オフィス改装')+' で確認できます。','green',link('工程表','schedule','small')) :
      '<div class="stack">'+(clean ? notice('検証済み · 追加 1 / 更新 2','green',button('一括適用を確認','bulk-review','primary small')) :
        notice('2 件のエラーがあります。ブック全体の適用は保留です。','red'))+
      panel('取込プレビュー · '+descriptions[state.importTab],'<div class="pad">'+
        tabs([['suppliers','協力会社'],['calendar','稼働日カレンダー']],state.importTab,'import-tab')+'</div>'+preview)+'</div>')+'</div>';
}

function calendar() {
  const first = new Date(Date.UTC(2026,state.activeMonth,1));
  const year = first.getUTCFullYear();
  const month = first.getUTCMonth()+1;
  const days = new Date(Date.UTC(year,month,0)).getUTCDate();
  const format = (day)=>year+'/'+String(month).padStart(2,'0')+'/'+String(day).padStart(2,'0');
  const cells = Array.from({length:days},(_,index)=>{
    const day = index+1;
    const date = format(day);
    const label = state.restDates[date];
    return '<button type="button" class="day-cell '+(label?'rest':'')+'" data-action="calendar-day" data-arg="'+date+'" aria-label="'+date+' '+(label?'休業日':'稼働日')+'">'+dateLabel(date)+
      (label?'<small>休業日 · '+esc(label)+'</small>':'')+'</button>';
  });
  const grid = '<div class="compact-calendar">'+['日','月','火','水','木','金','土'].map((day)=>'<div class="dow">'+day+'</div>').join('')+
    '<div class="day-cell" aria-hidden="true"></div>'.repeat(first.getUTCDay())+cells.join('')+'</div>';
  const info = '<div class="pad stack"><dl class="detail-grid">'+pair('区分','案件共通')+pair('稼働日の扱い','休業日として登録した日を除く')+
    pair('タイムゾーン','日本標準時（JST）')+'</dl></div>';
  return heading('稼働日カレンダー','休業日の追加・範囲指定',button('休業日を追加','calendar-day','primary',format(1)))+
    '<div class="split">'+panel(year+'年 '+month+'月',grid,actions(button('‹','month','small','-1'),button('今月','month','small','today'),button('›','month','small','1')))+
    panel('標準カレンダー',info)+'</div>';
}

function memberSettings() {
  const member = members[state.selectedMember];
  const columns = [
    ['氏名',item=>item.name], ['メール',item=>item.email], ['役割',item=>roleFull[item.role]], ['状態',item=>item.status],
  ];
  const permissions = [
    ['工程の閲覧','全案件','担当案件','関連案件'],
    ['工程担当者の割当','可','担当案件','—'],
    ['実績登録','全案件','担当案件','担当の設計工程'],
    ['正式採用・メール送信','可','担当案件','—'],
    ['マスタ・アカウント管理','可','—','—'],
    ['企業の利用量・請求','可','—','—'],
  ];
  return heading('メンバーと権限','社内アカウントと案件へのアクセス',button('＋ メンバーを招待','invite-member','primary'))+
    '<div class="stack"><div class="split equal"><div class="card">'+sortedTable('members',columns,members,(item)=>row([
      rowLink(item.name,'member',members.indexOf(item)),esc(item.email),esc(roleFull[item.role]),p(item.status,item.status==='利用中'?'green':'orange')
    ],member===item))+'</div>'+
    panel(member.name,'<div class="pad stack"><dl class="detail-grid">'+pair('役割',roleFull[member.role])+pair('アクセス範囲',member.areas)+
      '</dl>'+actions(button('役割と担当範囲を編集','member-edit','small'))+'</div>')+'</div>'+
    panel('役割ごとの操作',table(['権限','システム管理者','工事担当者','設計担当者'],permissions.map((item)=>row(item))))+'</div>';
}

function mailSettings() {
  const settings = state.mailSettings;
  const sampleProject = allProjects.find(project=>project.id === 'a');
  return heading('メール設定','日程確認メールの差出人と文面')+
    '<div class="split equal">'+panel('送信元とテンプレート',
      '<form class="pad stack" data-form="mail-settings"><div class="form-grid">'+
      field('表示名','<input name="name" required value="'+esc(settings.name)+'">',true)+
      field('差出人アドレス','<input type="email" name="address" required value="'+esc(settings.address)+'">')+
      field('返信先','<input type="email" name="reply" required value="'+esc(settings.reply)+'">')+
      field('件名テンプレート','<input name="subject" required value="'+esc(settings.subject)+'">',true)+
      field('本文テンプレート','<textarea name="body">'+esc(settings.body || '{{協力会社名}} ご担当者様\n{{案件名}} の {{工種}} について、{{作業期間}} のご都合をお知らせください。')+'</textarea>',true)+
      '</div><div class="actions"><button class="btn primary" type="submit">設定を保存</button>'+button('送信テスト','test-mail')+'</div></form>')+
    panel('プレビュー','<div class="pad stack">'+notice('送信ドメイン　確認済み（サンプル）','green')+
      '<dl class="detail-grid">'+pair('案件',projectReferenceById('a','東京オフィス改装'))+
      pair('差出人',settings.name)+pair('返信先',settings.reply)+'</dl>'+
      '<div class="mail-body">'+esc(settings.subject.replaceAll('{{案件名}}',sampleProject?.title ?? '東京オフィス改装').replaceAll('{{工種}}','電気工事'))+
      '\n\n東都電設 ご担当者様\n作業期間をご確認のうえ、このメールへご返信ください。</div></div>')+'</div>';
}

function usage() {
  const current = state.usagePeriod === '2026/12';
  const used = current ? state.usageUsed : 176;
  const limit = current ? state.usageLimit : 300;
  const percent = Math.round(100 * used / limit);
  const accountRows = [
    ['2026/12/11 09:30','REQ-0247',projectReferenceById('a','東京オフィス改装'),'工期と協力会社','交付済み',1],
    ['2026/12/11 09:28','REQ-0246',projectReferenceById('a','東京オフィス改装'),'再試行','失敗',0],
    ['2026/12/10 16:10','REQ-0245',projectReferenceById('b','品川 組立ライン更新'),'協力会社のみ','交付済み',1],
  ];
  const billingRows = [
    ['2026/12','企業プラン（20 アカウント）',30000,'明細準備中'],
    ...(state.usageAdded?[['2026/12','AI スケジュール 100 回追加',3000,'サンプル承認','green']]:[]),
    ['2026/11','企業プラン（20 アカウント）',30000,'支払済み','green'],
  ];
  return heading('利用状況・請求','企業単位の AI スケジュール作成数と追加枠',button('追加枠を申請','add-credit','primary'))+
    '<div class="stack"><div class="toolbar">'+select('period',['2026/12','2026/11'],state.usagePeriod,'data-change="usage-period" aria-label="集計月"')+
    '<span class="muted">日本標準時（JST）</span></div>'+
    (percent>=80 ? notice('今月の利用が 80% を超えました。追加枠を申請できます。') : '')+
    '<div class="kpis"><section class="card metric"><span>利用済み</span><strong>'+used+' 回</strong><div class="meter" aria-label="利用率 '+percent+'%"><span style="width:'+percent+'%"></span></div></section>'+
    '<section class="card metric"><span>残り</span><strong>'+(limit-used)+' 回</strong></section><section class="card metric"><span>今月の上限</span><strong>'+limit+' 回</strong></section></div>'+
    panel('生成リクエスト明細',sortedTable('usage-requests',['日時','リクエストID','案件','対象','結果','計上回数'],current ? accountRows : []))+
    panel('請求・追加枠の履歴',sortedTable('usage-billing',['対象月','内訳','金額（例）','状態'],billingRows,
      ([month,description,amount,status,tone])=>row([esc(month),esc(description),'¥'+amount.toLocaleString('ja-JP'),p(status,tone)])))+'</div>';
}
