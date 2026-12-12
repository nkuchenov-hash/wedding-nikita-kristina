
;(()=>{
  const section=document.querySelector('.rsvp');
  if(!section)return;
  // Demo record only; real invite IDs, attendance permissions and responses will come from the backend.
  const demos={fredis:{ru:'Дорогой Фредис!',en:'Dear Fredis!',endRu:'Фредис, будем ждать твоего ответа!',endEn:'Fredis, we look forward to hearing from you!'}};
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
      <div class="guest-program-note">
        <p data-ru="Главный день нашей свадьбы — 20 июня. В этот день мы собираемся на торжество в Александровском парке." data-en="20 June is our main wedding day. We’ll celebrate together in Alexandrovsky Park.">Главный день нашей свадьбы — 20 июня. В этот день мы собираемся на торжество в Александровском парке.</p>
        <p data-ru="Если получится приехать раньше, будем рады провести вместе вечер 18 июня, погулять по Петербургу и посмотреть на развод мостов. 19 июня оставляем свободным для отдыха." data-en="If you can arrive earlier, we’d love to spend the evening of 18 June together, explore Saint Petersburg and watch the drawbridges open. 19 June is a free day to relax.">Если получится приехать раньше, будем рады провести вместе вечер 18 июня, погулять по Петербургу и посмотреть на развод мостов. 19 июня оставляем свободным для отдыха.</p>
      </div>
      <fieldset class="guest-events"><legend data-ru="К каким мероприятиям присоединишься?" data-en="Which events will you join?">К каким мероприятиям присоединишься?</legend>
        <label><input type="checkbox" name="event" value="20"><span><strong data-ru="20 июня — свадебное торжество" data-en="20 June — wedding celebration">20 июня — свадебное торжество</strong><small data-ru="Главный день" data-en="Main wedding day">Главный день</small></span></label>
        <label><input type="checkbox" name="event" value="18"><span data-ru="18 июня — вечер в Петербурге и развод мостов" data-en="18 June — evening in Saint Petersburg and the drawbridges">18 июня — вечер в Петербурге и развод мостов</span></label>
      </fieldset>
      <fieldset><legend data-ru="Предпочтения по напиткам" data-en="Drink preferences">Предпочтения по напиткам</legend>
        <div class="guest-drinks">
          <label><input type="checkbox" name="drink" value="wine"><span data-ru="Вино" data-en="Wine">Вино</span></label>
          <label><input type="checkbox" name="drink" value="sparkling"><span data-ru="Игристое" data-en="Sparkling wine">Игристое</span></label>
          <label><input type="checkbox" name="drink" value="spirits"><span data-ru="Крепкие напитки" data-en="Spirits">Крепкие напитки</span></label>
          <label><input type="checkbox" name="drink" value="soft"><span data-ru="Безалкогольные" data-en="Non-alcoholic">Безалкогольные</span></label>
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
  const syncLanguage=()=>{
    const en=document.documentElement.lang==='en';
    for(const el of form.querySelectorAll('[data-ru]'))el.textContent=en?el.dataset.en:el.dataset.ru;
    if(greeting&&guest)greeting.nodeValue=en?guest.en:guest.ru;
    if(sectionHeading){
      sectionHeading.textContent=en?'Looking forward to seeing you!':'Ждём встречи!';
      let intro=section.querySelector('.guest-intro');
      if(!intro){
        intro=document.createElement('p');intro.className='guest-intro';
        const content=section.querySelector('.rsvp-content')||section;
        const previous=[...content.children].find(e=>e.tagName==='P'&&e!==intro);
        if(previous)previous.replaceWith(intro);else sectionHeading.after(intro);
      }
      intro.textContent=guest?(en?'Fredis, we’d love to share this special day with you. Let us know if you can make it.':'Фредис, нам очень хочется разделить с тобой этот особенный день. Расскажи, получится ли у тебя приехать.'):(en?'We’d love to share this special day with you. Let us know if you can make it.':'Нам очень хочется разделить с вами этот особенный день. Расскажите, получится ли у вас приехать.');
      sectionHeading.id='guest-rsvp-heading';
      form.querySelector('.guest-attendance').setAttribute('aria-labelledby',sectionHeading.id);
      form.querySelector('.guest-attendance legend').hidden=true;
    }
    form.querySelector('.guest-personal-note').textContent=guest?(none.checked?(en?'Fredis, thank you for letting us know!':'Фредис, спасибо, что сообщил!'):(en?'Fredis, we can’t wait to see you!':'Фредис, с нетерпением ждём встречи!')):(en?'Thank you for your response!':'Спасибо за ответ!');
    if(out.dataset.state==='preview')out.textContent=en?'Preview only. Your response has not been submitted.':'Предпросмотр: ответ не отправлен.';
    if(out.dataset.state==='missing')out.textContent=en?'Please select at least one event.':'Выбери хотя бы одно мероприятие.';
  };
  form.addEventListener('change',e=>{
    if(e.target.name==='attendance'){
      extra.hidden=!yes.checked;
      finish.hidden=!(yes.checked||none.checked);
      for(const el of extra.querySelectorAll('input,textarea'))el.disabled=!yes.checked;
    }
    out.textContent='';delete out.dataset.state;syncLanguage();
  });
  for(const el of extra.querySelectorAll('input,textarea'))el.disabled=true;
  form.addEventListener('submit',e=>{e.preventDefault();out.dataset.state=none.checked||(yes.checked&&events.some(x=>x.checked))?'preview':'missing';syncLanguage()});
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