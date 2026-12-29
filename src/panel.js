var FolioPanel = (() => {
  const t=key=>FolioCore.t(key);
  function mount(doc, state, api, cssText) {
    const el = (tag, cls, text) => {const n=doc.createElementNS('http://www.w3.org/1999/xhtml',tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    const root=el('aside','folio-panel');root.setAttribute('aria-label',t('Folio 语义标注'));
    const link=el('style');link.textContent=cssText;doc.head.append(link);
    const head=el('header','folio-head');const brand=el('div','folio-brand');brand.append(el('span','','Folio'));
    const controls=el('div','folio-window-controls');const collapse=el('button','folio-collapse','−');collapse.type='button';collapse.title=t('收起为小窗');collapse.setAttribute('aria-label',t('收起为小窗'));
    const close=el('button','folio-icon','×');close.title=t('关闭 Folio');close.onclick=()=>api.visibility(false);controls.append(collapse,close);head.append(brand,controls);root.append(head);
    const tabs=el('nav','folio-tabs');const body=el('div','folio-body');const footerHost=el('div','folio-bottom');root.append(tabs,body,footerHost);
    const win=doc.defaultView;
    const pointerDocs=new Set();
    function finishComment(event){const editor=doc.activeElement;if(editor?.matches('.folio-comment,.folio-api-key,.folio-category-form input')&&(!event||event.target!==editor))editor.blur();}
    function watchCommentExit(targetDoc){
      if(!pointerDocs.has(targetDoc)){targetDoc.addEventListener('pointerdown',finishComment,true);pointerDocs.add(targetDoc);}
      for(const frame of targetDoc.querySelectorAll('iframe')){try{if(frame.contentDocument)watchCommentExit(frame.contentDocument);}catch{}}
    }
    win.addEventListener('blur',finishComment);
    // Reader keyboard shortcuts must not consume typing in Folio editors.
    for(const type of ['keydown','keyup','keypress'])root.addEventListener(type,event=>{if(event.target.matches('input,textarea,select')||event.target.isContentEditable)event.stopPropagation();});
    const pendingComments=new Map();let commentTimer,commentWrites=Promise.resolve();
    function flushComments(){
      win.clearTimeout(commentTimer);
      const task=commentWrites.catch(()=>{}).then(async()=>{const changes=[...pendingComments.entries()];pendingComments.clear();for(let i=0;i<changes.length;i++){const [,change]=changes[i];try{await api.comment(change.annotation,change.text);}catch(e){for(const [key,remaining] of changes.slice(i))if(!pendingComments.has(key))pendingComments.set(key,remaining);throw e;}}});
      commentWrites=task;return task;
    }
    let normal={width:370,height:Math.max(240,win.innerHeight-56),left:Math.max(8,win.innerWidth-378),top:48,...state.panelLayout};
    let collapsed=!!normal.collapsed,dragCleanup;
    const handles=['left','right'].map(side=>{const n=el('div','folio-resize folio-resize-'+side);n.setAttribute('role','separator');n.setAttribute('aria-label',t('调整窗口大小'));n.tabIndex=0;root.append(n);return n;});
    function persistLayout(){api.layout({...normal,collapsed});}
    function layout(value={}){
      normal={...normal,...value};
      const availableWidth=Math.max(120,win.innerWidth-16),availableHeight=Math.max(42,win.innerHeight-56);
      normal.width=Math.min(availableWidth,Math.max(Math.min(320,availableWidth),normal.width));
      normal.height=Math.min(availableHeight,Math.max(Math.min(240,availableHeight),normal.height));
      const width=collapsed?Math.min(190,availableWidth):normal.width,height=collapsed?42:normal.height;
      const left=Math.max(8,Math.min(normal.left,win.innerWidth-width-8)),top=Math.max(40,Math.min(normal.top,win.innerHeight-height-8));
      root.style.width=width+'px';root.style.height=height+'px';root.style.left=left+'px';root.style.top=top+'px';root.style.right='auto';root.style.bottom='auto';
      root.classList.toggle('is-collapsed',collapsed);root.setAttribute('data-collapsed',String(collapsed));
      tabs.hidden=collapsed;body.hidden=collapsed;for(const n of handles)n.hidden=collapsed;
      collapse.textContent=collapsed?'□':'−';collapse.title=collapsed?t('展开'):t('收起为小窗');collapse.setAttribute('aria-label',collapse.title);collapse.setAttribute('aria-expanded',String(!collapsed));
      return {width,height,left,top};
    }
    function setCollapsed(value){collapsed=value;layout();persistLayout();}
    collapse.onclick=()=>setCollapsed(!collapsed);
    function startGesture(event,side){
      if(event.button!==0||(!side&&event.target.closest('button')))return;
      event.preventDefault();const target=event.currentTarget;try{target.setPointerCapture(event.pointerId);}catch{}
      const initial=root.getBoundingClientRect(),x=event.clientX,y=event.clientY;
      const move=e=>{const dx=e.clientX-x,dy=e.clientY-y;
        if(!side)layout({left:initial.left+dx,top:initial.top+dy});
        else if(side==='left'){
          const minWidth=Math.min(320,win.innerWidth-16),width=Math.max(minWidth,initial.width-dx);
          layout({width,left:initial.right-width,height:initial.height+dy});
        }else layout({width:initial.width+dx,height:initial.height+dy});
      };
      const finish=()=>{try{target.releasePointerCapture(event.pointerId);}catch{}win.removeEventListener('pointermove',move);win.removeEventListener('pointerup',finish);win.removeEventListener('pointercancel',finish);dragCleanup=null;persistLayout();};
      dragCleanup?.();dragCleanup=finish;
      win.addEventListener('pointermove',move);win.addEventListener('pointerup',finish);win.addEventListener('pointercancel',finish);
    }
    head.onpointerdown=e=>startGesture(e);
    handles.forEach((n,i)=>{n.onpointerdown=e=>startGesture(e,i===0?'left':'right');n.onkeydown=e=>{
      if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();layout({width:normal.width+(e.key==='ArrowLeft'?-20:e.key==='ArrowRight'?20:0),height:normal.height+(e.key==='ArrowUp'?-20:e.key==='ArrowDown'?20:0)});persistLayout();}
    };});
    const onResize=()=>layout();win.addEventListener('resize',onResize);layout();
    let tab='annotations',filter='all',source='all',groupBy='category',commentsOnly=false,exportTranslations='all',exportTranslationEnabled=false,categoryDraft=null,categoryError='',categorySaving=false,settingsDraft=null,captureSettings=null;
    const selectedTranslations=new Set();
    const translationViews=new Map();
    const button=(text,cls,fn)=>{const n=el('button',cls,text);n.type='button';n.onclick=()=>Promise.resolve().then(fn).catch(api.error);return n;};
    const field=(label,input)=>{const wrap=el('label','folio-field');wrap.append(el('span','',label),input);return wrap;};
    const select=(items,value,fn)=>{const n=el('select');for(const [v,t] of items){const o=el('option','',t);o.value=v;n.append(o);}n.value=value;n.onchange=()=>fn(n.value);return n;};
    const input=(value,type='text')=>{const n=el('input');n.type=type;n.value=value||'';return n;};
    const tabA=button(t('标注'),'',()=>{tab='annotations';render();});const tabB=button(t('设置'),'',()=>{tab='settings';render();});tabs.append(tabA,tabB);
    function openCategories(){categoryDraft=state.categories.map(c=>({...c,_existing:true}));categoryError='';render();body.scrollTop=0;}
    function categoryEditor(){
      const heading=el('div','folio-section-title');heading.append(el('span','',t('自定义标注')),button(t('返回'),'folio-text',()=>{categoryDraft=null;categoryError='';render();}));body.append(heading);
      const list=el('div','folio-category-editor');body.append(list);
      categoryDraft.forEach((c,index)=>{
        const card=el('section','folio-category-form');card.setAttribute('data-category-index',index);list.append(card);
        const grid=el('div','folio-category-fields');card.append(grid);
        const code=input(c.id);code.maxLength=10;code.spellcheck=false;code.readOnly=!!c._existing;code.title=code.readOnly?t('已有标记用于关联原标注，保持不变'):t('2–10 位英文字母、数字或下划线，以字母开头');code.setAttribute('aria-label',t('标记'));code.oninput=()=>{c.id=code.value.toUpperCase();};grid.append(field(t('标记'),code));
        const label=input(FolioCore.categoryText(c,'label'));label.setAttribute('aria-label',t('标注名称'));label.oninput=()=>{c.label=label.value;};grid.append(field(t('标注名称'),label));
        const name=input(c.name);name.setAttribute('aria-label',t('笔记标题'));name.oninput=()=>{c.name=name.value;};grid.append(field(t('笔记标题'),name));
        const colors=el('div','folio-color-fields');const picker=input(c.color,'color'),hex=input(c.color);picker.setAttribute('aria-label',t('选择颜色'));hex.setAttribute('aria-label',t('HEX 色号'));hex.maxLength=7;hex.spellcheck=false;
        picker.oninput=()=>{c.color=picker.value.toUpperCase();hex.value=c.color;};hex.oninput=()=>{c.color=hex.value.trim().toUpperCase();if(/^#[0-9A-F]{6}$/.test(c.color))picker.value=c.color;};colors.append(picker,hex);grid.append(field(t('颜色'),colors));
        const definition=input(FolioCore.categoryText(c,'definition'));definition.setAttribute('aria-label',t('分类含义'));definition.oninput=()=>{c.definition=definition.value;};card.append(field(t('分类含义'),definition));
        for(const editor of card.querySelectorAll('input[type=text]')){editor.setAttribute('contenteditable','true');editor.onfocus=()=>api.editComment();}
        const remove=button(t('删除分类'),'folio-text folio-category-delete',()=>{categoryDraft.splice(index,1);categoryError='';render();});remove.disabled=categoryDraft.length<=1||categorySaving;remove.title=categoryDraft.length<=1?t('至少保留一个分类'):t('保存后移除此分类；已有原文高亮和评论保留');remove.setAttribute('data-delete-category',c.id);card.append(remove);
      });
      if(categoryError){const error=el('div','folio-error',categoryError);error.setAttribute('role','alert');body.append(error);}
      const actions=el('div','folio-footer');
      const add=button(t('新增标注'),'folio-secondary',()=>{let n=1;while(categoryDraft.some(c=>c.id==='TAG'+n))n++;const colors=['#7B61A8','#287D8E','#BD6686','#B07B35','#6576A8'];let color=colors.find(color=>!categoryDraft.some(c=>c.color.toUpperCase()===color));if(!color){let value=1;while(categoryDraft.some(c=>c.color.toUpperCase()==='#'+value.toString(16).padStart(6,'0').toUpperCase()))value++;color='#'+value.toString(16).padStart(6,'0').toUpperCase();}categoryDraft.push({id:'TAG'+n,label:t('自定义标注'),name:t('自定义标注'),color,definition:t('自定义分类')});render();body.querySelector('.folio-category-editor')?.lastElementChild?.scrollIntoView({block:'nearest'});});
      const save=button(t('保存'),'folio-primary',async()=>{categorySaving=true;save.disabled=true;add.disabled=true;try{const cats=FolioCore.categories(categoryDraft);await flushComments();await api.categories(cats);categoryDraft=null;categoryError='';state.message=t('标注配置已保存');state.error=false;}catch(e){categoryError=e.message||String(e);}finally{categorySaving=false;render();}});add.disabled=save.disabled=categorySaving||state.busy;actions.append(add,save);footerHost.hidden=false;footerHost.append(actions);
    }
    function render() {
      if(!root.isConnected) return;
      root.lang=state.language||'zh-CN';root.setAttribute('aria-label',t('Folio 语义标注'));tabA.textContent=t('标注');tabB.textContent=t('设置');close.title=t('关闭 Folio');collapse.title=collapsed?t('展开'):t('收起为小窗');collapse.setAttribute('aria-label',collapse.title);for(const handle of handles)handle.setAttribute('aria-label',t('调整窗口大小'));
      translationViews.clear();
      tabA.className=tab==='annotations'?'active':'';tabB.className=tab==='settings'?'active':'';body.replaceChildren();footerHost.replaceChildren();footerHost.hidden=tab==='settings'||!!categoryDraft;
      if(tab==='settings') { settings(); return; }
      if(categoryDraft){categoryEditor();return;}
      const activeDrafts=state.drafts.filter(a=>state.categories.some(c=>c.id===a.category));
      const modes=el('div','folio-modes');for(const [id,name] of [['Manual',t('人工标注')],['AI',t('AI 自动')]])modes.append(button(name,state.mode===id?'active':'',()=>{state.mode=id;api.persist();render();}));body.append(modes);
      if(state.mode!=='Manual') {
        const box=el('section','folio-analyze');
        const row=el('div','folio-analyze-row');const densitySelect=select([['core',t('核心')],['balanced',t('均衡')],['comprehensive',t('完整')]],state.density,v=>{state.density=v;api.persist();});densitySelect.disabled=state.busy;
        const densityTips={core:t('只保留核心问题、主要贡献和决定性结论，标注上限约为全文句子的 6%'),balanced:t('覆盖主要论证、关键方法与代表性证据，标注上限约为全文句子的 12%'),comprehensive:t('补充重要方法细节、消融、泛化及适用边界，标注上限约为全文句子的 22%')};
        densitySelect.title=densityTips[state.density]||densityTips.balanced;for(const option of densitySelect.options)option.title=densityTips[option.value];row.append(densitySelect);
        const run=button(state.busy?t('分析中…'):t('分析论文'),'folio-primary',()=>api.analyze());run.disabled=state.busy;row.append(run);box.append(row);
        if(state.busy)box.append(button(t('取消分析'),'folio-text',()=>api.cancel()));body.append(box);
      }
      if(state.selectionAnnotation?.text){
        const selected=el('section','folio-selected');selected.append(el('div','folio-section-title',t('选中文本')));
        selected.append(el('p','folio-selection-text',state.selectionAnnotation.text.slice(0,120)));
        const choices=el('div','folio-selection-choices');for(const c of state.categories){const b=button(c.id,'folio-badge',()=>api.annotateSelection(c.id));b.style.background=c.color;b.title=FolioCore.categoryText(c,'label');choices.append(b);}selected.append(choices);body.append(selected);
      }
      if(state.message){const msg=el('div',state.error?'folio-error':'folio-status',state.message);msg.setAttribute('role','status');if(!state.error&&state.message.startsWith(t('已移除 '))&&api.canRestore()){const undo=button(t('恢复'),'folio-text',async()=>{await flushComments();await api.restoreAnnotations();});undo.setAttribute('data-restore-removal','true');undo.style.marginLeft='8px';msg.append(undo);}body.append(msg);}
      if(state.busy){const p=el('progress');p.max=100;p.value=state.progress||0;body.append(p);}
      const title=el('div','folio-section-title');title.append(el('span','',t('分类')),el('span','folio-small',state.native.length+t(' 已保存 ')+activeDrafts.length+t(' 草稿')));const customize=button(t('自定义标注'),'folio-text',async()=>{await flushComments();openCategories();});customize.setAttribute('data-action','customize-categories');customize.disabled=state.busy||state.saving||state.removing;title.append(customize);body.append(title);
      const cats=el('div','folio-categories');
      for(const c of state.categories){const count=[...state.native,...state.drafts].filter(a=>a.category===c.id).length;const b=button('','folio-category'+(filter===c.id?' active':''),()=>{filter=filter===c.id?'all':c.id;render();api.overlay();});b.title=FolioCore.categoryText(c,'definition');b.style.setProperty('--category',c.color);b.append(el('i'),el('b','',c.id),el('span','',FolioCore.categoryText(c,'label')),el('em','',String(count)));cats.append(b);}body.append(cats);
      const display=el('div','folio-display');for(const [k,labelText] of [['labels',t('页边标签')],...(state.mode==='Manual'?[]:[['highlights',t('草稿高亮')]])]){const n=input('','checkbox');n.checked=state.display[k];n.onchange=()=>{state.display[k]=n.checked;api.persist();api.overlay();};const l=el('label');l.append(n,doc.createTextNode(labelText));display.append(l);}
      const binding=input('','checkbox');binding.checked=state.bindColors===true;binding.setAttribute('data-setting','bind-colors');binding.onchange=()=>api.binding(binding.checked);
      const bindingLabel=el('label');bindingLabel.title=t('开启后按高亮颜色显示分类；关闭后只显示明确选择的分类');bindingLabel.append(binding,doc.createTextNode(t('颜色绑定')));display.append(bindingLabel);body.append(display);
      const exportRow=el('div','folio-export-options');const exportToggle=input('','checkbox');exportToggle.checked=exportTranslationEnabled;exportToggle.onchange=()=>{exportTranslationEnabled=exportToggle.checked;render();};
      const exportLabel=el('label');exportLabel.append(exportToggle,doc.createTextNode(t('导出译文')));exportRow.append(exportLabel);
      const exportSelect=select([['all',t('全部译文')],['selected',t('指定译文')]],exportTranslations,v=>{exportTranslations=v;render();});exportSelect.setAttribute('aria-label',t('译文导出范围'));exportSelect.disabled=!exportTranslationEnabled;exportSelect.style.visibility=exportTranslationEnabled?'visible':'hidden';exportSelect.setAttribute('aria-hidden',String(!exportTranslationEnabled));exportSelect.tabIndex=exportTranslationEnabled?0:-1;exportRow.append(exportSelect);
      exportRow.title=t('仅导出已生成的译文');display.append(exportRow);
      const grouping=el('div','folio-display');
      const order=select([['category',t('按分类')],['page',t('按页码')]],groupBy,v=>{groupBy=v;});
      order.setAttribute('aria-label',t('笔记分组'));order.style.width='auto';
      const commented=input('','checkbox');commented.checked=commentsOnly;
      commented.onchange=()=>{commentsOnly=commented.checked;};
      const onlyLabel=el('label');onlyLabel.append(commented,doc.createTextNode(t('仅导出有评论的标注')));
      grouping.append(order,onlyLabel);body.append(grouping);
      const listHead=el('div','folio-section-title');listHead.append(el('span','',t('标注')));
      const listControls=el('div','folio-list-controls');listControls.append(select([['all',t('全部来源')],['Draft',t('待审核')],['AI','AI'],['Manual',t('人工')]],source,v=>{source=v;render();}));
      const bulk=el('details','folio-bulk');const summary=el('summary','',t('批量移除'));summary.title=t('移除当前 PDF 的 Folio 标注及对应高亮；普通高亮保留，可恢复');bulk.append(summary);const menu=el('div','folio-bulk-menu');
      for(const [scope,label] of [['AI',t('移除 AI 标注')],['Manual',t('移除人工标注')],['all',t('移除全部标注')]]){const action=button(label,'',async()=>{bulk.open=false;action.disabled=true;try{await flushComments();await api.removeAnnotations(scope);}finally{action.disabled=false;}});action.setAttribute('data-remove-scope',scope);action.disabled=state.busy||state.saving||state.removing||!api.removalCount(scope);menu.append(action);}
      if(api.canRestore()){const restore=button(t('恢复上次移除'),'',async()=>{bulk.open=false;restore.disabled=true;try{await flushComments();await api.restoreAnnotations();}finally{restore.disabled=false;}});restore.setAttribute('data-restore-removal','true');restore.disabled=state.busy||state.saving||state.removing;menu.append(restore);}
      bulk.append(menu);listControls.append(bulk);listHead.append(listControls);body.append(listHead);
      if(filter!=='all'&&!state.categories.some(c=>c.id===filter))filter='all';
      const entries=[...activeDrafts,...state.native].filter(a=>(filter==='all'||a.category===filter)&&(source==='all'||(source==='Draft'?a.status==='Draft':a.source===source)));
      const list=el('div','folio-list');
      if(!entries.length)list.append(el('div','folio-empty',t('暂无标注')));
      for(const a of entries){const c=state.categories.find(c=>c.id===a.category);if(!c)continue;const card=el('article','folio-card');card.style.setProperty('--category',c.color);card.setAttribute('data-annotation-id',a.annotationID);
        const meta=el('div','folio-card-meta');if(a.status==='Draft'){const check=input('','checkbox');check.checked=a.selected;check.title=t('选择此草稿');check.onchange=()=>{a.selected=check.checked;api.cache();render();};meta.append(check);}const go=button(c.id,'folio-badge',()=>api.navigate(a));go.style.background=c.color;meta.append(go,el('span','','p. '+a.pageLabel),el('span','folio-source',a.status==='Draft'?t('AI 草稿')+(a.confidence!==null?' '+Math.round(a.confidence*100)+'%':''):a.source==='AI'?t('AI 已确认'):a.source==='Color'?t('颜色'):t('人工')));card.append(meta);
        const quote=button(a.text,'folio-quote',()=>api.navigate(a));card.append(quote);if(a.reason && a.status==='Draft')card.append(el('p','folio-reason',a.reason));
        const actions=el('div','folio-card-actions');const cat=select(state.categories.map(c=>[c.id,c.id+'｜'+FolioCore.categoryText(c,'label')]),a.category,async v=>{try{await api.reclassify(a,v);render();}catch(e){api.error(e);}});cat.title=t('修改分类');actions.append(cat);
        if(a.status==='Draft'){actions.append(button(t('接受'),'folio-text',()=>api.apply([a])),button(t('拒绝'),'folio-text',()=>api.reject(a)));}else if(a.source!=='Color')actions.append(button(t('移除标注'),'folio-text muted',()=>api.untag(a)));
        card.append(actions);
        const translationRow=el('div','folio-translation-actions'),translationBox=el('div','folio-translation');
        translationBox.setAttribute('role','status');translationBox.setAttribute('aria-live','polite');
        const translateButton=button(t('翻译'),'folio-text folio-translate-button',async()=>{
          const entry=api.translation(a);
          if(entry.status==='success'){entry.visible=!entry.visible;updateTranslation();return;}
          const task=api.translate(a);updateTranslation();await task;updateTranslation();
        });
        function updateTranslation(){
          const entry=api.translation(a),loading=entry.status==='loading';
          translateButton.disabled=loading;
          translateButton.textContent=loading?t('翻译中…'):entry.status==='success'?(entry.visible?t('收起译文'):t('显示译文')):entry.status==='error'?t('重试翻译'):t('翻译');
          translateButton.setAttribute('aria-expanded',String(entry.visible));
          translationBox.hidden=!entry.visible;
          translationBox.classList.toggle('has-error',entry.status==='error');
          translationBox.textContent=loading?t('正在翻译…'):entry.status==='error'?t(entry.error):entry.result;
          if(exportCheck){exportCheck.disabled=entry.status!=='success';exportCheck.checked=entry.status==='success'&&selectedTranslations.has(a.annotationID);}
        }
        let exportCheck;
        if(exportTranslationEnabled&&exportTranslations==='selected'&&a.status!=='Draft'){
          exportCheck=input('','checkbox');exportCheck.setAttribute('data-export-translation',a.annotationID);exportCheck.onchange=()=>{if(exportCheck.checked)selectedTranslations.add(a.annotationID);else selectedTranslations.delete(a.annotationID);};
          const choice=el('label','folio-export-choice');choice.append(exportCheck,doc.createTextNode(t('导出译文')));translationRow.append(choice);
        }
        translationViews.set(a.annotationID,updateTranslation);updateTranslation();
        translationRow.prepend(translateButton);card.append(translationRow,translationBox);
        const comment=el('textarea','folio-comment');comment.rows=2;comment.placeholder=t('添加评论…');comment.value=pendingComments.get(a.annotationID)?.text??a.comment??'';comment.setAttribute('aria-label',t('个人评论'));
        // Zotero's capturing keyboard manager recognizes this attribute, but
        // does not recognize a plain textarea as a text editor.
        comment.setAttribute('contenteditable','true');comment.onfocus=()=>api.editComment();
        comment.oninput=()=>{a.comment=comment.value;pendingComments.set(a.annotationID,{annotation:a,text:comment.value});win.clearTimeout(commentTimer);commentTimer=win.setTimeout(()=>flushComments().catch(api.error),400);};
        comment.onblur=()=>flushComments().catch(api.error);card.append(comment);list.append(card);
      }body.append(list);
      const footer=el('footer','folio-footer');
      if(state.mode!=='Manual'&&activeDrafts.length){const apply=button(t('保存选中草稿 ')+activeDrafts.filter(a=>a.selected).length,'folio-primary',async()=>{await flushComments();await api.apply(activeDrafts.filter(a=>a.selected));});apply.disabled=state.busy||!activeDrafts.some(a=>a.selected);footer.append(apply);}
      footer.append(button(t('导出笔记'),'folio-secondary',async()=>{await flushComments();await api.export({groupBy,commentsOnly,translations:exportTranslationEnabled?exportTranslations:'none',selected:[...selectedTranslations]});}));footerHost.append(footer);
    }
    function about(){
      const section=el('section','folio-about');
      const heading=el('h2','',t('关于 Folio'));
      if(api.version)heading.append(el('span','','v'+api.version));
      const links=el('div','folio-about-links');
      function action(label,open,shape){
        const control=button(label,'',open);
        const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('viewBox','0 0 24 24');
        svg.setAttribute('aria-hidden','true');
        const path=doc.createElementNS(svg.namespaceURI,'path');
        path.setAttribute('d',shape);
        svg.append(path);
        control.prepend(svg);
        return control;
      }
      const project=action(t('项目主页'),api.openProject,'M3 10 12 3l9 7v10H15v-7H9v7H3Z');
      const feedback=action(t('问题反馈'),api.openFeedback,'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2ZM8 9h8M8 13h5');
      const star=action('Star',api.openStar,'M12 2.5 15 9l7 .8-5.2 4.9 1.4 7L12 18l-6.2 3.7 1.4-7L2 9.8 9 9Z');
      star.className='folio-star';
      star.title=t('在 GitHub 上为 Folio 点 Star');
      star.setAttribute('aria-label',star.title);
      links.append(project,feedback,star);
      section.append(heading,links);
      return section;
    }
    function settings(){
      const language=select([['zh-CN','简体中文'],['en-US','English']],state.language||'zh-CN',async value=>{try{await flushComments();captureSettings?.();await api.language(value);}catch(e){api.error(e);}});language.setAttribute('data-setting','language');body.append(field(t('界面语言'),language));
      body.append(el('h2','',t('模型')));
      const config={...(settingsDraft?.config||state.config)};
      const provider=select([['ollama',t('Ollama 本地')],['siliconflow',t('硅基流动')],['compatible',t('OpenAI 兼容接口')]],config.provider,v=>{config.provider=v;if(v==='siliconflow'){endpoint.value='https://api.siliconflow.cn/v1';model.value='deepseek-ai/DeepSeek-V4-Pro';}else if(v==='ollama'){endpoint.value='http://127.0.0.1:11434';model.value='qwen3:8b';}});body.append(field(t('模型服务'),provider));
      const endpoint=input(config.endpoint);endpoint.placeholder='http://127.0.0.1:11434';body.append(field(t('服务地址（兼容接口填至 /v1）'),endpoint));
      const model=input(config.model);body.append(field(t('模型名称'),model));
      const key=input(settingsDraft?.key||'','password');key.className='folio-api-key';key.autocomplete='off';body.append(field(t('API Key（加密保存，所有 PDF 共用）'),key));
      const cloud=input('','checkbox');cloud.checked=config.allowRemote;const permission=el('label','folio-consent');permission.append(cloud,doc.createTextNode(t('允许向远程服务发送当前论文文本')));body.append(permission);
      async function saveModel(){config.endpoint=endpoint.value.trim();config.model=model.value.trim();config.allowRemote=cloud.checked;await api.config(config,key.value);key.value='';settingsDraft=null;}
      const modelActions=el('div','folio-settings-actions');const saveModelButton=button(t('保存模型设置'),'folio-primary',async()=>{await saveModel();state.message=t('模型设置已保存');state.error=false;tab='annotations';render();});
      const testModelButton=button(t('测试连接'),'folio-secondary',async()=>{testModelButton.disabled=true;saveModelButton.disabled=true;try{await saveModel();await api.testModel();}finally{testModelButton.disabled=false;saveModelButton.disabled=false;}});modelActions.append(saveModelButton,testModelButton);body.append(modelActions);
      if(state.hasAPIKey)body.append(button(t('清除已保存的 Key'),'folio-text',async()=>{await api.clearKey();state.message=t('已清除保存的 API Key');state.error=false;render();}));
      body.append(el('h2','folio-settings-title',t('分类配置')));
      const editor=el('textarea','folio-json');editor.rows=15;editor.value=JSON.stringify(state.categories,null,2);editor.spellcheck=false;editor.setAttribute('aria-label',t('分类配置 JSON'));body.append(editor);
      if(settingsDraft?.categories!==undefined)editor.value=settingsDraft.categories;
      captureSettings=()=>{settingsDraft={config:{...config,endpoint:endpoint.value,model:model.value,allowRemote:cloud.checked},key:key.value,categories:editor.value};};
      const row=el('div','folio-settings-actions');row.append(button(t('应用分类'),'folio-secondary',async()=>{await api.categories(FolioCore.categories(JSON.parse(editor.value)));render();}),button(t('导出配置'),'folio-text',()=>api.exportCategories()),button(t('恢复默认'),'folio-text',()=>{editor.value=JSON.stringify(FolioCore.defaults,null,2);}));body.append(row);
      const upload=input('','file');upload.accept='.json';upload.onchange=async()=>{try{editor.value=await upload.files[0].text();}catch(e){api.error(e);}};body.append(field(t('导入分类 JSON（导入后点击应用）'),upload));
      if(state.message)body.append(el('div',state.error?'folio-error':'folio-status',state.message));
      body.append(about());
    }
    let pendingRefresh=false;
    function updateAnalysis(){
      const run=body.querySelector('.folio-analyze-row .folio-primary');if(run){run.textContent=state.busy?t('分析中…'):t('分析论文');run.disabled=state.busy;}
      const cancel=body.querySelector('.folio-analyze>.folio-text');if(cancel)cancel.hidden=!state.busy;
      const progress=body.querySelector('progress');if(progress)progress.hidden=!state.busy;
    }
    function refresh(){
      if(tab==='settings')return;
      if(root.contains(doc.activeElement)&&doc.activeElement.matches('input,textarea,select')){pendingRefresh=true;return;}
      render();
    }
    root.addEventListener('focusout',()=>win.setTimeout(()=>{if(pendingRefresh&&!root.contains(doc.activeElement)){pendingRefresh=false;refresh();}},0));
    function attach(){if(!link.isConnected)doc.head.append(link);if(!root.isConnected)doc.body.append(root);watchCommentExit(doc);}
    attach();render();
    return {root,render,refresh,attach,layout,setCollapsed,flushComments,updateAnalysis,updateLanguage(){if(tab==='settings')captureSettings?.();render();},clearSelection(){body.querySelector('.folio-selected')?.remove();},updateTranslations(){for(const update of translationViews.values())update();},filter:()=>filter,destroy(){settingsDraft=null;captureSettings=null;flushComments().catch(api.error);dragCleanup?.();win.removeEventListener('resize',onResize);win.removeEventListener('blur',finishComment);for(const d of pointerDocs){try{d.removeEventListener('pointerdown',finishComment,true);}catch{}}pointerDocs.clear();root.remove();link.remove();}};
  }
  return {mount};
})();
