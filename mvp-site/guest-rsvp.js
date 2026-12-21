
;(async()=>{
  // Center the visible ink, not the transparent/white image bounds, at every viewport.
  const alignCityDivider=()=>{
    const img=document.querySelector('.welcome-program-divider');
    const welcome=document.querySelector('.welcome'),program=document.querySelector('.program');
    if(!img||!welcome||!program)return false;
    let bounds=null,shift=0,lastSrc='';
    const center=()=>{
      if(!img.complete||!img.naturalWidth||!img.getClientRects().length)return;
      if(lastSrc!==img.currentSrc){
        const canvas=document.createElement('canvas');
        canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
        const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
        const rgba=ctx.getImageData(0,0,canvas.width,canvas.height).data;
        let lo=canvas.height,hi=-1;
        for(let i=0;i<canvas.width*canvas.height;i++){
          if(rgba[i*4+3]/255*Math.max(0,765-rgba[i*4]-rgba[i*4+1]-rgba[i*4+2])>2){
            const y=Math.floor(i/canvas.width);lo=Math.min(lo,y);hi=Math.max(hi,y);
          }
        }
        bounds=hi>=lo?[lo,hi+1]:[0,canvas.height];lastSrc=img.currentSrc;
      }
      const rect=img.getBoundingClientRect(),scale=rect.height/img.naturalHeight;
      const inkMid=rect.top+(bounds[0]+bounds[1])*scale/2;
      const gapMid=(welcome.getBoundingClientRect().bottom+program.getBoundingClientRect().top)/2;
      const computedShift=new DOMMatrix(getComputedStyle(img).transform==='none'?undefined:getComputedStyle(img).transform).m42;
      shift=Math.round((computedShift+gapMid-inkMid)*100)/100;
      const value='translate(0, '+shift+'px)';
      if(img.style.getPropertyValue('transform')!==value)img.style.setProperty('transform',value,'important');
    };
    img.addEventListener('load',center);
    const observer=new ResizeObserver(center);for(const el of [img,welcome,program])observer.observe(el);
    window.addEventListener('resize',center);
    document.fonts?.ready.then(center);
    center();
    return true;
  };
  if(!alignCityDivider()){
    const dividerObserver=new MutationObserver(()=>{
      if(alignCityDivider())dividerObserver.disconnect();
    });
    dividerObserver.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  }
  const section=document.querySelector('.rsvp');
  if(!section)return;
  // Demo record only; real invite IDs, attendance permissions and responses will come from the backend.
  const demos=window.weddingGuestPreviews||{};
  const key=new URLSearchParams(location.search).get('guest');
  const production=window.weddingLiveSite===true;
  let live=production?await window.weddingInviteContext:null;
  const personal=!!live?.guest;
  const guest=production?(live?.guest?{...live.guest,
    introRu:live.guest.address==='ty'?'Нам очень хочется разделить с тобой этот особенный день. Расскажи, получится ли приехать.':'Нам очень хочется разделить с вами этот особенный день. Расскажите, получится ли приехать.',
    introEn:'We’d love to share this special day with you. Let us know if you can make it.',
    endRu:'С нетерпением ждём встречи!',endEn:'We can’t wait to see you!',noRu:'Спасибо за ответ!',noEn:'Thank you for letting us know!'}:null):(Object.hasOwn(demos,key)?demos[key]:null);
  const formal=personal&&guest.address==='vy';
  const draftKey='wedding-rsvp-draft:v1:'+ (key||'public');
  const draftEnabled=!production&&!/(?:program|day-[0-9]+)\.html$/.test(location.pathname);
  let restoringDraft=true;
  const welcome=document.querySelector('.welcome-text');
  const walker=document.createTreeWalker(welcome,NodeFilter.SHOW_TEXT);
  let greeting=null;
  while(walker.nextNode()){if(['Дорогие друзья!','Dear friends!'].includes(walker.currentNode.nodeValue.trim())){greeting=walker.currentNode;break;}}
  // The welcome is a personal invitation; dates are not attendance permissions.
  const oldWelcomeCopy=welcome.querySelector('p');
  const invitation=document.createElement('div');
  invitation.className='welcome-invitation';
  invitation.innerHTML=`
    <div class="welcome-intro">
      <p class="welcome-call"></p>
      <p class="welcome-period"></p>
    </div>
    <div class="welcome-main-day">
      <p class="welcome-event"><time datetime="2027-06-20" class="welcome-date"></time> <span class="welcome-day-title"></span></p>
      <p class="welcome-venue"><span></span></p>
    </div>
    <div class="welcome-signoff">
      <p class="welcome-closing"></p>
      <p class="welcome-signature"></p>
    </div>`;
  if(oldWelcomeCopy)oldWelcomeCopy.replaceWith(invitation);
  else welcome.append(invitation);
  const form=document.createElement('form');
  form.id='guest-rsvp';
  form.innerHTML=`
    <fieldset class="guest-attendance"><legend data-ru="Сможешь ли ты быть с нами?" data-en="Will you be able to join us?">Сможешь ли ты быть с нами?</legend>
      <label><input type="radio" name="attendance" value="yes" required><span data-ru="Да, с удовольствием!" data-en="Yes, I’d love to!">Да, с удовольствием!</span></label>
      <label><input type="radio" name="attendance" value="none" required><span data-ru="К сожалению, не смогу" data-en="Unfortunately, I can’t make it">К сожалению, не смогу</span></label>
    </fieldset>
    <div class="guest-extra" hidden>
      <div class="guest-yes-reaction" role="status"><h3 data-ru="Как здорово!" data-en="Wonderful!">Как здорово!</h3><p data-ru="Вот что мы запланировали на эти дни." data-en="Here’s what we have planned for these days.">Вот что мы запланировали на эти дни.</p></div>
      <fieldset class="guest-events"><legend class="guest-sr-only" data-ru="Планы на эти дни" data-en="Our plans for these days">Планы на эти дни</legend>
        <p class="guest-schedule-intro" data-ru="Отметь, когда получится присоединиться к нам." data-en="Select the days you can join us.">Отметь, когда получится присоединиться к нам.</p>
        <div class="guest-program-note">
          <div class="guest-registration-row"></div>
          <label class="guest-schedule-row"><span class="guest-date"><strong>18</strong><small data-ru="июня" data-en="June">июня</small></span><span class="guest-event-text"><strong data-ru="Вечер в Петербурге" data-en="Evening in Saint Petersburg">Вечер в Петербурге</strong><small data-ru="Бары и развод мостов. По желанию." data-en="Bars and drawbridges. Optional.">Бары и развод мостов. По желанию.</small></span><input type="checkbox" name="event" value="18"></label>
          <label class="guest-schedule-row"><span class="guest-date"><strong>19</strong><small data-ru="июня" data-en="June">июня</small></span><span class="guest-event-text"><strong data-ru="Спокойный день вместе" data-en="A relaxed day together">Спокойный день вместе</strong><small data-ru="Прогулки, крыши и парки. По желанию." data-en="Walks, rooftops and parks. Optional.">Прогулки, крыши и парки. По желанию.</small></span><input type="checkbox" name="event" value="19"></label>
          <label class="guest-schedule-row guest-main-day"><span class="guest-date"><strong>20</strong><small data-ru="июня" data-en="June">июня</small></span><span class="guest-event-text"><small class="guest-main-label" data-ru="Главный день нашей свадьбы" data-en="Our main wedding day">Главный день нашей свадьбы</small><strong data-ru="Свадебное торжество" data-en="Wedding celebration">Свадебное торжество</strong><small data-ru="Александровский парк" data-en="Alexandrovsky Park">Александровский парк</small></span><input type="checkbox" name="event" value="20"></label>
        </div>
      </fieldset>
      <fieldset class="guest-party" hidden><legend data-ru="Как планируешь приехать?" data-en="Will you be joining us with someone?">Как планируешь приехать?</legend>
        <label><input type="radio" name="party" value="solo"><span data-ru="Буду без сопровождающего" data-en="I’ll come on my own">Буду без сопровождающего</span></label>
        <label><input type="radio" name="party" value="plus-one"><span data-ru="Буду с +1" data-en="I’ll bring a guest">Буду с +1</span></label>
        <div class="guest-companion" hidden>
          <label class="guest-field"><span data-ru="Имя и фамилия твоего +1" data-en="Your guest’s first and last name">Имя и фамилия твоего +1</span><input name="companion_name" type="text" maxlength="120" autocomplete="off"></label>
          <fieldset><legend data-ru="К каким мероприятиям присоединится +1?" data-en="Which events will your guest attend?">К каким мероприятиям присоединится +1?</legend>
            <label><input type="checkbox" name="companion_event" value="18"><span data-ru="18 июня — вечер в Петербурге" data-en="18 June — evening in Saint Petersburg">18 июня — вечер в Петербурге</span></label>
            <label><input type="checkbox" name="companion_event" value="19"><span data-ru="19 июня — спокойный день вместе" data-en="19 June — a relaxed day together">19 июня — спокойный день вместе</span></label>
            <label><input type="checkbox" name="companion_event" value="20"><span data-ru="20 июня — торжество" data-en="20 June — celebration">20 июня — торжество</span></label>
          </fieldset>
        </div>
      </fieldset>
      <label class="guest-field"><span data-ru="Пищевые ограничения или аллергии (если есть)" data-en="Dietary requirements or allergies (if any)">Пищевые ограничения или аллергии (если есть)</span><input type="text" name="diet" maxlength="250"></label>
    </div>
    <div class="guest-finish" hidden>
    <fieldset class="guest-delegated" hidden><legend data-ru="Хочешь подтвердить участие кого-то ещё?" data-en="Would you like to RSVP for anyone else?">Хочешь подтвердить участие кого-то ещё?</legend><p class="guest-delegated-help" data-ru="Если кто-то попросил тебя ответить за него, выбери его из списка. Это необязательно." data-en="If someone has asked you to reply for them, select their name. This is optional."></p><div class="guest-delegated-picker"><select class="guest-person-select" aria-label="Выбрать гостя"></select><button type="button" class="guest-add-person" data-ru="Добавить" data-en="Add">Добавить</button></div><div class="guest-delegated-list"></div></fieldset>
    <label class="guest-field guest-comment"><span data-ru="Комментарий (необязательно)" data-en="Comment (optional)">Комментарий (необязательно)</span><textarea name="comment" rows="2" maxlength="500"></textarea></label>
    <p class="guest-personal-note"></p>
    <button class="guest-submit" type="submit" data-ru="Отправить ответ" data-en="Send response">Отправить ответ</button>
    <output aria-live="polite"></output></div>`;
  if(production){
    const choice=document.createElement('label');
    choice.innerHTML='<input type="radio" name="attendance" value="maybe" required><span data-ru="Пока не знаю" data-en="Not sure yet"></span>';
    form.querySelector('.guest-attendance').append(choice);
    form.querySelector('.guest-delegated').setAttribute('inert','');
  }
  const registration=form.querySelector('.guest-registration-row');
  const registrationMode=guest?.registration||'interest';
  if(registrationMode==='hidden')registration.remove();
  else {
    const invited=registrationMode==='invited';
    registration.innerHTML=`
      <label class="guest-schedule-row guest-reg"><span class="guest-date"><strong>17</strong><small data-ru="июня" data-en="June">июня</small></span><span class="guest-event-text"><strong data-ru="Официальная регистрация" data-en="Wedding registration">Официальная регистрация</strong><small data-ru="Усадьба Марьино" data-en="Maryino Estate">Усадьба Марьино</small><small class="guest-reg-note" data-ru="${invited?'Будем ждать тебя на регистрации.':'Этот день мы оставили необязательным. Если тебе хочется разделить это событие с нами, то отметь это тут в анкете и прочитай, пожалуйста, подробности ниже по ссылке.'}" data-en="${invited?'We look forward to seeing you at the registration.':'We’ve made this day optional. If you’d like to share this occasion with us, please mark it here in the RSVP and read the details at the link below.'}"></small></span><input type="checkbox" name="${invited?'event':'registration_interest'}" value="17"></label>
      <a class="guest-day-link" href="program.html?day=17" data-ru="Подробнее о 17 июня и как добраться" data-en="More about 17 June and getting there">Подробнее о 17 июня и как добраться</a><small class="guest-draft-note" data-ru="Твои ответы сохранятся, когда ты вернёшься к анкете." data-en="Your answers will still be here when you return to the RSVP."></small>`;
  }
  const mainRegistration=document.querySelector('[data-photo-slot="day-17"]')?.closest('.day-shell');
  if(mainRegistration){
    if(registrationMode==='hidden')mainRegistration.hidden=true;
    const dayCopy=mainRegistration.querySelector('.day-copy');
    const desc=dayCopy?.querySelector('p');
    if(desc&&guest?.registration==='invited')desc.innerHTML=document.documentElement.lang==='en'?'Official wedding registration':'Официальная регистрация';
    if(dayCopy&&registrationMode!=='hidden'){
      const link=document.createElement('a');link.className='programme-day-link';link.href='program.html?day=17';dayCopy.append(link);
    }
  }
  const oldButton=section.querySelector('.rsvp-cta');
  if(oldButton){oldButton.replaceWith(form);}else{section.append(form);}
  const oldDialog=document.querySelector('#reply');
  if(oldDialog)oldDialog.remove();
  for(const el of document.querySelectorAll('.hero-cta,.mvp-compact-nav-link')){
    if(!el.matches('.hero-cta')&&!['Ответить','RSVP'].includes(el.textContent.trim()))continue;
    if(el.tagName==='A')el.href='#guest-rsvp';
    el.removeAttribute('aria-haspopup');el.removeAttribute('aria-controls');
  }
  const sectionHeading=section.querySelector('h2,h3');
  if(production)form.id='guest-rsvp';
  const maybe=form.querySelector('[name=attendance][value=maybe]');
  const none=form.querySelector('[value=none]'),yes=form.querySelector('[value=yes]'),extra=form.querySelector('.guest-extra'),finish=form.querySelector('.guest-finish'),events=[...form.querySelectorAll('[name=event]')],out=form.querySelector('output');
  const party=form.querySelector('.guest-party'),companion=form.querySelector('.guest-companion'),companionName=form.querySelector('[name=companion_name]'),companionEvents=[...form.querySelectorAll('[name=companion_event]')];
  function syncParty(){
    const allowed=!!guest?.plusOne;
    const active=allowed&&yes.checked;
    const withGuest=active&&form.querySelector('[name=party][value=plus-one]').checked;
    party.hidden=!allowed;
    companion.hidden=!withGuest;
    for(const input of party.querySelectorAll('[name=party]')){input.disabled=!active;input.required=active;}
    for(const input of companion.querySelectorAll('input'))input.disabled=!withGuest;
    companionName.required=withGuest;
  }
  const delegated=form.querySelector('.guest-delegated'),picker=delegated.querySelector('select'),addPerson=delegated.querySelector('button'),personList=delegated.querySelector('.guest-delegated-list');
  const directory=guest&&!production?(window.weddingGuestDirectory||[]).filter(x=>x.id!==key):[];
  const added=new Map();
  const comment=form.querySelector(".guest-comment"),commentInput=comment.querySelector("textarea");
  function syncResponseFields(){
    const attending=yes.checked;
    delegated.hidden=!attending||!directory.length;
    delegated.disabled=!attending||!directory.length;
    comment.hidden=!(attending||none.checked||maybe?.checked);
    commentInput.disabled=comment.hidden;
  }
  syncResponseFields();
  function refreshPicker(){
    const en=document.documentElement.lang==='en',value=picker.value;
    picker.replaceChildren(new Option(en?'Select a guest':'Выбрать гостя',''));
    for(const person of directory)if(!added.has(person.id))picker.add(new Option(en?person.en:person.ru,person.id));
    if([...picker.options].some(o=>o.value===value))picker.value=value;
    picker.setAttribute('aria-label',en?'Select a guest':'Выбрать гостя');
    addPerson.disabled=!picker.value;
    picker.disabled=picker.options.length===1;
  }
  picker.addEventListener('change',()=>{addPerson.disabled=!picker.value});
  function addDelegatedPerson(person){
    if(!person||added.has(person.id))return;
    const block=document.createElement('fieldset');block.className='guest-delegated-person';block.dataset.guestId=person.id;
    const mode=person.registration||demos[person.id]?.registration||'interest';
    block.innerHTML=`<legend data-ru="${person.ru}" data-en="${person.en}"></legend><button type="button" class="guest-remove-person" data-ru="Убрать" data-en="Remove"></button>
    <label><input type="radio" name="delegated_${person.id}_attendance" value="yes" required><span data-ru="Будет присутствовать" data-en="Will attend"></span></label>
    <label><input type="radio" name="delegated_${person.id}_attendance" value="no" required><span data-ru="Не сможет" data-en="Can’t attend"></span></label>
    <div class="guest-delegated-days" hidden><p data-ru="В какие дни?" data-en="Which days?"></p>
    ${mode==='hidden'?'':`<label><input type="checkbox" name="delegated_${person.id}_${mode==='invited'?'event':'interest'}" value="17"><span data-ru="${mode==='invited'?'17 июня — регистрация':'17 июня — хотел(а) бы присоединиться'}" data-en="${mode==='invited'?'17 June — registration':'17 June — interested in joining'}"></span></label>`}
    <label><input type="checkbox" name="delegated_${person.id}_event" value="18"><span data-ru="18 июня — вечер в Петербурге" data-en="18 June — evening in Saint Petersburg"></span></label>
    <label><input type="checkbox" name="delegated_${person.id}_event" value="19"><span data-ru="19 июня — спокойный день вместе" data-en="19 June — a relaxed day together"></span></label>
    <label><input type="checkbox" name="delegated_${person.id}_event" value="20"><span data-ru="20 июня — свадебное торжество" data-en="20 June — wedding celebration"></span></label>
    <label class="guest-field"><span data-ru="Пищевые ограничения или аллергии (если есть)" data-en="Dietary requirements or allergies (if any)"></span><input type="text" name="delegated_${person.id}_diet" maxlength="250"></label></div>`;
    added.set(person.id,block);personList.append(block);
    const days=block.querySelector('.guest-delegated-days');
    function syncDays(){const active=block.querySelector('input[type=radio][value=yes]').checked;days.hidden=!active;for(const input of days.querySelectorAll('input'))input.disabled=!active}
    block.addEventListener('change',syncDays);syncDays();
    block.querySelector('button').onclick=()=>{added.delete(person.id);block.remove();refreshPicker();saveDraft()};
    refreshPicker();syncLanguage();saveDraft();
  }
  addPerson.addEventListener('click',()=>addDelegatedPerson(directory.find(x=>x.id===picker.value)));
  const syncLanguage=()=>{
    const en=document.documentElement.lang==='en';
    for(const el of form.querySelectorAll('[data-ru]'))el.textContent=en?el.dataset.en:el.dataset.ru;
    if(none.checked)comment.querySelector('span').textContent=en?'If you’d like, tell us why you can’t make it (optional)':'Если хочешь, расскажи, почему не получится приехать (необязательно)';
    refreshPicker();
    if(greeting&&guest)greeting.nodeValue=en?guest.en:guest.ru;
    const single=!!guest&&!formal;
    const setWelcome=(selector,ru,eng)=>invitation.querySelector(selector).textContent=en?eng:ru;
    setWelcome('.welcome-call',single?'Приглашаем тебя на нашу свадьбу в Петербурге!':'Приглашаем вас на нашу свадьбу в Петербурге!',single?'Join us for our wedding in Saint Petersburg!':'Join us for our wedding in Saint Petersburg!');
    setWelcome('.welcome-period',registrationMode==='invited'?'С 17 по 20 июня — несколько летних дней вместе: регистрация, белые ночи, прогулки и встречи.':'С 17 по 20 июня — несколько летних дней вместе: белые ночи, прогулки и встречи.',registrationMode==='invited'?'17 to 20 June — a few summer days together: the wedding registration, White Nights, walks and get-togethers.':'17 to 20 June — a few summer days together: White Nights, walks and get-togethers.');
    setWelcome('.welcome-date','20 июня —','20 June —');
    setWelcome('.welcome-day-title','главный день нашей свадьбы','the main day of our wedding');
    setWelcome('.welcome-venue span','Александровский парк, Санкт-Петербург','Alexandrovsky Park, Saint Petersburg');
    const venueText=invitation.querySelector('.welcome-venue span');
    const venueParts=venueText.textContent.split(', ');
    const city=document.createElement('span');city.style.whiteSpace='nowrap';city.textContent=venueParts[1];
    venueText.replaceChildren(document.createTextNode(venueParts[0]+', '),city);
    setWelcome('.welcome-closing',single?'Очень ждём тебя!':'Очень ждём вас!',"We can't wait to see you!");
    setWelcome('.welcome-signature','Никита и Кристина','Nikita & Kristina');
    const detailUrl=new URL('program.html?day=17',location.href);
    if(guest&&!production)detailUrl.searchParams.set('guest',key);
    detailUrl.searchParams.set('lang',en?'en':'ru');
    for(const link of document.querySelectorAll('.guest-day-link,.programme-day-link')){
      link.href=detailUrl.href;
      if(link.matches('.programme-day-link'))link.textContent=en?'About the day':'Подробнее о дне';
    }
    if(mainRegistration&&guest?.registration==='invited'){
      const desc=mainRegistration.querySelector('.day-copy p');
      if(desc)desc.innerHTML=en?'Official wedding registration':'Официальная регистрация';
    }
    if(sectionHeading){
      sectionHeading.textContent=en?'Looking forward to seeing you!':'Ждём встречи!';
      let intro=section.querySelector('.guest-intro');
      if(!intro){
        intro=document.createElement('p');intro.className='guest-intro';
        const content=section.querySelector('.rsvp-content')||section;
        const previous=[...content.children].find(e=>e.tagName==='P'&&e!==intro);
        if(previous)previous.replaceWith(intro);else sectionHeading.after(intro);
      }
      intro.textContent=guest?(en?guest.introEn:guest.introRu):(en?'We’d love to share this special day with you. Let us know if you can make it.':'Нам очень хочется разделить с вами этот особенный день. Расскажите, получится ли у вас приехать.');
      sectionHeading.id='guest-rsvp-heading';
      form.querySelector('.guest-attendance').setAttribute('aria-labelledby',sectionHeading.id);
      form.querySelector('.guest-attendance legend').hidden=true;
    }
    form.querySelector('.guest-personal-note').textContent=guest?(none.checked?(en?guest.noEn:guest.noRu):(en?guest.endEn:guest.endRu)):(en?'Thank you for your response!':'Спасибо за ответ!');
    if(formal&&!en){
      const formalText={ 'Сможешь ли ты быть с нами?':'Сможете ли вы быть с нами?', 'Отметь, когда получится присоединиться к нам.':'Отметьте, когда получится присоединиться к нам.', 'Как планируешь приехать?':'Как планируете приехать?', 'Имя и фамилия твоего +1':'Имя и фамилия вашего +1', 'Будем ждать тебя на регистрации.':'Будем ждать вас на регистрации.', 'Твои ответы сохранятся, когда ты вернёшься к анкете.':'Ваши ответы сохранятся, когда вы вернётесь к анкете.', 'Если хочешь, расскажи, почему не получится приехать (необязательно)':'Если хотите, расскажите, почему не получится приехать (необязательно)'};
      for(const node of form.querySelectorAll('[data-ru]')){const t=node.textContent;node.textContent=formalText[t]||t.replace('Если тебе хочется','Если вам хочется').replace('отметь это тут','отметьте это тут').replace('прочитай, пожалуйста','прочитайте, пожалуйста');}
    }
    if(out.dataset.state==='unavailable')out.textContent=en?'We couldn’t send your response. Please try again later.':'Не удалось отправить ответ. Попробуй позже.';
    if(out.dataset.state==='companion-missing')out.textContent=en?'Select at least one event for your guest.':'Отметь хотя бы одно мероприятие для +1.';
    if(out.dataset.state==='delegated-missing')out.textContent=en?'Select at least one day for each guest who will attend.':'Отметь хотя бы один день для каждого гостя, который будет присутствовать.';
    if(out.dataset.state==='missing')out.textContent=en?'Please select at least one event.':'Выбери хотя бы одно мероприятие.';
  };
  function syncAttendance(){
    extra.hidden=!yes.checked;
    finish.hidden=!(yes.checked||none.checked||maybe?.checked);
    for(const el of extra.querySelectorAll('input,textarea'))el.disabled=!yes.checked;
    syncParty();syncResponseFields();
  }
  // Tab-scoped, guest-specific drafts: no network request and no RSVP submission.
  function saveDraft(){
    if(!draftEnabled||restoringDraft)return;
    const fields=[...form.querySelectorAll('input[name],textarea[name]')].map(e=>({name:e.name,value:e.value,checked:e.matches('[type=checkbox],[type=radio]')?e.checked:undefined}));
    try{sessionStorage.setItem(draftKey,JSON.stringify({fields,delegated:[...added.keys()]}))}catch{}
  }
  function restoreDraft(){
    if(!draftEnabled)return;
    let draft;try{draft=JSON.parse(sessionStorage.getItem(draftKey)||'null')}catch{return}
    if(!draft||!Array.isArray(draft.fields)||!Array.isArray(draft.delegated))return;
    for(const id of draft.delegated)addDelegatedPerson(directory.find(x=>x.id===id));
    for(const e of form.querySelectorAll('input[name],textarea[name]')){
      const choice=e.matches('[type=radio],[type=checkbox]');
      const field=draft.fields.find(f=>f&&f.name===e.name&&(!choice||f.value===e.value));
      if(!field)continue;
      if(choice)e.checked=field.checked===true;else if(typeof field.value==='string')e.value=field.value.slice(0,e.maxLength>=0?e.maxLength:undefined);
    }
    for(const block of added.values())block.dispatchEvent(new Event('change'));
  }
  form.addEventListener('change',e=>{
    if(e.target.name==='attendance')syncAttendance();
    syncParty();syncResponseFields();out.textContent='';delete out.dataset.state;syncLanguage();saveDraft();
  });
  form.addEventListener('input',saveDraft);
  restoreDraft();
  syncAttendance();
  restoringDraft=false;
  const summary=document.createElement('div');summary.className='guest-response-summary';summary.id='guest-response-summary';summary.hidden=true;form.after(summary);
  const t=(ru,en)=>document.documentElement.lang==='en'?en:ru;
  function restoreResponse(){
    const r=live?.response;if(!r)return;
    const set=(name,value)=>{const input=form.elements.namedItem(name);if(input&&'value'in input)input.value=value??'';};
    form.querySelector('[name=attendance][value="'+(r.attendance==='no'?'none':r.attendance)+'"]')?.click();
    for(const input of events)input.checked=(r.events||[]).includes(input.value);
    const interest=form.querySelector('[name=registration_interest]');if(interest)interest.checked=!!r.registration_interest;
    form.querySelector('[name=party][value="'+(r.plus_one?'plus-one':'solo')+'"]')?.click();
    set('companion_name',r.companion_name);for(const input of companionEvents)input.checked=(r.companion_events||[]).includes(input.value);
    set('diet',r.dietary_notes);set('comment',r.other_notes);syncAttendance();
  }
  function showSummary(){
    summary.replaceChildren();
    if(!personal){
      const p=document.createElement('p');p.textContent=live?.invalid?t('Не удалось открыть приглашение. Проверьте ссылку и обновите страницу.','Could not open your invitation. Check the link and reload.'):t('Чтобы ответить, откройте свою персональную ссылку-приглашение.','To RSVP, open your personal invitation link.');summary.append(p);return;
    }
    const r=live.response;if(!r)return;
    const p=document.createElement('p');p.dataset.type='body';
    p.textContent=r.attendance==='yes'?t(formal?'Как здорово, что вы будете!':'Как здорово, что ты будешь!','We’re so glad you can join us!'):r.attendance==='no'?t('Будем скучать! Спасибо за ответ.','We’ll miss you! Thank you for your response.'):t('Будем надеяться на встречу!','We hope to see you!');
    summary.append(p);
    if(r.attendance==='yes'){
      const details=document.createElement('p');details.dataset.type='body';details.textContent=[...(r.events||[]),...(r.registration_interest?['17']:[])].sort().map(day=>day+' '+t('июня','June')).join(' · ');
      if(details.textContent)summary.append(details);
      if(r.plus_one&&r.companion_name){const companion=document.createElement('p');companion.textContent='+1: '+r.companion_name;summary.append(companion)}
    }
    const button=document.createElement('button');button.type='button';button.className='guest-submit';button.dataset.type='button';button.dataset.ui='button';button.textContent=t('Изменить ответ','Edit response');button.onclick=()=>{summary.hidden=true;form.hidden=false;restoreResponse();form.scrollIntoView({block:'start'});};summary.append(button);
  }
  if(production){
    form.querySelector('.guest-delegated').hidden=true;
    if(!personal||live.response){form.hidden=true;summary.hidden=false;showSummary();if(personal)restoreResponse();if(location.hash==='#guest-rsvp')summary.scrollIntoView({block:'start'});}
    if(personal&&!live.response)form.querySelector('[name=party][value=solo]').checked=true;
    new MutationObserver(()=>{if(!summary.hidden)showSummary()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    form.addEventListener('submit',async e=>{
      e.preventDefault();if(!personal)return;
      const fd=new FormData(form),att=fd.get('attendance');
      const payload={action:'save',revision:live.revision,attendance:att==='none'?'no':att,events:fd.getAll('event'),
        registration_interest:fd.has('registration_interest'),plus_one:fd.get('party')==='plus-one',
        companion_name:String(fd.get('companion_name')||''),companion_events:fd.getAll('companion_event'),diet:String(fd.get('diet')||''),comment:String(fd.get('comment')||'')};
      const submit=form.querySelector('[type=submit]');submit.disabled=true;
      try{live=await window.weddingInviteRequest(payload,live.csrf);form.hidden=true;summary.hidden=false;showSummary();summary.scrollIntoView({block:'start'});}
      catch(error){out.textContent=error.message||t('Не удалось отправить ответ.','Could not save your response.');}
      finally{submit.disabled=false;}
    });
  }else{
  form.addEventListener('submit',e=>{e.preventDefault();const missingOther=yes.checked&&[...added.values()].some(b=>b.querySelector('input[type=radio][value=yes]').checked&&!b.querySelector('.guest-delegated-days input[type=checkbox]:checked'));out.dataset.state=missingOther?'delegated-missing':none.checked?'unavailable':!events.some(x=>x.checked)&&!form.querySelector('[name=registration_interest]')?.checked?'missing':!companion.hidden&&!companionEvents.some(x=>x.checked)?'companion-missing':'unavailable';syncLanguage()});
  }

  document.addEventListener('click',e=>{
    const button=e.target.closest('.hero-cta,.rsvp-cta,.mvp-compact-nav-link'+(production?',a[href*="#guest-rsvp"]':''));
    if(!button)return;
    if(production&&button.tagName==='A'){const target=new URL(button.href,location.href);const clean=p=>p.replace(/index\.html$/,'').replace(/\/$/,'');if(clean(target.pathname)!==clean(location.pathname))return;}
    if(button.classList.contains('mvp-compact-nav-link')&&!['Ответить','RSVP','Моё приглашение','My invitation'].includes(button.textContent.trim()))return;
    e.preventDefault();e.stopImmediatePropagation();
    (form.hidden?summary:form).scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  },true);
  new MutationObserver(syncLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  syncLanguage();
})();