
;(()=>{
 const p=new URLSearchParams(location.search),key=p.get('guest'),guest=window.weddingGuestPreviews?.[key],mode=guest?.registration||'interest';
 const program=document.querySelector('.program');if(!program)return;
 const page=location.pathname.endsWith('/program.html'),dates=mode==='hidden'?['18','19','20']:['17','18','19','20'];
 const lang=()=>document.documentElement.lang==='en'?'en':'ru',t=(ru,en)=>lang()==='en'?en:ru;
 let selected=dates.includes(p.get('day'))?p.get('day'):'20';
 function url(path,day,hash){const u=new URL(path,location.href);if(key)u.searchParams.set('guest',key);u.searchParams.set('lang',lang());if(day)u.searchParams.set('day',day);if(hash)u.hash=hash;return u.href}
 function go(path,day,hash){if(window.parent!==window&&typeof window.parent.showWeddingPage==='function')window.parent.showWeddingPage(path,day,hash);else location.href=url(path,day,hash)}
 const info={"17":[["Скажем друг другу «Да!»","We’re saying “I do!”"],["Усадьба Марьино · 14:00","Maryino Estate · 2:00 pm"],["В этот день мы официально станем мужем и женой: выездную государственную регистрацию проведёт Тосненский ЗАГС. Марьино — историческое имение Строгановых и Голицыных с дворцом XIX века, английским парком и живописными прудами. Церемонию проведём в камерном кругу: места ограничены, приглашения на регистрацию отправляем отдельно.","This is the day we officially become husband and wife. Our legal marriage ceremony will be conducted by the Tosno Civil Registry Office. Maryino is the historic Stroganov and Golitsyn estate, with a nineteenth-century palace, an English landscape garden and picturesque ponds. We’re keeping the ceremony intimate, with limited places and separate invitations."],["Ориентировочно к 13:00 — прибытие приглашённых на церемонию. Время встречи ещё уточним.\n14:00–14:30 — регистрация брака.\nПосле — поздравления, фотографии и семейный обед в узком кругу. Для остальных гостей — свободное время в усадьбе. Общий банкет и экскурсию в этот день не организуем.","Around 1:00 pm — suggested arrival for ceremony guests; the meeting time is still to be confirmed.\n2:00–2:30 pm — legal marriage ceremony.\nAfterwards — congratulations, photos and a private family lunch. Other guests can explore the estate independently; there is no group reception or organised tour that day."],["Ленинградская область, Тосненский район, деревня Андрианово, 72. Варианты маршрута и карта — ниже.","72 Andrianovo, Tosno District, Leningrad Region. Directions and map are below."]],"18":[["Белые ночи и приключения","White Nights & adventures"],["Санкт-Петербург · вечер","Saint Petersburg · evening"],["Наш первый полный день в новом семейном статусе! Хотим провести вечер с друзьями, познакомить вас друг с другом и вместе насладиться Петербургом в белые ночи.","Our first full day as a married couple! We’d love to spend the evening with friends, introduce you to one another and enjoy Saint Petersburg during the White Nights."],["В планах — прогулки по городу, возможно, крыши, кораблик, бары и танцы. И, конечно, развод мостов! Присоединяйтесь в удобное время: всё добровольно, каждый самостоятельно оплачивает билеты, еду, напитки и развлечения.","We’re thinking city walks, perhaps rooftop views, a boat trip, bars and dancing — and, of course, watching the bridges open! Join whenever you like. Everything is optional, and everyone covers their own tickets, meals, drinks and activities."],["Точные время и место встречи сообщим ближе к дате в общем свадебном чате.","We’ll share meeting times and places in our wedding group chat closer to the date."]],"19":[["Затишье перед свадьбой","The calm before the party"],["Санкт-Петербург · свободный день","Saint Petersburg · free day"],["После пятничных приключений оставим субботу для отдыха: поздних завтраков, кофе, прогулок, музеев, парков и встреч с друзьями.","After Friday’s adventures, Saturday is for taking it easy: late breakfasts, coffee, walks, museums, parks and catching up with friends."],["Возможно, предложим небольшую совместную прогулку, но обязательной программы нет. Каждый выбирает свой ритм и самостоятельно оплачивает досуг. Мы постараемся лечь пораньше, а белые ночи для вас продолжаются! Главное — не проспите воскресенье.","We may suggest a relaxed walk, but nothing is compulsory. Enjoy the city at your own pace and cover your own activities. We’ll try to get an early night, but the White Nights are still yours — just don’t sleep through Sunday!"],["Если появится совместный план, сообщим в свадебном чате. Там же можно найти компанию для прогулок.","If we arrange a get-together, we’ll share it in the wedding chat. You can also find company for exploring the city there."]],"20":[["А теперь гуляем!","Let’s celebrate!"],["Ресторан «Александровский парк» · 16:00–23:00","Alexandrovsky Park restaurant · 4:00–11:00 pm"],["Вот он, наш главный день! Хотим собрать всех наших родных, близких и друзей из разных городов и стран. Даже если не получается приехать в предыдущие дни, именно 20 июня мы особенно ждём каждого из вас.","This is our big day! We want to bring together our family and friends from different cities and countries. Even if you cannot join us on the preceding days, Sunday is the day we especially hope to see every one of you."],["С 16:00 до 23:00 — свадебное торжество, музыка, танцы, ужин, выступления и сюрпризы. Готовьте красивые наряды, удобную для танцев обувь и хорошее настроение! Формат 18+. Подробный тайминг сообщим позднее.","From 4:00 to 11:00 pm — our wedding celebration, music, dancing, dinner, performances and surprises. Bring your favourite outfit, comfortable dancing shoes and a festive mood! Adults only (18+). A detailed schedule will follow."],["Ресторан «Александровский парк», Александровский парк, 1А, Санкт-Петербург. Ближайшая станция метро — «Горьковская», около пяти минут пешком. У площадки есть парковка.","Alexandrovsky Park restaurant, 1A Alexandrovsky Park, Saint Petersburg. The nearest metro station is Gorkovskaya, about a five-minute walk away. Parking is available at the venue."]]};
 const extra={"17":[[["Чем заняться в Марьино","Things to do at Maryino"],["В усадьбе можно гулять по английскому парку, посещать дворец и выставочный зал, знакомиться с животными фермерского парка, а также заранее бронировать конные прогулки и карету. Лодочная станция и велопрокат по опубликованному расписанию работают с пятницы по воскресенье; на четверг 17 июня их не закладываем.","At the estate, you can explore the English park, visit the palace and exhibition hall, meet the farm animals, and arrange horse rides or a carriage ride in advance. The published schedule lists the boat station and bicycle rental from Friday to Sunday, so we are not counting on them for Thursday, 17 June."]],[["Билеты и расходы","Tickets and costs"],["По опубликованным условиям 2026 года вход в парк — 1 000 ₽; ферма и выставочный зал входят в билет. Экскурсии, конные прогулки и питание могут оплачиваться отдельно. Цены на июнь 2027 года уточним ближе к дате.","Under the published 2026 conditions, park admission is RUB 1,000 and includes the farm and exhibition hall. Palace tours, horse rides and meals may cost extra. We will confirm prices for June 2027 closer to the date."]],[["Если хочется остаться на ночь","Staying overnight"],["Мы планируем остаться в Марьино с 17 на 18 июня. При желании можно самостоятельно забронировать номер и устроить себе небольшой загородный отдых; возможно, увидимся утром за завтраком.","We’re planning to stay at Maryino from 17 to 18 June. Feel free to book your own room and enjoy a countryside break; perhaps we’ll see you at breakfast."]]],"18":[],"19":[],"20":[]};

 const photos={"17":[{"src":"assets/maryino-park-pergola.jpg","alt":["Пергола и пруд Английского парка","Pergola and pond in the English garden"]},{"src":"assets/maryino-park-bridge.jpg","alt":["Мостик через пруд в Английском парке","Footbridge across a pond in the English garden"]},{"src":"assets/maryino-palace-salon.jpg","alt":["Исторический интерьер дворца усадьбы","Historic salon inside the estate palace"]},{"src":"assets/maryino-palace-corridor.jpg","alt":["Парадная галерея дворца","The palace's ceremonial gallery"]},{"src":"assets/maryino-alpacas.jpg","alt":["Альпаки на ферме усадьбы","Alpacas at the estate farm"]},{"src":"assets/maryino-ostriches.jpg","alt":["Страусы на ферме усадьбы","Ostriches at the estate farm"]},{"src":"assets/maryino-carriage-ride.jpg","alt":["Прогулка в конной карете по усадьбе","Horse-drawn carriage ride around the estate"]},{"src":"assets/maryino-carriage-palace.jpg","alt":["Конная карета у дворца усадьбы","Horse-drawn carriage outside the estate palace"]},{"src":"assets/maryino-hunting-hall.jpg","alt":["Ресторанный зал усадьбы с камином","Estate restaurant hall with a fireplace"]},{"src":"assets/maryino-tea-room.jpg","alt":["Чайная сервировка в интерьере усадьбы","Tea service in an estate interior"]}],"18":[{"src":"assets/petersburg-white-night-neva.jpg","alt":["Белая ночь над Невой","White Night over the Neva"]},{"src":"assets/petersburg-white-night-bridge.jpg","alt":["Разведённый Дворцовый мост","Palace Bridge opening during a White Night"]}],"19":[{"src":"assets/petersburg-summer-garden-alley.jpg","alt":["Аллея Летнего сада","Summer Garden alley"]},{"src":"assets/petersburg-summer-garden.jpg","alt":["Птичий пруд в Летнем саду","Menagerie Pond in the Summer Garden"]}],"20":[{"src":"assets/wedding-tablescape-reference.jpg","alt":["Сервировка свадебного стола — референс","Wedding tablescape — inspiration"]},{"src":"assets/wedding-flowers-candles-reference.jpg","alt":["Цветы и свечи — референс","Flowers and candles — inspiration"]}]};
 const days={"17":{"date":["Четверг, 17 июня 2027","Thursday, 17 June 2027"],"format":["Камерная регистрация","Intimate ceremony"],"time":["14:00","14:00"],"intro":["Именно в этот день мы официально станем мужем и женой. Выездную государственную регистрацию проведёт Тосненский ЗАГС. Мы хотим разделить этот момент в кругу родных и самых близких.","This is the day we officially become husband and wife. Our legal marriage ceremony will be conducted by the Tosno Civil Registry Office. We want to share this moment with our families and closest loved ones."],"timeline":[[["~13:00","~13:00"],["Прибытие гостей","Guest arrival"],["Рекомендуем приехать заранее. Точное время встречи ещё согласуем.","Arrive in advance. The exact meeting time is to be confirmed."]],[["14:00–14:30","14:00–14:30"],["Официальная регистрация","Legal marriage ceremony"],["Скажем друг другу «да» в усадьбе Марьино.","We say “I do” at Maryino Estate."]],[["После церемонии","After the ceremony"],["Поздравления и фотографии","Congratulations and photographs"],["Затем — семейный обед в узком кругу, а для остальных гостей свободное время в усадьбе.","Then a private family lunch; other guests can explore the estate independently."]]],"about":["Марьино — историческое имение Строгановых и Голицыных. Дворец XIX века, английский парк, пруды и мостики создают атмосферу неспешного загородного отдыха.","Maryino is the historic Stroganov and Golitsyn estate. Its nineteenth-century palace, English landscape garden, ponds and bridges make it a wonderful countryside escape."],"ideas":[[["Парк и сады","Park and gardens"],["Аллеи английского парка, пруды, мостики и спокойная прогулка по территории.","Walk the English park’s paths, ponds and bridges at an easy pace."]],[["Дворец и экскурсии","Palace and tours"],["Можно посмотреть исторические интерьеры и выставочный зал; расписание экскурсий уточним ближе к дате.","Explore the historic interiors and exhibition hall; we will confirm tour times closer to the date."]],[["Фермерский парк","Farm park"],["Страусы, альпаки, лошади, пони, овцы и другие животные. Возможность контакта с животными зависит от погоды и режима фермы.","See ostriches, alpacas, horses, ponies, sheep and other animals. Interaction with the animals depends on weather and the farm’s schedule."]],[["Конные прогулки и карета","Horse rides and carriage"],["На территории работает конюшня: можно заранее согласовать прогулку верхом или катание в карете.","The estate has a stable: horse rides and carriage rides can be arranged in advance."]],[["Кафе и ресторан","Café and restaurant"],["На территории есть места, где можно перекусить или спокойно пообедать.","There are places on the estate to stop for a snack or a relaxed lunch."]]],"travel":[[["На автомобиле","By car"],["Адрес: Ленинградская область, Тосненский район, деревня Андрианово, 72. Усадьба находится примерно в 60 км от Петербурга; маршрут удобно построить в Яндекс Картах.","Address: 72 Andrianovo, Tosno District, Leningrad Region. The estate is about 60 km from Saint Petersburg; use Yandex Maps to plan the drive."],"car"],[["Электричка + автобус № 326","Train + bus 326"],["С Московского вокзала — электричка до Тосно, затем автобус № 326 до остановки «Усадьба Марьино».","Take a train from Moskovsky Station to Tosno, then bus 326 to the Usadba Maryino stop."],"train"],[["Автобус № 610 + № 326","Bus 610 + 326"],["От метро «Купчино» — автобус № 610 до Тосно, затем автобус № 326 до усадьбы.","Take bus 610 from Kupchino metro station to Tosno, then bus 326 to the estate."],"bus"],[["Такси из Тосно","Taxi from Tosno"],["Если расписание автобуса № 326 не подойдёт, последний участок можно проехать на местном такси. Расписание транспорта на июнь 2027 года проверим ближе к дате.","If bus 326 does not fit your schedule, take a local taxi for the final leg. We will check June 2027 timetables closer to the date."],"taxi"]]},"18":{"date":["Пятница, 18 июня 2027","Friday, 18 June 2027"],"format":["Свободная встреча","Casual get-together"],"time":["Вечер — до утра","Evening into the night"],"intro":["Наш первый полный день в новом семейном статусе! Хотим провести вечер с друзьями, познакомить вас друг с другом и вместе насладиться Петербургом в белые ночи.","Our first full day as a married couple! We’d love to spend the evening with friends, introduce you to one another and enjoy Saint Petersburg during the White Nights."],"timeline":[[["Вечер","Evening"],["Встречаемся в городе","Meet in the city"],["Погуляем, познакомимся и, возможно, отправимся на крышу или кораблик.","Walk, get to know one another, and perhaps visit a rooftop or take a boat trip."]],[["Поздний вечер","Late evening"],["Музыка, бары и танцы","Music, bars and dancing"],["Свободная программа: присоединяйтесь в удобное время.","A flexible evening; join us whenever you like."]],[["Ночь","Night"],["Развод мостов","Opening of the bridges"],["Встретим белую ночь у Невы. Точные места и время сообщим ближе к дате.","Enjoy the White Night by the Neva. Exact places and times will follow."]]],"about":["Петербург в июне — это крыши, каналы, вечерние набережные и ощущение, что ночь так и не наступила. А дальше — как пойдёт!","Saint Petersburg in June means rooftops, canals, evening embankments and the feeling that night never really arrives. We’ll see where the evening takes us!"],"ideas":[[["Крыши и панорамы","Rooftops and views"],["Возможная прогулка с видом на город.","A possible walk with city views."]],[["Реки и каналы","Rivers and canals"],["Возможно, прокатимся на кораблике.","Perhaps a boat trip."]],[["Ночной Петербург","Saint Petersburg at night"],["Бары, музыка, танцы и разведённые мосты.","Bars, music, dancing and opening drawbridges."]]],"travel":[[["Метро","Metro"],["Точку встречи выберем ближе к дате; под неё подскажем ближайшую станцию и удобный выход.","We will confirm the meeting point closer to the date and share the nearest station and best exit."],"metro"],[["Автобус, троллейбус или трамвай","Bus, trolleybus or tram"],["В центре удобно доехать до ближайшей остановки и пройти остаток маршрута пешком. Точную точку встречи сообщим отдельно.","In the city centre, take the nearest bus, trolleybus or tram and walk the final stretch. We will share the exact meeting point separately."],"bus"],[["Такси","Taxi"],["Удобный вариант для вечерней поездки и возвращения после ночной прогулки. Учитывайте разведение мостов и возможные ограничения движения.","A convenient option for the evening and the journey back after the night out. Keep bridge openings and possible traffic restrictions in mind."],"taxi"],[["Пешком","On foot"],["Если остановитесь в центре, набережные и места встречи можно объединить приятной прогулкой.","If you stay in the centre, embankments and meeting spots can be combined in a pleasant walk."],"walk"]]},"19":{"date":["Суббота, 19 июня 2027","Saturday, 19 June 2027"],"format":["Без обязательной программы","No scheduled programme"],"time":["В своём ритме","At your own pace"],"intro":["После пятничных приключений оставим субботу для отдыха. Поздние завтраки, кофе, прогулки, музеи и встречи с друзьями — всё то, на что обычно не хватает времени.","After Friday’s adventures, Saturday is for taking it easy. Late breakfasts, coffee, walks, museums and catching up with friends — all those things we rarely have enough time for."],"timeline":[[["Утро","Morning"],["Высыпаемся","Sleep in"],["Неспешный завтрак и кофе.","A leisurely breakfast and coffee."]],[["День","Afternoon"],["Свободное время","Free time"],["Можно исследовать город самостоятельно или присоединиться к прогулке, если она состоится.","Explore the city independently or join a walk if we arrange one."]],[["Вечер","Evening"],["Отдыхаем перед свадьбой","Rest before the wedding"],["Мы постараемся лечь пораньше, а у вас белые ночи продолжаются. Главное — не проспите воскресенье!","We’ll try to get an early night; the White Nights are still yours. Just don’t sleep through Sunday!"]]],"about":["Никакого строгого расписания. В общем свадебном чате можно найти компанию для собственных планов.","No strict schedule. Find company for your own plans in the wedding group chat."],"ideas":[[["Парки и сады","Parks and gardens"],["Например, Летний сад и неспешная прогулка по центру.","Perhaps the Summer Garden and a leisurely stroll through the city centre."]],[["Музеи и выставки","Museums and exhibitions"],["Выберите то, что вам давно хотелось увидеть.","Choose something you’ve been wanting to see."]],[["Кофе и встречи","Coffee and friends"],["Проведите время в любимом темпе.","Spend time at your preferred pace."]]],"travel":[[["Метро","Metro"],["Для самостоятельных прогулок метро — самый простой способ перемещаться между районами. Выбирайте станцию рядом с тем местом, которое хотите посетить.","For independent sightseeing, the metro is the easiest way to move between districts. Choose a station near the place you want to visit."],"metro"],[["Автобус, троллейбус или трамвай","Bus, trolleybus or tram"],["Наземный транспорт подойдёт для коротких поездок и маршрутов вдоль центральных улиц.","Surface transport is useful for shorter trips and routes along the central streets."],"bus"],[["Такси","Taxi"],["Подойдёт для поздних возвращений или поездок между несколькими точками за день.","Useful for late returns or trips between several places during the day."],"taxi"],[["Пешком","On foot"],["Оставьте время на прогулки: многие центральные места удобно объединять пешком.","Leave time for walks: many central sights are easy to combine on foot."],"walk"]]},"20":{"date":["Воскресенье, 20 июня 2027","Sunday, 20 June 2027"],"format":["Главное торжество · 18+","Main celebration · 18+"],"time":["16:00–23:00","16:00–23:00"],"intro":["Вот он, наш главный день! Хотим собрать всех наших родных, близких и друзей из разных городов, стран и периодов нашей жизни. Даже если не получается приехать в предыдущие дни, именно 20 июня мы особенно ждём каждого из вас.","This is our big day! We want to bring together our family and friends from different cities, countries and chapters of our lives. Even if you cannot join us on the preceding days, Sunday is the day we especially hope to see every one of you."],"timeline":[[["16:00","16:00"],["Начало торжества","Celebration begins"],["Встречаемся в Александровском парке.","We meet in Alexandrovsky Park."]],[["В течение вечера","Throughout the evening"],["Празднуем вместе","Celebrate together"],["Ужин, музыка, танцы, выступления и сюрпризы. Подробный тайминг сообщим позднее.","Dinner, music, dancing, performances and surprises. A detailed schedule will follow."]],[["23:00","23:00"],["Завершение торжества","End of the celebration"],["Обнимаемся и сохраняем этот день в памяти.","Hugs and memories to keep."]]],"about":["Нам хочется, чтобы свадьба стала большим, живым и душевным праздником, где будет много новых знакомств, творчества, смеха и танцев.","We want our wedding to be a joyful, lively and heartfelt celebration with new friendships, creativity, laughter and dancing."],"ideas":[[["Музыка и танцы","Music and dancing"],["Готовьте удобную для танцев обувь и хорошее настроение.","Bring comfortable dancing shoes and a festive mood."]],[["Творчество и сюрпризы","Creativity and surprises"],["Вечер, который мы хотим запомнить вместе с вами.","An evening we want to remember with you."]]],"travel":[[["Метро «Горьковская»","Gorkovskaya metro"],["Ближайшая станция — «Горьковская». От неё до ресторана «Александровский парк» около пяти минут пешком.","The nearest station is Gorkovskaya, about a five-minute walk from the Alexandrovsky Park restaurant."],"metro"],[["Автомобиль","By car"],["Адрес: Александровский парк, 1А. На официальном сайте площадки указана парковка для автомобилей и микроавтобусов.","Address: 1A Alexandrovsky Park. The venue’s official website lists parking for cars and minibuses."],"car"],[["Такси","Taxi"],["Укажите в приложении «Александровский парк, 1А». Если водитель попросит ориентир, назовите ресторан «Александровский парк».","Enter “1A Alexandrovsky Park” in your taxi app. If the driver asks for a landmark, give the venue name: Alexandrovsky Park restaurant."],"taxi"],[["Автобус или трамвай","Bus or tram"],["Маршрут зависит от района отправления. Постройте маршрут до адреса площадки в Яндекс Картах; точку высадки уточняйте у водителя.","The best route depends on your starting district. Plan to the venue address in Yandex Maps and confirm the drop-off point with the driver."],"tram"]]}};
 if(page){
 document.documentElement.classList.add('programme-view');
 const style=document.createElement('style');style.textContent="\nhtml.programme-view .program{padding:0 clamp(16px,5vw,76px)!important;margin-top:clamp(28px,4vw,60px)!important}\nhtml.programme-view .program > h2{font-size:clamp(32px,4vw,54px)!important;line-height:1.13!important;margin:0 auto 24px!important}\n.programme-detail{max-width:1120px!important;margin:0 auto!important;color:#37462d;font-size:18px;line-height:1.6}\n.programme-detail *{box-sizing:border-box;min-width:0}\n.programme-detail .programme-tabs{display:flex!important;justify-content:center;flex-wrap:wrap;gap:8px!important;border:0!important;margin:0 auto clamp(35px,5vw,64px)!important;padding:0!important}\n.programme-detail .programme-tabs button{border:1px solid #849174!important;border-radius:999px!important;background:transparent!important;color:#37462d!important;font:500 17px/1.2 inherit;font-family:inherit;font-size:17px!important;font-weight:500;min-height:44px!important;padding:10px 24px!important;white-space:nowrap;transition:background .18s,color .18s}\n.programme-detail .programme-tabs button[aria-selected=true]{background:#536746!important;color:#fffaf0!important;border-color:#536746!important}\n.programme-detail .programme-tabs button:focus-visible,.programme-detail a:focus-visible{outline:2px solid #62754f;outline-offset:3px}\n.programme-detail .programme-tabs button:hover:not([aria-selected=true]){background:#e5e9d8!important}\n.programme-detail .programme-description{display:block!important;background:none!important;box-shadow:none!important;border-radius:0!important;padding:0!important;font-size:18px!important;line-height:1.65!important;text-align:left!important}\n.programme-detail .pd-hero{display:grid;grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr);align-items:center;gap:clamp(26px,5vw,76px);margin-bottom:clamp(44px,6vw,82px)}\n.programme-detail .pd-date{font-size:16px!important;letter-spacing:.055em;text-transform:uppercase;margin:0 0 16px!important;font-weight:500}\n.programme-detail .programme-description h3{font:italic 400 clamp(42px,5.1vw,76px)/1.02 var(--serif,serif)!important;letter-spacing:-.025em;margin:0 0 24px!important;text-align:left!important;text-wrap:balance}\n.programme-detail .pd-lead{font-size:clamp(18px,1.7vw,22px)!important;line-height:1.55!important;margin:0!important}\n.programme-detail .pd-facts{display:flex;flex-wrap:wrap;gap:12px 24px;margin-top:26px;padding-top:18px;border-top:1px solid #87927866}\n.programme-detail .pd-fact{display:flex;flex-direction:column;gap:2px;flex:1 1 124px}\n.programme-detail .pd-fact span{font-size:16px!important;line-height:1.3;color:#526147}\n.programme-detail .pd-fact strong{font:500 20px/1.3 var(--serif,serif)}\n.programme-detail figure{margin:0!important;position:relative}\n.programme-detail figure img{display:block!important;width:100%!important;height:auto!important;aspect-ratio:3/2;object-fit:cover!important;object-position:center;border-radius:3px!important;filter:none!important}\n.programme-detail .pd-hero figure img{aspect-ratio:5/4}\n.programme-detail figcaption{font-size:16px!important;line-height:1.4;margin-top:9px;color:#4f5c46}\n.programme-detail figcaption a{font-size:inherit!important;text-decoration:underline;text-underline-offset:3px;color:inherit}\n.programme-detail .pd-section{padding:clamp(30px,5vw,60px) 0;border-top:1px solid #87927855;margin:0!important}\n.programme-detail .pd-section h4{font:400 clamp(30px,3.8vw,48px)/1.12 var(--serif,serif)!important;letter-spacing:-.018em;margin:0 0 20px!important;text-align:left!important;text-wrap:balance}\n.programme-detail .pd-section p{margin:0 0 14px!important;font-size:inherit!important;line-height:inherit!important}\n.programme-detail .pd-section p:last-child{margin-bottom:0!important}\n.programme-detail .pd-sectionhead{max-width:720px;margin-bottom:26px}\n.programme-detail .pd-timeline{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:clamp(24px,6vw,80px);align-items:start}\n.programme-detail .pd-steps{list-style:none!important;padding:0!important;margin:0!important}\n.programme-detail .pd-steps li{position:relative;padding:0 0 28px 28px!important;margin:0!important;border-left:1px solid #9aab89;list-style:none!important}\n.programme-detail .pd-steps li:last-child{padding-bottom:0!important;border-color:transparent}\n.programme-detail .pd-steps li:before{content:'';position:absolute;left:-5px;top:7px;width:9px;height:9px;border-radius:50%;background:#697c56}\n.programme-detail .pd-steps time{display:block;font-size:16px!important;font-weight:600;letter-spacing:.02em;color:#526147;margin-bottom:5px}\n.programme-detail h5{font:500 25px/1.2 var(--serif,serif)!important;margin:0 0 7px!important;text-align:left!important}\n.programme-detail .pd-steps p,.programme-detail .pd-item p{font-size:17px!important;line-height:1.6!important}\n.programme-detail .pd-note{padding:20px 24px!important;background:#e8ecdf;border-left:3px solid #839472;margin:0 0 clamp(38px,5vw,64px)!important;border-radius:0 8px 8px 0}\n.programme-detail .pd-note h5{font-size:24px!important}\n.programme-detail .pd-note p{margin:0!important}\n.programme-detail .pd-gallery{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start;margin-top:24px}\n.programme-detail .pd-gallery figure:only-child{grid-column:1/-1}\n.programme-detail .pd-gallery figure:only-child img{aspect-ratio:2.4}\n.programme-detail .pd-items{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 40px;margin-top:26px}\n.programme-detail .pd-item{border-top:1px solid #aeb8a1;padding-top:15px}\n.programme-detail .pd-info{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:24px}\n.programme-detail .pd-info .pd-item{background:#f8f6ed;border:1px solid #c8d0bb;border-radius:10px;padding:24px}\n.programme-detail .pd-info .pd-item h5{font-size:24px!important}\n.programme-detail .pd-transport{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:24px}\n.programme-detail .pd-transport-card{display:flex;align-items:flex-start;gap:15px;padding:18px 20px;border-top:1px solid #aeb8a1;background:rgba(248,246,237,.62);border-radius:9px}\n.programme-detail .pd-transport-icon{display:grid;place-items:center;flex:0 0 42px;width:42px;height:42px;border:1px solid #aab59e;border-radius:50%;color:#62764f}\n.programme-detail .pd-transport-icon svg{width:25px;height:25px;display:block}\n.programme-detail .pd-transport-copy{min-width:0}\n.programme-detail .pd-transport-copy h5{font-size:22px!important;margin:0 0 7px!important}\n.programme-detail .pd-transport-copy p,.programme-detail .pd-transport-note{font-size:17px!important;line-height:1.55!important}\n.programme-detail .pd-transport-note{margin-top:18px!important;color:#536047}\n.programme-detail .pd-map{margin-top:26px}\n.programme-detail .pd-map iframe{display:block;width:100%;height:310px;border:0;border-radius:10px;background:#eeece4}\n.programme-detail .pd-map .pd-link{margin-top:12px}\n.programme-detail .pd-photo-note{font-size:16px!important;color:#59634f;max-width:760px}\n.programme-detail .pd-link{display:inline-block;font-size:16px!important;font-weight:500;color:#3c5930;text-decoration:underline;text-underline-offset:4px;margin-top:15px}\n.programme-detail .pd-end{border-top:1px solid #87927866;text-align:center;padding:clamp(34px,5vw,64px) 0 0}\n.programme-detail .pd-end p{max-width:620px;margin:0 auto 20px!important}\n.programme-detail .programme-reply{display:inline-flex!important;align-items:center;justify-content:center;min-height:48px;margin:0!important;padding:12px 30px!important;border-radius:999px!important;background:#536746!important;color:#fffaf0!important;font-size:18px!important;text-decoration:none}\n@media(max-width:700px){\nhtml.programme-view .program{padding:0 5%!important}\n.programme-detail{font-size:18px!important}\n.programme-detail .programme-description{font-size:18px!important}\n.programme-detail .programme-tabs{gap:5px!important;flex-wrap:nowrap!important;width:100%!important;margin-bottom:30px!important}\n.programme-detail .programme-tabs button{flex:1 1 0;min-width:0;font-size:16px!important;padding:9px 5px!important;min-height:44px!important}\n.programme-detail .pd-hero,.programme-detail .pd-timeline{grid-template-columns:1fr;gap:24px}\n.programme-detail .pd-hero{margin-bottom:32px}\n.programme-detail .programme-description h3{font-size:42px!important;line-height:1.06!important;margin-bottom:16px!important}\n.programme-detail .pd-date{margin-bottom:11px!important}\n.programme-detail .pd-lead{font-size:18px!important}\n.programme-detail .pd-facts{gap:14px 18px;margin-top:20px}\n.programme-detail .pd-fact{flex:1 1 120px}\n.programme-detail .pd-fact strong{font-size:20px!important}\n.programme-detail .pd-hero figure img{aspect-ratio:4/3}\n.programme-detail .pd-section h4{font-size:32px!important;margin-bottom:16px!important}\n.programme-detail .pd-section{padding:30px 0}\n.programme-detail .pd-steps p,.programme-detail .pd-item p{font-size:18px!important}\n.programme-detail .pd-steps li{padding-left:23px!important}\n.programme-detail h5{font-size:24px!important}\n.programme-detail .pd-gallery,.programme-detail .pd-items,.programme-detail .pd-info{grid-template-columns:1fr;gap:20px}\n.programme-detail .pd-gallery figure:only-child img{aspect-ratio:3/2}\n.programme-detail .pd-info .pd-item{padding:19px}\n.programme-detail .pd-note{padding:17px!important;margin-bottom:32px!important}\n.programme-detail .pd-transport{grid-template-columns:1fr;gap:13px}\n.programme-detail .pd-transport-card{padding:17px 16px}\n.programme-detail .pd-transport-copy p,.programme-detail .pd-transport-note{font-size:18px!important}\n.programme-detail .pd-map iframe{height:250px}\n}\n@media(max-width:350px){.programme-detail .programme-tabs{flex-wrap:wrap!important}.programme-detail .programme-tabs button{flex:1 1 44%}}\n";style.textContent+="\n.programme-detail .pd-timeline-text{grid-template-columns:1fr;max-width:780px}\n.programme-detail .pd-activities{gap:34px 40px}\n.programme-detail .pd-activity{display:flex;flex-direction:column;align-items:stretch}\n.programme-detail .pd-activity-photos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:10px}\n.programme-detail .pd-activity-photos figure:only-child{grid-column:1/-1}\n.programme-detail .pd-activity-photos img{aspect-ratio:3/2;object-fit:cover}\n.programme-detail .pd-transport{display:flex;flex-direction:column;gap:0;max-width:850px;margin-top:10px}\n.programme-detail .pd-transport-card{display:grid;grid-template-columns:28px minmax(0,1fr);align-items:start;gap:17px;padding:20px 0;border:0;border-bottom:1px solid #aeb8a166;background:none;border-radius:0}\n.programme-detail .pd-transport-card:last-child{border-bottom:0;padding-bottom:0}\n.programme-detail .pd-transport-icon{display:block;width:26px;height:26px;margin-top:2px;border:0;border-radius:0;color:#526a43}\n.programme-detail .pd-transport-icon svg{width:26px;height:26px;stroke-width:1.65}\n.programme-detail .pd-transport-copy h5{font-size:23px!important;margin:0 0 5px!important}\n@media(max-width:700px){.programme-detail .pd-transport-card{padding:17px 0;gap:13px}.programme-detail .pd-activities{gap:26px}.programme-detail .pd-activity-photos{gap:8px}}\n";style.textContent+="\nhtml.programme-view .program>h2{font-size:clamp(44px,5vw,68px)!important;line-height:1.06!important}\n.programme-detail .pd-hero-text-only{grid-template-columns:minmax(0,1fr)!important;max-width:900px}\n.programme-detail .programme-description h3{font-size:clamp(54px,6.2vw,92px)!important;line-height:1.02!important}\n.programme-detail .pd-section h4{font-size:clamp(42px,4.8vw,62px)!important;line-height:1.08!important}\n.programme-detail h5{font-size:30px!important;line-height:1.14!important}\n.programme-detail .pd-note h5,.programme-detail .pd-info .pd-item h5{font-size:30px!important}\n.programme-detail .pd-transport-copy h5{font-size:28px!important}\n.programme-detail .pd-transport-icon .material-symbols-rounded{font-family:'Material Symbols Rounded';font-size:30px;line-height:1;font-weight:500;font-style:normal;font-variation-settings:'FILL' 1,'wght' 500,'GRAD' 0,'opsz' 30}\n.programme-detail .pd-transport-icon{display:flex;align-items:flex-start;justify-content:flex-start}\n.programme-detail .pd-transport-icon svg{display:none}\n@media(max-width:700px){\n html.programme-view .program>h2{font-size:clamp(38px,10vw,50px)!important}\n .programme-detail .programme-description h3{font-size:clamp(50px,13vw,60px)!important;line-height:1.04!important}\n .programme-detail .pd-section h4{font-size:clamp(38px,10vw,44px)!important}\n .programme-detail h5,.programme-detail .pd-note h5,.programme-detail .pd-info .pd-item h5{font-size:27px!important}\n .programme-detail .pd-transport-copy h5{font-size:27px!important}\n}\n";
 style.textContent+="\nhtml.programme-view .program>h2{font-size:clamp(54px,6.5vw,86px)!important;line-height:1.04!important;margin-bottom:36px!important}\n.programme-detail .programme-description h3{font-size:clamp(64px,7vw,108px)!important;line-height:1.02!important}\n.programme-detail .pd-section h4{font-size:clamp(48px,5.6vw,76px)!important;line-height:1.08!important;margin-bottom:28px!important}\n.programme-detail h5,.programme-detail .pd-note h5,.programme-detail .pd-info .pd-item h5{font-size:36px!important;line-height:1.15!important;margin-bottom:12px!important}\n.programme-detail .pd-transport-copy h5{font-size:33px!important}\n.programme-detail .pd-section{padding:clamp(52px,7vw,94px) 0!important}\n.programme-detail .pd-hero{margin-bottom:clamp(64px,8vw,108px)!important}\n.programme-detail .pd-note{margin-bottom:clamp(54px,7vw,86px)!important}\n.programme-detail .pd-activities{gap:58px 46px!important;margin-top:38px!important}\n.programme-detail .pd-activity{padding-top:24px!important}\n.programme-detail .pd-activity-photos{margin-top:22px!important;gap:12px!important}\n.programme-detail .pd-steps li{padding-bottom:38px!important}\n.programme-detail .pd-transport-card{padding-block:26px!important}\n.programme-detail .pd-photo{cursor:zoom-in}\n.programme-detail .pd-photo:focus-visible{outline:2px solid #62754f;outline-offset:4px}\ndialog.pd-image-view{position:fixed!important;inset:0!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;width:100vw!important;height:100dvh!important;max-width:none!important;max-height:none!important;background:#10110f!important;color:white!important;overflow:hidden!important;box-shadow:none!important}\ndialog.pd-image-view:not([open]){display:none!important}\ndialog.pd-image-view[open]{display:block!important}\ndialog.pd-image-view::backdrop{background:#10110f}\n.pd-image-scroll{position:absolute;inset:0;overflow:auto;overscroll-behavior:contain;touch-action:pan-x pan-y;scrollbar-width:none}\n.pd-image-scroll::-webkit-scrollbar{display:none}\n.pd-image-stage{display:flex;align-items:center;justify-content:center;min-width:100%;min-height:100%;width:max-content;height:max-content}\n.pd-image-stage img{display:block!important;max-width:none!important;max-height:none!important;flex:none;object-fit:contain!important;transform:none!important;filter:none!important;clip-path:none!important;border-radius:0!important;margin:0!important}\n.pd-image-tools{position:absolute;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));z-index:2;display:flex;gap:8px}\n.pd-image-tools button{border:1px solid #ffffff45!important;background:#161914cc!important;color:#fff!important;min-height:44px!important;padding:10px 15px!important;border-radius:24px!important;font:500 16px/1.2 system-ui,sans-serif!important;cursor:pointer}\n.pd-image-tools .pd-image-close{font-size:28px!important;line-height:1!important;min-width:44px;padding:5px!important}\n@media(max-width:700px){\n html.programme-view .program>h2{font-size:clamp(44px,11vw,60px)!important}\n .programme-detail .programme-description h3{font-size:clamp(56px,14vw,76px)!important;overflow-wrap:anywhere}\n .programme-detail .pd-section h4{font-size:clamp(44px,11vw,54px)!important;line-height:1.08!important;margin-bottom:24px!important;overflow-wrap:anywhere}\n .programme-detail h5,.programme-detail .pd-note h5,.programme-detail .pd-info .pd-item h5,.programme-detail .pd-transport-copy h5{font-size:32px!important;line-height:1.15!important;overflow-wrap:anywhere}\n .programme-detail .pd-section{padding:54px 0!important}\n .programme-detail .pd-hero{margin-bottom:58px!important}\n .programme-detail .pd-note{margin-bottom:52px!important}\n .programme-detail .pd-activities{gap:44px!important;margin-top:32px!important}\n .programme-detail .pd-activity{padding-top:20px!important}\n .programme-detail .pd-activity-photos{margin-top:18px!important}\n}\n";
 style.textContent+="\n/* Consistent editorial type scale: same font and size for prose, facts and explanatory copy. */\nhtml.programme-view{-webkit-text-size-adjust:100%;text-size-adjust:100%}\nhtml.programme-view .programme-detail{--pd-body-size:20px;--pd-meta-size:16px}\nhtml.programme-view .programme-detail .programme-description{font-size:var(--pd-body-size)!important;line-height:1.55!important}\nhtml.programme-view .programme-detail .programme-description p:not(.pd-date),html.programme-view .programme-detail .pd-fact strong{font-family:inherit!important;font-size:var(--pd-body-size)!important;line-height:1.55!important;letter-spacing:normal!important}\nhtml.programme-view .programme-detail .pd-fact strong{font-weight:600!important}\nhtml.programme-view .programme-detail .pd-date,html.programme-view .programme-detail .pd-fact span,html.programme-view .programme-detail .pd-steps time,html.programme-view .programme-detail .pd-link,html.programme-view .programme-detail .programme-tabs button{font-size:var(--pd-meta-size)!important;line-height:1.35!important}\nhtml.programme-view .programme-detail .pd-transport-copy h5{font-size:36px!important;line-height:1.15!important}\nhtml.programme-view .programme-detail .programme-description h3,html.programme-view .programme-detail .pd-section h4,html.programme-view .programme-detail .programme-description h5{overflow-wrap:normal!important;word-break:normal!important;hyphens:auto;text-wrap:balance}\n@media(max-width:700px){\n html.programme-view .programme-detail{--pd-body-size:18px}\n html.programme-view .programme-detail .pd-transport-copy h5{font-size:32px!important}\n}\n";
 style.textContent+="\n/* Programme editorial system: one reading size, three heading roles, grouped facts. */\nhtml.programme-view body .programme-detail{--pd-reading:20px;--pd-reading-font:Georgia,\"Times New Roman\",serif;color:#37462d}\nhtml.programme-view body .programme-detail .programme-description{font-family:var(--pd-reading-font)!important;font-size:var(--pd-reading)!important;line-height:1.55!important}\nhtml.programme-view body .programme-detail .programme-description :is(p,.pd-fact span,.pd-fact strong,.pd-steps time,.pd-link,.programme-reply),html.programme-view body .programme-detail .programme-tabs button{font-family:var(--pd-reading-font)!important;font-size:var(--pd-reading)!important;line-height:1.55!important;letter-spacing:normal!important}\nhtml.programme-view body .programme-detail .pd-date{font-weight:400!important;text-transform:none!important;color:#67745d!important;margin-bottom:16px!important}\nhtml.programme-view body .programme-detail .programme-description h3{margin-bottom:20px!important;font-weight:500!important;max-width:100%;hyphens:auto;text-wrap:balance}\nhtml.programme-view body .programme-detail .pd-lead{max-width:66ch;margin:0!important}\nhtml.programme-view body .programme-detail .pd-facts{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px!important;margin-top:30px!important;padding-top:22px!important;border-top:1px solid #87927866}\nhtml.programme-view body .programme-detail .pd-fact{gap:4px!important}\nhtml.programme-view body .programme-detail .pd-fact span{color:#65725b!important;font-weight:400!important}\nhtml.programme-view body .programme-detail .pd-fact strong{font-weight:600!important;color:#34462b!important}\nhtml.programme-view body .programme-detail .pd-hero:not(.pd-hero-text-only) .pd-facts{grid-template-columns:1fr}\nhtml.programme-view body .programme-detail .pd-hero:not(.pd-hero-text-only) .pd-fact{display:grid!important;grid-template-columns:105px minmax(0,1fr);column-gap:12px!important}\nhtml.programme-view body .programme-detail .pd-note{background:#e8ecdf!important;border:0!important;border-left:3px solid #839472!important;border-radius:0 8px 8px 0!important;padding:20px 24px!important;margin-bottom:66px!important}\nhtml.programme-view body .programme-detail .pd-section{padding:68px 0!important}\nhtml.programme-view body .programme-detail .pd-section h4{font-weight:600!important;margin:0 0 32px!important;text-align:left!important;text-wrap:balance}\nhtml.programme-view body .programme-detail .programme-description h5{font-weight:600!important;line-height:1.15!important;margin:0 0 12px!important;text-wrap:pretty}\nhtml.programme-view body .programme-detail .pd-section>p{max-width:66ch}\nhtml.programme-view body .programme-detail .pd-steps li{padding-bottom:42px!important}\nhtml.programme-view body .programme-detail .pd-steps li:last-child{padding-bottom:0!important}\nhtml.programme-view body .programme-detail .pd-steps time{font-weight:400!important;color:#65725b!important;margin-bottom:6px!important}\nhtml.programme-view body .programme-detail .pd-activity{border-top:0!important;padding-top:0!important}\nhtml.programme-view body .programme-detail .pd-activity-photos{margin-top:8px!important}\nhtml.programme-view body .programme-detail .pd-items{row-gap:52px!important}\nhtml.programme-view body .programme-detail .pd-transport-card{padding:24px 0!important}\nhtml.programme-view body .programme-detail .pd-transport-copy h5{font-size:36px!important}\nhtml.programme-view body .programme-detail .pd-link{margin-top:18px!important}\n@media(max-width:700px){\n html.programme-view body .programme-detail{--pd-reading:18px}\n html.programme-view body .programme-detail .programme-tabs button{padding-inline:3px!important;font-size:16px!important}\n html.programme-view body .programme-detail .pd-facts{grid-template-columns:1fr!important;gap:12px!important;margin-top:24px!important;padding-top:18px!important}\n html.programme-view body .programme-detail .pd-fact{display:grid!important;grid-template-columns:88px minmax(0,1fr)!important;column-gap:12px!important;align-items:start}\n html.programme-view body .programme-detail .pd-note{padding:17px!important;margin-bottom:54px!important}\n html.programme-view body .programme-detail .pd-section{padding:54px 0!important}\n html.programme-view body .programme-detail .pd-section h4{margin-bottom:24px!important}\n html.programme-view body .programme-detail .pd-items{row-gap:44px!important}\n html.programme-view body .programme-detail .pd-transport-copy h5{font-size:32px!important}\n}\n";
 style.textContent+="\nhtml.programme-view body .programme-detail .pd-activity > p{margin-bottom:0!important}\nhtml.programme-view body .programme-detail .pd-activity .pd-activity-photos{margin-top:8px!important}\n";
 style.textContent+="\n/* Stronger programme heading hierarchy; leave the reading and subheading scale intact. */\nhtml.programme-view body .programme-detail .programme-description h3{\n  font-size:clamp(80px,7.6vw,120px)!important;\n  line-height:1.13!important;letter-spacing:-.025em!important;\n  overflow-wrap:break-word!important;word-break:normal!important;text-wrap:balance;\n}\nhtml.programme-view body .programme-detail .pd-section>h4{\n  font-size:clamp(64px,6vw,88px)!important;\n  line-height:1.12!important;letter-spacing:-.022em!important;\n  overflow-wrap:break-word!important;word-break:normal!important;text-wrap:balance;\n  margin-bottom:32px!important;\n}\n@media(max-width:700px){\n  html.programme-view body .programme-detail .programme-description h3{\n    font-size:clamp(62px,17vw,82px)!important;line-height:1.13!important;\n  }\n  html.programme-view body .programme-detail .pd-section>h4{\n    font-size:clamp(50px,14vw,64px)!important;line-height:1.12!important;\n    margin-bottom:24px!important;\n  }\n}\n";
 style.textContent+="\n/* Large but restrained display typography, without artificial emboldening. */\nhtml.programme-view body .programme-detail .programme-description h3,\nhtml.programme-view body .programme-detail .programme-description h4,\nhtml.programme-view body .programme-detail .programme-description h5{\n  font-synthesis:none!important;-webkit-text-stroke:0!important;\n  text-shadow:none!important;font-weight:500!important;\n}\nhtml.programme-view body .programme-detail .programme-description h3{\n  line-height:1.04!important;letter-spacing:-.025em!important;\n}\nhtml.programme-view body .programme-detail .pd-section>h4{\n  line-height:1.02!important;letter-spacing:-.025em!important;\n}\nhtml.programme-view body .programme-detail .programme-description h5{\n  line-height:1.08!important;letter-spacing:-.012em!important;\n}\nhtml.programme-view body .programme-detail .programme-description :is(h3,h4,h5,p){\n  hyphens:manual!important;word-break:normal!important;overflow-wrap:normal!important;\n}\n@media(max-width:350px){\n html.programme-view body .programme-detail .programme-description h3{font-size:clamp(51px,17vw,62px)!important;overflow-wrap:break-word!important}\n html.programme-view body .programme-detail .pd-section>h4{font-size:clamp(43px,14vw,50px)!important;overflow-wrap:break-word!important}\n}\n";
 style.textContent+="\n/* Distinct heading roles: compact display leading, readable medium subheadings. */\nhtml.programme-view body .programme-detail .programme-description h3{\n  line-height:.94!important;font-weight:500!important;\n}\nhtml.programme-view body .programme-detail .pd-section>h4{\n  line-height:.92!important;font-weight:500!important;\n  -webkit-text-stroke:.003em currentColor!important;\n}\nhtml.programme-view body .programme-detail .programme-description h5{\n  font-weight:600!important;font-synthesis:weight!important;\n  -webkit-text-stroke:0!important;line-height:1.04!important;\n  letter-spacing:-.012em!important;\n}\n";
 const iconFont=document.createElement('link');iconFont.rel='stylesheet';iconFont.href='https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:FILL,GRAD,opsz,wght@1,0,24,400';document.head.append(iconFont);
 style.textContent+=`
html.programme-view body .programme-detail .programme-description h3,
html.programme-view body .programme-detail .pd-section>h4{
  overflow-wrap:anywhere!important;word-break:normal!important;min-width:0!important;max-width:100%!important;
}
`;
 style.textContent+=`
/* Editorial programme opening. All rules are isolated from the homepage. */
html.programme-view body .hero{position:relative!important;display:block!important;height:76px!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important;overflow:visible!important;background:transparent!important;box-shadow:none!important;border:0!important;color:#31472f!important}
html.programme-view body .hero :is(.hero-bg,.hero-top-left,.hero-birch,.hero-leaves,.hero-skyline,.hero-couple){display:none!important}
html.programme-view body .hero::before,html.programme-view body .hero::after{display:none!important}
html.programme-view body .hero .hero-text{position:absolute!important;inset:0 118px!important;display:flex!important;align-items:center!important;justify-content:center!important;margin:0!important;padding:0!important;transform:none!important;width:auto!important;height:auto!important;min-height:0!important;pointer-events:none}
html.programme-view body .hero .hero-text h1{font-size:clamp(22px,2.4vw,32px)!important;font-weight:400!important;line-height:1.15!important;letter-spacing:0!important;color:#31472f!important;text-align:center!important;margin:0!important;padding:0!important;white-space:nowrap!important;text-shadow:none!important}
html.programme-view body .hero .hero-text h1 *{font-size:inherit!important;color:inherit!important;line-height:inherit!important;text-shadow:none!important}
html.programme-view body .hero .hero-text h1 br{display:none!important}
html.programme-view body .hero nav.nav{display:none!important}
html.programme-view body .hero button.menu{position:absolute!important;inset:16px auto auto 18px!important;display:grid!important;place-items:center!important;width:44px!important;height:44px!important;min-height:44px!important;padding:8px!important;background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;transform:none!important;color:#31472f!important;z-index:30!important}
html.programme-view body .hero button.menu svg{width:26px!important;height:26px!important;color:inherit!important;stroke:currentColor!important}
html.programme-view body .hero .mvp-language{position:absolute!important;inset:16px 18px auto auto!important;display:flex!important;align-items:center!important;gap:0!important;padding:0!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:#31472f!important}
html.programme-view body .hero .mvp-language button{border:0!important;border-radius:0!important;background:none!important;color:#53634a!important;font:400 16px/1.2 var(--serif,Georgia,serif)!important;min-width:36px!important;min-height:44px!important;padding:8px 4px!important}
html.programme-view body .hero .mvp-language button[aria-pressed=true]{color:#31472f!important;text-decoration:underline!important;text-decoration-color:#aa9562!important;text-underline-offset:6px!important}
html.programme-view body .hero .mvp-language button+button::before{content:'/';color:#aa9562;margin-right:8px}
html.programme-view body .program{margin-top:clamp(32px,5vw,70px)!important;padding:0 clamp(16px,5vw,76px)!important}
html.programme-view body .program>h2{font-size:clamp(52px,7vw,100px)!important;line-height:1.12!important;font-weight:400!important;letter-spacing:-.035em!important;text-align:center!important;color:#31472f!important;margin:0 auto 32px!important;padding:0!important;text-shadow:none!important;-webkit-text-stroke:0!important}
html.programme-view body .program>h2::after{content:'';display:block;width:60px;height:1px;background:#aa9562;margin:22px auto 0}
html.programme-view body .programme-detail .programme-tabs{display:grid!important;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:0!important;max-width:680px!important;width:100%!important;border-bottom:1px solid #87927866!important;margin:0 auto clamp(42px,6vw,80px)!important;padding:0!important}
html.programme-view body .programme-detail .programme-tabs button{min-width:0!important;min-height:48px!important;border:0!important;border-bottom:2px solid transparent!important;border-radius:0!important;background:transparent!important;color:#526147!important;padding:10px 3px 12px!important;font-weight:400!important;white-space:nowrap!important}
html.programme-view body .programme-detail .programme-tabs button[aria-selected=true]{border-bottom-color:#aa9562!important;color:#31472f!important;font-weight:600!important;background:none!important}
html.programme-view body .programme-detail .pd-hero{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:0!important;max-width:900px!important;margin-inline:auto!important}
html.programme-view body .programme-detail .pd-hero-heading{text-align:center!important;margin:0 auto 32px!important;width:100%;max-width:900px}
html.programme-view body .programme-detail .pd-hero-heading .pd-date{font:400 clamp(24px,3vw,34px)/1.3 var(--serif,Georgia,serif)!important;color:#56694c!important;margin:0 0 12px!important}
html.programme-view body .programme-detail .pd-hero-heading h3{font-weight:500!important;line-height:1.13!important;text-align:center!important;color:#31472f!important;margin:0 auto!important;text-wrap:balance;overflow-wrap:normal!important;letter-spacing:-.025em!important}
html.programme-view body .programme-detail .pd-hero-heading::after{content:'';display:block;width:50px;height:1px;margin:22px auto 0;background:#aa9562}
html.programme-view body .programme-detail .pd-hero>figure{width:100%!important;margin:0 0 34px!important}
html.programme-view body .programme-detail .pd-hero>figure img{aspect-ratio:2/1!important;object-fit:cover!important;border-radius:0!important}
html.programme-view body .programme-detail .pd-hero-copy{width:100%!important;max-width:780px!important;margin:0 auto!important}
html.programme-view body .programme-detail .pd-hero-copy .pd-lead{max-width:66ch!important}
html.programme-view body .programme-detail .pd-hero .pd-facts{grid-template-columns:repeat(3,minmax(0,1fr))!important}
html.programme-view body .programme-detail .pd-hero .pd-fact{display:flex!important;flex-direction:column!important}
html.programme-view .programme-sticky[hidden]{display:none!important}
html.programme-view .programme-sticky:not([hidden]){position:fixed!important;inset:0 0 auto!important;z-index:80!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:16px;box-sizing:border-box;min-height:58px;padding:8px max(20px,calc((100vw - 900px)/2));background:#eff0e8;color:#31472f;border-bottom:1px solid #aeb8a1;box-shadow:0 2px 9px #31472f12;font:400 20px/1.2 var(--serif,Georgia,serif)}
html.programme-view .programme-sticky button{min-height:44px;border:0;background:transparent;color:inherit;font:inherit;white-space:nowrap;padding:6px 0;cursor:pointer}
html.programme-view .programme-sticky button::after{content:' ↑';color:#857343;font-size:16px}
html.programme-view .programme-sticky button:focus-visible{outline:2px solid #62754f;outline-offset:3px}
@media(max-width:700px){
 html.programme-view body .hero{height:68px!important}
 html.programme-view body .hero button.menu{inset:12px auto auto 10px!important}
 html.programme-view body .hero .mvp-language{inset:12px 10px auto auto!important}
 html.programme-view body .hero .hero-text{inset:0 98px 0 60px!important}
 html.programme-view body .hero .hero-text h1{font-size:18px!important;white-space:normal!important}
 html.programme-view body .program{margin-top:34px!important;padding-inline:5%!important}
 html.programme-view body .program>h2{font-size:clamp(44px,12vw,60px)!important;margin-bottom:24px!important}
 html.programme-view body .program>h2::after{margin-top:18px}
 html.programme-view body .programme-detail .programme-tabs{margin-bottom:40px!important}
 html.programme-view body .programme-detail .pd-hero-heading{margin-bottom:24px!important}
 html.programme-view body .programme-detail .pd-hero-heading h3{font-size:clamp(62px,16vw,76px)!important}
 html.programme-view body .programme-detail .pd-hero-heading .pd-date{font-size:26px!important}
 html.programme-view body .programme-detail .pd-hero>figure{margin-bottom:25px!important}
 html.programme-view body .programme-detail .pd-hero>figure img{aspect-ratio:4/3!important}
 html.programme-view body .programme-detail .pd-hero .pd-facts{grid-template-columns:1fr!important}
 html.programme-view body .programme-detail .pd-hero .pd-fact{display:grid!important;grid-template-columns:88px minmax(0,1fr)!important}
 html.programme-view .programme-sticky:not([hidden]){padding-inline:18px;font-size:18px}
}
`;
 style.textContent+="\n/* Approved botanical programme header: expanded invitation + compact green day bar. */\nhtml.programme-view body .hero{\n height:clamp(124px,12vw,176px)!important;\n isolation:isolate;overflow:visible!important;\n background:radial-gradient(ellipse at 18% 0%,#e0e5c966,transparent 58%)!important;\n}\nhtml.programme-view body .hero .hero-text{inset:44px 72px 10px!important;z-index:4!important}\nhtml.programme-view body .hero .hero-text h1{font-size:clamp(24px,2.7vw,37px)!important;line-height:1.04!important;font-style:italic!important}\nhtml.programme-view body .hero .pd-expanded-leaves{display:block!important;position:absolute!important;z-index:2;pointer-events:none;left:-18px;top:-30px;width:clamp(150px,27vw,350px);height:auto;max-width:none!important}\nhtml.programme-view body .hero .pd-expanded-bug{display:block!important;position:absolute!important;z-index:3;pointer-events:none;left:clamp(52px,13vw,180px);top:clamp(36px,6vw,80px);width:clamp(13px,1.7vw,21px);height:auto}\nhtml.programme-view body .hero .pd-expanded-right{display:block!important;position:absolute!important;z-index:1;pointer-events:none;right:-24px;top:15px;width:clamp(90px,18vw,220px);height:auto;opacity:.76}\nhtml.programme-view body .hero button.menu,html.programme-view body .hero .mvp-language{z-index:30!important}\nhtml.programme-view body .program{position:relative!important;z-index:3;margin-top:8px!important;padding-top:0!important}\nhtml.programme-view body .program>h2{max-width:850px!important;font-size:clamp(58px,6.8vw,98px)!important;line-height:.98!important;margin:0 auto 30px!important;font-style:italic!important;text-wrap:balance}\nhtml.programme-view body .program>h2::after,\nhtml.programme-view body .programme-detail .pd-hero-heading::after{\n content:'';display:block;width:178px;height:24px;\n background:linear-gradient(#aa956277,#aa956277) left center/48px 1px no-repeat,url('assets/sprig.png') center/65px auto no-repeat,linear-gradient(#aa956277,#aa956277) right center/48px 1px no-repeat;\n margin:22px auto 0;\n}\nhtml.programme-view body .programme-detail .programme-tabs,\nhtml.programme-view body .pd-sticky-tabs{\n display:flex!important;justify-content:space-between!important;align-items:center!important;flex-wrap:nowrap!important;gap:4px!important;\n max-width:680px!important;width:100%!important;padding:0 0 10px!important;border-bottom:1px solid #aa956255!important;\n}\nhtml.programme-view body .programme-detail .programme-tabs{margin:0 auto clamp(35px,5vw,62px)!important}\nhtml.programme-view body .programme-detail .programme-tabs button,\nhtml.programme-view body .pd-sticky-tabs button{\n flex:1 1 0;min-width:0!important;min-height:44px!important;height:auto!important;border:0!important;border-radius:999px!important;\n background:transparent!important;color:#37462d!important;padding:7px 4px!important;\n font:italic 400 20px/1.2 var(--serif,Georgia,serif)!important;white-space:nowrap!important;box-shadow:none!important;\n}\nhtml.programme-view body .programme-detail .programme-tabs button[aria-selected=true],\nhtml.programme-view body .pd-sticky-tabs button[aria-pressed=true]{\n background:linear-gradient(125deg,#788a4d,#536737)!important;color:#fffaf0!important;font-weight:600!important;border:0!important;\n}\nhtml.programme-view body .programme-detail .programme-tabs button:hover:not([aria-selected=true]),\nhtml.programme-view body .pd-sticky-tabs button:hover:not([aria-pressed=true]){background:#e5e9d8!important}\nhtml.programme-view body .programme-sticky:not([hidden]){\n display:block!important;inset:0 0 auto!important;padding:0!important;min-height:0!important;\n background:#f4f1e7!important;border:0!important;box-shadow:0 3px 14px #25351e20!important;\n}\nhtml.programme-view body .pd-sticky-green{position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 85% 10%,#82914f55,transparent 62%),linear-gradient(115deg,#344a2a,#586b37);color:#fffaf0;min-height:90px;padding:12px max(20px,calc((100vw - 900px)/2));}\nhtml.programme-view body .pd-sticky-content{position:relative;z-index:2;width:min(100%,760px);padding-right:100px}\nhtml.programme-view body .pd-sticky-kicker{display:block;font:400 16px/1.2 Georgia,serif;letter-spacing:.13em;text-transform:uppercase;color:#f5efdc}\nhtml.programme-view body .programme-sticky .pd-sticky-day{display:block;max-width:100%;text-align:left;white-space:normal!important;color:#fffaf0!important;font:italic 500 clamp(24px,3vw,39px)/1.07 var(--serif,Georgia,serif)!important;padding:1px 0!important;min-height:44px!important}\nhtml.programme-view body .programme-sticky .pd-sticky-day::after,\nhtml.programme-view body .pd-sticky-tabs button::after{content:none!important}\nhtml.programme-view body .pd-sticky-art{position:absolute;z-index:1;pointer-events:none;right:-10px;top:-26px;width:150px;height:150px;object-fit:contain}\nhtml.programme-view body .pd-sticky-bug{position:absolute;z-index:2;pointer-events:none;right:35px;top:45px;width:17px;height:auto}\nhtml.programme-view body .pd-sticky-tabs{margin:0 auto!important;padding:5px 12px!important;border-bottom:0!important}\nhtml.programme-view body .pd-sticky-tabs button{min-height:44px!important}\nhtml.programme-view body .programme-detail .pd-hero-heading h3{line-height:.94!important}\nhtml.programme-view body .programme-detail .pd-hero-heading .pd-date{font:400 18px/1.35 Georgia,serif!important;letter-spacing:.12em!important;text-transform:uppercase!important}\n@media(min-width:701px){html.programme-view body .pd-sticky-art{right:max(0px,calc((100vw - 1120px)/2));width:205px;height:205px;top:-70px}html.programme-view body .pd-sticky-bug{right:max(34px,calc((100vw - 1000px)/2));top:46px}}\n@media(max-width:700px){\n html.programme-view body .hero{height:126px!important}\n html.programme-view body .hero .hero-text{inset:53px 52px 7px!important}\n html.programme-view body .hero .hero-text h1{font-size:clamp(23px,6.6vw,30px)!important}\n html.programme-view body .hero .pd-expanded-leaves{width:clamp(155px,48vw,245px);left:-22px;top:-28px}\n html.programme-view body .hero .pd-expanded-right{width:102px;top:74px;right:-32px;opacity:.45}\n html.programme-view body .program{margin-top:7px!important;padding-inline:5%!important}\n html.programme-view body .program>h2{max-width:340px!important;font-size:clamp(45px,13.3vw,65px)!important;line-height:.96!important;margin-bottom:20px!important}\n html.programme-view body .program>h2::after{margin-top:17px}\n html.programme-view body .programme-detail .programme-tabs{margin-bottom:34px!important}\n html.programme-view body .programme-detail .programme-tabs button,\n html.programme-view body .pd-sticky-tabs button{font-size:16px!important;padding:7px 2px!important}\n html.programme-view body .pd-sticky-green{min-height:80px;padding:9px 16px}\n html.programme-view body .pd-sticky-content{padding-right:63px}\n html.programme-view body .pd-sticky-kicker{font-size:16px;letter-spacing:.09em}\n html.programme-view body .programme-sticky .pd-sticky-day{font-size:clamp(21px,6.2vw,28px)!important}\n html.programme-view body .pd-sticky-art{width:115px;height:115px;right:-22px;top:-16px}\n html.programme-view body .pd-sticky-bug{width:14px;right:20px;top:40px}\n html.programme-view body .pd-sticky-tabs{padding-inline:7px!important;gap:2px!important}\n}\n@media(max-width:350px){html.programme-view body .pd-sticky-content{padding-right:40px}html.programme-view body .pd-sticky-art{right:-35px}html.programme-view body .pd-sticky-bug{right:7px}}\n";
 style.textContent+="\n/* Single ornament, readable tabs, compact header without repeated dates. */\nhtml.programme-view body .program>h2::after{content:none!important;display:none!important}\nhtml.programme-view body .programme-detail .programme-tabs button,\nhtml.programme-view body .pd-sticky-tabs button{font-family:var(--w-reading-font,Georgia,serif)!important;font-size:var(--w-type-nav,18px)!important;font-style:normal!important;line-height:1.2!important;letter-spacing:0!important;font-weight:400!important;font-synthesis:weight!important}\nhtml.programme-view body .programme-detail .programme-tabs button[aria-selected=true],\nhtml.programme-view body .pd-sticky-tabs button[aria-pressed=true]{font-weight:600!important}\nhtml.programme-view body .programme-detail{--pd-reading:var(--w-type-body,20px)}\nhtml.programme-view body .pd-sticky-content{padding-left:56px!important;padding-right:100px!important}\nhtml.programme-view body .pd-sticky-green{min-height:80px}\nhtml.programme-view body .programme-sticky .pd-sticky-menu{position:absolute;z-index:4;left:max(12px,calc((100vw - 900px)/2));top:50%;transform:translateY(-50%);width:44px;height:44px;display:grid;place-items:center;padding:0!important;color:#fffaf0;border:0!important;background:none!important}\nhtml.programme-view body .programme-sticky .pd-sticky-menu::after{content:none!important}\nhtml.programme-view body .pd-sticky-menu svg{width:26px;height:26px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round}\nhtml.programme-view body .pd-sticky-nav:not([hidden]){display:grid!important;grid-template-columns:1fr;gap:6px;padding:12px max(16px,calc((100vw - 900px)/2));background:#f4f1e7;border-bottom:1px solid #aa956255}\nhtml.programme-view body .pd-sticky-nav[hidden]{display:none!important}\nhtml.programme-view body .pd-sticky-nav a{color:#31472f!important;font:400 18px/1.3 Georgia,serif!important;display:block;padding:10px 12px;text-decoration:none}\n@media(max-width:700px){html.programme-view body .pd-sticky-content{padding-left:48px!important;padding-right:55px!important}html.programme-view body .pd-sticky-green{padding-inline:12px}html.programme-view body .programme-sticky .pd-sticky-day{font-size:clamp(23px,6.6vw,29px)!important}}\n";
 style.textContent+="\n/* Permanently exclude long right-side branches from the programme page. */\nhtml.programme-view body :is(.pd-expanded-right,.hero-birch,.program-right,.program-branch,.programme-right-branch),\nhtml.programme-view body img[src*=\"program-right\"],html.programme-view body img[src*=\"birch-right\"]{display:none!important}\nhtml.programme-view body .pd-sticky-art{width:78px!important;height:44px!important;top:8px!important;right:14px!important;object-fit:contain!important}\nhtml.programme-view body .pd-sticky-bug{top:29px!important;right:28px!important}\n";
 document.head.append(style);
 document.querySelectorAll('img[src*="program-right"],img[src*="birch-right"],.pd-expanded-right,.program-right,.programme-right-branch').forEach(e=>e.remove());
 const expanded=document.querySelector('.hero');
 if(expanded){for(const [cls,src] of [['pd-expanded-leaves','birch-top-left.png'],['pd-expanded-bug','ladybird.png']]){const im=document.createElement('img');im.className=cls;im.alt='';im.setAttribute('aria-hidden','true');im.src='assets/'+src;expanded.append(im)}}
 const panel=document.createElement('div');panel.className='programme-detail';
 panel.innerHTML='<div class="programme-tabs" role="tablist"></div><article class="programme-description" role="tabpanel" id="programme-panel"></article>';
 program.append(panel);const tabs=panel.querySelector('.programme-tabs'),article=panel.querySelector('article');
 const sticky=document.createElement('div');sticky.className='programme-sticky';sticky.hidden=true;
 const stickyTitle=document.createElement('span'),stickyDay=document.createElement('button');stickyDay.type='button';
 stickyTitle.className='pd-sticky-kicker';stickyDay.className='pd-sticky-day';
 const green=document.createElement('div'),stickyContent=document.createElement('div'),stickyTabs=document.createElement('div');green.className='pd-sticky-green';stickyContent.className='pd-sticky-content';stickyTabs.className='pd-sticky-tabs';stickyTabs.setAttribute('role','group');
 stickyContent.append(stickyTitle,stickyDay);green.append(stickyContent);
 for(const [cls,src] of [['pd-sticky-art','sprig.png'],['pd-sticky-bug','ladybird.png']]){const im=document.createElement('img');im.className=cls;im.alt='';im.setAttribute('aria-hidden','true');im.src='assets/'+src;green.append(im)}
 for(const day of dates){const b=document.createElement('button');b.type='button';b.dataset.day=day;b.onclick=()=>{selectDay(day,true);requestAnimationFrame(()=>{const top=article.getBoundingClientRect().top+window.scrollY-sticky.offsetHeight-16;window.scrollTo({top:Math.max(0,top),behavior:'instant'})})};stickyTabs.append(b)}
 const stickyMenu=document.createElement('button'),stickyNav=document.createElement('nav');stickyMenu.type='button';stickyMenu.className='pd-sticky-menu';stickyMenu.setAttribute('aria-expanded','false');stickyMenu.setAttribute('aria-controls','pd-sticky-navigation');stickyMenu.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';stickyNav.id='pd-sticky-navigation';stickyNav.className='pd-sticky-nav';stickyNav.hidden=true;
 const closeStickyNav=()=>{stickyNav.hidden=true;stickyMenu.setAttribute('aria-expanded','false')};
 stickyMenu.onclick=()=>{stickyNav.hidden=!stickyNav.hidden;stickyMenu.setAttribute('aria-expanded',String(!stickyNav.hidden))};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!stickyNav.hidden){closeStickyNav();stickyMenu.focus()}});
 green.append(stickyMenu);sticky.append(green,stickyNav,stickyTabs);document.body.append(sticky);
 const syncSticky=()=>{sticky.hidden=window.scrollY<=1||tabs.getBoundingClientRect().bottom>0;if(sticky.hidden)closeStickyNav()};
 stickyDay.onclick=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 window.addEventListener('scroll',syncSticky,{passive:true});window.addEventListener('resize',syncSticky,{passive:true});
 const displayNames={'17':['Регистрация брака','Marriage ceremony'],'18':['Белые ночи','White Nights'],'19':['Свободный день','Free day'],'20':['Торжество','Celebration']};
 for(const day of dates){const b=document.createElement('button');b.type='button';b.dataset.day=day;b.id='programme-tab-'+day;b.setAttribute('role','tab');b.setAttribute('aria-controls','programme-panel');tabs.append(b);b.onclick=()=>selectDay(day,true);b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const i=dates.indexOf(day),n=e.key==='Home'?0:e.key==='End'?dates.length-1:(i+(e.key==='ArrowRight'?1:-1)+dates.length)%dates.length;selectDay(dates[n],true);tabs.querySelector('[data-day="'+dates[n]+'"]').focus()}}
 // Typeset Russian programme copy on every render, including day and language changes.
 const typeset=value=>{
   if(typeof value!=='string'||lang()!=='ru'||!/[А-Яа-яЁё]/u.test(value))return value;
   return value
     .replace(/~(?=\d)/g,'≈')
     .replace(/(\d)[ \u00a0]+(?=\d{3}(?:[^\d]|$))/g,'$1\u00a0')
     .replace(/(\d)[ \u00a0]+(?=(?:₽|%|июня|года|годах|км|минут[аы]?|час(?:а|ов)?)(?![А-Яа-яЁё]))/giu,'$1\u00a0')
     .replace(/№[ \u00a0]*(?=\d)/g,'№\u00a0')
     .replace(/([IVXLCDM]+)[ \u00a0]+(?=век[а-еов]*(?![А-Яа-яЁё]))/gu,'$1\u00a0')
     .replace(/(^|[^\p{L}\p{N}\u00a0])((?:в|во|к|ко|с|со|у|о|об|от|до|за|из|на|над|по|под|при|без|для|и|а|но|не|ни)) (?=\S)/giu,'$1$2\u00a0')
     .replace(/ (?=—(?:\s|$))/g,'\u00a0');
 };
 const el=(tag,cls,content)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined)n.textContent=typeset(content);return n};
 function transportIcon(kind){
  const names={car:'directions_car',taxi:'local_taxi',train:'train',bus:'directions_bus',metro:'subway',tram:'tram',walk:'directions_walk'};
  const icon=el('span','material-symbols-rounded',names[kind]||'directions_transit');
  icon.setAttribute('aria-hidden','true');
  return icon;
 }
 function transportItems(data,index){
  const box=el('div','pd-transport');
  for(const item of data||[]){
   const card=el('div','pd-transport-card'),icon=el('span','pd-transport-icon'),copy=el('div','pd-transport-copy');
   icon.append(transportIcon(item[2]));
   copy.append(el('h5','',item[0][index]),el('p','',item[1][index]));
   card.append(icon,copy);box.append(card);
  }
  return box;
 }
 function mapFrame(title,src,href,label){
  const wrap=el('div','pd-map'),frame=el('iframe');
  frame.src=src.replace('{lang}',lang()==='en'?'en_US':'ru_RU');
  frame.title=title;frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.setAttribute('allowfullscreen','');const a=el('a','pd-link',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';wrap.append(frame,a);return wrap;
 }

 function render(){
 const i=lang()==='en'?1:0,d=info[selected],v=days[selected],L=x=>x[i];
 for(const b of tabs.children){b.textContent=b.dataset.day+t(' июня',' June');b.setAttribute('aria-selected',String(b.dataset.day===selected));b.tabIndex=b.dataset.day===selected?0:-1}
 tabs.setAttribute('aria-label',t('Дни свадьбы','Wedding days'));article.setAttribute('aria-labelledby','programme-tab-'+selected);article.replaceChildren();
 const compactNames={'17':['Регистрация','Ceremony'],'18':['Белые ночи','White Nights'],'19':['Свободный день','Free day'],'20':['Торжество','Celebration']};
 stickyTitle.textContent=t('Программа','Schedule');stickyDay.textContent=L(compactNames[selected]);stickyMenu.setAttribute('aria-label',t('Открыть меню','Open menu'));stickyNav.setAttribute('aria-label',t('Навигация','Navigation'));stickyNav.replaceChildren();for(const [label,path,hash] of [[t('Главная','Home'),'./',''],[t('Программа','Schedule'),'program.html',''],[t('Ответить','RSVP'),'./','guest-rsvp']]){const link=document.createElement('a');link.textContent=label;link.href=url(path,path==='program.html'?selected:null,hash);link.onclick=e=>{e.preventDefault();closeStickyNav();if(path==='program.html')window.scrollTo({top:0,behavior:'smooth'});else go(path,null,hash)};stickyNav.append(link)}stickyDay.setAttribute('aria-label',t('Вернуться к началу: ','Back to top: ')+stickyDay.textContent);stickyTabs.setAttribute('aria-label',t('Дни свадьбы','Wedding days'));for(const b of stickyTabs.children){b.textContent=b.dataset.day+t(' июня',' June');b.setAttribute('aria-pressed',String(b.dataset.day===selected))}requestAnimationFrame(syncSticky);
 const fallback=program.querySelector('[data-photo-slot="day-'+selected+'"]')?.getAttribute('src')||'assets/day-petersburg-reference.png';
 function openProgrammePhoto(source){
   let dlg=document.querySelector('dialog.pd-image-view');
   if(!dlg){
     dlg=el('dialog','pd-image-view');dlg.setAttribute('aria-label',t('Просмотр фотографии','Photo viewer'));
     const scroll=el('div','pd-image-scroll'),stage=el('div','pd-image-stage'),photo=el('img');
     stage.append(photo);scroll.append(stage);
     const tools=el('div','pd-image-tools'),fit=el('button','pd-image-fit'),close=el('button','pd-image-close','×');
     fit.type=close.type='button';close.setAttribute('aria-label',t('Закрыть','Close'));tools.append(fit,close);dlg.append(scroll,tools);document.body.append(dlg);
     let full=false,previousOverflow='',previousFocus=null;
     const layout=()=>{
       if(!photo.naturalWidth||!dlg.open)return;
       const W=scroll.clientWidth,H=scroll.clientHeight;
       const cover=!full&&matchMedia('(max-width:700px)').matches;
       const scale=cover?Math.max(W/photo.naturalWidth,H/photo.naturalHeight):Math.min(W/photo.naturalWidth,H/photo.naturalHeight);
       const width=Math.round(photo.naturalWidth*scale),height=Math.round(photo.naturalHeight*scale);
       photo.style.setProperty('width',width+'px','important');photo.style.setProperty('height',height+'px','important');
       stage.style.width=Math.max(width,W)+'px';stage.style.height=Math.max(height,H)+'px';
       scroll.scrollLeft=Math.max(0,(stage.clientWidth-W)/2);scroll.scrollTop=Math.max(0,(stage.clientHeight-H)/2);
       fit.textContent=cover?t('Фото целиком','Fit image'):t('На весь экран','Fill screen');
       fit.hidden=!matchMedia('(max-width:700px)').matches;
     };
     fit.onclick=()=>{full=!full;layout()};close.onclick=()=>dlg.close();
     photo.onload=layout;window.addEventListener('resize',layout);
     dlg.addEventListener('close',()=>{document.documentElement.style.overflow=previousOverflow;previousFocus?.focus({preventScroll:true})});
     dlg.showPhoto=(img)=>{full=false;previousOverflow=document.documentElement.style.overflow;previousFocus=document.activeElement;document.documentElement.style.overflow='hidden';photo.alt=img.alt;photo.src=img.currentSrc||img.src;dlg.showModal();close.focus({preventScroll:true});requestAnimationFrame(layout)};
   }
   dlg.showPhoto(source);
 }
 function figure(index){const f=el('figure','pd-photo'),im=el('img');const data=photos[selected][index];im.alt=L(data.alt);im.decoding='async';if(index>0)im.loading='lazy';im.referrerPolicy='no-referrer';im.onerror=()=>{im.onerror=null;if(index===0&&selected!=='17'){im.src=fallback;im.alt=t('Иллюстрация дня','Illustration of the day')}else{f.hidden=true;f.style.display='none'}};im.dataset.photoSource=data.src;im.src=data.src;f.setAttribute('role','button');f.tabIndex=0;f.setAttribute('aria-label',t('Открыть фотографию: ','Open photo: ')+im.alt);f.onclick=()=>openProgrammePhoto(im);f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProgrammePhoto(im)}};f.append(im);return f}
 function section(title){const sec=el('section','pd-section');sec.append(el('h4','',title));article.append(sec);return sec}
 function items(data,cls='pd-items'){const box=el('div',cls);for(const item of data){const b=el('div','pd-item');b.append(el('h5','',L(item[0])),el('p','',L(item[1])));box.append(b)}return box}
 function note(title,body){const n=el('aside','pd-note');n.append(el('h5','',title),el('p','',body));article.append(n)}
 function link(href,label){const a=el('a','pd-link',label);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a}
 const hero=el('header','pd-hero'),copy=el('div','pd-hero-copy'),heading=el('div','pd-hero-heading');
 heading.append(el('div','pd-date',selected+t(' июня',' June')),el('h3','',L(displayNames[selected])));
 hero.append(heading);if(selected!=='17')hero.append(figure(0));
 copy.append(el('p','pd-lead',L(v.intro)));
 const facts=el('div','pd-facts');for(const pair of [[t('Место','Location'),L(d[1]).split(' · ')[0]],[t('Время','Time'),L(v.time)],[t('Формат','Format'),L(v.format)]]){const f=el('div','pd-fact');f.append(el('span','',pair[0]),el('strong','',pair[1]));facts.append(f)}copy.append(facts);hero.append(copy);if(selected==='17')hero.classList.add('pd-hero-text-only');article.append(hero);
 if(selected==='17')note(t('О приглашении на регистрацию','About ceremony invitations'),mode==='invited'?t('Будем ждать тебя на регистрации! После церемонии запланирован обед в узком кругу.','We look forward to seeing you at the ceremony! A private family lunch follows.'):t('Регистрация 17 июня — камерная, для отдельно приглашённых близких. Если ты получил(а) приглашение на церемонию, пожалуйста, подтверди участие в анкете.','The 17 June ceremony is an intimate gathering for separately invited close family and friends. If you received an invitation to the ceremony, please confirm your attendance in the RSVP.'));
 if(selected==='18'||selected==='19')note(t('Свободный формат','An optional get-together'),t('Присоединяйтесь по желанию. Каждый самостоятельно оплачивает билеты, еду, напитки и выбранные развлечения.','Join if you wish. Everyone covers their own tickets, meals, drinks and activities.'));
 const schedule=section(t('Как пройдёт день','The plan for the day')),timeline=el('div','pd-timeline'),steps=el('ol','pd-steps');for(const step of v.timeline){const li=el('li');li.append(el('time','',L(step[0])),el('h5','',L(step[1])),el('p','',L(step[2])));steps.append(li)}timeline.append(steps);if(selected==='17')timeline.classList.add('pd-timeline-text');else timeline.append(figure(1));schedule.append(timeline);
 const about=section(selected==='17'?t('Чем заняться в Марьино','Things to do at Maryino'):selected==='20'?t('Каким мы видим этот вечер','The evening we imagine'):t('Идеи для этого дня','Ideas for the day'));about.append(el('p','',L(v.about)));if(selected==='20')about.append(el('p','pd-photo-note',t('Фотографии на странице — атмосферные референсы, а не снимки выбранного зала.','The photographs on this page are mood references, not pictures of the selected venue.')));if(selected==='17'){const activities=el('div','pd-items pd-activities');const photoByActivity={0:[0,1],1:[2,3],2:[4,5],3:[6,7],4:[8,9]};v.ideas.forEach((item,j)=>{const b=el('div','pd-item pd-activity');b.dataset.activity=['park','palace','farm','carriage','cafe'][j];b.append(el('h5','',L(item[0])),el('p','',L(item[1])));const ids=photoByActivity[j];if(ids){const group=el('div','pd-activity-photos');for(const id of ids)group.append(figure(id));b.append(group)}activities.append(b)});about.append(activities)}else about.append(items(v.ideas));

 if(selected==='17'){
  const practical=section(t('Билеты и проживание','Tickets and accommodation'));
  practical.append(items(extra['17'].slice(1),'pd-info'));
  practical.append(link('https://usadbamaryino.com/',t('Официальный сайт усадьбы','Official estate website')));
 }
 const travel=section(t('Как добраться','Getting there'));
 travel.append(transportItems(v.travel,i));
 if(selected==='17'){
  travel.append(mapFrame(t('Карта усадьбы Марьино','Map of Maryino Estate'),'https://yandex.ru/map-widget/v1/?oid=55562984195&ol=biz&z=15&lang={lang}','https://yandex.ru/maps/org/usadba_maryino/55562984195/',t('Открыть в Яндекс Картах','Open in Yandex Maps')));
 }else if(selected==='20'){
  travel.append(mapFrame(t('Карта ресторана «Александровский парк»','Map of Alexandrovsky Park restaurant'),'https://yandex.ru/map-widget/v1/?ll=30.3094%2C59.9538&z=17&mode=search&text=Александровский%20парк%2C%201А%2C%20Санкт-Петербург&lang={lang}','https://yandex.ru/maps/-/CDrKrQz5',t('Открыть в Яндекс Картах','Open in Yandex Maps')));
  travel.append(el('p','pd-transport-note',L(d[4])));
 }else{
  travel.append(el('p','pd-transport-note',L(d[4])));
 }
 const end=el('div','pd-end');end.append(el('p','',selected==='20'?t('Очень ждём тебя на нашем главном празднике!','We can’t wait to see you at our main celebration!'):t('В общем свадебном чате можно будет познакомиться, найти компанию и узнать актуальные планы.','In our wedding group chat you’ll be able to meet other guests, find company and get the latest plans.')));const reply=el('a','programme-reply',t('К анкете','RSVP'));reply.href=url('./',null,'guest-rsvp');reply.onclick=e=>{e.preventDefault();go('./',null,'guest-rsvp')};end.append(reply);article.append(end);
 fitProgrammeTitle();
 document.title=L(d[0])+' · '+t('Никита и Кристина','Nikita & Kristina');
 }

 // Keep the large display scale unless a nonbreaking word group exceeds its actual column.
 function fitProgrammeTitle(){
   const h=article.querySelector('.pd-hero h3');
   if(!h||!h.clientWidth)return;
   h.style.removeProperty('font-size');
   const original=parseFloat(getComputedStyle(h).fontSize),r=h.getBoundingClientRect();
   const range=document.createRange();range.selectNodeContents(h);
   const fits=()=>[...range.getClientRects()].every(t=>t.left>=r.left-3&&t.right<=r.right+3);
   let size=original;
   const minimum=matchMedia('(max-width:700px)').matches?50:56;
   while(!fits()&&size>minimum){size=Math.max(minimum,size-1);h.style.setProperty('font-size',size+'px','important')}
   if(!fits())h.style.setProperty('overflow-wrap','anywhere','important');else h.style.removeProperty('overflow-wrap');
 }
 const titleResize=new ResizeObserver(()=>fitProgrammeTitle());titleResize.observe(panel);
 window.addEventListener('resize',fitProgrammeTitle,{passive:true});
 document.fonts.ready.then(fitProgrammeTitle);
 function selectDay(day,notify){if(!dates.includes(day))return;selected=day;const u=new URL(location.href);u.searchParams.set('day',day);history.replaceState(null,'',u);render();if(notify&&window.parent!==window&&typeof window.parent.syncWeddingDay==='function')window.parent.syncWeddingDay(day,window)}
 window.setWeddingProgrammeDay=day=>selectDay(day,false);render();new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 }

 // Invitation overview: one semantic link per card, with no duplicated CTA.
 if(!page){
   const cardStyle=document.createElement('style');cardStyle.textContent="\nhtml:not(.programme-view) body .program .day-shell{cursor:pointer}\nhtml:not(.programme-view) body .program .day-copy{align-items:flex-start!important;justify-content:center!important;text-align:left!important;gap:8px!important;padding:20px 26px 24px!important}\nhtml:not(.programme-view) body .program .day-copy h3{position:relative!important;isolation:isolate;display:inline-block!important;width:max-content!important;max-width:100%;font-size:clamp(27px,2.7vw,36px)!important;font-weight:500!important;line-height:1.15!important;letter-spacing:-.02em!important;color:#31472f!important;text-align:left!important;-webkit-text-stroke:.003em currentColor!important;white-space:nowrap!important;margin:0 0 5px!important}\nhtml:not(.programme-view) body .program .day-copy h3:before{content:\"\";position:absolute;z-index:-1;left:-7px;right:-8px;top:25%;bottom:4%;background:#e2e7c6;border-radius:38% 52% 40% 45% / 55% 40% 52% 45%;transform:rotate(-2deg);opacity:.72}\nhtml:not(.programme-view) body .program .day-copy p{width:100%!important;border-top:1px solid #a6aa8b99;padding-top:10px!important;font-size:clamp(20px,1.8vw,25px)!important;font-weight:500!important;font-style:normal!important;line-height:1.25!important;letter-spacing:-.01em!important;color:#293e2a!important;text-align:left!important;text-wrap:balance!important;white-space:normal!important;word-break:normal!important;overflow-wrap:normal!important;hyphens:none!important}\nhtml:not(.programme-view) body .program .day-copy small{display:flex!important;align-items:flex-start!important;gap:6px!important;font-size:16px!important;line-height:1.35!important;margin:2px 0 0!important;padding:0!important;color:#525c46!important;text-align:left!important;opacity:1!important;letter-spacing:0!important;word-break:normal!important;overflow-wrap:normal!important;hyphens:none!important}\nhtml:not(.programme-view) body .program .day-copy small svg{display:block!important;flex:0 0 15px!important;width:15px!important;height:19px!important;margin:1px 0 0!important;color:#687b50!important;stroke:currentColor!important;fill:none!important}\nhtml:not(.programme-view) body .program .day-copy .day-sprig,html:not(.programme-view) body .program .day-copy .programme-day-link{display:none!important}\nhtml:not(.programme-view) body .program .day-shell .day-card-hit{position:absolute!important;inset:0!important;z-index:10!important;display:block!important;border-radius:inherit!important;background:transparent!important;cursor:pointer;touch-action:manipulation;text-decoration:none!important}\nhtml:not(.programme-view) body .program .day-shell .day-card-hit:focus-visible{outline:2px solid #536746!important;outline-offset:4px}\nhtml:not(.programme-view) body .program .day-shell:active .day-card-hit{background:#30442e09!important}\n@media(max-width:700px){\nhtml:not(.programme-view) body .program .days{gap:18px!important}\nhtml:not(.programme-view) body .program .day{display:grid!important;grid-template-columns:minmax(0,46fr) minmax(0,54fr)!important;grid-template-rows:auto!important;align-items:stretch!important;min-height:172px!important;height:auto!important;padding:0!important;box-sizing:border-box!important}\nhtml:not(.programme-view) body .program .day-photo{grid-column:1!important;grid-row:1!important;position:relative!important;inset:auto!important;width:100%!important;height:auto!important;min-height:100%!important;aspect-ratio:auto!important;margin:0!important;overflow:hidden!important;align-self:stretch!important;border-radius:20px!important;clip-path:none!important}\nhtml:not(.programme-view) body .program .day-photo img{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;object-fit:cover!important;border-radius:inherit!important}\nhtml:not(.programme-view) body .program .day-copy{grid-column:2!important;grid-row:1!important;position:relative!important;inset:auto!important;width:auto!important;height:auto!important;padding:16px 12px 20px 15px!important;gap:7px!important;min-height:172px!important}\nhtml:not(.programme-view) body .program .day-shell[data-card-day=\"18\"] .day,html:not(.programme-view) body .program .day-shell[data-card-day=\"20\"] .day{grid-template-columns:minmax(0,54fr) minmax(0,46fr)!important}\nhtml:not(.programme-view) body .program .day-shell[data-card-day=\"18\"] .day-photo,html:not(.programme-view) body .program .day-shell[data-card-day=\"20\"] .day-photo{grid-column:2!important}\nhtml:not(.programme-view) body .program .day-shell[data-card-day=\"18\"] .day-copy,html:not(.programme-view) body .program .day-shell[data-card-day=\"20\"] .day-copy{grid-column:1!important;padding:16px 12px 20px 14px!important}\nhtml:not(.programme-view) body .program .day-copy h3{font-size:27px!important}\nhtml:not(.programme-view) body .program .day-copy p{font-size:20px!important;line-height:1.25!important;padding-top:9px!important}\nhtml:not(.programme-view) body .program .day-copy small{font-size:16px!important;line-height:1.3!important}\n}\n@media(max-width:350px){\nhtml:not(.programme-view) body .program .day{grid-template-columns:minmax(0,42fr) minmax(0,58fr)!important}\nhtml:not(.programme-view) body .program .day-shell[data-card-day=\"18\"] .day,html:not(.programme-view) body .program .day-shell[data-card-day=\"20\"] .day{grid-template-columns:minmax(0,58fr) minmax(0,42fr)!important}\nhtml:not(.programme-view) body .program .day-copy{padding-inline:11px!important}\nhtml:not(.programme-view) body .program .day-copy h3{font-size:24px!important}\nhtml:not(.programme-view) body .program .day-copy p{font-size:19px!important}\n}\n";document.head.append(cardStyle);
   const cardNames={'17':['Регистрация брака','Marriage ceremony'],'18':['Белые ночи и мосты','White Nights & bridges'],'19':['Свободный день','Free day'],'20':['Свадебное торжество','Wedding celebration']};
   const cards=[];
   for(const shell of program.querySelectorAll('.day-shell')){
     const image=shell.querySelector('[data-photo-slot^="day-"]'),day=image?.dataset.photoSlot?.slice(4),copy=shell.querySelector('.day-copy');
     if(!dates.includes(day)||!copy)continue;
     shell.dataset.cardDay=day;
     copy.querySelectorAll('.programme-day-link').forEach(a=>a.remove());
     const hit=document.createElement('a');hit.className='day-card-hit';shell.prepend(hit);
     hit.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();e.stopPropagation();go('program.html',day)});
     cards.push({day,copy,hit});
   }
   function refreshCards(){for(const {day,copy,hit} of cards){
     hit.href=url('program.html',day);
     const title=cardNames[day][lang()==='en'?1:0],p=copy.querySelector('p');
     if(p)p.textContent=title;
     hit.setAttribute('aria-label',day+t(' июня — ',' June — ')+title);
     const place=copy.querySelector('small');
     if(place){place.classList.remove('empty-location');const ns='http://www.w3.org/2000/svg',icon=document.createElementNS(ns,'svg');icon.setAttribute('viewBox','0 0 20 24');icon.setAttribute('aria-hidden','true');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.6');icon.setAttribute('stroke-linecap','round');icon.setAttribute('stroke-linejoin','round');const outline=document.createElementNS(ns,'path');outline.setAttribute('d','M10 22s-7.5-8.1-7.5-13a7.5 7.5 0 1 1 15 0C17.5 13.9 10 22 10 22Z');const dot=document.createElementNS(ns,'circle');dot.setAttribute('cx','10');dot.setAttribute('cy','9');dot.setAttribute('r','2.4');icon.append(outline,dot);const label=document.createElement('span');label.textContent=day==='17'?t('Усадьба Марьино','Maryino Estate'):day==='20'?t('Александровский парк','Alexandrovsky Park'):t('Санкт-Петербург','Saint Petersburg');place.replaceChildren(icon,label)}

   }}
   refreshCards();new MutationObserver(refreshCards).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 }
 const nav=[...document.querySelectorAll('.mvp-compact-nav-link')];
 function update(){for(const a of document.querySelectorAll('.guest-day-link,.programme-day-link'))a.href=url('program.html','17');for(const a of nav){const text=a.textContent.trim();if(['Программа','Schedule'].includes(text)){a.href=url('program.html','20');if(page)a.setAttribute('aria-current','page')}else if(page){if(['Главная','Home'].includes(text))a.href=url('./');if(['Ответить','RSVP'].includes(text))a.href=url('./',null,'guest-rsvp')}}}
 update();new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 window.addEventListener('click',e=>{const a=e.target.closest('.mvp-compact-nav-link,.guest-day-link,.programme-day-link,.hero-cta');if(!a)return;const text=a.textContent.trim(),isProgram=['Программа','Schedule'].includes(text)||a.matches('.guest-day-link,.programme-day-link');if(isProgram){e.preventDefault();e.stopImmediatePropagation();if(page&&['Программа','Schedule'].includes(text))return;go('program.html',a.matches('.guest-day-link,.programme-day-link')?'17':'20');return}if(page&&(['Главная','Home','Ответить','RSVP'].includes(text)||a.matches('.hero-cta'))){e.preventDefault();e.stopImmediatePropagation();go('./',null,a.matches('.hero-cta')||['Ответить','RSVP'].includes(text)?'guest-rsvp':'')}},true);
})();

