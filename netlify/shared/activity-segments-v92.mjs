// Content-defined boundaries allow identical large image/page fragments to be
// reused even when preceding text or a different version changes length.
// UTF-16 surrogate pairs are never split. All segments are bounded for Functions.
export function activitySegmentsV92(text){
 const out=[];let start=0,h=0;
 for(let i=0;i<text.length;i++){
  const c=text.charCodeAt(i);h=((h<<1)+Math.imul(c+1,0x9e3779b1))|0;
  const size=i+1-start;if(size<140000)continue;
  if(size<479999&&(h&0x3ffff)!==0)continue;
  if(c>=0xd800&&c<=0xdbff&&i+1<text.length)continue;
  out.push(text.slice(start,i+1));start=i+1;
 }
 if(start<text.length)out.push(text.slice(start));return out;
}
