/* Pure semantic model: shared by the reader integration and regression tests. */
var FolioCore = (() => {
  const defaults = [
    ['MOTV','Motivation','研究动机','#FFD400','研究背景、价值，以及为什么值得研究'],
    ['PROB','Problem','研究问题','#F19837','现有方法的具体不足与待解决挑战'],
    ['INSG','Insight','关键洞察','#FF6666','重要观察、规律与理论发现'],
    ['SOLN','Solution','解决方案','#2EA8E5','作者提出的架构、算法、机制和训练策略'],
    ['RSLT','Results','实验结果','#5FB236','实验验证、性能指标、消融与泛化结论'],
    ['LIMT','Limitation','研究局限','#A28AE5','方法限制、适用边界和实验不足']
  ].map(([id,name,label,color,definition]) => ({id,name,label,color,definition}));
  let language='zh-CN';
  const english = {
  "Folio 语义标注": "Folio semantic annotations",
  "收起为小窗": "Collapse",
  "关闭 Folio": "Close Folio",
  "调整窗口大小": "Resize panel",
  "展开": "Expand",
  "标注": "Annotations",
  "设置": "Settings",
  "关于 Folio": "About Folio",
  "项目主页": "Home",
  "问题反馈": "Feedback",
  "在 GitHub 上为 Folio 点 Star": "Star Folio on GitHub",
  "自定义标注": "Custom annotations",
  "返回": "Back",
  "已有标记用于关联原标注，保持不变": "Saved identifiers stay fixed to preserve existing annotation links",
  "2–10 位英文字母、数字或下划线，以字母开头": "2–10 letters, digits or underscores, starting with a letter",
  "标记": "Identifier",
  "标注名称": "Display name",
  "笔记标题": "Note heading",
  "选择颜色": "Choose color",
  "HEX 色号": "HEX color",
  "颜色": "Color",
  "分类含义": "Definition",
  "删除分类": "Delete category",
  "至少保留一个分类": "Keep at least one category",
  "保存后移除此分类；已有原文高亮和评论保留": "Remove this category on save; keep existing highlights and comments",
  "新增标注": "Add category",
  "自定义分类": "Custom category",
  "保存": "Save",
  "标注配置已保存": "Annotation settings saved",
  "人工标注": "Manual",
  "AI 自动": "AI automatic",
  "核心": "Core",
  "均衡": "Balanced",
  "完整": "Comprehensive",
  "只保留核心问题、主要贡献和决定性结论，标注上限约为全文句子的 6%": "Central problem, main contribution and decisive findings; up to about 6% of extracted sentences",
  "覆盖主要论证、关键方法与代表性证据，标注上限约为全文句子的 12%": "Main argument, key methods and representative evidence; up to about 12% of extracted sentences",
  "补充重要方法细节、消融、泛化及适用边界，标注上限约为全文句子的 22%": "Also include important details, ablations, generalization and boundaries; up to about 22% of extracted sentences",
  "分析中…": "Analyzing…",
  "分析论文": "Analyze paper",
  "取消分析": "Cancel analysis",
  "选中文本": "Selected text",
  "已移除 ": "Removed ",
  "恢复": "Restore",
  "分类": "Categories",
  " 已保存 ": " saved ",
  " 草稿": " drafts",
  "页边标签": "Margin labels",
  "草稿高亮": "Draft highlights",
  "开启后按高亮颜色显示分类；关闭后只显示明确选择的分类": "Map highlight colors to categories; when off, show only explicitly assigned categories",
  "颜色绑定": "Color binding",
  "导出译文": "Export translations",
  "全部译文": "All translations",
  "指定译文": "Selected translations",
  "译文导出范围": "Translation export scope",
  "仅导出已生成的译文": "Export only translations already generated",
  "全部来源": "All sources",
  "待审核": "To review",
  "人工": "Manual",
  "批量移除": "Bulk remove",
  "移除当前 PDF 的 Folio 标注及对应高亮；普通高亮保留，可恢复": "Remove Folio annotations and highlights in this PDF; keep ordinary highlights. Removal can be restored.",
  "移除 AI 标注": "Remove AI annotations",
  "移除人工标注": "Remove manual annotations",
  "移除全部标注": "Remove all annotations",
  "恢复上次移除": "Restore last removal",
  "暂无标注": "No annotations",
  "选择此草稿": "Select this draft",
  "AI 草稿": "AI draft",
  "AI 已确认": "AI accepted",
  "修改分类": "Change category",
  "接受": "Accept",
  "拒绝": "Reject",
  "移除标注": "Remove annotation",
  "翻译": "Translate",
  "翻译中…": "Translating…",
  "收起译文": "Hide translation",
  "显示译文": "Show translation",
  "重试翻译": "Retry translation",
  "正在翻译…": "Translating…",
  "添加评论…": "Add a comment…",
  "个人评论": "Personal comment",
  "保存选中草稿 ": "Save selected drafts ",
  "按分类": "By category",
  "按页码": "By page",
  "笔记分组": "Group notes",
  "仅导出有评论的标注": "Only annotations with comments",
  "没有可导出的带评论标注": "No annotations with comments to export",
  "导出笔记": "Export notes",
  "模型": "Model",
  "Ollama 本地": "Ollama local",
  "硅基流动": "SiliconFlow",
  "OpenAI 兼容接口": "OpenAI-compatible API",
  "模型服务": "Model service",
  "服务地址（兼容接口填至 /v1）": "Service URL (compatible APIs: end with /v1)",
  "模型名称": "Model name",
  "API Key（加密保存，所有 PDF 共用）": "API key (encrypted, shared across PDFs)",
  "允许向远程服务发送当前论文文本": "Allow sending the current paper text to a remote service",
  "保存模型设置": "Save model settings",
  "模型设置已保存": "Model settings saved",
  "测试连接": "Test connection",
  "清除已保存的 Key": "Clear saved key",
  "已清除保存的 API Key": "Saved API key cleared",
  "分类配置": "Category configuration",
  "分类配置 JSON": "Category configuration JSON",
  "应用分类": "Apply categories",
  "导出配置": "Export configuration",
  "恢复默认": "Restore defaults",
  "导入分类 JSON（导入后点击应用）": "Import category JSON (then click Apply)",
  "请输入有效的模型服务地址": "Enter a valid model service URL",
  "服务地址只能使用 HTTP(S)，不能含凭据、参数或片段": "Service URLs must use HTTP(S), without credentials, query parameters or fragments",
  "请先在模型设置中开启“允许向远程服务发送当前论文文本”": "Enable permission to send the current paper text in model settings first",
  "远程模型地址需要使用 HTTPS": "Remote model URLs must use HTTPS",
  "请填写模型名称": "Enter a model name",
  "无法读取已保存的 API Key，请解锁系统钥匙串后重试，或重新填写 Key。": "Cannot read the saved API key. Unlock the system key store or enter your key again.",
  "API Key 不能包含空格或换行": "API keys cannot contain spaces or line breaks",
  "API Key 保存失败，请解锁系统钥匙串后重试。": "Could not save the API key. Unlock the system key store and try again.",
  "请选择要移除的标注来源": "Choose an annotation source to remove",
  "请等待当前操作完成后再移除标注": "Wait for the current operation before removing annotations",
  "部分标注不可编辑，未移除任何标注": "Some annotations are read-only. Nothing was removed.",
  " 条标注及高亮": " annotations and highlights",
  " 和 ": " and ",
  " 条草稿": " drafts",
  "请等待当前操作完成后再恢复": "Wait for the current operation before restoring",
  "当前 PDF 不可编辑，未执行恢复": "This PDF is read-only. Nothing was restored.",
  "部分标注不可编辑，未执行恢复": "Some annotations are read-only. Nothing was restored.",
  "已恢复 ": "Restored ",
  " 条标注": " annotations",
  "请等待分析或标注操作完成后再修改分类": "Wait for analysis or annotation operations before changing categories",
  "正在取消；未完成的分析不会替换草稿。": "Canceling; unfinished analysis will not replace drafts.",
  "此批注不可编辑": "This annotation is read-only",
  "接口已响应，但未返回预期的 JSON，请检查模型配置": "The service responded without the expected JSON. Check the model settings.",
  "连接成功": "Connection successful",
  "Folio 语义阅读": "Folio semantic reading",
  "请先在 PDF 中选择文本": "Select text in the PDF first",
  "已保存 ": "Saved ",
  " 人工标注": " manual annotation",
  "当前文献库或 PDF 不可编辑": "This library or PDF is read-only",
  "分类不存在，请重新选择": "Category no longer exists. Choose another category.",
  " 条批注": " annotations",
  "，跳过 ": "; skipped ",
  " 条重复内容": " duplicates",
  "分析已取消": "Analysis canceled",
  "请先填写并保存硅基流动 API Key": "Enter and save your SiliconFlow API key first",
  "[已隐藏]": "[redacted]",
  "API Key 无效或已过期": "API key is invalid or expired",
  "该 Key 没有访问权限": "This key does not have access",
  "服务地址或模型不存在": "Service URL or model not found",
  "请求过于频繁或额度不足": "Rate limit or quota exceeded",
  "模型名称或请求参数不受支持": "Unsupported model name or request parameters",
  "模型服务暂时不可用": "Model service is temporarily unavailable",
  "请检查网络、代理和服务地址": "Check the network, proxy and service URL",
  "模型请求失败（": "Model request failed (",
  "连接错误": "connection error",
  "模型输出达到长度限制，未得到完整 JSON，请换用非思考模式或其他模型": "Output limit reached before JSON was complete. Use a non-thinking mode or another model.",
  "模型未返回正文，请检查模型是否支持非流式 JSON 输出": "The model returned no content. Check support for non-streaming JSON output.",
  "重新分析会在成功后替换当前未保存草稿。已保存的批注会保留。继续？": "A successful new analysis will replace unsaved drafts. Saved annotations will be kept. Continue?",
  "正在提取全文及字符坐标…": "Extracting text and character positions…",
  "PDF 尚未加载完成，请稍后重试": "The PDF is still loading. Try again shortly.",
  "PDF 尚未加载完成": "The PDF is still loading",
  "当前 Zotero 的字符坐标接口不兼容，仍可使用人工标注": "This Zotero version does not support the required character positions. Manual annotation is still available.",
  "提取原文 ": "Extracting text ",
  " 页": " pages",
  "没有可定位的文本。扫描版 PDF 需要先在外部完成 OCR。": "No locatable text was found. Run OCR on scanned PDFs first.",
  "筛选关键句 ": "Selecting key sentences ",
  " 组": " groups",
  "模型响应缺少 sentence_ids 数组": "Model response is missing the sentence_ids array",
  "语义分类 ": "Classifying passages ",
  "全局去重与筛选…": "Filtering and deduplicating across the paper…",
  "全局筛选响应缺少 sentence_ids": "Final selection is missing sentence_ids",
  "分析完成 ": "Analysis complete: ",
  " 条草稿，请审核后保存": " drafts. Review before saving.",
  "Folio 导出": "Folio export",
  "已导出 ": "Exported ",
  "阅读笔记-": "Reading notes-",
  "请先启用 Translate for Zotero。": "Enable Translate for Zotero first.",
  "这条标注没有可翻译的原文。": "This annotation has no text to translate.",
  "未收到译文，请检查翻译服务设置。": "No translation received. Check the translation service settings.",
  "分类缩写须为 2–10 位英文字母/数字，且不能重复": "Identifiers must be unique, 2–10 letters, digits or underscores, starting with a letter",
  "请为每个分类使用不同的 HEX 颜色": "Use a different HEX color for each category",
  "请填写分类名称和语义定义": "Enter a category name and definition",
  "模型返回的内容不是有效 JSON，请换用支持 JSON 的模型后重试": "The model did not return valid JSON. Try a model supporting JSON output.",
  "模型响应缺少 annotations 数组": "Model response is missing the annotations array",
  "界面语言": "Interface language",
  "语言": "Language",
  "研究动机": "Motivation",
  "研究问题": "Problem",
  "关键洞察": "Insight",
  "解决方案": "Solution",
  "实验结果": "Results",
  "研究局限": "Limitation",
  "研究背景、价值，以及为什么值得研究": "Background, value, and motivation for the research",
  "现有方法的具体不足与待解决挑战": "Specific gaps in existing methods and unresolved challenges",
  "重要观察、规律与理论发现": "Important observations, patterns, and theoretical findings",
  "作者提出的架构、算法、机制和训练策略": "Proposed architecture, algorithms, mechanisms, and training strategies",
  "实验验证、性能指标、消融与泛化结论": "Experimental evidence, metrics, ablations, and generalization findings",
  "方法限制、适用边界和实验不足": "Limitations, applicability boundaries, and experimental shortcomings"
};

  function setLanguage(value){language=value==='en-US'?'en-US':'zh-CN';return language;}
  function t(key){return language==='en-US'?(english[key]??key):key;}
  function categoryText(category,field){
    const original=defaults.find(c=>c.id===category.id);
    return original&&category[field]===original[field]?t(category[field]):category[field];
  }
  function categories(value) {
    if (!Array.isArray(value) || !value.length) throw Error(t('至少保留一个分类'));
    const ids = new Set(), colors = new Set();
    return value.map(c => {
      const id = String(c.id || '').trim().toUpperCase();
      const color = String(c.color || '').toUpperCase();
      if (!/^[A-Z][A-Z0-9_]{1,9}$/.test(id) || ids.has(id)) throw Error(t('分类缩写须为 2–10 位英文字母/数字，且不能重复'));
      if (!/^#[0-9A-F]{6}$/.test(color) || colors.has(color)) throw Error(t('请为每个分类使用不同的 HEX 颜色'));
      if (!c.name?.trim() || !c.definition?.trim()) throw Error(t('请填写分类名称和语义定义'));
      ids.add(id); colors.add(color);
      return {id, color, name:c.name.trim(), label:String(c.label || c.name).trim(), definition:c.definition.trim()};
    });
  }
  const norm = s => String(s || '').replace(/\s+/g,' ').trim();
  function fingerprint(a) {
    return JSON.stringify([a.position.pageIndex,norm(a.text),(a.position.rects || []).map(r => r.map(n => Math.round(n * 2) / 2))]);
  }
  function rects(chars) {
    const out = [];
    for (const c of chars) {
      if (!c.rect || c.ignorable) continue;
      const r = [Math.min(c.rect[0],c.rect[2]),Math.min(c.rect[1],c.rect[3]),Math.max(c.rect[0],c.rect[2]),Math.max(c.rect[1],c.rect[3])];
      const last = out[out.length - 1];
      if (last && Math.abs(last[1]-r[1]) < 2 && Math.abs(last[3]-r[3]) < 2 && r[0] - last[2] < 12 && r[0] >= last[0]-1) {
        last[2] = Math.max(last[2],r[2]); last[3] = Math.max(last[3],r[3]);
      } else out.push(r);
    }
    return out;
  }
  function sentences(pages) {
    // Zotero's character stream supplies reading order and actual glyph geometry.
    const stream = []; let text = '';
    for (let p=0;p<pages.length;p++) {
      const chars = pages[p].chars || [];
      for (let i=0;i<chars.length;i++) {
        const c = chars[i]; if(c.ignorable) continue;
        const str = c.c || c.u || '';
        for (const ch of str.split('')) { text += ch; stream.push({c,p,i}); }
        if(c.spaceAfter || c.lineBreakAfter || c.paragraphBreakAfter) { text += c.paragraphBreakAfter ? '\n' : ' '; stream.push(null); }
      }
      text += ' '; stream.push(null);
    }
    const segments = [...new Intl.Segmenter('en',{granularity:'sentence'}).segment(text)];
    const out = [];
    for (const s of segments) {
      const str = norm(s.segment); if(str.length < 20) continue;
      const refs = stream.slice(s.index,s.index+s.segment.length).filter(Boolean);
      if(!refs.length) continue;
      // A very long segment is usually headings or a malformed text stream.
      if(str.length > 3500) continue;
      const first = refs[0], last = refs[refs.length-1];
      if(last.p > first.p+1) continue;
      const position = {pageIndex:first.p,rects:rects([...new Set(refs.filter(r=>r.p===first.p).map(r=>r.c))])};
      if(last.p!==first.p) position.nextPageRects = rects([...new Set(refs.filter(r=>r.p===last.p).map(r=>r.c))]);
      if(!position.rects.length) continue;
      const top = Math.max(0,(pages[first.p].viewBox?.[3] || 792)-position.rects[0][3]);
      out.push({id:'S'+String(out.length+1).padStart(5,'0'), text:str, pageLabel:String(pages[first.p].label || first.p+1), position,
        sortIndex:[String(first.p).padStart(5,'0'),String(first.i).padStart(6,'0'),String(Math.floor(top)).padStart(5,'0')].join('|')});
    }
    return out;
  }
  function chunks(items, budget=14000) {
    const out=[]; let group=[], size=0;
    for(const s of items) {const n=s.text.length+40; if(size+n>budget && group.length) {out.push(group);group=[];size=0;} group.push(s);size+=n;}
    if(group.length) out.push(group); return out;
  }
  const densityProfiles = {
    core:{label:'核心',ratio:0.06,rule:'Keep only statements essential to reconstruct the central contribution: the specific research gap, the main novel idea or mechanism, the decisive finding, and a limitation only when it materially changes the conclusion. Omit general background, secondary methods, implementation details, routine experiments, and minor observations. Prefer one strong statement over several supporting statements.'},
    balanced:{label:'均衡',ratio:0.12,rule:'Cover the main argument: motivation and specific problem, key insights, major method components, representative evidence, and meaningful limitations where present. Include supporting statements only when needed to understand or assess a main claim. Omit routine implementation details, repetitive experiments, and minor observations.'},
    comprehensive:{label:'完整',ratio:0.22,rule:'Cover the main argument plus distinct supporting contributions: important method components, consequential implementation or training choices, informative ablations, quantitative comparisons, generalization findings, and explicit applicability boundaries. Retain a supporting detail only if it adds a new mechanism, evidence, condition, or caveat. Omit boilerplate, exhaustive experiment listings, and repeated claims. Comprehensive does not mean highlighting every sentence.'}
  };
  function densityProfile(value) {return densityProfiles[value] || densityProfiles.balanced;}
  function densityBudget(value,count,candidates=false) {
    const n=Math.max(0,Math.floor(Number(count)||0));
    return Math.min(n,Math.ceil(n*densityProfile(value).ratio*(candidates?3:1)));
  }
  function densityInstructions(value) {
    const p=densityProfile(value);
    return 'Annotation density: '+t(p.label)+'. '+p.rule+' Approximate upper bound: '+Math.round(p.ratio*100)+'% of supplied document sentences in the final annotations. This is a ceiling, not a quota: return fewer or none when evidence is weak. Do not invent missing categories or force equal category counts. Judge semantic importance, not keywords or section titles. Preserve distinct evidence across the paper while merging repeated claims.';
  }
  function limitAnnotations(items,limit) {
    // Only prune model-selected evidence; never manufacture annotations to fill a budget.
    const unique=[],seen=new Set();
    for(const a of items){const key=norm(a.text);if(!seen.has(key)){seen.add(key);unique.push(a);}}
    const cap=Math.max(0,Math.floor(limit));if(unique.length<=cap)return unique;
    const remaining=unique.map((a,i)=>({a,i})),chosen=[],categories=new Map(),pages=new Map();
    while(chosen.length<cap&&remaining.length){
      remaining.sort((x,y)=>{
        const score=x=>(categories.get(x.a.category)||0)*2+(pages.get(x.a.position?.pageIndex)||0);
        return score(x)-score(y)||(y.a.confidence??0)-(x.a.confidence??0)||x.i-y.i;
      });
      const x=remaining.shift();chosen.push(x);categories.set(x.a.category,(categories.get(x.a.category)||0)+1);pages.set(x.a.position?.pageIndex,(pages.get(x.a.position?.pageIndex)||0)+1);
    }
    return chosen.sort((a,b)=>a.i-b.i).map(x=>x.a);
  }
  function parseJSON(text) {
    const clean = String(text).trim().replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,'');
    try {return JSON.parse(clean);} catch {throw Error(t('模型返回的内容不是有效 JSON，请换用支持 JSON 的模型后重试'));}
  }
  function align(result, items, cats) {
    if(!Array.isArray(result?.annotations)) throw Error(t('模型响应缺少 annotations 数组'));
    const byID=new Map(items.map(s=>[s.id,s])), ids=new Set(cats.map(c=>c.id)), seen=new Set();
    return result.annotations.map(a=>{
      const s=byID.get(a.sentence_id);
      if(!s || !ids.has(a.category) || seen.has(s.id)) return null;
      seen.add(s.id);
      return {...s,annotationID:'draft-'+s.id,category:a.category,source:'AI',status:'Draft',selected:true,
        confidence:Number.isFinite(a.confidence)?Math.max(0,Math.min(1,a.confidence)):null,reason:String(a.reason||''),comment:''};
    }).filter(Boolean);
  }
  function labelColor(hex,alpha=0.6) {
    const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    return 'rgba('+rgb.join(',')+','+alpha+')';
  }
  function labelBorderColor(hex,category) {
    if(category!=='INSG')return labelColor(hex,0.8);
    const rgb=[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*0.45+142*0.55));
    return 'rgba('+rgb.join(',')+',0.6)';
  }
  function tags(category, source, reviewed=true) {
    return [{name:'semantic:'+category},{name:'semantic:managed:folio'},{name:'semantic:source:'+source},...(reviewed?[{name:'semantic:reviewed:true'}]:[])];
  }
  function markdown(title, annotations, cats, translations=new Map(), options={}) {
    const out=['# '+title,''];
    const names=new Map(cats.map(c=>[c.id,c.name]));
    const pageOf=a=>Number.isInteger(a.position?.pageIndex)?a.position.pageIndex:null;
    const pageText=a=>'p'+(a.pageLabel || (pageOf(a)===null?'?':pageOf(a)+1));
    const byPage=options.groupBy==='page';
    const groups=new Map(byPage?[]:cats.map(c=>[c.id,[]]));
    const rows=annotations.filter(a=>names.has(a.category)&&(!options.commentsOnly||a.comment?.trim()));
    if(byPage)rows.sort((a,b)=>(pageOf(a)??Infinity)-(pageOf(b)??Infinity)
      || String(a.sortIndex||'').localeCompare(String(b.sortIndex||'')));
    for(const a of rows){
      const key=byPage?(pageOf(a)??pageText(a)):a.category;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(a);
    }
    for(const [key,group] of groups){
      if(!group.length)continue;
      out.push('## '+(byPage?pageText(group[0]):names.get(key)),'');
      for(const a of group){
        const page=pageOf(a),label=pageText(a);
        const target=options.pdfURL&&a.annotationID
          ? options.pdfURL+'?'+(page!==null&&page>=0?'page='+(page+1)+'&':'')+'annotation='+encodeURIComponent(a.annotationID)
          : null;
        const ref=target?'['+label.replace(/[\\[\]]/g,'\\$&')+']('+target+')':label;
        if(byPage)out.push('**'+names.get(a.category)+'**','');
        out.push('> '+norm(a.text)+' \u2014\u2014'+ref,'');
        if(translations.get(a.annotationID))out.push(translations.get(a.annotationID),'');
        if(a.comment?.trim())out.push(a.comment,'');
      }
    }
    return out.join('\n');
  }
  return {defaults,setLanguage,t,categoryText,categories,norm,fingerprint,rects,sentences,chunks,densityProfile,densityBudget,densityInstructions,limitAnnotations,parseJSON,align,labelColor,labelBorderColor,tags,markdown};
})();
if(typeof module !== 'undefined') module.exports = FolioCore;
