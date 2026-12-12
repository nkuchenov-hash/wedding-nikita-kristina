
;(()=>{
 const p=new URLSearchParams(location.search),key=p.get('guest'),guest=window.weddingGuestPreviews?.[key],mode=guest?.registration||'interest';
 const program=document.querySelector('.program');if(!program)return;
 const page=location.pathname.endsWith('/program.html'),dates=mode==='hidden'?['18','19','20']:['17','18','19','20'];
 const lang=()=>document.documentElement.lang==='en'?'en':'ru',t=(ru,en)=>lang()==='en'?en:ru;
 let selected=dates.includes(p.get('day'))?p.get('day'):'20';
 function url(path,day,hash){const u=new URL(path,location.href);if(key)u.searchParams.set('guest',key);u.searchParams.set('lang',lang());if(day)u.searchParams.set('day',day);if(hash)u.hash=hash;return u.href}
 function go(path,day,hash){if(window.parent!==window&&typeof window.parent.showWeddingPage==='function')window.parent.showWeddingPage(path,day,hash);else location.href=url(path,day,hash)}
 const info={
  "17": [
    [
      "Скажем друг другу «Да!»",
      "We’re saying “I do!”"
    ],
    [
      "Усадьба Марьино · 14:00",
      "Maryino Estate · 2:00 pm"
    ],
    [
      "В этот день мы официально станем мужем и женой: выездную государственную регистрацию проведёт Тосненский ЗАГС. Марьино — историческое имение Строгановых и Голицыных с дворцом XIX века, английским парком и живописными прудами. Церемонию проведём в камерном кругу: места ограничены, приглашения на регистрацию отправляем отдельно.",
      "This is the day we officially become husband and wife. Our legal marriage ceremony will be conducted by the Tosno Civil Registry Office. Maryino is the historic Stroganov and Golitsyn estate, with a nineteenth-century palace, an English landscape garden and picturesque ponds. We’re keeping the ceremony intimate, with limited places and separate invitations."
    ],
    [
      "Ориентировочно к 13:00 — прибытие приглашённых на церемонию. Время встречи ещё уточним.\n14:00–14:30 — регистрация брака.\nПосле — поздравления, фотографии и семейный обед в узком кругу. Для остальных гостей — свободное время в усадьбе. Общий банкет и экскурсию в этот день не организуем.",
      "Around 1:00 pm — suggested arrival for ceremony guests; the meeting time is still to be confirmed.\n2:00–2:30 pm — legal marriage ceremony.\nAfterwards — congratulations, photos and a private family lunch. Other guests can explore the estate independently; there is no group reception or organised tour that day."
    ],
    [
      "Ленинградская область, Тосненский район, деревня Андрианово, 72. На автомобиле или такси; можно объединиться в свадебном чате. На общественном транспорте: электричка с Московского вокзала до Тосно либо автобус № 610 от «Купчино» до Тосно, далее автобус № 326 до усадьбы или местное такси. Расписание проверьте ближе к поездке.",
      "72 Andrianovo Village, Tosno District, Leningrad Region. Travel by car or taxi, or arrange a shared ride in our wedding chat. By public transport: a suburban train from Moskovsky Railway Station or bus 610 from Kupchino to Tosno, then bus 326 to the estate or a local taxi. Check timetables closer to your visit."
    ]
  ],
  "18": [
    [
      "Белые ночи и приключения",
      "White Nights & adventures"
    ],
    [
      "Санкт-Петербург · вечер",
      "Saint Petersburg · evening"
    ],
    [
      "Наш первый полный день в новом семейном статусе! Хотим провести вечер с друзьями, познакомить вас друг с другом и вместе насладиться Петербургом в белые ночи.",
      "Our first full day as a married couple! We’d love to spend the evening with friends, introduce you to one another and enjoy Saint Petersburg during the White Nights."
    ],
    [
      "В планах — прогулки по городу, возможно, крыши, кораблик, бары и танцы. И, конечно, развод мостов! Присоединяйтесь в удобное время: всё добровольно, каждый самостоятельно оплачивает билеты, еду, напитки и развлечения.",
      "We’re thinking city walks, perhaps rooftop views, a boat trip, bars and dancing — and, of course, watching the bridges open! Join whenever you like. Everything is optional, and everyone covers their own tickets, meals, drinks and activities."
    ],
    [
      "Точные время и место встречи сообщим ближе к дате в общем свадебном чате.",
      "We’ll share meeting times and places in our wedding group chat closer to the date."
    ]
  ],
  "19": [
    [
      "Затишье перед свадьбой",
      "The calm before the party"
    ],
    [
      "Санкт-Петербург · свободный день",
      "Saint Petersburg · free day"
    ],
    [
      "После пятничных приключений оставим субботу для отдыха: поздних завтраков, кофе, прогулок, музеев, парков и встреч с друзьями.",
      "After Friday’s adventures, Saturday is for taking it easy: late breakfasts, coffee, walks, museums, parks and catching up with friends."
    ],
    [
      "Возможно, предложим небольшую совместную прогулку, но обязательной программы нет. Каждый выбирает свой ритм и самостоятельно оплачивает досуг. Мы постараемся лечь пораньше, а белые ночи для вас продолжаются! Главное — не проспите воскресенье.",
      "We may suggest a relaxed walk, but nothing is compulsory. Enjoy the city at your own pace and cover your own activities. We’ll try to get an early night, but the White Nights are still yours — just don’t sleep through Sunday!"
    ],
    [
      "Если появится совместный план, сообщим в свадебном чате. Там же можно найти компанию для прогулок.",
      "If we arrange a get-together, we’ll share it in the wedding chat. You can also find company for exploring the city there."
    ]
  ],
  "20": [
    [
      "А теперь гуляем!",
      "Let’s celebrate!"
    ],
    [
      "Александровский парк · 16:00–23:00",
      "Alexandrovsky Park · 4:00–11:00 pm"
    ],
    [
      "Вот он, наш главный день! Хотим собрать всех наших родных, близких и друзей из разных городов и стран. Даже если не получается приехать в предыдущие дни, именно 20 июня мы особенно ждём каждого из вас.",
      "This is our big day! We want to bring together our family and friends from different cities and countries. Even if you cannot join us on the preceding days, Sunday is the day we especially hope to see every one of you."
    ],
    [
      "С 16:00 до 23:00 — свадебное торжество, музыка, танцы, ужин, выступления и сюрпризы. Готовьте красивые наряды, удобную для танцев обувь и хорошее настроение! Формат 18+. Подробный тайминг сообщим позднее.",
      "From 4:00 to 11:00 pm — our wedding celebration, music, dancing, dinner, performances and surprises. Bring your favourite outfit, comfortable dancing shoes and a festive mood! Adults only (18+). A detailed schedule will follow."
    ],
    [
      "Санкт-Петербург, Александровский парк. Название площадки, точный адрес и маршрут добавим отдельно.",
      "Alexandrovsky Park, Saint Petersburg. The venue name, exact address and directions will be added separately."
    ]
  ]
};
 const extra={"17":[[["Чем заняться в Марьино","Things to do at Maryino"],["Английский парк, дворец и экскурсии, ферма с животными, конные прогулки, ресторан и кафе. В сезон возможны лодки и велосипеды; работу проката в четверг уточним.","Explore the English garden, palace tours, the farm, horse riding, restaurant and cafés. Boats and bicycles may be available in season; Thursday availability is to be confirmed."]],[["Билеты и расходы","Tickets and costs"],["По условиям 2026 года вход в парк — 1 000 ₽; ферма и выставочный зал входят в билет. Экскурсии, конные прогулки, питание, проживание и СПА могут оплачиваться отдельно. Актуальные цены на июнь 2027 года уточняйте у усадьбы. Билет в парк не гарантирует доступ к регистрации.","Under the 2026 conditions, park admission is RUB 1,000, including the farm and exhibition hall. Palace tours, horse riding, meals, accommodation and spa may cost extra. Check June 2027 prices with the estate. Park admission does not guarantee access to the ceremony."]],[["Если хочется остаться на ночь","Staying overnight"],["Мы планируем остаться в Марьино с 17 на 18 июня. При желании можно самостоятельно забронировать номер и устроить себе небольшой загородный отдых; возможно, увидимся утром за завтраком.","We’re planning to stay at Maryino from 17 to 18 June. Feel free to book your own room and enjoy a countryside break; perhaps we’ll see you at breakfast."]]],"18":[],"19":[],"20":[]};
 const photos={"17":{"src":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/%D0%A3%D1%81%D0%B0%D0%B4%D1%8C%D0%B1%D0%B0_%D0%A1%D1%82%D1%80%D0%BE%D0%B3%D0%B0%D0%BD%D0%BE%D0%B2%D1%8B%D1%85_%22%D0%9C%D0%B0%D1%80%D1%8C%D0%B8%D0%BD%D0%BE%22.jpg/1280px-%D0%A3%D1%81%D0%B0%D0%B4%D1%8C%D0%B1%D0%B0_%D0%A1%D1%82%D1%80%D0%BE%D0%B3%D0%B0%D0%BD%D0%BE%D0%B2%D1%8B%D1%85_%22%D0%9C%D0%B0%D1%80%D1%8C%D0%B8%D0%BD%D0%BE%22.jpg","href":"https://commons.wikimedia.org/wiki/File:%D0%A3%D1%81%D0%B0%D0%B4%D1%8C%D0%B1%D0%B0_%D0%A1%D1%82%D1%80%D0%BE%D0%B3%D0%B0%D0%BD%D0%BE%D0%B2%D1%8B%D1%85_%22%D0%9C%D0%B0%D1%80%D1%8C%D0%B8%D0%BD%D0%BE%22.jpg","credit":"Степанов К. А. · CC BY-SA 3.0","license":"https://creativecommons.org/licenses/by-sa/3.0/","alt":["Усадьба Марьино, дворец Строгановых","Maryino Estate, Stroganov palace"]},"18":{"src":"https://images.unsplash.com/photo-1556610961-2fecc5927173?auto=format&fit=crop&w=1400&q=85","href":"https://unsplash.com/photos/gray-concrete-bridge-pwuzRFG4Dm4","credit":"Hu Chen · Unsplash","license":"https://unsplash.com/license","alt":["Развод моста над Невой в белую ночь","A raised bridge over the Neva during the White Nights"]},"19":{"src":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/%D0%A1%D0%B0%D0%BD%D0%BA%D1%82-%D0%9F%D0%B5%D1%82%D0%B5%D1%80%D0%B1%D1%83%D1%80%D0%B3%2C_%D0%9B%D0%B5%D1%82%D0%BD%D0%B8%D0%B9_%D1%81%D0%B0%D0%B4._%D0%93%D0%BB%D0%B0%D0%B2%D0%BD%D0%B0%D1%8F_%D0%B0%D0%BB%D0%BB%D0%B5%D1%8F_1.jpg/1280px-%D0%A1%D0%B0%D0%BD%D0%BA%D1%82-%D0%9F%D0%B5%D1%82%D0%B5%D1%80%D0%B1%D1%83%D1%80%D0%B3%2C_%D0%9B%D0%B5%D1%82%D0%BD%D0%B8%D0%B9_%D1%81%D0%B0%D0%B4._%D0%93%D0%BB%D0%B0%D0%B2%D0%BD%D0%B0%D1%8F_%D0%B0%D0%BB%D0%BB%D0%B5%D1%8F_1.jpg","href":"https://commons.wikimedia.org/wiki/File:%D0%A1%D0%B0%D0%BD%D0%BA%D1%82-%D0%9F%D0%B5%D1%82%D0%B5%D1%80%D0%B1%D1%83%D1%80%D0%B3%2C_%D0%9B%D0%B5%D1%82%D0%BD%D0%B8%D0%B9_%D1%81%D0%B0%D0%B4._%D0%93%D0%BB%D0%B0%D0%B2%D0%BD%D0%B0%D1%8F_%D0%B0%D0%BB%D0%BB%D0%B5%D1%8F_1.jpg","credit":"Игорь Гордеев · CC BY-SA 4.0","license":"https://creativecommons.org/licenses/by-sa/4.0/","alt":["Летний сад в Санкт-Петербурге","Summer Garden in Saint Petersburg"]}};
 if(page){
 document.documentElement.classList.add('programme-view');
 const panel=document.createElement('div');panel.className='programme-detail';
 panel.innerHTML='<div class="programme-tabs" role="tablist"></div><article class="programme-paper" role="tabpanel" id="programme-panel"><div class="programme-image"><img alt=""><p class="programme-credit" style="font-size:16px;line-height:1.4;margin:8px 0 0"></p></div><div class="programme-description"><p class="programme-kicker"></p><h3></h3><p class="programme-place"></p><p class="programme-intro"></p><h4 class="programme-plan-title"></h4><p class="programme-plan"></p><h4 class="programme-travel-title"></h4><p class="programme-travel"></p><div class="programme-extra"></div><p class="programme-personal"></p><div class="programme-chat"></div><a class="cta programme-reply"></a></div></article>';
 program.append(panel);const tabs=panel.querySelector('.programme-tabs');
 for(const day of dates){const b=document.createElement('button');b.type='button';b.dataset.day=day;b.id='programme-tab-'+day;b.setAttribute('role','tab');b.setAttribute('aria-controls','programme-panel');tabs.append(b);b.onclick=()=>selectDay(day,true);b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const i=dates.indexOf(day),n=e.key==='Home'?0:e.key==='End'?dates.length-1:(i+(e.key==='ArrowRight'?1:-1)+dates.length)%dates.length;selectDay(dates[n],true);tabs.querySelector('[data-day="'+dates[n]+'"]').focus()}}
 const put=(q,v)=>panel.querySelector(q).textContent=v;
 function render(){const i=lang()==='en'?1:0,d=info[selected];for(const b of tabs.children){b.textContent=b.dataset.day+t(' июня',' June');b.setAttribute('aria-selected',String(b.dataset.day===selected));b.tabIndex=b.dataset.day===selected?0:-1}
 panel.querySelector('#programme-panel').setAttribute('aria-labelledby','programme-tab-'+selected);
 const photo=panel.querySelector('.programme-image img'),original=program.querySelector('[data-photo-slot="day-'+selected+'"]');const fallback=original?.getAttribute('src')||'assets/day-petersburg-reference.png', chosen=photos[selected],credit=panel.querySelector('.programme-credit');photo.onerror=null;credit.replaceChildren();if(chosen){const author=document.createElement('a');author.href=chosen.href;author.textContent=chosen.credit;author.target='_blank';author.rel='noopener noreferrer';credit.append(author,' · ');const license=document.createElement('a');license.href=chosen.license;license.textContent=t('Лицензия','License');license.target='_blank';license.rel='noopener noreferrer';credit.append(license);photo.alt=chosen.alt[i];photo.referrerPolicy='no-referrer';photo.onerror=()=>{photo.onerror=null;photo.src=fallback;credit.textContent=t('Иллюстрация','Illustration');photo.alt=d[0][i]};photo.src=chosen.src;}else{photo.src=fallback;photo.alt=t('Иллюстрация свадебного ужина','Wedding dinner illustration');credit.textContent=t('Иллюстрация атмосферы торжества','Illustrative wedding atmosphere');}
 put('.programme-kicker',selected==='20'?t('Главный день нашей свадьбы','Our main wedding day'):selected+t(' июня',' June'));put('h3',d[0][i]);put('.programme-place',d[1][i]);put('.programme-intro',d[2][i]);put('.programme-plan-title',t('Программа дня','The plan for the day'));put('.programme-plan',d[3][i]);panel.querySelector('.programme-plan').style.whiteSpace='pre-line';put('.programme-travel-title',selected==='17'||selected==='20'?t('Как добраться','Getting there'):t('Где и когда встречаемся','Where and when we meet'));put('.programme-travel',d[4][i]);
 const details=panel.querySelector('.programme-extra');details.replaceChildren();for(const block of extra[selected]){const h=document.createElement('h4'),p=document.createElement('p');h.textContent=block[0][i];p.textContent=block[1][i];details.append(h,p)}if(selected==='17'){const a=document.createElement('a');a.href='https://usadbamaryino.com/';a.target='_blank';a.rel='noopener noreferrer';a.textContent=t('Официальный сайт усадьбы','Official estate website');const p=document.createElement('p');p.append(a);details.append(p)}
 const chat=panel.querySelector('.programme-chat');chat.replaceChildren();if(selected!=='20'){const h=document.createElement('h4'),p=document.createElement('p');h.textContent=t('Свадебный чат','Wedding group chat');p.textContent=t('В общем чате можно будет познакомиться, найти компанию для прогулок, договориться о совместных поездках и узнать актуальные планы.','In our group chat you’ll be able to meet other guests, find company for walks, arrange shared rides and get the latest plans.');chat.append(h,p)} 
 const note=panel.querySelector('.programme-personal');note.hidden=selected!=='17';note.textContent=mode==='invited'?t('Будем ждать тебя на регистрации.','We look forward to seeing you at the registration.'):t('Если хочется разделить с нами этот день, отметь это в анкете заранее. Возможность присутствовать на церемонии согласуем отдельно; можно также самостоятельно посетить усадьбу по билету.','If you would like to share this day with us, let us know in the RSVP in advance. We’ll confirm whether you can attend the ceremony separately; you can also visit the estate independently with a park ticket.');
 const reply=panel.querySelector('.programme-reply');reply.textContent=t('К анкете','RSVP');reply.href=url('./',null,'guest-rsvp');document.title=t('Никита и Кристина — Программа','Nikita & Kristina — Schedule')}
 function selectDay(day,notify){if(!dates.includes(day))return;selected=day;const u=new URL(location.href);u.searchParams.set('day',day);history.replaceState(null,'',u);render();if(notify&&window.parent!==window&&typeof window.parent.syncWeddingDay==='function')window.parent.syncWeddingDay(day,window)}
 window.setWeddingProgrammeDay=day=>selectDay(day,false);panel.querySelector('.programme-reply').onclick=e=>{e.preventDefault();go('./',null,'guest-rsvp')};render();new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 }
 const nav=[...document.querySelectorAll('.mvp-compact-nav-link')];
 function update(){for(const a of document.querySelectorAll('.guest-day-link,.programme-day-link'))a.href=url('program.html','17');for(const a of nav){const text=a.textContent.trim();if(['Программа','Schedule'].includes(text)){a.href=url('program.html','20');if(page)a.setAttribute('aria-current','page')}else if(page){if(['Главная','Home'].includes(text))a.href=url('./');if(['Ответить','RSVP'].includes(text))a.href=url('./',null,'guest-rsvp');if(['Локации','Locations'].includes(text))a.href=url('./',null,'locations')}}}
 update();new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 window.addEventListener('click',e=>{const a=e.target.closest('.mvp-compact-nav-link,.guest-day-link,.programme-day-link,.hero-cta');if(!a)return;const text=a.textContent.trim(),isProgram=['Программа','Schedule'].includes(text)||a.matches('.guest-day-link,.programme-day-link');if(isProgram){e.preventDefault();e.stopImmediatePropagation();if(page&&['Программа','Schedule'].includes(text))return;go('program.html',a.matches('.guest-day-link,.programme-day-link')?'17':'20');return}if(page&&(['Главная','Home','Ответить','RSVP','Локации','Locations'].includes(text)||a.matches('.hero-cta'))){e.preventDefault();e.stopImmediatePropagation();go('./',null,a.matches('.hero-cta')||['Ответить','RSVP'].includes(text)?'guest-rsvp':['Локации','Locations'].includes(text)?'locations':'')}},true);
})();