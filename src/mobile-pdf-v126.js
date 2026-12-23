import {getDocument,GlobalWorkerOptions} from 'pdfjs-dist';
import pdfWorker233 from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {makeRoster233} from './roster-v233.js';
import {preparePdfBorder201} from './pdf-border-v201';
import {formalMarkup201} from './formal-header-v201';
import {decorateWhiteboard198} from './whiteboard-v198';
import {startEditor148} from './mobile-editor-v148.js';
import {applyBorder147} from './page-borders-v147';
import './page-borders-v147.css';
import {teacherKeyPages145} from './teacher-key-v145';
import {headerTopV129} from './header-space-v129';
// Isolated read-only renderer: same A4 styles and rendering helpers as the Central.
import './style.css';
import './professional-v45.css';
import './workspace-v84.css';
import './notes-v53.css';
import html2canvas from 'html2canvas';
import {jsPDF} from 'jspdf';
import defaultSchoolLogo from './logo-ione-v3.png?inline';
import {ordinal,pageNumberOptions,refreshListCounters,materializeLists} from './editor-v31';
import {labelLevel119,numberV72,codeSerialV91,unpackVersionsV72,activateV72} from './versions-v72';
import {decorateQuestionPageV58,splitPreviewV58} from './question-links-v58';
import {markEmptyNumbersV602,repairTextTopV643,overflowContentV602} from './page-flow-v602';
import {decorateLegacyV69} from './visual-v69';
import {normalizeSheetV62,sheetQuestionsV62,fillCutSheetV641,refreshSheetDocumentV62} from './answer-sheet-v62';
import {questionMarkup,expandQuestions,defaultPointsV77} from './question-bank';
import {pointLabelV75} from './points-v75';
import {manualKeyPages} from './manual-key-rich';
import {protectPrintV71} from './print-safety-v71';
const safeImage=v=>typeof v==='string'&&/^data:image\/(?:png|jpe?g|gif|webp|bmp|avif|x-icon|svg\+xml);base64,/i.test(v)?v:'';
function normalizeBorder(raw) { if (!raw || typeof raw !== "object")
    return undefined; const b = raw; return { width: Math.max(.25, Math.min(6, Number(b.width) || 1)), style: ["solid", "double", "dashed", "dotted"].includes(String(b.style)) ? b.style : "solid", color: /^#[0-9a-f]{6}$/i.test(String(b.color)) ? b.color : "#222222", gap: Math.max(0, Math.min(8, Number.isFinite(Number(b.gap)) ? Number(b.gap) : 2)) }; }
const escapeHtml = (value) => value.replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char] || char));
const pageDims = (orientation) => orientation === 'landscape' ? { width: 297, height: 210 } : { width: 210, height: 297 };
const profileLabels = (source) => source.component === 'english'
    ? { teacher: 'Teacher:', subject: 'Subject:', grade: 'Grade/Class:', student: 'Student:' }
    : { teacher: 'Professor(a):', subject: 'Componente:', grade: 'Turma:', student: 'Aluno(a):' };