;(()=>{
  const hero=document.querySelector('.hero'),trigger=hero?.querySelector('button.menu'),nav=hero?.querySelector('nav'),links=[...document.querySelectorAll('.mvp-compact-nav-link')];
  if(!trigger||!nav||links.length!==3||!('showModal' in HTMLDialogElement.prototype))return;
  const root=document.documentElement,mobile=matchMedia(root.classList.contains('programme-view')?'(min-width:0px)':'(max-width:700px)');
  const style=document.createElement('style');
  style.textContent=`
@media(max-width:700px){
  html.mvp-mobile-nav-ready .hero nav.nav{display:none!important}
  html.mvp-mobile-nav-open,html.mvp-mobile-nav-open body{overflow:hidden!important;overscroll-behavior:none}
}
html.programme-view.mvp-mobile-nav-open,html.programme-view.mvp-mobile-nav-open body{overflow:hidden!important;overscroll-behavior:none}
#mobile-wedding-menu:not([open]){display:none!important}
#mobile-wedding-menu[open]{
  position:fixed!important;inset:0 0 0 auto!important;display:flex!important;flex-direction:column!important;
  width:min(80vw,420px)!important;max-width:100%!important;height:100%!important;height:100dvh!important;
  max-height:none!important;min-height:0!important;margin:0!important;border:0!important;border-radius:0!important;
  box-sizing:border-box!important;padding:0!important;background:#30442e!important;color:#faf4e5!important;
  box-shadow:-12px 0 40px #17241640!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain;
  text-align:left!important;
}
#mobile-wedding-menu::backdrop{background:rgba(22,31,20,.43)!important}
#mobile-wedding-menu[open]{animation:mwm-slide-in .26s cubic-bezier(.22,.75,.22,1) both}
@keyframes mwm-slide-in{from{transform:translateX(100%)}to{transform:translateX(0)}}
@media(prefers-reduced-motion:reduce){#mobile-wedding-menu[open]{animation:none}}
#mobile-wedding-menu *{box-sizing:border-box}
#mobile-wedding-menu .mwm-inner{display:flex;flex-direction:column;flex:1;min-height:100%;width:100%;padding:calc(18px + env(safe-area-inset-top,0px)) max(24px,env(safe-area-inset-right,0px)) calc(26px + env(safe-area-inset-bottom,0px)) max(24px,env(safe-area-inset-left,0px));}
#mobile-wedding-menu .mwm-top{display:flex;align-items:center;justify-content:space-between;gap:16px;width:100%}
#mobile-wedding-menu .mwm-languages{display:flex;gap:3px;align-items:center;border:1px solid #f8f1e580;border-radius:999px;padding:3px}
#mobile-wedding-menu button{font-family:inherit;cursor:pointer;color:inherit}
#mobile-wedding-menu .mwm-language{font:500 16px/1.2 system-ui,sans-serif!important;min-width:45px;min-height:44px;border:0;border-radius:999px;background:transparent;color:inherit;padding:8px}
#mobile-wedding-menu .mwm-language[aria-pressed=true]{background:#faf4e5;color:#30442e}
#mobile-wedding-menu .mwm-close{display:grid;place-items:center;flex:none;width:48px;height:48px;border-radius:50%;border:1px solid #faf4e580;background:transparent;color:inherit;font:400 30px/1 system-ui,sans-serif!important;padding:0}
#mobile-wedding-menu .mwm-list{display:flex!important;flex-direction:column!important;justify-content:center;align-items:stretch!important;flex:1;gap:0!important;width:100%!important;padding:40px 0!important;margin:0!important;position:static!important;inset:auto!important;background:none!important;border:0!important;box-shadow:none!important}
#mobile-wedding-menu .mwm-link{display:flex!important;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left!important;padding:20px 0!important;min-height:64px;border:0;border-bottom:1px solid #faf4e540;border-radius:0;background:transparent;color:#faf4e5!important;font:400 clamp(25px,7vw,34px)/1.2 var(--serif,serif)!important;letter-spacing:-.01em!important;text-decoration:none}
#mobile-wedding-menu .mwm-link[aria-current=page]{color:#e1e9c7!important}
#mobile-wedding-menu .mwm-arrow{font:400 24px/1 system-ui,sans-serif;opacity:.7}
#mobile-wedding-menu .mwm-footer{font-family:inherit!important;font-size:18px!important;font-weight:400!important;font-style:normal!important;line-height:1.45!important;letter-spacing:normal!important;color:#faf4e5cc;text-align:left;margin:0;padding:0}
#mobile-wedding-menu button:focus-visible{outline:2px solid #faf4e5;outline-offset:3px}
@media(max-height:480px){#mobile-wedding-menu .mwm-list{padding:20px 0!important}#mobile-wedding-menu .mwm-link{padding:12px 0!important;min-height:48px}}
`;
  document.head.append(style);
  const dlg=document.createElement('dialog');dlg.id='mobile-wedding-menu';dlg.setAttribute('aria-modal','true');
  dlg.innerHTML='<div class="mwm-inner"><div class="mwm-top"><div class="mwm-languages" role="group" aria-label="Язык / Language"><button class="mwm-language" type="button" lang="ru" data-menu-lang="ru">RU</button><button class="mwm-language" type="button" lang="en" data-menu-lang="en">EN</button></div><button class="mwm-close" type="button" autofocus><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div><nav class="mwm-list"></nav><p class="mwm-footer"></p></div>';
  document.body.append(dlg);
  const bodyCopy=document.querySelector('.welcome-text p');if(bodyCopy)dlg.style.fontFamily=getComputedStyle(bodyCopy).fontFamily;
  const closeBtn=dlg.querySelector('.mwm-close'),list=dlg.querySelector('.mwm-list');
  const proxies=links.map((original,i)=>{
    const btn=document.createElement('button');btn.type='button';btn.className='mwm-link';
    const text=document.createElement('span'),arrow=document.createElement('span');arrow.className='mwm-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='→';btn.append(text,arrow);
    btn.addEventListener('click',()=>{closeMenu(false);original.click()});list.append(btn);return {btn,text,original,i};
  });
  function refresh(){
    const en=root.lang==='en';
    dlg.setAttribute('aria-label',en?'Navigation':'Навигация');list.setAttribute('aria-label',en?'Navigation':'Навигация');closeBtn.setAttribute('aria-label',en?'Close menu':'Закрыть меню');
    trigger.setAttribute('aria-label',en?'Open menu':'Открыть меню');
    for(const {btn,text,original} of proxies){text.textContent=original.textContent.trim();if(original.hasAttribute('aria-current'))btn.setAttribute('aria-current',original.getAttribute('aria-current'));else btn.removeAttribute('aria-current')}
    for(const b of dlg.querySelectorAll('[data-menu-lang]'))b.setAttribute('aria-pressed',String(b.dataset.menuLang===root.lang));
    dlg.querySelector('.mwm-footer').textContent=en?'17–20 June 2027 · Saint Petersburg':'17–20 июня 2027 · Санкт-Петербург';
  }
  function openMenu(){if(!mobile.matches||dlg.open)return;refresh();dlg.showModal();root.classList.add('mvp-mobile-nav-open');trigger.setAttribute('aria-expanded','true');closeBtn.focus({preventScroll:true})}
  function closeMenu(restore=true){if(dlg.open)dlg.close();root.classList.remove('mvp-mobile-nav-open');trigger.setAttribute('aria-expanded','false');if(restore&&mobile.matches)trigger.focus({preventScroll:true})}
  trigger.setAttribute('aria-controls',dlg.id);trigger.setAttribute('aria-expanded','false');
  // Intercept the old mobile dropdown before its own event handler executes.
  document.addEventListener('click',e=>{if(!mobile.matches||!trigger.contains(e.target))return;e.preventDefault();e.stopImmediatePropagation();openMenu()},true);
  closeBtn.addEventListener('click',()=>closeMenu());
  dlg.addEventListener('click',e=>{if(e.target!==dlg)return;const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeMenu()});
  dlg.addEventListener('cancel',e=>{e.preventDefault();closeMenu()});
  dlg.addEventListener('close',()=>{if(!dlg.open){root.classList.remove('mvp-mobile-nav-open');trigger.setAttribute('aria-expanded','false')}});
  dlg.querySelectorAll('[data-menu-lang]').forEach(b=>b.addEventListener('click',()=>{document.querySelector('.mvp-language [data-lang="'+b.dataset.menuLang+'"]')?.click();refresh()}));
  mobile.addEventListener('change',e=>{if(!e.matches)closeMenu(false)});
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['lang']});
  root.classList.add('mvp-mobile-nav-ready');refresh();
})();


