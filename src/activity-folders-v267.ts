// Folder paths are metadata only. Never touch the activity ID, content or version links.
export const folderKey267='mcs-activity-folders-v267';
export type Scope267='english'|'life-project'|'adapted'|'other';
export type Folder267={scope:Scope267;path:string[]};
export const scopes267:Scope267[]=['english','life-project','adapted','other'];
export const scopeName267=(s:Scope267)=>({'english':'Língua Inglesa','life-project':'Projeto de Vida','adapted':'Atividades Adaptadas','other':'Sem classificação'})[s];
export function validPath267(x:unknown):x is string[]{return Array.isArray(x)&&x.length<=32&&x.every(v=>typeof v==='string'&&v.trim()===v&&v.length>0&&v.length<=100&&!/[\u0000-\u001f]/.test(v));}
export function key267(f:Folder267){return JSON.stringify([f.scope,...f.path]);}
export function folderList267(...inputs:unknown[]):Folder267[]{
 const out=new Map<string,Folder267>();
 for(const input of inputs)if(Array.isArray(input))for(const f of input){if(!f||!scopes267.includes(f.scope)||!validPath267(f.path))continue;for(let n=1;n<=f.path.length;n++){const node={scope:f.scope as Scope267,path:f.path.slice(0,n)};out.set(key267(node),node);}}
 return [...out.values()].sort((a,b)=>key267(a).localeCompare(key267(b),'pt-BR',{numeric:true}));
}
export function starts267(path:string[],prefix:string[]){return prefix.length<=path.length&&prefix.every((n,i)=>n===path[i]);}
export function legacyPath267(folder?:string):string[]{
 return folder&&!['Língua Inglesa','Projeto de Vida','Atividades Adaptadas'].includes(folder)&&validPath267([folder])?[folder]:[];
}
export function activityPath267(a:{activityFolderV267?:string[];originalV266?:{folder:string}}):string[]{
 return validPath267(a.activityFolderV267)?a.activityFolderV267:legacyPath267(a.originalV266?.folder);
}
export function folderName267(name:string){const n=name.trim();if(!validPath267([n]))throw Error('Informe um nome de pasta de até 100 caracteres.');return n;}
export function moveMetadata267<T extends {activityFolderV267?:string[];versionArchiveV72?:{snapshot:any}[]}>(a:T,path:string[]):T{
 if(!validPath267(path))throw Error('Destino inválido.');
 // Keep all versions in the same location (including when selecting a historical version).
 return {...a,activityFolderV267:[...path],...(a.versionArchiveV72?{versionArchiveV72:a.versionArchiveV72.map(v=>({...v,snapshot:{...v.snapshot,activityFolderV267:[...path]}}))}:{})};
}

export function trimesterFolders267(scope:Scope267):Folder267[]{return [1,2,3].flatMap(n=>['Atividades','Avaliações','Trabalhos'].map(name=>({scope,path:[n+'º Trimestre',name]})));}
