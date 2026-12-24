const renderers = {
  projects:projectList, schedule, draft, confirm:confirmation, suppliers, templates, calendar,
  imports, members:memberSettings, mail:mailSettings, usage,
};
const adminPages = new Set(['templates','calendar','imports','members','mail','usage']);
const navLineIcons = {
  schedule: [
    'M3 2.8V21H22',
    'M8 4H12.6a1.6 1.6 0 0 1 0 3.2H8a1.6 1.6 0 0 1 0-3.2Z',
    'M11.2 9.4H16a1.6 1.6 0 0 1 0 3.2h-4.8a1.6 1.6 0 0 1 0-3.2Z',
    'M14.4 14.8H19.1a1.6 1.6 0 0 1 0 3.2h-4.7a1.6 1.6 0 0 1 0-3.2Z',
  ].join(' '),
  suppliers: [
    'M3.5 5H10.5 M3.5 4L2 14H4.5 M20.5 4L22 14H19.5',
    'M20.5 5.5L18.8 6L17.5 5.4A5 5 0 0 0 11.6 6L7.9 9.7A1.5 1.5 0 0 0 10 11.8L11.2 10.6A2.4 2.4 0 0 1 14.6 10.6L19.1 15.1A1.5 1.5 0 0 1 17 17.2L14.6 14.8',
    'M4.5 14L10 19.5A1.5 1.5 0 0 0 12.1 17.4 M12.1 17.4L13.6 18.9A1.5 1.5 0 0 0 15.7 16.8',
  ].join(' '),
  templates: 'M6.5 3.5H14L18.5 8V19.5A1 1 0 0 1 17.5 20.5H6.5A1 1 0 0 1 5.5 19.5V4.5A1 1 0 0 1 6.5 3.5Z M14 3.5V8H18.5 M8.8 12H15.2 M8.8 15.5H15.2',
  imports: 'M8 8.5H5A2 2 0 0 0 3 10.5V18.5A2 2 0 0 0 5 20.5H19A2 2 0 0 0 21 18.5V10.5A2 2 0 0 0 19 8.5H16 M12 14V2.8 M8.4 6.4L12 2.8L15.6 6.4',
  members: 'M22.1 12A10.1 10.1 0 1 1 1.9 12A10.1 10.1 0 1 1 22.1 12Z',
};
const navFilledIcons = {
  members: 'M15.8 10A3.8 3.8 0 1 1 8.2 10A3.8 3.8 0 1 1 15.8 10Z '+
    'M4.6 18.7C5.2 16.7 6.8 15.5 9 15.5H15C17.2 15.5 18.8 16.7 19.4 18.7A10 10 0 0 1 4.6 18.7Z',
  projects: [5,12,19].map(y=>
    'M5.8 '+y+'a1.8 1.8 0 1 1 -3.6 0a1.8 1.8 0 1 1 3.6 0Z '+
    'M10 '+(y-1.8)+'H20.3a1.8 1.8 0 0 1 0 3.6H10a1.8 1.8 0 0 1 0 -3.6Z',
  ).join(' '),
};
const visiblePage = (page) => (!adminPages.has(page) || isAdmin()) && (canOperate() || reads.has(page));
const routeFromHash = () => location.hash.slice(1) || 'schedule';
const demoLoginEmails = {admin:'sato@example.com', lead:'tanaka@example.com', design:'ito@example.com'};
const demoSessionKey = 'schedule-demo-signed-out';
let demoSignedOut = false;
try {
  demoSignedOut = sessionStorage.getItem(demoSessionKey) === '1';
} catch {
  // The demo also runs from local files, where browser storage may be unavailable.
}
const currentLoginEmail = () => demoSignedOut ? '' : (demoLoginEmails[state.role] ?? '');
const currentLoginMember = () => members.find(member=>member.email===currentLoginEmail());
function matchesLoginEmail(value) {
  const email = currentLoginEmail();
  return Boolean(email) && String(value ?? '').trim().toLowerCase() === email;
}
let lastOpener;
let toastTimer;
let nextProjectNumber = allProjects.length;
function toast(message) {
  $('#toast').textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>{ $('#toast').textContent=''; },3100);
}
function routeTo(route) {
  if (location.hash !== '#'+route) location.hash = route;
  else render();
}
function closeMenu() {
  state.menu = false;
  $('#navigation').classList.remove('open');
  $('.navigation-shade').hidden = true;
  const trigger = $('#menu-toggle');
  if (trigger) trigger.setAttribute('aria-expanded','false');
}
function drawNavIcons(sidebar) {
  for (const canvas of sidebar.querySelectorAll('[data-nav-icon]')) {
    const context = canvas.getContext('2d');
    if (!context) continue;
    context.scale(2,2);
    context.strokeStyle = getComputedStyle(canvas).color;
    context.lineWidth = 1.8;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    const key = canvas.dataset.navIcon;
    if (navLineIcons[key]) context.stroke(new Path2D(navLineIcons[key]));
    context.fillStyle = context.strokeStyle;
    if (navFilledIcons[key]) context.fill(new Path2D(navFilledIcons[key]));
  }
}
function render() {
  $('.skip').hidden = demoSignedOut;
  $('.shell').hidden = demoSignedOut;
  $('#demo-login').hidden = !demoSignedOut;
  if (demoSignedOut) {
    document.title = 'ログイン｜工程計画';
    return;
  }
  const requested = routeFromHash();
  state.route = Object.hasOwn(renderers,requested) && visiblePage(requested) &&
    (!projectRoutes.has(requested) || canViewProject(currentProject())) ? requested : 'projects';
  const route = state.route;
  const ganttScroll = $('.gantt-wrap');
  const left = ganttScroll?.scrollLeft || 0;
  const top = ganttScroll?.scrollTop || 0;
  const sidebar = $('#navigation');
  sidebar.innerHTML = '<a class="brand" href="#projects">'+
    '<img class="brand-wordmark" src="AI-KOUJI-PLAN-wordmark-white.svg" alt="AI KOUJI PLAN" width="1388" height="199"></a>' +
    nav.map(([name, items])=>{
      const links = items.filter(([key])=>visiblePage(key));
      if (!links.length) return '';
      return '<div class="nav-group"><div class="nav-label">'+name+'</div>'+links.map(([key,icon,label])=>{
        const mark = navLineIcons[key] || navFilledIcons[key] ? '<canvas width="48" height="48" data-nav-icon="'+key+'">'+icon+'</canvas>' : icon;
        return '<a class="nav-link" href="#'+key+'"'+(key===route?' aria-current="page"':'')+'><span class="nav-icon" aria-hidden="true">'+mark+'</span>'+label+'</a>';
      }).join('')+'</div>';
    }).join('') + '<footer>JST · サンプルワークスペース</footer>';
  drawNavIcons(sidebar);
  const avatar = currentLoginMember()?.name.slice(0,1) ?? '？';
  $('#topbar').innerHTML = '<button class="btn mobile-menu" id="menu-toggle" type="button" data-action="menu" aria-expanded="'+state.menu+'" aria-controls="navigation" aria-label="メニュー">☰</button>'+
    '<div class="crumbs"><span class="desktop-only">工程計画</span><span class="desktop-only">›</span>'+
    (projectRoutes.has(route)?'<a href="#projects">案件</a><span>›</span><strong>'+esc(projectReference(currentProject()))+'</strong>':'<strong>'+labels[route]+'</strong>')+'</div>'+
    '<div class="top-actions">'+p('画面確認用')+button(roleFull[state.role],'roles','small')+
    '<button class="avatar" type="button" data-action="account-profile" aria-label="アカウント情報">'+esc(avatar)+'</button></div>';
  $('#workspace').innerHTML = renderers[route]();
  const chart = $('.gantt-wrap');
  if (chart) { chart.scrollLeft = left; chart.scrollTop = top; }
  document.title = labels[route]+'｜工程計画';
}
function showDialog(title, body, submitLabel = '', formType = '',
  {cancelLabel='戻る',cancelAction='close-dialog',cancelArg='',submitKind='primary',submitDisabled=false} = {}) {
  const modal = $('#modal');
  if (!modal.open) lastOpener = document.activeElement;
  modal.innerHTML = '<form data-form="'+formType+'"><div class="dialog-head"><h2 id="modal-title">'+esc(title)+'</h2>'+
    button('閉じる','close-dialog','small ghost')+'</div><div class="dialog-body">'+body+'</div>'+
    (submitLabel ? '<div class="dialog-foot">'+button(cancelLabel,cancelAction,'',cancelArg)+
      '<button type="submit" class="btn '+esc(submitKind)+'"'+(submitDisabled?' disabled':'')+'>'+esc(submitLabel)+'</button></div>' : '')+'</form>';
  if (!modal.open) modal.showModal();
  else modal.querySelector('.dialog-head button').focus();
}
function showAccountProfile() {
  const member = currentLoginMember();
  showDialog('アカウント情報','<div class="stack"><dl class="detail-grid">'+
    pair('氏名',member?.name ?? '—')+pair('メールアドレス',currentLoginEmail())+
    pair('表示中の役割',roleFull[state.role])+pair('アクセス範囲',member?.areas ?? '—')+
    '</dl><div class="detail-section">'+actions(button('ログアウト','demo-logout','danger'))+'</div></div>');
}
function setDemoSignedOut(signedOut) {
  closeDialog();
  closeMenu();
  demoSignedOut = signedOut;
  try {
    sessionStorage.setItem(demoSessionKey,signedOut ? '1' : '0');
  } catch {
    // The current page still keeps the demo session state.
  }
  render();
  $(signedOut ? '#demo-login button' : '#workspace').focus({preventScroll:true});
  toast(signedOut ? 'ログアウトしました。' : 'ログインしました。');
}
$('#modal').addEventListener('close',()=>{ if (lastOpener?.isConnected) lastOpener.focus(); });
const closeDialog = () => { if ($('#modal').open) $('#modal').close(); };
const show = (message) => { closeDialog();render();toast(message); };
const attr = (value) => value==null ? '' : dayInput(value);
const activeAssignment = () => {
  const {assignments} = currentDraft();
  return assignments.find(item=>item.id===state.assignment) ?? assignments[0];
};
function openGeneratedDraft(draft, tab) {
  if (!draft) return;
  state.draftCase='normal';
  state.draftTab=tab;
  state.assignment=draft.assignments[0]?.id ?? '';
  closeDialog();
  routeTo('draft');
  toast(draftLabel(draft)+' を作成しました。');
}
const activeRequest = () => requests.find((item)=>item.id===state.request);
const activeCompany = () => companies.find((item)=>item.id===state.company);
const stamp = '2026/12/11 14:35';
function updateMailStatus(request,status,action,note,at=stamp) {
  request.status = status;
  request.history.unshift([at,action,note]);
}
function fileScenario(group,mode,name) {
  if (group === 'template') {
    state.templateError = mode==='error';
    state.templateFiles[state.templateIndustry] = name || templateLabel()+(mode==='error'?'_検証エラー':'_サンプル')+'.xlsx';
    state.templateStep = 1;
  } else {
    state.importCase = mode;
    state.importFile = name || '設定一括取込_'+(mode==='error'?'検証エラー':'サンプル')+'.xlsx';
    state.importStep = 1;
  }
  closeDialog();
  render();
}
function setRole(role) {
  state.role = role;
  state.assigneeFilter = '';
  closeDialog();
  if (!visiblePage(routeFromHash())) routeTo('projects');
  else render();
  toast(roleFull[role]+'の表示に切り替えました。');
}
function applyReschedule() {
  const draft = state.rescheduleDraft;
  if (!canOperate() || !draft) return;
  state.rescheduleDraft = undefined;
  draftHistory().push(draft);
  openGeneratedDraft(draft,'plan');
}
const clickActions = {
  'account-profile':showAccountProfile,
  'demo-logout'() {setDemoSignedOut(true);},
  'demo-login'() {setDemoSignedOut(false);},
  menu() {
    if (state.menu) closeMenu();
    else {
      state.menu = true;
      $('#navigation').classList.add('open');
      $('.navigation-shade').hidden=false;
      $('#menu-toggle').setAttribute('aria-expanded','true');
    }
  },
  'close-dialog':closeDialog,
  roles() {
    showDialog('役割ごとの画面を確認',
      '<div class="stack"><p class="muted">操作プロトタイプで表示する社内役割を切り替えます。</p>'+
      actions(...Object.entries(roleFull).map(([key,label])=>button(label,'set-role',key===state.role?'primary':'',key)))+'</div>');
  },
  'set-role':setRole,
  'new-project'() {if (canOperate()) showProjectForm();},
  'project-detail'(id) {
    const project=allProjects.find(item=>item.id===id);
    if (canViewProject(project)) showProjectDetail(project);
  },
  'project-edit'(id) {
    const project=allProjects.find(item=>item.id===id);
    if (project && canOperate()) showProjectForm(project);
  },
  'project-delete'(id) {
    const project=allProjects.find(item=>item.id===id);
    if (!project || !canOperate()) return;
    showDialog('案件を削除','<div class="stack"><p>'+esc(projectReference(project))+'</p>'+
      notice('この案件と関連する工程・割当案・日程確認データを削除します。削除したデータは元に戻せません。','red')+
      '<p id="delete-email-help">削除するには、ログイン中のメールアドレス（'+esc(currentLoginEmail())+'）を入力してください。</p>'+
      field('メールアドレス','<input type="email" name="confirmationEmail" required autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="delete-email-help form-error">')+
      '<p class="form-error" id="form-error" role="alert"></p>'+
      '<input type="hidden" name="projectId" value="'+esc(id)+'"></div>','削除する','delete-project',
      {cancelLabel:'キャンセル',cancelAction:'project-detail',cancelArg:id,submitKind:'danger solid',submitDisabled:true});
    const form = $('#modal form');
    const input = form.elements.confirmationEmail;
    const error = form.querySelector('#form-error');
    const submit = form.querySelector('button[type="submit"]');
    input.addEventListener('input',()=>{
      submit.disabled=!matchesLoginEmail(input.value);
      error.textContent='';
    });
    input.addEventListener('blur',()=>{
      if (input.value && !matchesLoginEmail(input.value)) error.textContent='ログイン中のメールアドレスと一致しません。';
    });
  },
  'open-project'(id) {
    if (!canViewProject(allProjects.find(item=>item.id===id))) {routeTo('projects');return;}
    state.project=id;state.task='';state.filter='all';state.assigneeFilter='';
    state.range=currentProject().template.startsWith(constructionTemplateLabel+' v') ? currentTasks()[0].start : 0;
    routeTo('schedule');
  },
  'project-clear'() { state.projectFilter={query:'',owner:'',status:''};render(); },
  'table-sort'(target) {
    const [id, index] = target.split(':');
    const column = Number(index);
    const selector = '[data-sort-table="'+id+'"]';
    const current = $(selector);
    const scrollLeft = current.querySelector('.table-scroll').scrollLeft;
    const previous = state.tableSort[id];
    const descending = previous?.column === column && previous.direction === 'ascending';
    state.tableSort[id] = {column, direction:descending ? 'descending' : 'ascending'};
    const page = document.createElement('template');
    page.innerHTML = renderers[state.route]();
    const updated = page.content.querySelector(selector);
    current.replaceWith(updated);
    updated.querySelector('.table-scroll').scrollLeft = scrollLeft;
    updated.querySelector('th[aria-sort] button').focus({preventScroll:true});
  },
  range(direction) { state.range = direction==='today' ? 0 : state.range+(direction==='next'?7:-7);render(); },
  view(value) { state.view=value;render(); },
  task(id) {
    const task = currentTasks().find((entry)=>entry.id===id);
    if (id && !task) return;
    state.task=id;
    if (id && state.filter!=='all') state.filter='all';
    if (task && !matchesAssignee(task)) state.assigneeFilter='';
    render();
    if (id) document.querySelector('[data-task-id="'+id+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  },
  tracks() {
    const entries = [['baseline','当初計画'],['current','現在計画'],['actual','実績']];
    showDialog('ガントの表示項目','<div class="stack">'+entries.map(([key,label])=>'<label><input type="checkbox" name="'+key+'"'+(state.lines[key]?' checked':'')+'> '+label+'</label>').join('')+'</div>','表示を更新','tracks');
  },
  'task-edit'(mode) {
    const task=currentTask();
    const plan=mode==='plan';
    if (!task || (plan ? !canOperate() : !canRecordActual(task))) return;
    if (plan) {
      clickActions['draft-task-edit'](task.id);
      return;
    }
    showDialog('実績を登録','<p>'+esc(task.name)+'</p><div class="form-grid">'+
      field('実績開始日','<input type="date" name="start" value="'+attr(task.actualStart)+'">')+
      field('実績終了日','<input type="date" name="end" value="'+attr(task.actualEnd)+'">')+
      field('完了見込日','<input type="date" name="forecast" value="'+attr(task.forecast)+'">')+
      '</div><p class="muted" id="form-error"></p>','保存する','edit-actual');
  },
  'assign-task'() {
    const task=currentTask();
    if (!canOperate() || !task) return;
    showDialog('工程担当者を変更','<div class="stack"><p>'+esc(task.name)+'</p>'+
      field('工程担当者',select('assignee',[['','未設定'],...activeMemberOptions()],task.assignee))+'</div>',
      '担当者を保存','assign-task');
  },
  'task-lock'() {const task=currentTask();task.locked=!task.locked;show(task.locked?'日程を固定しました。':'固定を解除しました。');},
  reschedule:showReschedule,
  'schedule-excel':exportSchedule,
  'schedule-print'() {window.print();},
  'generate-dialog':showPlanRecalculation,
  'draft-history'() {showDraftHistory();},
  'draft-task-edit'(id) {
    const task = currentDraft().tasks.find(item=>item.id===id);
    if (!task || !canOperate()) return;
    showDialog('計画日程を調整','<p>'+esc(task.id+' '+task.name)+'</p><input type="hidden" name="taskId" value="'+esc(task.id)+'">'+
      '<div class="form-grid">'+field('開始日','<input type="date" name="start" required value="'+attr(task.start)+'">')+
      field('終了日','<input type="date" name="end" required value="'+attr(task.end)+'">')+
      '</div><p class="muted" id="form-error"></p>','保存する','draft-task-edit');
  },
  'draft-tab'(value) {state.draftTab=value;render();},
  assignment(id) {state.assignment=id;render();},
  'save-draft'() {
    const draft = currentDraft();
    if (draft.status !== '採用済み') draft.status='保存済み';
    render();
    toast(draftLabel(draft)+' を保存しました。');
  },
  'lock-assignment'() {
    const item = activeAssignment();
    if (!canOperate() || !item?.requiresSupplier) return;
    const assignment = editableDraft().assignments.find(assignment=>assignment.id === item.id);
    assignment.locked = !assignment.locked;
    render();
  },
  'replace-assignment'() {
    const item=activeAssignment();
    if (!item?.requiresSupplier) return;
    showDialog('協力会社の割当を編集','<p>'+esc(item.id+' '+item.phase)+'</p><div class="form-grid">'+
      field('協力会社',select('company',[['','未割当'],...companies.map((company)=>company.name)],item.company),true)+
      field('作業開始日','<input type="date" name="start" required value="'+attr(item.start)+'">')+
      field('作業終了日','<input type="date" name="end" required value="'+attr(item.end)+'">')+'</div>'+
      '<p id="form-error" class="muted"></p>','変更を保存','replace-assignment');
  },
  alternative:showAlternative,
  'adopt-draft':showAdoption,
  'draft-diff'() {
    showDialog('再計算案の差分',table(['対象','前の案','見直し後','理由'],[
      row(['電気配線','東都電設','東都電設','固定を維持']),row(['防水検査','未割当','光検査サービス','候補日を更新']),
    ]),'差分を確認','accept-diff');
  },
  'open-templates'() {routeTo('templates');},
  'open-schedule'() {state.task='07';routeTo('schedule');},
  request(id) {state.request=id;render();},
  'mail-preview':showMail,
  'reply-dialog'() {
    showDialog('協力会社の回答を登録','<div class="form-grid">'+field('回答',select('reply',['了承','辞退','保留'],'了承'))+
      field('受信日時（JST）','<input type="datetime-local" name="at" value="2026-12-11T14:35">')+
      field('メモ','<textarea name="notes" placeholder="メールの要点"></textarea>',true)+'</div>','回答を保存','reply');
  },
  'cancel-request'() {
    showDialog('確認依頼を取り消す',field('取消理由','<textarea name="reason" required></textarea>'),'取消を記録','cancel-request');
  },
  'release-request'() {
    showDialog('旧日程の占有を解放',field('確認内容',select('reason',['改約の了承を確認','旧日程の取消を確認'],'改約の了承を確認')),'解放を記録','release');
  },
  company(id) {state.company=id;state.companyTab='profile';render();},
  'company-tab'(value) {state.companyTab=value;render();},
  'supplier-edit'() { showDialog('会社情報を編集',companyForm(activeCompany()),'保存する','supplier-edit'); },
  'supplier-add'() { showDialog('協力会社を登録',companyForm({}),'登録する','supplier-add'); },
  unavailable() {showDialog('対応不可日を追加','<div class="form-grid">'+field('開始日','<input type="date" name="start" required>')+
    field('終了日','<input type="date" name="end" required>')+field('理由','<input name="reason" required>',true)+'</div>','登録する','unavailable');},
  'review-dialog'() {
    const rating=(key)=>select(key,['1','2','3','4','5'],'4');
    showDialog('作業評価を登録','<div class="form-grid">'+field('品質',rating('quality'))+field('納期遵守',rating('time'))+
      field('連絡',rating('communication'))+field('案件','<input name="project" required>')+'</div>','評価を保存','review');
  },
  'new-template'() {
    if (!isAdmin()) return;
    showDialog('新規テンプレート','<div class="form-grid">'+
      field('テンプレート名','<input name="name" maxlength="60" required placeholder="例：設備更新工事">',true)+
      field('作成方法',select('source',[['','空白から作成'],
        ...templateChoices().map(([key,name])=>[key,name+' をコピー'])],''),true)+
      '<p class="form-error full" id="form-error" role="alert"></p></div>','下書きを作成','new-template');
  },
  'template-book'() {showWorkbook('template');},
  'bulk-book'() {showWorkbook('bulk');},
  'template-sample'(mode) {fileScenario('template',mode);},
  'bulk-sample'(mode) {fileScenario('bulk',mode);},
  'template-tab'(value) {state.templateTab=value;render();},
  'import-tab'(value) {state.importTab=value;render();},
  'import-template'() {state.templateStep=2;state.templateDraft=true;show('Excel を下書きへ取り込みました。');},
  'template-forecast'() {
    const additional = activeAdditionalTemplate();
    if (additional) {
      if (!isAdmin() || !additional.rows.length) return;
      showDialog('試算条件',field('試算用の着工日','<input name="start" type="date" value="2026-12-07" required>')+
        '<p class="form-error" id="form-error" role="alert"></p>','試算する','preview-custom-template');
      return;
    }
    const factory=state.templateIndustry==='manufacturing';
    const dates = [
      ['—','2026/12/07–2026/12/09'], ['A','2026/12/10–2026/12/14'],
      ['A','2026/12/10–2026/12/13'], ['B・C','2026/12/15–2026/12/16'],
    ];
    const preview = factory ? null : constructionSchedule(templateRows(),0);
    if (preview?.error) {
      toast(preview.error);
      return;
    }
    const rows = factory ?
      templateRows().map(({id,category,name},index)=>row([esc(category),esc(id+' '+name),...dates[index]])) :
      preview.tasks.map(({id,category,name,start,end})=>{
        const predecessors = constructionDependencies.filter(([,successor])=>successor===id).map(([predecessor])=>predecessor);
        return row([esc(category),esc(id+' '+name),esc(predecessors.join('・') || '—'),spanDate(start,end)]);
      });
    showDialog('工程テンプレートの試算',notice('試算日 2026/12/07 · 標準カレンダー','blue')+
      '<div class="stack">'+table(['分類','工程','前置工程','試算日程'],rows)+
      (factory?link('並行のガント例を開く','schedule','small'):'')+'</div>');
    if (factory) $('#modal a').addEventListener('click',()=>{closeDialog();state.view='gantt';clickActions['open-project']('b');});
  },
  'publish-template'() {
    if (!isAdmin()) return;
    const additional = activeAdditionalTemplate();
    const label = additional && !additional.versions.length ? '初版を公開' : '新版を公開';
    showDialog('テンプレートを公開','<div class="stack">'+notice('新規案件で選択できる版を更新します。既存案件は現在の版を使用します。','blue')+
      field('変更メモ','<textarea name="notes" placeholder="例：前後関係を更新"></textarea>')+
      '<p class="form-error" id="form-error" role="alert"></p></div>',label,'publish-template');
  },
  'edit-template-task'(id) {
    if (!isAdmin()) return;
    const adding = !id && activeAdditionalTemplate();
    const task = adding ? {category:'',name:'',duration:1,startOffset:0,skill:''} : templateRows().find(item=>item.id===id);
    if (!task) {
      toast('工程が見つかりません。テンプレートを開き直してください。');
      return;
    }
    const {category,name,duration,startOffset,skill}=task;
    state.templateEditing=id;
    showDialog(adding ? '工程を追加' : '下書き工程 '+id,'<div class="form-grid">'+
      field('分類（必須）','<input name="category" required pattern=".*\\S.*" value="'+esc(category)+'">')+
      field('工程名','<input name="title" required value="'+esc(name)+'">')+
      field('標準工期','<input type="number" name="duration" min="1" step="1" required value="'+duration+'">')+
      (startOffset == null ? '' : field('着工オフセット（稼働日）','<input type="number" name="startOffset" min="0" step="1" required value="'+startOffset+'">'))+
      field('協力会社の工種要件（不要なら空欄）','<input name="skill" value="'+esc(skill==='—' ? '' : skill)+'">',true)+
      '<p class="form-error full" id="form-error" role="alert"></p></div>','下書きに保存','edit-template-task');
  },
  'remove-template-task'(id) {
    const template = activeAdditionalTemplate();
    const task = template?.rows.find(task=>task.id===id);
    if (!isAdmin() || !task) return;
    showDialog('下書き工程を削除',notice(task.id+' '+task.name+' と、この工程の前後関係を下書きから削除します。')+
      '<input type="hidden" name="id" value="'+esc(id)+'">','削除する','remove-template-task',{submitKind:'danger solid'});
  },
  'edit-template-dependency'(index) {
    const template = activeAdditionalTemplate();
    if (!isAdmin() || !template || template.rows.length<2) return;
    const existing = index ? template.dependencies[Number(index)] : undefined;
    const choices = [['','選択してください'],...template.rows.map(task=>[task.id,task.id+' '+task.name])];
    showDialog(existing ? '前後関係を編集' : '前後関係を追加','<div class="form-grid">'+
      field('前置工程',select('predecessor',choices,existing?.[0] ?? '','required'))+
      field('後続工程',select('successor',choices,existing?.[1] ?? '','required'))+
      field('待機日数（稼働日）','<input type="number" name="wait" min="0" step="1" value="'+(existing?.[2] ?? 0)+'" required>')+
      '<input type="hidden" name="index" value="'+esc(index)+'"><p class="form-error full" id="form-error" role="alert"></p></div>',
      '下書きに保存','edit-template-dependency');
  },
  'remove-template-dependency'(index) {
    const template = activeAdditionalTemplate();
    if (!isAdmin() || !template?.dependencies[Number(index)]) return;
    template.dependencies.splice(Number(index),1);
    template.dirty = true;
    show('前後関係を下書きから削除しました。');
  },
  'upgrade-template'() {
    showDialog('案件のテンプレート更新差分','<div class="stack">'+notice('責任者の確認後に案件の参照版を更新します。','blue')+
      table(['変更','更新前','更新後'],[row(['標準工期','2 稼働日','3 稼働日']),row(['依存関係','A → D','B・C → D']),row(['協力会社枠','2026/12/15','2026/12/16 を再確認'])])+'</div>',
      '差分を確認','upgrade-template');
  },
  'custom-field'(key) {
    if (!isAdmin()) return;
    const entry = currentCustomFields().find(item=>item.key===key);
    showDialog(entry ? 'カスタム項目を編集' : 'カスタム項目を追加','<div class="form-grid">'+
      field('表示名','<input name="name" required maxlength="40" value="'+esc(entry?.name)+'">')+
      field('識別子','<input name="key" required pattern="[a-zA-Z][a-zA-Z0-9_]*" maxlength="40" value="'+esc(entry?.key)+'"'+(entry?' readonly':'')+'>')+
      field('入力形式',select('type',['テキスト','日付','選択肢','数値'],entry?.type ?? 'テキスト'))+
      field('必須',select('required',['いいえ','はい'],entry?.required ?? 'いいえ'))+
      field('グループ（任意）','<input name="group" maxlength="40" value="'+esc(entry?.group)+'" placeholder="例：図面情報">')+
      field('入力欄の幅',select('width',[['half','半幅'],['full','全幅']],entry?.width ?? 'half'))+
      field('選択肢（カンマ区切り）','<input name="options" value="'+esc(entry?.options)+'">',true)+
      '<input type="hidden" name="previousKey" value="'+esc(entry?.key)+'"></div>'+
      '<p class="form-error" id="form-error" role="alert"></p>','保存する','custom-field',{cancelLabel:'キャンセル'});
  },
  'move-custom-field'(argument) {
    if (!isAdmin()) return;
    const [direction,key] = argument.split(':');
    const fields = currentCustomFields();
    const index = fields.findIndex(item=>item.key===key);
    const neighbor = fields[index+(direction==='up'?-1:1)];
    if (index<0 || !neighbor) return;
    const from = state.customFields.indexOf(fields[index]);
    const to = state.customFields.indexOf(neighbor);
    [state.customFields[from],state.customFields[to]] = [state.customFields[to],state.customFields[from]];
    state.customFieldDrafts[state.templateIndustry]=true;
    render();
  },
  'custom-field-preview'() {
    if (!isAdmin()) return;
    const version=state.templateIndustry==='manufacturing' ? state.templateVersion : state.constructionVersion;
    showDialog('入力画面のプレビュー','<div class="stack project-form">'+
      projectStandardFields(templateLabel()+' v'+version)+customFieldSection(currentCustomFields())+'</div>');
  },
  'bulk-review'() {
    showDialog('設定の一括適用を確認','<div class="stack">'+notice('未記載の既存設定は保持します。','blue')+
      table(['対象','差分'],[row(['協力会社','追加 1・更新 1']),row(['稼働日カレンダー','更新 1'])])+
      '<p>影響案件　'+esc(projectReferenceById('a','東京オフィス改装'))+'</p></div>','サンプル設定を適用','bulk-apply');
  },
  month(direction) {state.activeMonth=direction==='today'?11:state.activeMonth+Number(direction);render();},
  'calendar-day'(date) {
    const day=date.replaceAll('/','-');
    showDialog('稼働日を設定','<div class="form-grid">'+field('開始日','<input type="date" name="start" required value="'+day+'">')+
      field('終了日','<input type="date" name="end" required value="'+day+'">')+
      field('区分',select('kind',['休業日','稼働日'],state.restDates[date]?'休業日':'休業日'))+
      field('備考','<input name="note" value="'+esc(state.restDates[date] || '')+'">')+'</div><p id="form-error" class="muted"></p>','保存する','calendar-day');
  },
  member(index) {state.selectedMember=Number(index);render();},
  'member-edit'() {
    const member=members[state.selectedMember];
    showDialog('役割と担当範囲を編集','<div class="form-grid">'+field('役割',select('role',Object.entries(roleFull),member.role))+
      field('担当範囲','<input name="areas" required value="'+esc(member.areas)+'">')+'</div>','保存する','member-edit');
  },
  'invite-member'() {
    showDialog('メンバーを招待','<div class="form-grid">'+field('氏名','<input name="name" required>')+
      field('メール','<input type="email" name="email" required>')+field('役割',select('role',Object.entries(roleFull),'lead'))+
      field('担当案件・工程','<input name="areas" required>')+'</div>','招待を記録','invite-member');
  },
  'test-mail'() {
    showDialog('テストメール',field('テスト宛先','<input type="email" name="email" required placeholder="test@example.com">'),'テストを記録','test-mail');
  },
  'add-credit'() {
    showDialog('AI 排程の追加枠を申請','<div class="stack">'+notice('利用枠の画面確認用です。課金処理は行われません。','blue')+
      table(['追加枠','金額（例）','承認後の上限'],[row(['100 回','¥3,000',(state.usageLimit+100)+' 回'])])+
      field('申請理由','<input name="reason" placeholder="案件の増加など">')+'</div>','サンプル申請を承認','add-credit');
  },
};

function dateError(values) {
  if (values.start && values.end && values.start > values.end) {
    $('#form-error').textContent='終了日は開始日以降にしてください。';
    return true;
  }
  return false;
}
function readProjectCustomValues(template, values) {
  const entries=[];
  const numeric = new RegExp('^(?:'+numberPattern+')$');
  for (const item of fieldsForTemplate(template)) {
    const value = String(values['custom_'+item.key] ?? '').trim();
    if (!value) {
      if (item.required==='はい') return {error:item.name+'を入力してください。'};
      continue;
    }
    if (item.type==='数値' && !numeric.test(value)) return {error:item.name+'は数字と小数点で入力してください。'};
    if (item.type==='選択肢' && !customOptions(item).includes(value)) return {error:item.name+'の選択肢を確認してください。'};
    if (item.type==='日付' && !/^\d{4}-\d{2}-\d{2}$/.test(value)) return {error:item.name+'の日付を確認してください。'};
    entries.push([item.key,value]);
  }
  return {customValues:Object.fromEntries(entries)};
}
const forms = {
  'project-filter'(values) {state.projectFilter=values;render();},
  'company-filter'(values) {state.companyQuery=values.query;render();},
  'create-project'(values) {
    if (!canOperate()) return;
    const {customValues,error}=readProjectCustomValues(values.template,values);
    if (!availableProjectTemplates().includes(values.template)) {
      $('#form-error').textContent='公開済みのテンプレートを選択してください。';
      return;
    }
    if (error || !values.title.trim()) {
      $('#form-error').textContent=error || '案件名を入力してください。';
      return;
    }
    const id='new'+nextProjectNumber;
    const project={id,number:projectNumber(nextProjectNumber+1),title:values.title.trim(),template:values.template,region:values.region,owner:values.owner,
      start:values.start.replaceAll('-','/'),finish:'—',status:'計画中',progress:'0%',alerts:0,customValues};
    const published = additionalTemplateVersion(values.template);
    if (published || values.template.startsWith(constructionTemplateLabel+' v')) {
      const {rows,dependencies} = published ?? {rows:state.publishedConstructionRows,dependencies:constructionDependencies};
      const {tasks,error}=constructionSchedule(rows,dayOffset(values.start),dependencies);
      if (error) {
        toast(error);
        return;
      }
      state.taskSet[id]=tasks;
      project.finish=fullDate(Math.max(...tasks.map(task=>task.end)));
      project.dependencies=structuredClone(dependencies);
    } else {
      const categories=state.publishedTemplateCategories[values.template];
      state.taskSet[id]=sampleTasks(values.template).map((task)=>({
        ...task, category:categories?.[task.templateTaskId] ?? task.category, assignee:'',
      }));
    }
    nextProjectNumber++;
    allProjects.push(project);
    closeDialog();clickActions['open-project'](id);toast('サンプル案件を作成しました。');
  },
  'edit-project'(values) {
    const project=allProjects.find(item=>item.id===values.projectId);
    if (!project || !canOperate()) return;
    const {customValues,error}=readProjectCustomValues(project.template,values);
    const title=values.title.trim();
    if (error || !title) {
      $('#form-error').textContent=error || '案件名を入力してください。';
      return;
    }
    Object.assign(project,{title,region:values.region,owner:values.owner,start:values.start.replaceAll('-','/'),customValues});
    for (const request of requests) {
      if (request.projectId===project.id) request.project=title;
    }
    render();
    showProjectDetail(project);
    toast('案件を保存しました。');
  },
  'delete-project'(values) {
    const index=allProjects.findIndex(item=>item.id===values.projectId);
    if (index<0 || !canOperate()) return;
    if (!matchesLoginEmail(values.confirmationEmail)) {
      const error = $('#form-error');
      if (error) error.textContent='ログイン中のメールアドレスと一致しません。';
      return;
    }
    const id=allProjects[index].id;
    allProjects.splice(index,1);
    delete state.taskSet[id];
    projectDrafts.delete(id);
    for (let i=requests.length-1;i>=0;i--) {
      if (requests[i].projectId===id) requests.splice(i,1);
    }
    if (state.project===id) {
      state.project=allProjects[0]?.id ?? '';
      state.task='';
    }
    closeDialog();
    routeTo('projects');
    toast('案件を削除しました。');
  },
  tracks(values) {for(const key of Object.keys(state.lines)) state.lines[key]=Boolean(values[key]);show('表示項目を更新しました。');},
  'edit-actual'(values) {
    if (!canRecordActual(currentTask())) return;
    if(dateError(values)) return;
    const task=currentTask();
    task.actualStart=values.start?dayOffset(values.start):null;
    task.actualEnd=values.end?dayOffset(values.end):null;
    task.forecast=values.forecast?dayOffset(values.forecast):null;
    show('実績・完了見込日を登録しました。');
  },
  'assign-task'(values) {
    const task=currentTask();
    if (!canOperate() || !task || (values.assignee && !activeMemberOptions().some(([id])=>id===values.assignee))) return;
    task.assignee=values.assignee;
    if (!matchesAssignee(task)) state.assigneeFilter='';
    show('工程担当者を更新しました。');
  },
  'recalculate-plan'(values) {
    if (!canOperate()) return;
    const {draft,error} = recalculateDraft(values.fixed !== 'release',values.scope);
    if (error) {
      const message = $('#form-error');
      message.textContent=error;
      message.hidden=false;
      return;
    }
    draft.memo=values.memo?.trim() ?? '';
    openGeneratedDraft(draft,values.scope === 'suppliers' ? 'assign' : 'plan');
  },
  'export-draft-comparison'(values) {
    exportDraftComparison(Number(values.historyVersion),Number(values.historyCompare));
  },
  'draft-task-edit'(values) {
    if (!canOperate() || !values.start || !values.end || dateError(values) ||
        !currentDraft().tasks.some(item=>item.id===values.taskId)) return;
    const draft = editableDraft();
    const task = draft.tasks.find(item=>item.id===values.taskId);
    updateDraftDates(draft,task,dayOffset(values.start),dayOffset(values.end));
    if (state.route === 'schedule') {
      state.draftTab = 'plan';
      closeDialog();
      routeTo('draft');
      toast('下書きの日程を更新しました。採用前チェックに進めます。');
    } else show('下書きの日程を更新しました。');
  },
  'replace-assignment'(values) {
    if (!canOperate() || dateError(values)) return;
    const item = activeAssignment();
    if (!item?.requiresSupplier || !values.start || !values.end) return;
    const draft = editableDraft();
    const assignment = draft.assignments.find(assignment=>assignment.id===item.id);
    const task = draft.tasks.find(item=>item.id===assignment.id);
    assignment.company=values.company;
    updateDraftDates(draft,task,dayOffset(values.start),dayOffset(values.end));
    show('協力会社案を更新しました。');
  },
  'use-alternative'() {
    const item = unassignedInspection();
    if (!canOperate() || !item) return;
    const draft = editableDraft();
    const gap = draft.assignments.find(assignment=>assignment.id===item.id);
    const task = draft.tasks.find(item=>item.id===gap.id);
    updateDraftDates(draft,task,gap.start+1,gap.end+1);
    gap.company='光検査サービス';
    state.draftCase=draft.assignments.some(isUnassignedSupplier) ? 'normal' : 'ready';
    show('代替日のサンプル案を反映しました。');
  },
  'accept-diff'() {state.draftCase='ready';show('固定項目を維持した差分を表示しました。');},
  adopt(values) {
    const project = currentProject();
    const draft = currentDraft();
    if (!canOperate() || draft.status === '採用済み' || values.projectId !== project.id ||
        Number(values.version) !== draft.version) return;
    if (checkDraft(draft,project).some(([,issues])=>issues.length)) {
      showAdoption();
      return;
    }
    const {version,firstChanged} = publishDraft(draft,project);
    state.confirmFilter = '';
    if (firstChanged) state.request = firstChanged;
    closeDialog();
    routeTo('confirm');
    toast('現在計画 v'+version+' として採用しました。');
  },
  'apply-reschedule':applyReschedule,
  'send-mail'() {
    const request=activeRequest();
    if(request.mail==='送信済み') return;
    request.mail='送信済み';
    updateMailStatus(request,request.previous?'再確認が必要':'確認依頼中','サンプル送信','メール確認待ち');
    show('サンプル送信履歴を記録しました。');
  },
  reply(values) {
    const request=activeRequest();
    const status=values.reply==='了承'?'確定':values.reply==='辞退'?'辞退':request.status;
    const receivedAt=values.at ? values.at.replace('T',' ').replaceAll('-','/') : undefined;
    updateMailStatus(request,status,'回答 '+values.reply,values.notes||status,receivedAt);
    if(status==='確定' && request.previous) request.released=true;
    show('サンプル回答を登録しました。');
  },
  'cancel-request'(values) {
    const request=activeRequest();
    updateMailStatus(request,'取消','依頼を取消',values.reason);
    show('取消を記録しました。');
  },
  release(values) {const request=activeRequest();request.released=true;updateMailStatus(request,request.status,'旧日程を解放',values.reason);show('旧日程のサンプル占有を解放しました。');},
  'supplier-edit'(values) {Object.assign(activeCompany(),values);show('会社情報を更新しました。');},
  'supplier-add'(values) {
    const id='S'+String(companies.length+1).padStart(3,'0');companies.push({...values,id,rating:'評価なし'});
    state.company=id;state.companyTab='profile';show('協力会社を登録しました。');
  },
  unavailable(values) {
    activeCompany().unavailable={...values};
    show('対応不可日の入力を保存しました。');
  },
  review(values) {
    const company=activeCompany();
    company.rating=((Number(values.quality)+Number(values.time)+Number(values.communication))/3).toFixed(1)+'（サンプル）';
    show('評価を記録しました。');
  },
  'template-clean'() {fileScenario('template','clean');},
  'bulk-clean'() {fileScenario('bulk','clean');},
  'new-template'(values) {
    if (!isAdmin()) return;
    const name = String(values.name ?? '').trim();
    const compare = label=>label.normalize('NFKC').toLowerCase();
    const usedNames = [...templateChoices().map(([,label])=>label),
      ...availableProjectTemplates().map(label=>label.replace(/ v[0-9]+$/,'')),
      ...allProjects.map(project=>project.template.replace(/ v[0-9]+$/,''))];
    const source = values.source ? templateCopySource(values.source) : {rows:[],dependencies:[],fields:[]};
    if (!name || usedNames.some(label=>compare(label)===compare(name)) || !source) {
      $('#form-error').textContent=!name ? 'テンプレート名を入力してください。' :
        !source ? 'コピー元のテンプレートを選択してください。' : 'このテンプレート名はすでに使われています。';
      return;
    }
    const key = 'additional-'+(additionalTemplates.size+1);
    const rows = source.rows.map(row=>({...row,startOffset:row.startOffset ?? 0}));
    additionalTemplates.set(key,{name, rows, dependencies:structuredClone(source.dependencies), versions:[],
      nextTaskIndex:source.nextTaskIndex ?? rows.length, dirty:true});
    state.customFields.push(...structuredClone(source.fields).map(field=>({...field,industry:key})));
    changes.industry(key);
    show('テンプレートの下書きを作成しました。');
  },
  'preview-custom-template'(values) {
    const template = activeAdditionalTemplate();
    if (!isAdmin() || !template?.rows.length) return;
    const start = dayOffset(values.start);
    if (!Number.isInteger(start)) {
      $('#form-error').textContent='試算用の着工日を入力してください。';
      return;
    }
    const preview = constructionSchedule(template.rows,start,template.dependencies);
    if (preview.error) {
      $('#form-error').textContent=preview.error;
      return;
    }
    const rows = preview.tasks.map(({id,category,name,start,end})=>{
      const predecessors = template.dependencies.filter(([,successor])=>successor===id).map(([predecessor])=>predecessor);
      return row([esc(category),esc(id+' '+name),esc(predecessors.join('・') || '—'),spanDate(start,end)]);
    });
    const finish = Math.max(...preview.tasks.map(task=>task.end));
    const days = finish-start+1;
    const zoom = days>28 ? 'week' : 'day';
    const gantt = timeline(preview.tasks,{range:start,zoom,length:zoom === 'week' ? Math.ceil(days/7) : days,
      isRest:isTemplateRestDay,preview:true});
    showDialog('工程テンプレートの試算','<div class="stack">'+notice(template.name+' · 着工日 '+fullDate(start)+' · 完了予定 '+
      fullDate(finish),'blue')+gantt+table(['分類','工程','前置工程','試算日程'],rows)+'</div>');
  },
  'publish-template'(values) {
    if (!isAdmin()) return;
    const additional = activeAdditionalTemplate();
    if (additional) {
      if ((!additional.dirty && !state.customFieldDrafts[state.templateIndustry]) || !additional.rows.length) return;
      const preview = constructionSchedule(additional.rows,0,additional.dependencies);
      if (preview.error) {
        $('#form-error').textContent=preview.error;
        return;
      }
      const version = additional.versions.length+1;
      additional.versions.push({version,rows:structuredClone(additional.rows),
        dependencies:structuredClone(additional.dependencies),notes:values.notes?.trim() ?? ''});
      additional.dirty = false;
      state.publishedCustomFields[templateLabel()+' v'+version]=structuredClone(currentCustomFields());
      delete state.customFieldDrafts[state.templateIndustry];
      state.templateTab='versions';
      show(templateLabel()+' v'+version+' を公開しました。');
      return;
    }
    const version=state.templateIndustry==='manufacturing' ? ++state.templateVersion : ++state.constructionVersion;
    if (state.templateIndustry === 'construction') state.publishedConstructionRows=structuredClone(constructionRows);
    else {
      state.publishedManufacturingRows=structuredClone(factoryRows);
      state.publishedTemplateCategories[templateLabel()+' v'+version]=Object.fromEntries(templateRows().map(({id,category})=>[id,category]));
    }
    state.publishedCustomFields[templateLabel()+' v'+version]=structuredClone(currentCustomFields());
    delete state.customFieldDrafts[state.templateIndustry];
    state.templateDraft=false;state.templateTab='versions';show('新版を公開しました。');
  },
  'edit-template-task'(values) {
    if (!isAdmin()) return;
    const additional = activeAdditionalTemplate();
    const editing = state.templateEditing;
    const task = templateRows().find(item=>item.id===editing);
    if (!task && (!additional || editing)) return;
    const category = values.category.trim();
    const name = values.title.trim();
    const duration = Number(values.duration);
    const offset = values.startOffset == null ? undefined : Number(values.startOffset);
    if (!category || !name || !Number.isInteger(duration) || duration<1 ||
        (offset != null && (!Number.isInteger(offset) || offset<0))) {
      $('#form-error').textContent='分類、工程名、標準工期と着工オフセットを確認してください。';
      return;
    }
    const fields = {category,name,duration,skill:values.skill.trim() || '—'};
    if (offset != null) fields.startOffset = offset;
    if (task) Object.assign(task,fields);
    else additional.rows.push({id:processNumber(additional.nextTaskIndex++),...fields});
    if (additional) additional.dirty = true;
    else {
      state.templateDraft=true;
      state.templateStep=2;
    }
    show('工程の下書きを保存しました。');
  },
  'remove-template-task'(values) {
    const template = activeAdditionalTemplate();
    if (!isAdmin() || !template?.rows.some(task=>task.id===values.id)) return;
    template.rows=template.rows.filter(task=>task.id!==values.id);
    template.dependencies=template.dependencies.filter(([from,to])=>from!==values.id && to!==values.id);
    template.dirty=true;
    show('工程を下書きから削除しました。');
  },
  'edit-template-dependency'(values) {
    const template = activeAdditionalTemplate();
    if (!isAdmin() || !template) return;
    const {predecessor,successor} = values;
    const wait = Number(values.wait);
    const index = values.index ? Number(values.index) : template.dependencies.length;
    const ids = new Set(template.rows.map(task=>task.id));
    if (!Number.isInteger(index) || index<0 || index>template.dependencies.length ||
        !ids.has(predecessor) || !ids.has(successor) || predecessor===successor || !Number.isInteger(wait) || wait<0 ||
        template.dependencies.some(([from,to],position)=>position!==index && from===predecessor && to===successor)) {
      $('#form-error').textContent='異なる工程を選び、待機日数と重複を確認してください。';
      return;
    }
    const dependencies = [...template.dependencies];
    dependencies[index]=[predecessor,successor,wait];
    const preview=constructionSchedule(template.rows,0,dependencies);
    if (preview.error) {
      $('#form-error').textContent='前後関係が循環しています。工程の順序を確認してください。';
      return;
    }
    template.dependencies=dependencies;
    template.dirty=true;
    show('前後関係の下書きを保存しました。');
  },
  'upgrade-template'() {show('更新差分の確認を記録しました。');},
  'custom-field'(values) {
    if (!isAdmin()) return;
    const fields=currentCustomFields();
    const previous=fields.find(item=>item.key===values.previousKey);
    const name=values.name.trim();
    const key=previous?.key ?? values.key.trim();
    const field={industry:state.templateIndustry,name,key,type:values.type,required:values.required,
      group:values.group.trim(),width:values.width,options:values.options.trim()};
    let error='';
    if (!name || !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key)) error='表示名と識別子を確認してください。';
    else if (fields.some(item=>item!==previous && item.key===key)) error='この識別子はすでに使われています。';
    else if (field.type==='選択肢' && !customOptions(field).length) error='選択肢を1つ以上入力してください。';
    if (error) {
      $('#form-error').textContent=error;
      return;
    }
    if (previous) Object.assign(previous,field);
    else state.customFields.push(field);
    state.customFieldDrafts[state.templateIndustry]=true;
    show('カスタム項目の下書きを保存しました。');
  },
  'bulk-apply'() {state.importStep=2;show('サンプル設定を一括適用しました。');},
  'calendar-day'(values) {
    if(dateError(values)) return;
    const first=dayOffset(values.start),last=dayOffset(values.end);
    if(last-first>366){$('#form-error').textContent='1年以内の範囲を選択してください。';return;}
    for(let day=first;day<=last;day++) {
      const date=fullDate(day);
      if(values.kind==='休業日') state.restDates[date]=values.note||'休業日';
      else delete state.restDates[date];
    }
    show('稼働日カレンダーを更新しました。');
  },
  'member-edit'(values) {Object.assign(members[state.selectedMember],values);show('役割を更新しました。');},
  'invite-member'(values) {members.push({...values,status:'招待中'});state.selectedMember=members.length-1;show('サンプル招待を記録しました。');},
  'mail-settings'(values) {state.mailSettings=values;show('メール設定を保存しました。');},
  'test-mail'() {show('サンプルのテスト送信を記録しました。');},
  'add-credit'() {state.usageAdded=true;state.usageLimit+=100;state.usagePeriod='2026/12';show('追加枠のサンプル申請を承認しました。');},
};
const changes = {
  zoom(value) {state.zoom=value;},
  phase(value) {state.filter=value;},
  'task-assignee-filter'(value) {state.assigneeFilter=value;},
  'draft-case'(value) {state.draftCase=value;},
  'confirmation-filter'(value) {state.confirmFilter=value;},
  industry(value) {state.templateIndustry=value;state.templateTab='tasks';state.templateStep=0;state.templateDraft=false;},
  'usage-period'(value) {state.usagePeriod=value;},
};
document.addEventListener('click',(event)=>{
  const control=event.target.closest('[data-action]');
  if(control && !control.disabled && (!demoSignedOut || control.dataset.action==='demo-login')) {
    clickActions[control.dataset.action]?.(control.dataset.arg);
  }
  if(event.target.closest('.nav-link')) closeMenu();
});
document.addEventListener('change',(event)=>{
  const input=event.target;
  if(input.dataset.change) {changes[input.dataset.change]?.(input.value);render();}
  if(input.dataset.file && input.files?.[0]) fileScenario(input.dataset.file,'clean',input.files[0].name);
});
document.addEventListener('input',(event)=>{
  const input=event.target;
  if (!input.hasAttribute('data-project-number') || event.isComposing) return;
  const value=input.value.normalize('NFKC').replace(/[^0-9.]/g,'');
  const dot=value.indexOf('.');
  const cleaned=dot<0 ? value : value.slice(0,dot+1)+value.slice(dot+1).replaceAll('.','');
  if (input.value!==cleaned) input.value=cleaned;
});
document.addEventListener('submit',(event)=>{
  const form=event.target;
  if(!Object.hasOwn(form.dataset,'form')) return;
  event.preventDefault();
  if (demoSignedOut) return;
  forms[form.dataset.form]?.(Object.fromEntries(new FormData(form)));
});
window.addEventListener('hashchange',()=>{closeMenu();closeDialog();render();window.scrollTo(0,0);$('#workspace').focus({preventScroll:true});});
render();
