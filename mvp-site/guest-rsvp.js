
;(()=>{
  const section=document.querySelector('.rsvp');
  if(!section)return;
  // Demo record only; real invite IDs, attendance permissions and responses will come from the backend.
  const demos=window.weddingGuestPreviews||{};
  const key=new URLSearchParams(location.search).get('guest');
  const guest=Object.hasOwn(demos,key)?demos[key]:null;
  const welcome=document.querySelector('.welcome-text');
  const walker=document.createTreeWalker(welcome,NodeFilter.SHOW_TEXT);
  let greeting=null;
  while(walker.nextNode()){if(['Дорогие друзья!','Dear friends!'].includes(walker.currentNode.nodeValue.trim())){greeting=walker.currentNode;break;}}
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
          <label class="guest-schedule-row"><span class="guest-date"><strong>18</strong><small data-ru="июня" data-en="June">июня</small></span><span class="guest-event-text"><strong data-ru="Вечер в Петербурге" data-en="Evening in Saint Petersburg">Вечер в Петербурге</strong><small data-ru="Прогулка и развод мостов. По желанию." data-en="A walk and the drawbridges. Optional.">Прогулка и развод мостов. По желанию.</small></span><input type="checkbox" name="event" value="18"></label>
          <div class="guest-schedule-row guest-free-day"><span class="guest-date"><strong>19</strong><small data-ru="июня" data-en="June">июня</small></span><span class="guest-event-text"><strong data-ru="Свободный день" data-en="Free day">Свободный день</strong><small data-ru="Отдыхаем, каждый в своём ритме." data-en="Relax at your own pace.">Отдыхаем, каждый в своём ритме.</small></span></div>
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
            <label><input type="checkbox" name="companion_event" value="20"><span data-ru="20 июня — торжество" data-en="20 June — celebration">20 июня — торжество</span></label>
          </fieldset>
        </div>
      </fieldset>
      <label class="guest-field"><span data-ru="Пищевые ограничения или аллергии (если есть)" data-en="Dietary requirements or allergies (if any)">Пищевые ограничения или аллергии (если есть)</span><input type="text" name="diet" maxlength="250"></label>
    </div>
    <div class="guest-finish" hidden>
    <label class="guest-field"><span data-ru="Комментарий (необязательно)" data-en="Comment (optional)">Комментарий (необязательно)</span><textarea name="comment" rows="2" maxlength="500"></textarea></label>
    <p class="guest-personal-note"></p>
    <button class="guest-submit" type="submit" data-ru="Отправить ответ" data-en="Send response">Отправить ответ</button>
    <small data-ru="Предпросмотр: ответы пока не сохраняются." data-en="Preview: responses are not saved yet.">Предпросмотр: ответы пока не сохраняются.</small>
    <output aria-live="polite"></output></div>`;
  const registration=form.querySelector('.guest-registration-row');
  const registrationMode=guest?.registration||'interest';
  if(registrationMode==='hidden')registration.remove();
  else {
    const invited=registrationMode==='invited';
    registration.innerHTML=`
      <label class="guest-schedule-row guest-reg"><span class="guest-date"><strong>17</strong><small data-ru="июня" data-en="June">июня</small></span><span class="guest-event-text"><strong data-ru="Официальная регистрация" data-en="Wedding registration">Официальная регистрация</strong><small data-ru="Усадьба Марьино" data-en="Maryino Estate">Усадьба Марьино</small><small class="guest-reg-note" data-ru="${invited?'Будем ждать тебя на регистрации.':'Если тебе хочется разделить с нами и этот день, отметь это в анкете. Обсудим детали отдельно.'}" data-en="${invited?'We look forward to seeing you at the registration.':'If you would like to share this day with us too, let us know in the RSVP. We’ll discuss the details separately.'}"></small></span><input type="checkbox" name="${invited?'event':'registration_interest'}" value="17"></label>
      <a class="guest-day-link" href="program.html?day=17" data-ru="Подробнее о 17 июня и как добраться" data-en="More about 17 June and getting there">Подробнее о 17 июня и как добраться</a>`;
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
  const syncLanguage=()=>{
    const en=document.documentElement.lang==='en';
    for(const el of form.querySelectorAll('[data-ru]'))el.textContent=en?el.dataset.en:el.dataset.ru;
    if(greeting&&guest)greeting.nodeValue=en?guest.en:guest.ru;
    const detailUrl=new URL('program.html?day=17',location.href);
    if(guest)detailUrl.searchParams.set('guest',key);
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
    if(out.dataset.state==='preview')out.textContent=en?'Preview only. Your response has not been submitted.':'Предпросмотр: ответ не отправлен.';
    if(out.dataset.state==='companion-missing')out.textContent=en?'Select at least one event for your guest.':'Отметь хотя бы одно мероприятие для +1.';
    if(out.dataset.state==='missing')out.textContent=en?'Please select at least one event.':'Выбери хотя бы одно мероприятие.';
  };
  form.addEventListener('change',e=>{
    if(e.target.name==='attendance'){
      extra.hidden=!yes.checked;
      finish.hidden=!(yes.checked||none.checked);
      for(const el of extra.querySelectorAll('input,textarea'))el.disabled=!yes.checked;
    }
    syncParty();out.textContent='';delete out.dataset.state;syncLanguage();
  });
  for(const el of extra.querySelectorAll('input,textarea'))el.disabled=true;
  syncParty();
  form.addEventListener('submit',e=>{e.preventDefault();out.dataset.state=none.checked?'preview':!events.some(x=>x.checked)&&!form.querySelector('[name=registration_interest]')?.checked?'missing':!companion.hidden&&!companionEvents.some(x=>x.checked)?'companion-missing':'preview';syncLanguage()});
  document.addEventListener('click',e=>{
    const button=e.target.closest('.hero-cta,.rsvp-cta,.mvp-compact-nav-link');
    if(!button)return;
    if(button.classList.contains('mvp-compact-nav-link')&&!['Ответить','RSVP'].includes(button.textContent.trim()))return;
    e.preventDefault();e.stopImmediatePropagation();
    form.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  },true);
  new MutationObserver(syncLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  syncLanguage();
})();