/* Shared tactile feedback for the guest-facing mobile invitation.
   Independent CSS scale preserves existing photo/card transforms and contours. */
;(()=>{
 const mobile=matchMedia('(max-width:700px), (hover:none) and (pointer:coarse)');
 const style=document.createElement('style');style.textContent=`
 @media (max-width:700px), (hover:none) and (pointer:coarse){
   html body,html body *,html body *::before,html body *::after{-webkit-tap-highlight-color:transparent!important}
   html body :is(a,button,summary,[role="button"],[role="tab"],input[type="radio"],input[type="checkbox"]):focus:not(:focus-visible){outline:none!important}
   html:not(.programme-view) body .program .day-shell[data-card-day]:active .day-card-hit{background:transparent!important}
   html body .mvp-touch-feedback{transition:scale 135ms cubic-bezier(.2,.7,.25,1)!important;transform-origin:center}
   html body .mvp-touch-feedback.mvp-touch-pressed{scale:.97!important;transition-duration:75ms!important}
   html body .day-shell.mvp-touch-feedback.mvp-touch-pressed,html body .photo-frame.mvp-touch-feedback.mvp-touch-pressed{scale:.985!important}
   html body .mvp-touch-feedback.mvp-touch-inline.mvp-touch-pressed{scale:1!important;opacity:.82!important;position:relative;top:1px}
   @media(prefers-reduced-motion:reduce){
     html body .mvp-touch-feedback{transition:none!important}
     html body .mvp-touch-feedback.mvp-touch-pressed{scale:1!important;opacity:.8!important}
   }
 }
 `;document.head.append(style);
 const selector='a[href],button,summary,[role="button"],[role="tab"],input:not([type="hidden"]),select,textarea,.day-card-hit,.photo-frame,.day-shell,.rsvp-cta,.hero-cta';
 let active=null;
 const clear=()=>{if(!active)return;active.el.classList.remove('mvp-touch-pressed');active=null};
 function targetFor(node){
   if(!(node instanceof Element))return null;
   const hit=node.closest(selector),label=node.closest('label');
   if(hit?.closest('.day-shell'))return hit.closest('.day-shell');
   if(label&&label.querySelector('input[type="radio"],input[type="checkbox"]'))return label;
   return hit;
 }
 document.addEventListener('pointerdown',e=>{
   if(!mobile.matches||!e.isPrimary||e.button!==0)return;
   clear();
   const el=targetFor(e.target);
   if(!el||el.matches(':disabled,[aria-disabled="true"],[inert]')||el.closest('[inert]'))return;
   el.classList.add('mvp-touch-feedback');
   el.classList.toggle('mvp-touch-inline',getComputedStyle(el).display==='inline');
   el.classList.add('mvp-touch-pressed');
   active={el,id:e.pointerId,x:e.clientX,y:e.clientY,started:performance.now(),released:false};
 },{capture:true,passive:true});
 document.addEventListener('pointermove',e=>{
   if(active&&e.pointerId===active.id&&Math.hypot(e.clientX-active.x,e.clientY-active.y)>10)clear();
 },{capture:true,passive:true});
 document.addEventListener('pointerup',e=>{
   if(!active||e.pointerId!==active.id)return;
   const press=active;press.released=true;
   const remaining=Math.max(0,95-(performance.now()-press.started));
   if(remaining>0)setTimeout(()=>{if(active===press)clear()},remaining);else clear();
 },{capture:true,passive:true});
 for(const type of ['pointercancel','lostpointercapture'])document.addEventListener(type,e=>{
   if(active&&e.pointerId===active.id&&(type==='pointercancel'||!active.released))clear();
 },{capture:true,passive:true});
 window.addEventListener('scroll',clear,{capture:true,passive:true});
 window.addEventListener('blur',clear);
 window.addEventListener('pagehide',clear);
 document.addEventListener('visibilitychange',clear);
 mobile.addEventListener('change',clear);
})();


