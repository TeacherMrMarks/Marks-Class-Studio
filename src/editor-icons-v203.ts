// V203: replace only the graphics inside the existing buttons. No new actions or layout.
type Art=[string,string,string];
const art:Record<string,Art>={
 'Layout':['#286AB6','#DCEBFC','<rect x="3" y="2" width="18" height="20" rx="2" fill="$bg"/><path d="M3 8h18M9 8v14"/><path d="M12 11h6m-6 4h6m-6 3h4"/>'],
 'Ajuste inteligente de páginas':['#8650C0','#EFE2FB','<path d="m4 20 12-12 3 3L7 23z" fill="$bg"/><path d="m11 13 3 3M17 2v5m-2.5-2.5h5M5 3v6M2 6h6M21 14v5m-2.5-2.5h5"/>'],
 'Imagem':['#278954','#DEF2E5','<rect x="2" y="3" width="20" height="18" rx="3" fill="$bg"/><circle cx="8" cy="8" r="2.3" fill="#F5B942" stroke="none"/><path d="m3 18 6-6 4 4 3-5 5 7" fill="#78C99C"/>'],
 'Tabela':['#168B92','#DDF1F2','<rect x="2" y="3" width="20" height="18" rx="2" fill="$bg"/><path d="M2 9h20" stroke-width="3"/><path d="M2 15h20M9 9v12M15 9v12"/>'],
 'Caixa de texto':['#2D6CC1','#E5EEFC','<rect x="2" y="3" width="20" height="18" rx="2" fill="$bg" stroke-dasharray="3 2"/><path d="M7 8h10m-5 0v9m-3 0h6" stroke-width="2"/>'],
 'Formas':['#B96C16','#FFE9C6','<rect x="2" y="3" width="10" height="10" rx="1" fill="#FFD381"/><circle cx="16" cy="8" r="5" fill="#A8D7F7" stroke="#286AB6"/><path d="m8 21 5-10 7 10z" fill="#D1B1F1" stroke="#8650C0"/>'],
 'Linhas de resposta':['#3478BD','#E5EEFA','<path d="M3 6h4m3 0h11M3 12h4m3 0h11M3 18h4m3 0h11"/><path d="M3 4v4m0 2v4m0 2v4" stroke="#D18B29"/>'],
 'Editar tabela':['#208D78','#E1F5ED','<rect x="2" y="3" width="16" height="18" rx="1" fill="$bg"/><path d="M2 9h16M2 15h10M8 3v18"/><path d="m11 18 8-11 3 3-8 11-4 1z" fill="#F5C45C" stroke="#A56C1C"/>'],
 'Editar imagem':['#287F70','#E1F3E8','<rect x="2" y="4" width="18" height="16" rx="2" fill="$bg"/><circle cx="7" cy="8" r="2" fill="#F5B942" stroke="none"/><path d="m3 17 5-5 4 4 4-5 3 4"/><path d="m13 20 7-10 2 2-7 10z" fill="#F5C45C" stroke="#A56C1C"/>'],
 'Número de página':['#346EB1','#E3EEFC','<path d="M5 2h10l4 4v16H5z" fill="$bg"/><path d="M15 2v5h4M8 10h8M8 13h8"/><text x="12" y="20" fill="$fg" stroke="none" font-size="7" text-anchor="middle" font-weight="bold">1</text>'],
 'Inserir símbolo':['#8751BE','#F0E6F9','<text x="12" y="19" fill="$fg" stroke="none" font-size="22" font-family="Arial" font-weight="bold" text-anchor="middle">Ω</text>'],
 'Inserir link':['#168E9C','#DFF3F5','<path d="m9 15-2 2a4 4 0 0 1-5-5l5-5a4 4 0 0 1 6 0m2 2 2-2a4 4 0 0 1 5 5l-5 5a4 4 0 0 1-6 0M9 15l6-6" stroke-width="2.4"/>'],
 'Inserir número de questão':['#BE7826','#FFF0DA','<rect x="2" y="3" width="20" height="18" rx="3" fill="$bg"/><text x="12" y="17" fill="$fg" stroke="none" font-size="15" font-weight="bold" text-anchor="middle">1.</text>'],
 'Inserir pontuação da questão':['#49845C','#E1F1E6','<rect x="4" y="2" width="16" height="20" rx="2" fill="$bg"/><rect x="7" y="5" width="10" height="4" rx="1" fill="#96C6A3"/><path d="M7 12h2m4 0h3M7 15h2m4 0h3M7 18h2m4 0h3" stroke-width="2"/>'],
 'Alternar cabeçalho formal / oficial':['#345C9C','#E6ECF8','<rect x="3" y="2" width="18" height="20" rx="2" fill="$bg"/><rect x="9" y="5" width="6" height="4" rx="1" fill="#F0BE60" stroke="#AD7D2D"/><path d="M6 12h12M6 15h12M6 18h7"/>'],
};
function svg([fg,bg,body]:Art){return `<svg class="v203-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="${fg}" style="stroke:${fg}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body.replaceAll('$fg',fg).replaceAll('$bg',bg)}</svg>`;}
export function decorateEditorIcons203(bar:HTMLElement){
 for(const b of bar.querySelectorAll<HTMLButtonElement>('.v84-direct button')){const item=art[b.title];if(item)b.innerHTML=svg(item);}
 const replacements:Record<string,Art>={
 formatBrush:['#BD8224','#FFE6B5','<path d="m8 14 10-11 3 3-10 11z" fill="$bg"/><path d="M10 17c0 4-5 5-8 4 2-1 1-5 4-6z" fill="#E1A849"/>'],
 resetFormat:['#B35C8D','#F5DDEB','<path d="m3 15 10-11 8 7-9 10H8z" fill="$bg"/><path d="m9 9 8 7M12 21h9"/>'],
 paragraphSpacing:['#2788A0','#DEF0F5','<path d="M8 4H3v16h5M5 4v16M11 5h10M11 12h10M11 19h10M8 7 5 4 2 7m0 10 3 3 3-3"/>'],
 firstIndent:['#318D6A','#E0F2E8','<path d="M7 4h15M2 10h20M2 16h20M3 4h1m-1 17h19M2 4l4 3-4 3"/>'],
 zeroIndentV601:['#318D6A','#E0F2E8','<path d="M3 3v18M20 6H7m0 0 4-4M7 6l4 4M7 14h13M7 18h13"/>'],
 unlinkParagraphsV73:['#885CB5','#EEE4F6','<path d="M5 3h10m-3 0v8m3-8v8M12 3C5 0 4 8 12 8M2 16h20M2 16l4-3m-4 3 4 3m16-3-4-3m4 3-4 3"/>'],
 fullWidthV601Btn:['#36869E','#E0F1F5','<path d="M2 3v18M22 3v18M5 12h14M5 12l4-4m-4 4 4 4m10-4-4-4m4 4-4 4"/>'],
 };
 for(const [id,item] of Object.entries(replacements)){const b=bar.querySelector<HTMLButtonElement>('#'+id);if(b)b.innerHTML=svg(item);}
 // Keep the live palette swatch and its listeners. Tint existing controls without replacing them.
 const palette=bar.querySelector('#fontPalette198 svg');if(palette){const ns='http://www.w3.org/2000/svg';const colors=['#D83F45','#ECA02A','#319B61','#327BC2','#8B56BF'];colors.forEach((c,i)=>{const r=document.createElementNS(ns,'rect');r.setAttribute('x',String(3+i*3.6));r.setAttribute('y','15');r.setAttribute('width','3.6');r.setAttribute('height','2.3');r.setAttribute('fill',c);r.setAttribute('stroke','none');palette.append(r);});}
}