function textboxBorderV643(obj) { const mode = obj.textboxBorderV643; const custom = obj.textboxBorderV645; if (mode === 'none')
    return '0px solid transparent'; if (custom && /^#[0-9a-f]{6}$/i.test(custom.color) && Number.isFinite(custom.width))
    return Math.max(.25, Math.min(6, custom.width)) + 'pt solid ' + custom.color; return mode === 'white' ? '1px solid #ffffff' : mode === 'black' || obj.border ? '1px solid #111827' : '1px solid transparent'; }
const headerStyleProps = ['font-family', 'font-size', 'font-weight', 'font-style', 'text-decoration', 'color', 'text-align', 'line-height', 'margin-top', 'margin-bottom', 'text-indent'];
function safeHeaderStyle(raw) { if (typeof raw !== 'string')
    return ''; const test = document.createElement('div'); test.style.cssText = raw; const out = document.createElement('div'); for (const prop of headerStyleProps) {
    const value = test.style.getPropertyValue(prop);
    if (value && !/[<>]|url\s*\(|expression\s*\(|var\s*\(/i.test(value))
        out.style.setProperty(prop, value);
} return out.style.cssText; }
function headerStyleAttr(key, source) { return escapeHtml(safeHeaderStyle(source.headerStyles?.[key])); }
const headerIconV59 = (name) => {
    const paths = { level: '<path d="M4 20v-5h4v5M10 20V9h4v11M16 20V4h4v16M2 20h20"/>', teacher: '<path d="M2 8l10-5 10 5-10 5L2 8z"/><path d="M6 10v6c4 3 8 3 12 0v-6M22 8v7"/>', subject: '<path d="M12 5v15M12 6C8 3 4 4 2 5v14c4-2 7-1 10 1 3-2 6-3 10-1V5c-2-1-6-2-10 1z"/>', grade: '<path d="M2 7l10-5 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>', date: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 10h18M7 14h2m4 0h2m-8 3h2m4 0h2"/>', student: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2z"/>' };
    return `<span class="v59-header-icon" aria-hidden="true" contenteditable="false"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0d4d7c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg></span>`;
};
function teacherNameV88(name) { return /^Adeilson\s+(?:Marks|Marques)(?:\s*\(Mr\.?\s*(?:Marks|Marcos)\))?$/i.test(name.trim()) ? 'Adeilson Marques' : name; }
const headerHtml = (source) => {
    if(typeof source.formalHeaderV201==='string')return formalMarkup201(source.formalHeaderV201);
    if (source.blankDocumentV66)
        return '';
    const labels = profileLabels(source), dateLabel = source.component === 'english' ? 'Date:' : 'Data:';
    const field = (key) => `<span class="editable-header v59-field" data-header="${key}" contenteditable="true">${escapeHtml(key === 'teacher' ? teacherNameV88(source[key]) : source[key])}</span>`;
    return `<div class="school-head mks-head-v59">${hasVersionCodeV75(source) ? `<div class="v118-book-code" contenteditable="false">Código da prova: <strong>${discreetCodeV75(source).padStart(4, '0')}</strong></div>` : ''}<div class="v59-logo-line"><span></span>${source.logoDataUrl===''?'':`<img class="logo" src="${source.logoDataUrl || defaultSchoolLogo}" alt="Logo da escola">`}<span></span></div><div class="school-name editable-header" data-header="school" style="${headerStyleAttr('school', source)}" contenteditable="true">${escapeHtml(source.school)}</div><div class="v59-title-line"><span></span><div class="header-title editable-header" data-header="title" style="${headerStyleAttr('title', source)}" contenteditable="true">${escapeHtml(source.title)}</div><span></span></div></div>
 <div class="meta mks-meta-v59${labelLevel119(source) ? ' v119-has-level' : ''}${source.showScoreV86 && source.totalPointsV86 !== undefined ? ' v86-score-meta' : ''}"><div class="teacher-row">${headerIconV59('teacher')}<strong>${labels.teacher}</strong>${field('teacher')}</div>${source.grade.trim() ? `<div class="grade-row">${headerIconV59('grade')}<strong>${labels.grade}</strong>${field('grade')}</div>` : ''}${!source.noComponentV67 ? `<div class="subject-row">${headerIconV59('subject')}<strong>${labels.subject}</strong>${field('subject')}</div>` : ''}<div class="date-row">${headerIconV59('date')}<strong>${dateLabel}</strong><span class="v59-date-fields" aria-label="Dia, mês e ano"><span class="v59-date-day"></span><span>/</span><span class="v59-date-month"></span><span>/</span><span class="v59-date-year"></span></span></div>${source.showScoreV86 && source.totalPointsV86 !== undefined ? `<div class="v86-value-row"><strong>Valor da atividade</strong><span>${escapeHtml(source.totalPointsV86.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 }))} pts</span></div><div class="v86-grade-row"><strong>Nota obtida</strong><span class="v86-grade-line"></span></div>` : ''}<div class="student-row">${headerIconV59('student')}<strong>${labels.student}</strong><span class="student-line"></span></div>${labelLevel119(source) ? `<div class="level-row v119-level-row" contenteditable="false">${headerIconV59('level')}<strong>Nível:</strong><span>${labelLevel119(source)}</span></div>` : ''}</div>`;
};
function discreetCodeV75(source, n = numberV72(source)) { n = codeSerialV91(source, n); let h = 0; for (const c of source.id)
    h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return String(100 + ((h % 900 + 137 * (n - 1)) % 900) + 900 * Math.floor((n - 1) / 900)); }
function hasVersionCodeV75(source) { return !source.blankDocumentV66 && !!(source.versionNumberV72 || source.versionArchiveV72?.length || source.scannerCatalogV682?.rows?.length || Object.keys(source.questionLinks || {}).length); }
function originalBookHeader118(source) { return hasVersionCodeV75(source) ? `<div class="v118-original-book" contenteditable="false">${labelLevel119(source) ? `<span>${headerIconV59('level')} Nível: ${labelLevel119(source)}</span>` : ''}<span>Código da prova: <strong>${discreetCodeV75(source).padStart(4, '0')}</strong></span></div>` : ''; }
function codeMarkupV75(source, index) { return ''; }
function footerPosition194(source,index,align){const margin=Math.max(0,Number(source.margins.bottom)||0),restored=source.pages[index]?.defaultBorderV194===true,model=restored?undefined:source.borderModelV147,custom=model?undefined:normalizeBorder(source.pages[index]?.border),band=Math.max(0,Math.min(10,margin-4));let desired=5;if(model&&model!=='none'){if(['waves','ocean','sapphire','royal','emerald','nature'].includes(model)||model.endsWith('-wave196')||(['modern','elegant','graphite','tech'].includes(model)||model.endsWith('-corner196'))&&align!=='center')desired=4.2+band;else desired=model==='classic'||model.endsWith('-double196')?6:5.5;}else if(restored||!model&&source.pageDesignV57!=='plain'&&(!source.originalLayout&&!source.blankDocumentV66||source.pageDesignV57==='premium'))desired=align==='right'?12:6;if(custom)desired=Math.max(desired,Math.max(5,margin-custom.gap)+custom.width*25.4/144+1);const bottom=Math.min(desired,Math.max(1,margin-4.5));return {bottom:Math.round(bottom*100)/100,backing:bottom+0.01<desired};}
function numberMarkup(source, index) { if (!source.showPageNumbers || source.originalLayout && !source.pageNumberOptions) {
    return codeMarkupV75(source, index) ? `<div class="page-number v75-fallback-number" style="bottom:5mm;right:${source.margins.right}mm;left:auto">${index + 1}${codeMarkupV75(source, index)}</div>` : '';
} const o = pageNumberOptions(source.pageNumberOptions); if (o.position !== 'bottom' && codeMarkupV75(source, index))
    return `<div class="page-number v75-fallback-number" style="bottom:5mm;right:${source.margins.right}mm;left:auto">${ordinal(o.start + index, o.format)}${codeMarkupV75(source, index)}</div>`; if (o.position === 'current')
    return codeMarkupV75(source, index) ? `<div class="page-number v75-fallback-number" style="bottom:5mm;right:${source.margins.right}mm;left:auto">${ordinal(o.start + index, o.format)}${codeMarkupV75(source, index)}</div>` : ''; const left = o.position === 'margin' ? (o.align === 'left' ? Math.max(1, source.margins.left / 3) + 'mm' : 'auto') : o.align === 'left' ? source.margins.left + 'mm' : o.align === 'right' ? 'auto' : '50%'; const right = o.position === 'margin' ? (o.align === 'left' ? 'auto' : Math.max(1, source.margins.right / 3) + 'mm') : o.align === 'right' ? source.margins.right + 'mm' : 'auto'; const pos = o.position === 'top' ? 'top:3mm;bottom:auto' : o.position === 'margin' ? 'top:50%;bottom:auto' : `bottom:${footerPosition194(source,index,o.align).bottom}mm`; return `<div class="page-number${o.position==='bottom'?' mks192-safe-footer':''}${o.position==='bottom'&&footerPosition194(source,index,o.align).backing?' mks192-footer-backing':''}" style="${pos};left:${left};right:${right};transform:${o.align === 'center' && o.position !== 'margin' ? 'translateX(-50%)' : 'none'}">${ordinal(o.start + index, o.format)}${codeMarkupV75(source, index)}</div>`; }
function updateInlineNumbers(page, source, index) { refreshListCounters(page); const o = pageNumberOptions(source.pageNumberOptions); page.querySelectorAll('[data-mks-page-number]').forEach(n => { n.contentEditable = 'false'; n.textContent = source.showPageNumbers && o.position === 'current' ? ordinal(o.start + index, o.format) : ''; }); }
function applyPageDesignV57(page, source, restored=false) {
    applyBorder147(page,restored?{...source,borderModelV147:undefined}:source);
    if (!restored&&(source.pageDesignV57 === 'plain' || (source.originalLayout || source.blankDocumentV66) && source.pageDesignV57 !== 'premium')) return;
    if(!restored){page.classList.add('mks-premium-v57');page.classList.toggle('mks-life-green-v128',source.component==='life-project'&&!source.noComponentV67);}
    page.querySelector(':scope > .mks-page-decor-v57')?.remove();
    const decor = document.createElement('div');
    decor.className = 'mks-page-decor-v57'+(restored&&source.component==='life-project'&&!source.noComponentV67?' mks194-green-border':'');
    decor.setAttribute('aria-hidden', 'true');
    decor.contentEditable = 'false';
    const top = Math.max(0, Math.min(3, source.margins.top - 3.5)), left = Math.max(0, Math.min(.85, source.margins.left - 4)), right = Math.max(0, Math.min(7, source.margins.right - 4)), bottom = Math.max(0, Math.min(1.2, source.margins.bottom - 4));
    decor.style.setProperty('--v57-top', top + 'mm');
    decor.style.setProperty('--v57-left', left + 'mm');
    decor.style.setProperty('--v58-right', right + 'mm');
    decor.style.setProperty('--v57-bottom', bottom + 'mm');
    decor.innerHTML = '<i class="v57-top"></i><i class="v57-side"></i><i class="v58-binding"></i><i class="v57-foot"></i><i class="v57-corner"></i><i class="v58-tail"></i>';
    page.prepend(decor);
}
function renderCutSheetV641(mount, source) {
    const config = normalizeSheetV62(source.answerSheetV62);
    const old = mount.querySelector(':scope > .mks-cut-page-v641');
    if (config?.position !== 'cut') {
        old?.remove();
        return;
    }
    const roots = source.pages.map(p => { const root = document.createElement('div'); root.innerHTML = p.html; return root; });
    const questions = sheetQuestionsV62(config, roots, source.questionLinks);
    if (!questions.length) {
        old?.remove();
        return;
    }
    const stamp = JSON.stringify([questions, source.pages.length, source.pageDesignV57, source.borderModelV147, source.showPageNumbers, source.pageNumberOptions]);
    if (old?.dataset.cutStamp === stamp)
        return;
    old?.remove();
    const page = document.createElement('section');
    page.className = 'page portrait mks-cut-page-v641';
    page.dataset.cutStamp = stamp;
    const margins = { top: 12, right: 12, bottom: 12, left: 12 };
    for (const [k, v] of Object.entries(margins))
        page.style.setProperty('--page-margin-' + k, v + 'mm');
    page.style.setProperty('--page-width', '210mm');
    page.style.setProperty('--page-height', '297mm');
    const model = { ...source, originalLayout: false, margins };
    page.innerHTML = '<div class="mks-cut-flow-v641 editor cols-1" contenteditable="false"></div>' + numberMarkup(model, source.pages.length);
    applyPageDesignV57(page, model);
    mount.append(page);
    const host = page.querySelector('.mks-cut-flow-v641');
    const count = fillCutSheetV641(host, questions);
    page.dataset.cutCopies = String(count);
    if (!count) {
        const warning = document.createElement('p');
        warning.className = 'mks-cut-warning-v641';
        warning.textContent = 'O gabarito completo não cabe em uma folha A4. Selecione menos questões ou use o gabarito no início/final da prova.';
        host.append(warning);
        page.classList.add('v52-overflow');
    }
}
function fitPageV52(pageEl, allowTopRepair = true) {
    const ed = pageEl.querySelector('.editor');
    if (!ed || pageEl.classList.contains('mks-cut-page-v641'))
        return;
    const sheet = pageEl.getBoundingClientRect(), rect = ed.getBoundingClientRect();
    if (!sheet.height || !pageEl.offsetHeight || !rect.width)
        return;
    const scale = sheet.height / pageEl.offsetHeight;
    const margin = parseFloat(getComputedStyle(pageEl).getPropertyValue('--page-margin-bottom'));
    const bottomMm = Number.isFinite(margin) ? margin : 17;
    const bottom = sheet.bottom - bottomMm * 96 / 25.4 * scale;
    const available = Math.max(1, Math.floor((bottom - rect.top) / scale) - 2);
    ed.style.height = available + 'px';
    ed.style.maxHeight = available + 'px';
    ed.style.minHeight = '0';
    ed.style.overflow = CSS.supports('overflow', 'clip') ? 'clip' : 'hidden';
    ed.scrollTop = 0;
    ed.scrollLeft = 0;
    if (allowTopRepair)
        repairTextTopV643(ed);
}
function stabilizeAnswerLines(root) { for (const fill of root.querySelectorAll('.mks-response-fill'))
    fill.contentEditable = 'false'; for (const row of root.querySelectorAll('.ped-answer-lines')) {
    row.style.display = 'block';
    for (const line of row.querySelectorAll('.ped-answer-line')) {
        line.style.display = 'block';
        line.style.height = line.style.height || '6mm';
        line.style.minHeight = '6mm';
        line.style.borderBottom = line.style.borderBottom || '1px solid #333';
        if (!line.innerHTML.trim())
            line.innerHTML = '&nbsp;';
    }
} }
function renderSavedPagesV66(mount, source) {
    const seenV58 = new Set();
    source.pages.forEach((p, index) => {
        const dims = pageDims(p.orientation);
        const page = document.createElement('section');
        page.className = `page ${p.orientation}`;
        page.dataset.pageId = String(p.id);
        page.style.setProperty('--page-width', `${dims.width}mm`);
        page.style.setProperty('--page-height', `${dims.height}mm`);
        page.style.setProperty('--page-margin-top', `${headerTopV129(source,p.id,index,!!normalizeBorder(p.border))}mm`);
        page.style.setProperty('--page-margin-right', `${source.margins.right}mm`);
        page.style.setProperty('--page-margin-bottom', `${source.margins.bottom}mm`);
        page.style.setProperty('--page-margin-left', `${source.margins.left}mm`);
        const isFirst = index === 0;
        const isLast = index === source.pages.length - 1;
        page.innerHTML = `<div class="page-flow">${isFirst ? (typeof source.formalHeaderV201==='string' ? headerHtml(source) : source.originalLayout ? originalBookHeader118(source) : headerHtml(source)) : ''}<div class="editor cols-${p.columns}${source.defaultFontV68 ? ' mks-v68-document' : ''}${source.legacyDesignV682 ? ' mks-v682-legacy' : ''}" data-editor-page="${escapeHtml(String(p.id))}" contenteditable="true" spellcheck="true">${p.html}</div></div><div class="floating-layer"></div>${numberMarkup(source, index)}${isLast && !source.originalLayout && source.showPersonalLogo && source.personalLogoDataUrl ? `<img class="personal-logo" src="${source.personalLogoDataUrl}" alt="Logo do professor">` : ''}`;
        applyPageDesignV57(page, source,p.defaultBorderV194===true&&!normalizeBorder(p.border));
        if (!source.originalLayout) {
            const e = page.querySelector('.editor');
            decorateQuestionPageV58(e, source.questionLinks, seenV58);
            markEmptyNumbersV602(e);
            decorateLegacyV69(e);
        }
        const border = normalizeBorder(p.border);
        if (border) {
            const frame = document.createElement('div');
            frame.className = 'page-print-border';
            frame.setAttribute('aria-hidden', 'true');
            frame.style.border = `${border.width}pt ${border.style} ${border.color}`;
            for (const side of ['top', 'right', 'bottom', 'left']) {
                frame.style[side] = `${Math.max(5, source.margins[side] - border.gap)}mm`;
            }
            page.appendChild(frame);
        }
        decorateWhiteboard198(page,source,index);
        updateInlineNumbers(page, source, index);
        page.querySelectorAll('[contenteditable]').forEach(x => x.removeAttribute('contenteditable'));
        mount.append(page);
    });
}
function backupHtml(html) { const doc = new DOMParser().parseFromString(html, 'text/html'); const allowed = new Set('P DIV SPAN BR STRONG B EM I U S STRIKE OL UL LI H1 H2 H3 H4 H5 H6 BLOCKQUOTE TABLE TBODY THEAD TFOOT TR TD TH COL COLGROUP IMG HR FONT SUP SUB A PRE CODE'.split(' ')); for (const el of [...doc.body.querySelectorAll('*')]) {
    if (!allowed.has(el.tagName)) {
        if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'LINK', 'META', 'FORM'].includes(el.tagName))
            el.remove();
        else
            el.replaceWith(...el.childNodes);
        continue;
    }
    for (const attr of [...el.attributes]) {
        const name = attr.name.toLowerCase();
        if (name === 'contenteditable' && el.classList.contains('v75-question-points') && attr.value === 'false')
            continue;
        if (!['class', 'style', 'colspan', 'rowspan', 'span', 'start', 'type', 'width', 'height', 'face', 'size', 'color', 'align', 'alt', 'src', 'href', 'data-original-src', 'data-q-link', 'data-q-display116', 'data-q-level121', 'data-mks-bank-v58', 'data-mks-key-v57', 'data-mks-language-v68', 'data-mks-subids-v682', 'data-mks-number', 'data-mks-suffix', 'data-mks-prefix', 'data-mks-bullet', 'data-mks-page-number'].includes(name) || name === 'style' && /url\s*\(|expression\s*\(|@import/i.test(attr.value) || name === 'href' && !/^https?:\/\//i.test(attr.value) || (name === 'src' || name === 'data-original-src') && !safeImage(attr.value) && !/^https:\/\//i.test(attr.value))
            el.removeAttribute(attr.name);
    }
    if (el.tagName === 'IMG' && !el.hasAttribute('src'))
        el.remove();
} return doc.body.innerHTML; }
function cleanHtml(raw){const h=backupHtml(String(raw||''));const doc=new DOMParser().parseFromString(h,'text/html');for(const n of doc.querySelectorAll('img')){if(!safeImage(n.getAttribute('src')))throw Error('Imagem externa não disponível no PDF móvel. Abra a atividade na Central.');n.removeAttribute('data-original-src');}for(const n of doc.querySelectorAll('[href]'))n.removeAttribute('href');for(const n of doc.querySelectorAll('[data-mks-key-v57]'))n.removeAttribute('data-mks-key-v57');return doc.body.innerHTML;}
function renderFloatingObjects(page,id,source){const layer=page.querySelector('.floating-layer');layer.replaceChildren();page.querySelector('.mks-behind-layer')?.remove();const behind=document.createElement('div');behind.className='mks-behind-layer';page.prepend(behind);const dims=pageDims(source.pages.find(p=>p.id===id).orientation);for(const obj of (source.objects||[]).filter(o=>o.pageId===id).sort((a,b)=>a.z-b.z)){const item=document.createElement('div');item.className='floating-object '+(obj.type==='image'?'image':'textbox');for(const [k,v] of Object.entries({left:obj.x,top:obj.y,width:obj.width,height:obj.height}))item.style[k]=(Number(v)||0)+'mm';item.style.zIndex=String(Number(obj.z)||0);if(obj.anchorId&&['inline','square','tight','topbottom','through'].includes(obj.wrapMode)){const anchor=page.querySelector('.image-space-'+CSS.escape(obj.anchorId));if(anchor){const r=anchor.getBoundingClientRect(),p=page.getBoundingClientRect();if(p.width){item.style.left=(r.left-p.left)*dims.width/p.width+'mm';item.style.top=(r.top-p.top)*dims.width/p.width+'mm';}}}if(obj.type==='image'){const src=safeImage(obj.src);if(!src)throw Error('Imagem da atividade não disponível localmente. Abra na Central.');const img=document.createElement('img');img.src=src;item.append(img);if(obj.frame){const f=obj.frame;item.style.border=`${Math.max(0,Math.min(12,Number(f.width)||0))}pt ${['solid','dashed','dotted','double'].includes(f.style)?f.style:'solid'} ${/^#[0-9a-f]{6}$/i.test(f.color)?f.color:'#222222'}`;if(f.shadow)item.style.boxShadow='2mm 2mm 3mm #0005';}}else{const t=document.createElement('div');t.className='textbox-content';t.innerHTML=cleanHtml(obj.html);t.style.border=textboxBorderV643(obj);item.append(t);}(obj.wrapMode==='behind'?behind:layer).append(item);}}
async function imagesReady(root){await Promise.all([...root.querySelectorAll('img')].map(i=>i.decode().catch(()=>{throw Error('Não foi possível carregar uma imagem do documento.');})));if(document.fonts)await document.fonts.ready;}
const host=document.getElementById('paper126');document.body.style.cssText='margin:0;background:#fff;color:#111;min-width:1200px';host.style.cssText='display:block;width:max-content;max-width:none;overflow:visible;padding:0;margin:0';
function normalizeActivity126(a){a=unpackVersionsV72(a);return a;}
async function activityPages(data,version){let source=normalizeActivity126(data);if(Number(version)!==numberV72(source))source=activateV72(source,Number(version));source=structuredClone(source);source.margins={top:16,right:16,bottom:18,left:16,...source.margins};for(const k of Object.keys(source.margins))source.margins[k]=Math.max(0,Math.min(70,Number(source.margins[k])||0));source.pages=source.pages.map(p=>({...p,html:cleanHtml(p.html),orientation:p.orientation==='landscape'?'landscape':'portrait',columns:[1,2,3].includes(p.columns)?p.columns:1}));source.objects=source.objects||[];for(const k of ['school','teacher','subject','grade','title'])source[k]=String(source[k]||'');source.logoDataUrl=source.logoDataUrl===''?'':safeImage(source.logoDataUrl)||defaultSchoolLogo;source.personalLogoDataUrl=safeImage(source.personalLogoDataUrl);refreshSheetDocumentV62(source);renderSavedPagesV66(host,source);await imagesReady(host);for(let i=0;i<2;i++){for(const page of host.querySelectorAll('.page')){const ed=page.querySelector('.editor');fitPageV52(page,!source.originalLayout);stabilizeAnswerLines(ed);renderFloatingObjects(page,page.dataset.pageId,source);}await imagesReady(host);}renderCutSheetV641(host,source);await imagesReady(host);if(host.querySelector('.mks-cut-page-v641[data-cut-copies="0"]'))throw Error('Cartão para recorte não cabe em A4. Revise na Central.');const warnings=[];for(const page of host.querySelectorAll('.page')){const ed=page.querySelector('.editor');if(ed&&!page.classList.contains('mks-cut-page-v641')&&overflowContentV602(ed))warnings.push([...host.querySelectorAll('.page')].indexOf(page)+1);}return warnings.length?'Atenção: a atividade possui conteúdo fora dos limites A4 nas páginas '+warnings.join(', ')+'. Confira o PDF antes de imprimir.':'';}
function createQuestionPage(landscape=false,header=null){const page=document.createElement('section');page.className='page '+(landscape?'landscape':'portrait');for(const [k,v] of Object.entries({top:16,right:16,bottom:18,left:16}))page.style.setProperty('--page-margin-'+k,v+'mm');page.style.setProperty('--page-width',(landscape?297:210)+'mm');page.style.setProperty('--page-height',(landscape?210:297)+'mm');page.innerHTML='<div class="page-flow">'+(header?headerHtml(header):'')+'<div class="editor cols-1 mks-v68-document"></div></div><div class="page-number">'+(host.children.length+1)+'</div>';host.append(page);const ed=page.querySelector('.editor');fitPageV52(page,false);return ed;}
async function questionPages(q){const div=document.createElement('div');div.innerHTML=questionMarkup([q],1,true,true,cleanHtml);const pending=[...div.children];let ed=createQuestionPage();while(pending.length){const part=pending.shift();ed.append(part);await imagesReady(ed);if(!overflowContentV602(ed))continue;part.remove();const fits=head=>{ed.append(head);const ok=!overflowContentV602(ed);head.remove();return ok;};const pieces=splitPreviewV58(part,fits);if(pieces){ed.append(pieces.part);ed=createQuestionPage();pending.unshift(pieces.rest);continue;}if(ed.children.length){ed=createQuestionPage();pending.unshift(part);continue;}throw Error('Uma questão excede a área de uma folha A4. Abra na Central para ajustar a paginação.');}return '';}
// V138: render actual local activity PDFs, using the same question markup and A4 pagination.
async function draftPages138(a){
 if(!Array.isArray(a.questions)||!a.questions.length)throw Error('Selecione pelo menos uma questão.');
 const source={id:String(a.id||'draft'),component:a.component==='life-project'?'life-project':'english',school:String(a.profile?.school||'Escola Estadual Ione Silveira Mendes'),teacher:String(a.profile?.teacher||'Adeilson Marks'),title:String(a.title||'Atividade sem título'),grade:String(a.grade||''),subject:a.component==='life-project'?'Projeto de Vida':'Língua Inglesa',logoDataUrl:safeImage(a.profile?.logoDataUrl)||defaultSchoolLogo,questionLinks:{}};
 const root=document.createElement('div');root.innerHTML=questionMarkup(a.questions,1,true,true,cleanHtml);const expanded=expandQuestions(a.questions);[...root.children].forEach((block,i)=>{const q=expanded[i],marker=block.querySelector('.v75-question-points');if(q&&marker){const n=q.pointsV68??defaultPointsV77(q);marker.textContent=pointLabelV75(n);}});
 const pending=[...root.children];let ed=createQuestionPage(false,source);await imagesReady(ed.closest('.page'));fitPageV52(ed.closest('.page'),false);let guard=0;
 while(pending.length){if(++guard>5000||host.children.length>500)throw Error('Atividade muito extensa. Divida a montagem.');const part=pending.shift();ed.append(part);await imagesReady(ed);stabilizeAnswerLines(ed);if(!overflowContentV602(ed))continue;part.remove();const fits=head=>{ed.append(head);const ok=!overflowContentV602(ed);head.remove();return ok;};const pieces=splitPreviewV58(part,fits);if(pieces){ed.append(pieces.part);ed=createQuestionPage();pending.unshift(pieces.rest);continue;}if(ed.children.length||host.children.length===1){ed=createQuestionPage();pending.unshift(part);continue;}throw Error('Uma questão não cabe em A4 sem cortes. Ajuste na Central.');}
 return 'Prévia da produção local em A4. O cabeçalho personalizado da Central pode mudar após a importação.';
}
// Weekly schedule rendered as one complete landscape A4 page, not a clipped mobile iframe.
// Notes from the Central use the same 180 x 267 mm content area as makeNotePdfV53.
async function notesPDF128(data){
 if(typeof data?.html!=='string')throw Error('Conteúdo da anotação indisponível.');
 const title=String(data.title||'Anotação'),html=data.html;

 const root=document.createElement('div');root.className='v53-note-export v53-note-content';
 const head=document.createElement('h1');head.textContent=title;head.className='v65-note-heading';
 const body=document.createElement('div');body.innerHTML=cleanHtml(html);root.append(head,body);document.body.append(root);
 try{
  await document.fonts.ready;
  await Promise.all(Array.from(root.querySelectorAll('img')).map(async img=>{if(!img.complete){await Promise.race([img.decode().catch(()=>{}),new Promise(resolve=>window.setTimeout(resolve,5000))]);}if(!img.complete||!img.naturalWidth)throw Error('Uma imagem não pôde ser carregada. Revise a anotação antes de exportar.');}));
  const rect=root.getBoundingClientRect(),width=Math.ceil(rect.width),height=Math.ceil(Math.max(rect.height,root.scrollHeight));const pxPerMm=width/180;const limit=Math.floor(267*pxPerMm);
  if(root.scrollWidth>width+3)throw Error('Há conteúdo mais largo que a folha A4. Reduza a largura da tabela ou imagem.');
  const occupied=[];const add=(r)=>{if(r.height>0&&r.width>0)occupied.push([r.top-rect.top,r.bottom-rect.top]);};
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;while((node=walker.nextNode())){if(!node.textContent?.trim())continue;const r=document.createRange();r.selectNodeContents(node);Array.from(r.getClientRects()).forEach(add);}
  root.querySelectorAll('img,tr,hr').forEach(e=>add(e.getBoundingClientRect()));
  const cuts=[0];let y=0;while(y<height){let end=Math.min(height,y+limit);if(end<height){let prev=-1;while(prev!==end){prev=end;for(const [a,b] of occupied)if(a<end&&b>end)end=Math.min(end,Math.floor(a));}if(end<=y+3)throw Error('Um bloco não cabe em uma folha A4 sem cortes. Reduza seu tamanho ou reorganize a anotação.');}cuts.push(end);y=end;}
  const pages=[];const pdf=new jsPDF('p','mm','a4');for(let i=0;i<cuts.length-1;i++){const start=cuts[i],h=cuts[i+1]-start;const captureOptions={scale:1.6,useCORS:false,backgroundColor:'#ffffff',x:0,y:start,width,height:h};const canvas=await html2canvas(root,captureOptions);if(i)pdf.addPage('a4','p');pdf.addImage(canvas.toDataURL('image/jpeg',0.96),'JPEG',15,15,180,h/pxPerMm);pdf.setFontSize(9);pdf.text(String(i+1),105,290,{align:'center'});
   const thumb=document.createElement('canvas');
   thumb.width=1260;thumb.height=1782;
   const ctx=thumb.getContext('2d');
   ctx.fillStyle='#fff';ctx.fillRect(0,0,1260,1782);
   ctx.drawImage(canvas,90,90,1080,6*h/pxPerMm);
   ctx.fillStyle='#222';ctx.font='19.5px Arial';ctx.textAlign='center';
   ctx.fillText(String(i+1),630,1740);
   pages.push(thumb.toDataURL('image/jpeg',.96));
   thumb.width=thumb.height=canvas.width=canvas.height=0;
 }
  return {blob:pdf.output('blob'),pages,warning:''};
 }finally{root.remove();}
}
async function schedulePDF138(s){
 const E=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
 const sheet=E('div');sheet.style.cssText='width:1122px;height:793px;padding:22px 26px;box-sizing:border-box;background:white;color:#173047;font:14px Arial,sans-serif;overflow:hidden;';
 const inner=E('div');inner.style.cssText='width:100%;transform-origin:top left;';sheet.append(inner);host.append(sheet);
 const h=E('div');h.style.cssText='text-align:center;margin-bottom:8px;';const logo=safeImage(s.logo);if(logo){const img=E('img');img.src=logo;img.style.cssText='display:block;max-height:50px;max-width:100px;object-fit:contain;margin:0 auto 4px;';h.append(img);}const title=E('h1',s.title||'SCHOOL SCHEDULE');title.style.cssText='margin:0 0 3px;font-size:22px;';h.append(title,E('div',s.school||''),E('div',s.teacher||''));inner.append(h);
 const table=E('table');table.style.cssText='border-collapse:collapse;table-layout:fixed;width:100%;font:12px/1.25 Arial,sans-serif;color:#173047;';inner.append(table);const tr=E('tr');for(const [i,name] of ['Time','Monday','Tuesday','Wednesday','Thursday','Friday'].entries()){const th=E('th',name);th.style.cssText='border:1px solid #8399aa;background:#d6e8f5;padding:5px;'+(i===0?'width:108px;':'');tr.append(th);}table.append(tr);
 const rows=[['section','MORNING · 07:00–11:30'],['m1','07:00–07:50'],['m2','07:50–08:40'],['m3','08:40–09:30'],['break','Morning break · 09:30–09:50'],['m4','09:50–10:40'],['m5','10:40–11:30'],['break','Lunch break · 11:30–13:00'],['section','AFTERNOON · 13:00–17:30'],['t1','13:00–13:50'],['t2','13:50–14:40'],['t3','14:40–15:30'],['break','Afternoon break · 15:30–15:50'],['t4','15:50–16:40'],['t5','16:40–17:30'],['break','Interval between shifts · 17:30–19:00'],['section','EVENING · 19:00–22:40'],['n1','19:00–19:50'],['n2','19:50–20:40'],['break','Evening break · 20:40–21:00'],['n3','21:00–21:50'],['n4','21:50–22:40']];
 for(const [id,txt] of rows){const row=E('tr');if(id==='section'||id==='break'){const cell=E('td',txt);cell.colSpan=6;cell.style.cssText='border:1px solid #8399aa;padding:4px;font-weight:bold;text-align:center;background:'+(id==='section'?'#b8d9e8':'#f1f3f5');row.append(cell);}else{const time=s.times?.[id];for(let i=-1;i<5;i++){const k=id+'-'+i,val=i===-1?(time?time.start+'–'+time.end:txt):String(s.cells?.[k]||''),cell=E('td',val),color=s.colors?.[k];cell.style.cssText='border:1px solid #8399aa;padding:5px 4px;text-align:center;overflow-wrap:anywhere;vertical-align:middle;font-weight:'+(i===-1?'bold':'normal')+';background:'+(/^#[0-9a-f]{6}$/i.test(color||'')?color:i===-1?'#f4f7fa':'#ffffff');row.append(cell);}}table.append(row);}
 await imagesReady(sheet);const scale=Math.min(1,(sheet.clientHeight-44)/Math.max(1,inner.scrollHeight));if(scale<1)inner.style.transform='scale('+scale+')';
 const canvas=await html2canvas(sheet,{scale:1.6,useCORS:false,backgroundColor:'#fff'}),pdf=new jsPDF('l','mm','a4');pdf.addImage(canvas.toDataURL('image/jpeg',.96),'JPEG',0,0,297,210);const thumb=document.createElement('canvas');thumb.width=canvas.width;thumb.height=canvas.height;thumb.getContext('2d').drawImage(canvas,0,0);const pages=[thumb.toDataURL('image/jpeg',.96)];thumb.width=thumb.height=canvas.width=canvas.height=1;return {blob:pdf.output('blob'),pages,warning:''};
}
async function keyPages(k){if(k.manual){const row={...k,identity:{...k.identity,component:k.component}};let p=manualKeyPages(row,host);await imagesReady(host);host.replaceChildren();p=manualKeyPages(row,host);if(p.some(x=>x.dataset.overflow==='true'))throw Error('Uma resposta excede a folha A4. Revise na Central.');return;}await teacherKeyPages145(k,host,k.identity||{});}
const editorMode148=new URLSearchParams(location.search).get('editor')==='148';
if(editorMode148){try{startEditor148({host,activityPages,draftPages138,fitPageV52,applyPageDesignV57,cleanHtml,backupHtml,normalizeActivity126,activateV72,numberV72,defaultSchoolLogo,overflowContentV602,imagesReady});}catch(err){parent.postMessage({type:'mks-editor-error148',error:String(err)},location.origin);}}
GlobalWorkerOptions.workerSrc=pdfWorker233;
if(!editorMode148){let running=false;window.addEventListener('message',async e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='mks-pdf-request126'||running)return;running=true;host.replaceChildren();try{const {data,kind,version}=e.data;if(kind==='activities'&&data?.originalV266){const o=data.originalV266,b64=o.format==='pdf'?o.base64:o.pdfBase64;if(!b64)throw Error('Associe um PDF ao Word original na Central.');const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));const blob=new Blob([bytes],{type:'application/pdf'}),parsed=await getDocument({data:bytes}).promise;const pages=[];try{for(let n=1;n<=parsed.numPages;n++){const p=await parsed.getPage(n),base=p.getViewport({scale:1}),viewport=p.getViewport({scale:Math.min(2,1600/base.width)}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);try{await p.render({canvasContext:canvas.getContext('2d'),viewport}).promise;pages.push(canvas.toDataURL('image/png'));}finally{canvas.width=canvas.height=0;}}}finally{await parsed.destroy();}parent.postMessage({type:'mks-pdf-result126',blob,pages},location.origin);return;}if(kind==='roster233'){const doc=makeRoster233(data),blob=doc.output('blob');const parsed=await getDocument({data:new Uint8Array(await blob.arrayBuffer())}).promise;try{const page=await parsed.getPage(1),viewport=page.getViewport({scale:1.5}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;parent.postMessage({type:'mks-pdf-result126',blob,pages:[canvas.toDataURL('image/png')]},location.origin);canvas.width=canvas.height=0;}finally{await parsed.destroy();}return;}if(kind==='notes' ||kind==='schedule138'){const result=await (kind==='notes'?notesPDF128(data):schedulePDF138(data));parent.postMessage({type:'mks-pdf-result126',...result},location.origin);return;}let warning='';if(kind==='activities')warning=await activityPages(data,version);else if(kind==='questions')warning=await questionPages(data);else if(kind==='draft138')warning=await draftPages138(data);else if(kind==='keys')await keyPages(data);else throw Error('Área inválida.');await imagesReady(host);const pages=[...host.querySelectorAll('.page')];if(!pages.length)throw Error('Nenhuma página disponível.');let pdf=null;const previews=[];for(const page of pages){const landscape=page.classList.contains('landscape'),dim=pageDims(landscape?'landscape':'portrait');page.classList.add('exporting','export-page','mks-v83-conventional');materializeLists(page);decorateLegacyV69(page);const guard=protectPrintV71(page);let restoreBorder201=()=>{};try{restoreBorder201=await preparePdfBorder201(page);if(guard.warnings.length)warning=(warning?warning+' ':'')+'Confira possíveis sobreposições antes de imprimir.';const canvas=await html2canvas(page,{scale:1.6,useCORS:false,backgroundColor:'#ffffff'});if(!pdf)pdf=new jsPDF(landscape?'l':'p','mm','a4');else pdf.addPage('a4',landscape?'l':'p');pdf.addImage(canvas.toDataURL('image/jpeg',.94),'JPEG',0,0,dim.width,dim.height);const thumb=document.createElement('canvas');thumb.width=Math.min(1800,canvas.width);thumb.height=Math.round(canvas.height*thumb.width/canvas.width);thumb.getContext('2d').drawImage(canvas,0,0,thumb.width,thumb.height);previews.push(thumb.toDataURL('image/jpeg',.96));thumb.width=thumb.height=canvas.width=canvas.height=1;}finally{restoreBorder201();guard.restore();}}parent.postMessage({type:'mks-pdf-result126',blob:pdf.output('blob'),pages:previews,warning},location.origin);}catch(err){parent.postMessage({type:'mks-pdf-result126',error:err.message||String(err)},location.origin);}finally{running=false;host.replaceChildren();}});parent.postMessage({type:'mks-pdf-ready126'},location.origin);
}