/* RSVP ornament and independent hand-drawn contour. No changes to the card paths. */
;(()=>{
 if(location.pathname.endsWith('/program.html'))return;
 const form=document.querySelector('.rsvp-content'),heading=form?.querySelector('h2');
 if(!heading)return;
 const ns='http://www.w3.org/2000/svg';
 const make=(tag,attrs={})=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
 const defs=document.querySelector('svg.shape-definitions defs')||document.querySelector('#day-shape')?.parentElement;
 if(defs){
   const clip=make('clipPath',{id:'mvp-rsvp-paper-edge',clipPathUnits:'objectBoundingBox'});
   const path=make('path');clip.append(path);defs.append(clip);
   const draw=()=>{
     const r=form.getBoundingClientRect();
     const t=Math.min(.035,14/Math.max(1,r.height)),b=Math.min(.030,12/Math.max(1,r.height));
     path.setAttribute('d',[
       'M .10 '+(t*.7),
       'C .27 '+(-t*.55)+' .44 '+(t*1.6)+' .63 '+(t*.7),
       'S .83 '+(-t*.35)+' .92 '+(t*.5),
       'Q .997 '+(t*.9)+' .991 '+(t*3),
       'C .978 .29 1.003 .52 .987 '+(1-b*3),
       'Q .983 '+(1-b*.2)+' .90 '+(1-b*.5),
       'C .69 '+(1+b*.3)+' .51 '+(1-b*1.4)+' .31 '+(1-b*.45),
       'Q .20 '+(1+b*.1)+' .085 '+(1-b*.6),
       'Q .004 '+(1-b*.95)+' .009 '+(1-b*3.1),
       'C .022 .66 -.006 .39 .012 '+(t*3.1),
       'Q .018 '+(t*.85)+' .10 '+(t*.7)+' Z'
     ].join(' '));
   };
   draw();new ResizeObserver(draw).observe(form);
 }
 if(!form.querySelector('.rsvp-rings-divider')){
   const svg=make('svg',{class:'rsvp-rings-divider',viewBox:'0 0 180 24',fill:'none','aria-hidden':'true'});
   svg.append(make('path',{d:'M0 12H68 M112 12H180',stroke:'currentColor','stroke-width':'.8'}),make('circle',{cx:'85',cy:'12',r:'8',stroke:'currentColor','stroke-width':'1.4'}),make('circle',{cx:'95',cy:'12',r:'8',stroke:'currentColor','stroke-width':'1.4'}));
   heading.after(svg);
 }
})();


