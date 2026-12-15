// Only fill blank pages; keep text, margins, existing decorative and custom frames unchanged.
type BorderDoc194={borderModelV147?:unknown;pageDesignV57?:string;originalLayout?:boolean;blankDocumentV66?:boolean;borderReviewedV194?:boolean;borderReviewedV195?:boolean;pages?:{border?:unknown;defaultBorderV194?:boolean}[];versionArchiveV72?:{snapshot:BorderDoc194}[]};
export function fillMissingBorders194(doc:BorderDoc194,normalize:(model:unknown)=>string|undefined,reviewKey:'borderReviewedV194'|'borderReviewedV195'='borderReviewedV194'):boolean{
 let changed=false;
 if(!doc[reviewKey]){
  const model=normalize(doc.borderModelV147);
  const premium=doc.pageDesignV57!=='plain'&&(!doc.originalLayout&&!doc.blankDocumentV66||doc.pageDesignV57==='premium');
  const decorated=model?model!=='none':premium;
  if(!decorated){for(const page of doc.pages||[]){if(page.defaultBorderV194===true||page.border&&typeof page.border==='object')continue;page.defaultBorderV194=true;changed=true;}}
  if(changed)doc[reviewKey]=true;
 }
 for(const v of doc.versionArchiveV72||[]){if(v.snapshot&&fillMissingBorders194(v.snapshot,normalize,reviewKey))changed=true;}
 return changed;
}
