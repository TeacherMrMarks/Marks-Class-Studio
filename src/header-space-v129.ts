/** Effective first-page margin for decorated school documents only.
 * Keep the stored margins, continuation pages, custom frames and absolute
 * objects intact. Anchored images follow the document flow as before.
 */
type HeaderSource129 = {
  margins: {top:number}; originalLayout?:boolean; blankDocumentV66?:boolean;
  pageDesignV57?:string;
  objects?: readonly {pageId:string; anchorId?:string; wrapMode?:string}[];
};
export function headerTopV129(source:HeaderSource129,pageId:string,index:number,customBorder=false):number {
  const top=source.margins.top;
  if(!Number.isFinite(top)||index!==0||source.originalLayout||source.blankDocumentV66||source.pageDesignV57==='plain'||customBorder)return top;
  if(source.objects?.some(o=>o.pageId===pageId&&(!o.anchorId||!['inline','square','tight','topbottom','through'].includes(o.wrapMode||''))))return top;
  // 10 mm leaves 3.5 mm below the decorative band (6.5 mm at most),
  // including the existing -1 mm logo offset. Never enlarge a smaller margin.
  return Math.min(top,Math.max(10,top-10));
}