/* Photo masks are calculated from the actual original day-shape, in card
   coordinates. Inset the perimeter by 5px, then intersect with the photo's
   existing layout area. Do not squeeze a separate silhouette into the image. */
;(()=>{
 if(location.pathname.endsWith('/program.html'))return;
 const original=document.querySelector('#day-shape path');
 if(!original)return;
 const ns='http://www.w3.org/2000/svg',defs=original.parentElement.parentElement;
 const paths={
   '17':original.getAttribute('d'),
   '18':'M.11 .018 Q.28 .035 .49 .009 Q.72 -.008 .89 .022 Q.989 .022 .995 .115 Q.986 .48 .997 .89 Q.991 .978 .902 .983 Q.72 1.005 .49 .979 Q.25 .962 .085 .987 Q.004 .972 .005 .88 Q.013 .49 .003 .13 Q.007 .038 .11 .018Z',
   '19':'M.14 .016 Q.34 -.005 .56 .015 Q.75 .028 .90 .008 Q.99 .012 .997 .105 Q1.005 .49 .989 .89 Q.983 .979 .90 .983 Q.71 .963 .51 .989 Q.30 1.004 .095 .980 Q.006 .968 .004 .89 Q.018 .49 .006 .15 Q.017 .036 .14 .016Z',
   '20':'M.13 .021 Q.31 -.012 .53 .013 Q.77 .035 .90 .010 Q.993 .013 .997 .115 Q.980 .49 .995 .88 Q.989 .973 .89 .985 Q.67 1.008 .48 .982 Q.24 .962 .09 .988 Q.006 .973 .003 .88 Q.015 .49 .009 .14 Q.012 .036 .13 .021Z'
 };
 const shapes=new Map();
 for(const [day,d] of Object.entries(paths)){
   const clip=document.createElementNS(ns,'clipPath'),path=document.createElementNS(ns,'path');
   clip.id='day-shape-'+day;clip.setAttribute('clipPathUnits','objectBoundingBox');path.setAttribute('d',d);clip.append(path);defs.append(clip);
   shapes.set(day,path);
 }
 for(const shell of document.querySelectorAll('.day-shell[data-card-day]')){
   const day=shell.dataset.cardDay,card=shell.querySelector('.day'),path=shapes.get(day);if(!card||!path)continue;
   card.style.setProperty('clip-path','url(#day-shape-'+day+')','important');
   // Keep the decorative outline exactly aligned with the actual clipping path.
   const outline=shell.querySelector('.day-outline');
   if(outline){
     const old=outline.querySelector('path');
     if(old){outline.setAttribute('viewBox','0 0 1 1');outline.setAttribute('preserveAspectRatio','none');old.setAttribute('d',paths[day]);old.setAttribute('vector-effect','non-scaling-stroke');old.setAttribute('stroke-width','.75');}
   }
   shell.querySelector('.day-card-hit')?.style.setProperty('clip-path','url(#day-shape-'+day+')','important');
 }
 const samplesByDay=new Map(Array.from(shapes,([day,path])=>[day,Array.from({length:240},(_,i)=>path.getPointAtLength(path.getTotalLength()*i/240))]));

 const unit=(x,y)=>{const l=Math.hypot(x,y)||1;return [x/l,y/l]};
 const cross=(a,b,p)=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
 function intersect(poly,a,b){
   const out=[];
   for(let i=0;i<poly.length;i++){
     const p=poly[i],q=poly[(i+1)%poly.length],cp=cross(a,b,p),cq=cross(a,b,q);
     if(cp>=-1e-6)out.push(p);
     if((cp>=0)!==(cq>=0)){const t=cp/(cp-cq);out.push({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t})}
   }
   return out;
 }
 function roundedArea(x,y,w,h,r,side){
   const radii=side==='right'?[0,r,r,0]:side==='left'?[r,0,0,r]:[0,0,r,r];
   const corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],out=[];
   for(let k=0;k<4;k++){
     const [cx,cy]=corners[k],v=radii[k];
     if(!v){out.push({x:cx,y:cy});continue}
     const ox=cx+(k===0||k===3?v:-v),oy=cy+(k<2?v:-v);
     for(let j=0;j<=10;j++){const a=(180+90*k+90*j/10)*Math.PI/180;out.push({x:ox+v*Math.cos(a),y:oy+v*Math.sin(a)})}
   }
   return out;
 }
 const observer=new ResizeObserver(entries=>{for(const entry of entries){const card=entry.target.closest('.day');if(card)draw(card)}});
 function draw(card){
   const photo=card.querySelector('.day-photo');if(!photo||!card.clientWidth||!card.clientHeight||!photo.clientWidth||!photo.clientHeight)return;
   const w=card.clientWidth,h=card.clientHeight,pw=photo.clientWidth,ph=photo.clientHeight;
   // Layout coordinates, independent of hover/press transforms.
   let x=0,y=0,node=photo;
   while(node&&node!==card){x+=node.offsetLeft;y+=node.offsetTop;node=node.offsetParent}
   if(node!==card){const c=card.getBoundingClientRect(),p=photo.getBoundingClientRect();x=(p.left-c.left)*w/c.width;y=(p.top-c.top)*h/c.height}
   const day=card.closest('.day-shell').dataset.cardDay,samples=samplesByDay.get(day);if(!samples)return;
   const points=samples.map(p=>({x:p.x*w,y:p.y*h}));
   const side=matchMedia('(max-width:700px)').matches?(x+pw/2<w/2?'right':'left'):'bottom';
   // Use exactly the same physical paper edge as the invitation collage.
   const reference=document.querySelector('.welcome .photo-frame');
   const referencePadding=reference?parseFloat(getComputedStyle(reference).paddingTop):4;
   const frame=Number.isFinite(referencePadding)&&referencePadding>0?Math.round(referencePadding):4;
   const outerGap=0;
   photo.style.setProperty('--card-photo-frame',frame+'px');
   photo.dataset.outerGap=String(outerGap);
   const inset=(source,gap)=>source.map((p,i)=>{
     const prev=source[(i+source.length-1)%source.length],next=source[(i+1)%source.length];
     const a=unit(-(p.y-prev.y),p.x-prev.x),b=unit(-(next.y-p.y),next.x-p.x);
     const n=unit(a[0]+b[0],a[1]+b[1]),m=gap/Math.max(.5,n[0]*b[0]+n[1]*b[1]);
     return {x:p.x+n[0]*m,y:p.y+n[1]*m};
   });
   // Outer paper edge and inner image edge are derived from the same card contour.
   let outer=inset(points,outerGap);
   const outerBoundary=roundedArea(x,y,pw,ph,Math.min(11,pw/5,ph/5),side);
   for(let i=0;i<outerBoundary.length&&outer.length;i++)outer=intersect(outer,outerBoundary[i],outerBoundary[(i+1)%outerBoundary.length]);
   const ix=x+frame,iy=y+frame,iw=pw-2*frame,ih=ph-2*frame;
   let inner=inset(points,outerGap+frame);
   const innerBoundary=roundedArea(ix,iy,iw,ih,Math.min(8,iw/5,ih/5),side);
   for(let i=0;i<innerBoundary.length&&inner.length;i++)inner=intersect(inner,innerBoundary[i],innerBoundary[(i+1)%innerBoundary.length]);
   if(outer.length<3||inner.length<3)return;
   photo.style.setProperty('--card-photo-clip','polygon('+outer.map(p=>((p.x-x)/pw*100).toFixed(3)+'% '+((p.y-y)/ph*100).toFixed(3)+'%').join(',')+')');
   const image=photo.querySelector('img');
   if(image)image.style.setProperty('--card-photo-image-clip','polygon('+inner.map(p=>((p.x-ix)/iw*100).toFixed(3)+'% '+((p.y-iy)/ih*100).toFixed(3)+'%').join(',')+')');
   photo.dataset.innerContour='day-shape';photo.dataset.contourId='day-shape-'+day;
 }
 for(const card of document.querySelectorAll('.day-shell[data-card-day] .day')){
   const photo=card.querySelector('.day-photo');if(!photo)continue;
   observer.observe(card);observer.observe(photo);draw(card);
 }
})();


