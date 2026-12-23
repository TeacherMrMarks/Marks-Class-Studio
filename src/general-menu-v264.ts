// V264: only navigation structure. Move the original buttons (never clone or recreate them).
export const menuGroups264 = [
 {owner:'myActivitiesBtn',items:['v45Mount','answerKeyBtn'],before:'myActivitiesBtn-other-131'},
 {owner:'lessonPlanBtn',items:['curriculumBtn'],before:null},
 {owner:'bankTopBtn',items:['organizeQuestionsV39'],before:'bankTopBtn-other-131'},
 {owner:'managementMenu264',items:['ped158-agenda','schoolBirthdays135','ped158-bingo','schoolSchedule135','schoolMaps181','ped158-draw','schoolClasses135'],before:null},
 {owner:'librariesMenu264',items:['audioLibrary182','imageBankBtn','videoLibrary206'],before:null},
] as const;
export function groupOriginalButtons264(nav:HTMLElement,close:()=>void){
 for(const group of menuGroups264){
  const panel=nav.querySelector<HTMLElement>('#'+group.owner+'-fly135');
  if(!panel)continue;
  const before=group.before?panel.querySelector('#'+group.before):null;
  // Reconcile backwards so late-mounted buttons also get the correct position.
  let anchor:Element|null=before;
  for(const id of [...group.items].reverse()){
   const button=nav.querySelector<HTMLButtonElement>('#'+id);
   if(!button)continue;
   if(button.parentElement!==panel||button.nextElementSibling!==anchor)panel.insertBefore(button,anchor);
   anchor=button;
   if(button.dataset.grouped264)continue;
   button.dataset.grouped264=group.owner;
   button.classList.add('mks-subject-child131','mks-group-child264');
   // Gabaritos already opens its own original submenu; do not intercept it.
   if(!button.hasAttribute('data-subject-toggle131'))button.addEventListener('click',close);
  }
 }
}
