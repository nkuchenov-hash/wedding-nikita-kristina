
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
    <fieldset><legend data-ru="К каким мероприятиям присоединишься?" data-en="Which events will you join?">К каким мероприятиям присоединишься?</legend>
      <label><input type="checkbox" name="event" value="18"><span data-ru="18 июня — вечер в Петербурге" data-en="18 June — evening in Saint Petersburg">18 июня — вечер в Петербурге</span></label>
      <label><input type="checkbox" name="event" value="20"><span data-ru="20 июня — свадебное торжество" data-en="20 June — wedding celebration">20 июня — свадебное торжество</span></label>
      <label><input type="checkbox" name="event" value="none"><span data-ru="К сожалению, не смогу" data-en="Unfortunately, I cannot attend">К сожалению, не смогу</span></label>
    </fieldset>
    <div class="guest-extra">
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
    <label class="guest-field"><span data-ru="Комментарий (необязательно)" data-en="Comment (optional)">Комментарий (необязательно)</span><textarea name="comment" rows="2" maxlength="500"></textarea></label>
    <p class="guest-personal-note"></p>
    <button class="guest-submit" type="submit" data-ru="Отправить ответ" data-en="Send response">Отправить ответ</button>
    <small data-ru="Предпросмотр: ответы пока не сохраняются." data-en="Preview: responses are not saved yet.">Предпросмотр: ответы пока не сохраняются.</small>
    <output aria-live="polite"></output>`;
  section.append(form);
  const none=form.querySelector('[value=none]'),extra=form.querySelector('.guest-extra'),events=[...form.querySelectorAll('[name=event]')],out=form.querySelector('output');
  const syncLanguage=()=>{
    const en=document.documentElement.lang==='en';
    for(const el of form.querySelectorAll('[data-ru]'))el.textContent=en?el.dataset.en:el.dataset.ru;
    if(greeting&&guest)greeting.nodeValue=en?guest.en:guest.ru;
    form.querySelector('.guest-personal-note').textContent=guest?(en?guest.endEn:guest.endRu):(en?'We look forward to hearing from you!':'Будем ждать вашего ответа!');
    if(out.dataset.state==='preview')out.textContent=en?'Preview only. Your response has not been submitted.':'Предпросмотр: ответ не отправлен.';
    if(out.dataset.state==='missing')out.textContent=en?'Please select an event or indicate that you cannot attend.':'Выбери мероприятие или отметь, что не сможешь прийти.';
  };
  form.addEventListener('change',e=>{
    if(e.target.name!=='event')return;
    if(e.target===none&&none.checked)events.filter(x=>x!==none).forEach(x=>x.checked=false);
    else if(e.target.checked)none.checked=false;
    extra.hidden=none.checked;
    for(const el of extra.querySelectorAll('input'))el.disabled=none.checked;
    out.textContent='';delete out.dataset.state;
  });
  form.addEventListener('submit',e=>{e.preventDefault();out.dataset.state=events.some(x=>x.checked)?'preview':'missing';syncLanguage()});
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