/* Approved city illustration, extracted from the selected visual concept. */
;(()=>{
 if(location.pathname.endsWith('/program.html'))return;
 const program=document.querySelector('.program'),welcome=document.querySelector('.welcome');
 if(!program||!welcome||document.querySelector('.welcome-program-divider'))return;
 const img=document.createElement('img');
 img.className='welcome-program-divider';img.alt='';img.setAttribute('aria-hidden','true');
 img.width=650;img.height=145;img.decoding='async';img.draggable=false;
 img.src='assets/welcome-panorama-v3.png';
 const style=document.createElement('style');style.textContent=`
 html:not(.programme-view) body img.welcome-program-divider{
   display:block!important;position:relative!important;inset:auto!important;
   width:min(100%,820px)!important;max-width:100%!important;height:auto!important;
   margin:clamp(42px,5vw,70px) auto 0!important;
   object-fit:contain!important;object-position:center!important;mix-blend-mode:multiply;pointer-events:none;
   z-index:2;transform:none!important;float:none!important;align-self:center!important;justify-self:center!important;
 }
 html:not(.programme-view) body img.welcome-program-divider+.program{
   margin-block-start:clamp(38px,4vw,60px)!important;
 }
 @media(max-width:700px){
   html:not(.programme-view) body img.welcome-program-divider{
     width:100%!important;margin:42px auto 0!important;
   }
   html:not(.programme-view) body img.welcome-program-divider+.program{
     margin-block-start:36px!important;
   }
 }`;
 document.head.append(style);program.before(img);
})();

 
/* Accessible type floor: 16px on all devices, including dynamically rendered text and form controls. */
;(()=>{
 const minimum=()=>Math.max(16,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--w-type-min'))||16);
 const ignored='script,style,svg,iframe,canvas,template';
 function normalize(root){
  if(!root)return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),targets=new Set();let node;
  while((node=walker.nextNode())){
   if(!node.nodeValue.trim())continue;
   const el=node.parentElement;if(!el||el.closest(ignored))continue;targets.add(el);
  }
  const min=minimum();
  for(const el of targets){const size=parseFloat(getComputedStyle(el).fontSize);if(Number.isFinite(size)&&size<min)el.style.setProperty('font-size',min+'px','important');}
  if(root.querySelectorAll)for(const el of root.querySelectorAll('input,textarea,select,button')){
   const size=parseFloat(getComputedStyle(el).fontSize);if(Number.isFinite(size)&&size<min)el.style.setProperty('font-size',min+'px','important');
  }
 }
 normalize(document.body);
 const observer=new MutationObserver(records=>{
  for(const record of records){
   if(record.type==='characterData')normalize(record.target.parentElement);
   else for(const node of record.addedNodes)if(node.nodeType===1)normalize(node);else if(node.parentElement)normalize(node.parentElement);
  }
 });
 observer.observe(document.body,{subtree:true,childList:true,characterData:true});
 window.addEventListener('resize',()=>normalize(document.body),{passive:true});
})();
