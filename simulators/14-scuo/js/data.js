/* Демо-данные и справочники учебного симулятора. Все данные вымышленные. */
(function(){
  const D = {};

  D.tabs = [
    {id:'home',   label:'Главная'},
    {id:'input',  label:'Ввод данных'},
    {id:'apps',   label:'Приложения'},
    {id:'search', label:'Поиск'},
    {id:'reports',label:'Отчеты'},
    {id:'archive',label:'Архив'},
    {id:'admin',  label:'Администрирование'},
    {id:'queue',  label:'Электронная очередь'},
    {id:'help',   label:'Справка'}
  ];

  D.sections = [
    {id:'persons', label:'Физические лица'},
    {id:'legal',   label:'Юридические лица'},
    {id:'foreign', label:'Иностранцы'},
    {id:'guards',  label:'Частные охранники'},
    {id:'forms',   label:'Бланки'},
    {id:'award',   label:'Наградное оружие'},
    {id:'objects', label:'Реестр охр. объектов'},
    {id:'licenses',label:'Реестр лицензий'}
  ];

  D.genders = ['Муж','Жен'];
  D.docTypes = ['Паспорт гражданина России','Паспорт гражданина СССР','Свидетельство о рождении',
    'Военный билет','Временное удостоверение','Вид на жительство','Паспорт иностранного гражданина'];
  D.addrTypes = ['Регистрация','Проживание','Временная регистрация'];
  D.rovdStates = ['','Учет','Архив','Контроль'];
  D.rovdList = ['ОЛРР УМВД РОССИИ ПО НАРО-ФОМИНСКОМУ РАЙОНУ','ГУОООП МВД','ОВД Гиагинского района',
    'ОВД Майкопского района','УМВД России по г. Краснодару'];

  // Проверки
  D.checkKinds = ['Огнестрельное оружие - на пригодность к действиям',
    'Огнестрельное оружие - на знание материальной части',
    'Газовое оружие - на пригодность к действиям',
    'ОООП - на пригодность к действиям',
    'Гражданское оружие - на пригодность к действиям'];
  D.checkTypes = ['ПЛАНОВАЯ','ВНЕПЛАНОВАЯ','ПЕРИОДИЧЕСКАЯ','КОНТРОЛЬНАЯ'];
  D.checkResults = ['Направить на повторную периодическую проверку',
    'Проверка пройдена','Направить на внеочередную проверку',
    'Аннулировать разрешение','Выдать предписание об устранении нарушений'];

  // Диалог печати
  D.printForms = ['Карточка физ лица','Запрос в ЦАБ о розыске владельца',
    'Уведомление по новому месту жительства','К личному делу'];

  D.regions = ['Адыгея Респ','Алтай Респ','Башкортостан Респ','Бурятия Респ','Дагестан Респ','Ингушетия Респ',
    'Кабардино-Балкарская Респ','Калмыкия Респ','Карелия Респ','Коми Респ','Крым Респ','Марий Эл Респ',
    'Мордовия Респ','Саха (Якутия) Респ','Северная Осетия Респ','Татарстан Респ','Тыва Респ','Удмуртская Респ',
    'Хакасия Респ','Чеченская Респ','Чувашская Респ','Алтайский край','Забайкальский край','Камчатский край',
    'Краснодарский край','Красноярский край','Пермский край','Приморский край','Ставропольский край',
    'Хабаровский край','Амурская обл','Архангельская обл','Астраханская обл','Белгородская обл','Брянская обл',
    'Владимирская обл','Волгоградская обл','Вологодская обл','Воронежская обл','Ивановская обл','Иркутская обл',
    'Калининградская обл','Калужская обл','Кемеровская обл','Кировская обл','Костромская обл','Курганская обл',
    'Курская обл','Ленинградская обл','Липецкая обл','Магаданская обл','Московская обл','Мурманская обл',
    'Нижегородская обл','Новгородская обл','Новосибирская обл','Омская обл','Оренбургская обл','Орловская обл',
    'Пензенская обл','Псковская обл','Ростовская обл','Рязанская обл','Самарская обл','Саратовская обл',
    'Сахалинская обл','Свердловская обл','Смоленская обл','Тамбовская обл','Тверская обл','Томская обл',
    'Тульская обл','Тюменская обл','Ульяновская обл','Челябинская обл','Ярославская обл','Москва г',
    'Санкт-Петербург г','Севастополь г','Еврейская АО','Ненецкий АО','Ханты-Мансийский АО','Чукотский АО','Ямало-Ненецкий АО'];

  D.addrDict = {
    'Адыгея Респ':{
      districts:['Гиагинский р-н','Майкопский р-н','Кошехабльский р-н','Красногвардейский р-н','Тахтамукайский р-н','Теучежский р-н','Шовгеновский р-н'],
      cities:['Майкоп г','Адыгейск г'],
      settlements:['Георгиевское с','Гиагинская ст-ца','Дондуковская ст-ца','Келермесская ст-ца','Сергиевское с','Тамбовский п'],
      streets:['Восточная ул','Западная ул','Северная ул','Южная ул','Ленина ул','Советская ул','Мира ул','Октябрьская ул','Первомайская ул']
    },
    'Краснодарский край':{
      districts:['г. Краснодар','г. Сочи','г. Новороссийск','Динской р-н','Северский р-н','Темрюкский р-н'],
      cities:['Краснодар г','Сочи г','Новороссийск г','Армавир г','Анапа г'],
      settlements:['Динская ст-ца','Северская ст-ца','Афипский п','Ильский п'],
      streets:['Красная ул','Ленина ул','Советская ул','Мира ул','Гагарина ул','Пушкина ул','Октябрьская ул']
    },
    'Московская обл':{
      districts:['Наро-Фоминский р-н','Балашиха г.о.','Химки г.о.','Подольск г.о.','Мытищи г.о.','Люберцы г.о.'],
      cities:['Наро-Фоминск г','Балашиха г','Химки г','Подольск г','Мытищи г'],
      settlements:['Апрелевка г','Калининец п','Селятино п','Литвиново д'],
      streets:['Ленина ул','Центральная ул','Советская ул','Мира ул','Московская ул']
    },
    'Нижегородская обл':{
      districts:['Нижегородский р-н','Автозаводский р-н','Советский р-н','Бор г.о.'],
      cities:['Нижний Новгород г','Бор г','Дзержинск г'],
      settlements:['Линда п','Кстово г'],
      streets:['Большая Покровская ул','Ленина ул','Советская ул','Мира ул']
    }
  };
  D.addrDictDefault = {
    districts:['Центральный р-н','Ленинский р-н','Октябрьский р-н'],
    cities:['Областной центр г'],
    settlements:['Центральное с','Заречное с'],
    streets:['Ленина ул','Советская ул','Мира ул','Октябрьская ул']
  };

  // Физические лица (демо)
  D.persons = [
    {
      id:1, regNo:'6756672', regDate:'17.06.2014',
      lastName:'ПЕЧАТНЫЙ', firstName:'ПЕТР', middleName:'СЕМЕНОВИЧ',
      birthDate:'17.06.1950', inn:'', snils:'',
      email:'noved@mail.ru', mobilePhone:'', personalFile:'', gender:'Муж', ip:false, vip:false,
      owner:true, guard:false, employee:false, archived:false,
      photo:'assets/person-photo.png',
      documents:[{type:'Паспорт гражданина России', series:'2345', number:'78965', date:'17.06.2001', issuer:'ГУВД МО'}],
      addresses:[{type:'Регистрация', region:'Адыгея Респ', district:'Гиагинский р-н', city:'', innerDistrict:'',
        settlement:'Георгиевское с', street:'Восточная ул', house:'1', corpus:'1', flat:'1', phone:'',
        admDistrict:'', munDistrict:'', policeDept:'', regDate:''}],
      rovdRecords:[{rovd:'ОЛРР УМВД РОССИИ ПО НАРО-ФОМИНСКОМУ РАЙОНУ', state:'Учет', stateDate:'17.06.2014', caseNo:'12/2014', employee:'', reason:''}],
      checks:[{kind:'Огнестрельное оружие - на пригодность к действиям', type:'ПЛАНОВАЯ', date:'09.09.2014',
        inspector:'майор Иванов', shooting:true, theory:true, remarks:'', notes:'', controlDate:'09.09.2014',
        results:['Направить на повторную периодическую проверку']}],
      weapons:[
        {kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ', model:'ITNACA 87', series:'', number:'3', state:'Учтено', stateDate:'', supposedOwner:''},
        {kind:'ОХОТНИЧЬЕ С НАРЕЗНЫМ СТВОЛОМ', model:'ANSCHUTZ 1418', series:'ББ', number:'45786', state:'Учтено', stateDate:'', supposedOwner:''},
        {kind:'ХОЛОДНОЕ', model:'ТОПОР БОЕВОЙ', series:'Б', number:'45', state:'Учтено', stateDate:'', supposedOwner:''}
      ],
      birthPlace:'', work:'', notes:'', licenses:[]
    },
    {
      id:2, regNo:'6756673', regDate:'03.02.2015',
      lastName:'ИВАНОВ', firstName:'ИВАН', middleName:'ИВАНОВИЧ',
      birthDate:'12.03.1978', inn:'231000123456', snils:'',
      email:'ivanov@mail.ru', mobilePhone:'', personalFile:'', gender:'Муж', ip:false, vip:false,
      owner:true, guard:false, employee:false, archived:false,
      photo:'',
      documents:[{type:'Паспорт гражданина России', series:'0304', number:'556677', date:'20.04.1998', issuer:'ОВД г. Краснодара'}],
      addresses:[{type:'Регистрация', region:'Краснодарский край', district:'г. Краснодар', city:'Краснодар г', innerDistrict:'',
        settlement:'', street:'Красная ул', house:'10', corpus:'', flat:'25', phone:'',
        admDistrict:'', munDistrict:'', policeDept:'', regDate:''}],
      rovdRecords:[{rovd:'УМВД России по г. Краснодару', state:'Учет', stateDate:'03.02.2015', caseNo:'125', employee:'Сидоров А.А.', reason:''}],
      checks:[],
      birthPlace:'г. Краснодар', work:'ООО «Кубань»', notes:'', licenses:[]
    },
    {
      id:3, regNo:'6756674', regDate:'21.09.2016',
      lastName:'СМИРНОВА', firstName:'ОЛЬГА', middleName:'ВИКТОРОВНА',
      birthDate:'05.11.1985', inn:'', snils:'',
      email:'smirnova@mail.ru', mobilePhone:'', personalFile:'', gender:'Жен', ip:false, vip:false,
      owner:false, guard:false, employee:true, archived:false,
      photo:'',
      documents:[{type:'Паспорт гражданина России', series:'0305', number:'112233', date:'15.12.2005', issuer:'ОВД г. Сочи'}],
      addresses:[{type:'Регистрация', region:'Краснодарский край', district:'г. Сочи', city:'Сочи г', innerDistrict:'',
        settlement:'', street:'Мира ул', house:'5', corpus:'', flat:'12', phone:'',
        admDistrict:'', munDistrict:'', policeDept:'', regDate:''}],
      rovdRecords:[{rovd:'УМВД России по г. Краснодару', state:'Контроль', stateDate:'21.09.2016', caseNo:'88', employee:'Петров В.В.', reason:''}],
      checks:[],
      birthPlace:'г. Сочи', work:'ЧОП «Щит»', notes:'', licenses:[]
    },
    {
      id:4, regNo:'78924', regDate:'08.02.2012',
      lastName:'КУРМАЕВ', firstName:'АЛЕКСАНДР', middleName:'ИВАНОВИЧ',
      birthDate:'25.05.1962', inn:'', snils:'',
      email:'', mobilePhone:'8(495)667-02-99', personalFile:'', gender:'Муж', ip:false, vip:false,
      owner:false, guard:true, employee:true, archived:false,
      photo:'',
      documents:[{type:'Паспорт гражданина России', series:'2210', number:'584701', date:'20.11.2010', issuer:'ОТДЕЛЕНИЕМ УФМС РОССИИ ПО НИЖЕГОРОДСКОЙ ОБЛ'}],
      addresses:[{type:'Регистрация', region:'Нижегородская обл', district:'Нижегородский р-н', city:'Нижний Новгород г', innerDistrict:'',
        settlement:'', street:'Большая Покровская ул', house:'1', corpus:'', flat:'1', phone:'',
        admDistrict:'', munDistrict:'', policeDept:'', regDate:''}],
      rovdRecords:[{rovd:'ГУОООП МВД', state:'Учет', stateDate:'08.02.2012', caseNo:'78924', employee:'', reason:''}],
      checks:[],
      flDocs:[{code:'', docType:'Приказ спортивной организации', number:'AAA', series:'44566', issueDate:'09.09.2014',
        orgName:'Орган управления', epId:'78924', addrType:'', address:''}],
      birthPlace:'', work:'ЧОП «Нижегородское»', notes:'', licenses:[]
    },
    {
      id:5, regNo:'10046', regDate:'20.05.2010',
      lastName:'ВЯЛЫЙ', firstName:'СЕРГЕЙ', middleName:'НИКОЛАЕВИЧ',
      birthDate:'14.02.1975', inn:'', snils:'', email:'', mobilePhone:'', personalFile:'',
      gender:'Муж', ip:false, vip:false, owner:false, guard:false, employee:false, archived:true, photo:'',
      documents:[{type:'Паспорт гражданина России', series:'', number:'', date:'', issuer:''}],
      addresses:[{type:'Регистрация', region:'', district:'', city:'', innerDistrict:'', settlement:'', street:'', house:'', corpus:'', flat:'', phone:'', admDistrict:'', munDistrict:'', policeDept:'', regDate:''}],
      rovdRecords:[], checks:[], weapons:[], flDocs:[],
      birthPlace:'', work:'', notes:'', licenses:[]
    },
    {
      id:6, regNo:'10047', regDate:'11.08.2011',
      lastName:'БЕЛОУС', firstName:'ИВАН', middleName:'ИВАНОВИЧ',
      birthDate:'30.09.1980', inn:'', snils:'', email:'', mobilePhone:'', personalFile:'',
      gender:'Муж', ip:false, vip:false, owner:false, guard:false, employee:false, archived:true, photo:'',
      documents:[{type:'Паспорт гражданина России', series:'', number:'', date:'', issuer:''}],
      addresses:[{type:'Регистрация', region:'', district:'', city:'', innerDistrict:'', settlement:'', street:'', house:'', corpus:'', flat:'', phone:'', admDistrict:'', munDistrict:'', policeDept:'', regDate:''}],
      rovdRecords:[], checks:[], weapons:[], flDocs:[],
      birthPlace:'', work:'', notes:'', licenses:[]
    },
    {
      id:7, regNo:'10045', regDate:'15.12.2009',
      lastName:'АЛЕКСЕЙКОВ', firstName:'ПАВЕЛ', middleName:'НИКОЛАЕВИЧ',
      birthDate:'09.04.1969', inn:'', snils:'', email:'', mobilePhone:'8(495)667-02-99', personalFile:'',
      gender:'Муж', ip:false, vip:false, owner:false, guard:false, employee:true, archived:true, photo:'',
      documents:[{type:'Паспорт гражданина России', series:'', number:'', date:'', issuer:'ОВД КЛЕТНЯНСКОГО Р-НА БРЯНСКОЙ ОБЛ.'}],
      addresses:[{type:'Регистрация', region:'Брянская обл', district:'', city:'', innerDistrict:'', settlement:'', street:'', house:'', corpus:'', flat:'', phone:'', admDistrict:'', munDistrict:'', policeDept:'', regDate:''}],
      rovdRecords:[], checks:[], weapons:[], flDocs:[],
      birthPlace:'', work:'', notes:'', licenses:[]
    }
  ];

  D.views = ['Все записи','Владельцы оружия','Частные охранники','Сотрудники ЮЛ'];

  // ---- Док-ты ФЛ (документы лица) ----
  D.flDocTypes = ['Приказ спортивной организации','Приказ','Распоряжение','Справка','Договор',
    'Акт','Удостоверение','Ходатайство'];
  D.legalDocTypes = ['Акт обследования места хранения оружия','Акт','Приказ','Распоряжение','Справка',
    'Договор','Удостоверение','Ходатайство'];

  // ---- Заявления ----
  D.blankTypes = ['Разрешение','Лицензия'];
  D.essences = [
    '(РОХА) Разрешение на хранение и ношение охотничьего пневматического, огнестрельного оружия',
    '(ЛОА) Лицензия на приобретение, хранение и ношение ОРУЖИЯ САМООБОРОНЫ',
    '(ЛГА) Лицензия на приобретение одной единицы огнестрельного гладкоствольного длинноствольного оружия',
    '(РОХ) Разрешение на хранение и ношение охотничьего огнестрельного оружия',
    '(ЛПР) Лицензия на приобретение оружия (патронов) на территории РФ',
    '(ЛПИ) Лицензия на приобретение иностранным гражданином одной единицы гражданского оружия',
    '(А,Б) Удостоверение частного охранника'];
  D.actionTypes = [
    'Получение разрешения на хранение и ношение охотничьего пневматического, огнестрельного оружия либо оружия ограниченного поражения и патронов к нему',
    'Получение лицензии на приобретение оружия',
    'Переоформление (в связи с изменением адреса места жительства)',
    'Продление срока действия',
    'Получение лицензии на приобретение оружия и патронов заявитель, имеющий лицензию на приобретение оружия, разрешение на хранение или хранение и использование оружия и патронов',
    'Получение',
    'Получение лицензии на приобретение иностранным гражданином одной единицы гражданского оружия',
    'Получение удостоверения частного охранника'];
  D.appResults = ['Исполнено','Отказано','На рассмотрении','Приостановлено','Удовлетворено'];
  D.ovddList = ['ЦЛРР ГУ МВД России по Московской области','ГУОООП МВД','УМВД России по г. Краснодару','ОЛРР УМВД РОССИИ ПО НАРО-ФОМИНСКОМУ РАЙОНУ',
    'УЛРР ГУОООП МВД России','ОМВД РОССИИ ПО Г.БЕРДСКУ'];
  D.acceptedByList = ['','Девочкин В. В.','Иванов И.И.','Петров В.В.','Лагутин А. С.','LRR L. L.'];

  // Информационные центры (ФОИВ)
  D.infoCenters = [
    {short:'МВД', full:'Министерство внутренних дел Российской Федерации'},
    {short:'Минпромторг', full:'Министерство промышленности и торговли Российской Федерации'},
    {short:'Минкомсвязь', full:'Министерство связи и массовых коммуникаций'},
    {short:'ПФР', full:'Пенсионный фонд России'},
    {short:'ФМС', full:'Федеральная миграционная служба России'},
    {short:'ФНС', full:'Федеральная налоговая служба России'},
    {short:'Росреестр', full:'Федеральная служба государственной регистрации, кадастра и картографии'},
    {short:'Роскомнадзор', full:'Федеральная служба по надзору в сфере связи, информационных технологий и массовых коммуникаций'}
  ];

  // ---- Лицензии ----
  D.licTypes = [
    '(ЛГА) Лицензия на приобретение одной единицы огнестрельного гладкоствольного длинноствольного оружия',
    '(ЛОА) Лицензия на приобретение, хранение и ношение ОРУЖИЯ САМООБОРОНЫ',
    '(ЛНА) Лицензия на приобретение одной единицы огнестрельного нарезного оружия',
    '(ЛПР) Лицензия на приобретение оружия (патронов) на территории РФ',
    '(ЛПИ) Лицензия на приобретение иностранным гражданином одной единицы гражданского оружия'];
  D.licActions = ['Переоформление (в связи с изменением адреса места жительства)',
    'Получение лицензии на приобретение оружия','Продление срока действия',
    'Получение лицензии на приобретение оружия и патронов заявитель, имеющий лицензию на приобретение оружия, разрешение на хранение или хранение и использование оружия и патронов',
    'Получение лицензии на приобретение иностранным гражданином одной единицы гражданского оружия'];
  D.licStates = ['ВЫДАНО','СДАНО','АННУЛИРОВАНО','УТРАЧЕНО','ПРОДЛЕНО','ИСПОЛЬЗОВАНО','ГОТОВО К ВЫДАЧЕ','ПЕРЕОФОРМЛЕНО','НА ОФОРМЛЕНИИ','ЗАКРЫТО'];

  // ---- Оружие ----
  D.weaponKinds = ['ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ','ОХОТНИЧЬЕ С НАРЕЗНЫМ СТВОЛОМ','ХОЛОДНОЕ','ГАЗОВОЕ','ОООП','СПОРТИВНОЕ'];
  D.weaponStates = ['Учтено','Утеряно','Уничтожено','Продано','Сдано в ОВД','Передано'];
  D.archiveReasons = ['Переезд','Прекращение','Ликвидация','Реорганизация','Прекращение деятельности','Истечение срока действия лицензии'];
  D.citizenships = ['Украина','Эритрея','Беларусь','Казахстан','Узбекистан','Азербайджан','Армения','Грузия',
    'Молдова','Кыргызстан','Таджикистан','Туркменистан','Россия'];

  // ---- Иностранцы ----
  D.foreigners = [
    {id:1, regNo:'3400819', regDate:'09.04.2014', lastName:'БЕЛЫЙ', firstName:'САШКО', middleName:'',
      email:'', gender:'Муж', citizenship:'Украина', phone:'', inn:'', birthDate:'',
      documents:[],
      weapons:[{kind:'ОХОТНИЧЬЕ С НАРЕЗНЫМ СТВОЛОМ', model:'ACCURACY AWM(338LAPUA)', series:'ВВ', number:'7788',
        year:'2011', state:'Учтено', stateDate:'', supposedOwner:''}],
      applications:[
        {id:201, foreignerId:1, blankType:'Лицензия', docNo:'1245', appealDate:'24.06.2014',
          essence:'(ЛПИ) Лицензия на приобретение иностранным гражданином одной единицы гражданского оружия',
          actionType:'Получение лицензии на приобретение иностранным гражданином одной единицы гражданского оружия',
          reissueReason:'', result:'Исполнено', stateDate:'24.06.2014',
          ovdd:'УЛРР ГУОООП МВД России', ticketIssued:false, acceptedBy:'Девочкин В. В.',
          prevDoc:{type:'',number:'',series:'',issueDate:''},
          docs:[{docType:'ЛИЦЕНЗИЯ', desc:'(ЛПИ) Лицензия на приобретение иностранным гражданином одной единицы гражданского оружия',
            series:'ЛПИ', number:'0000444', date:'24.06.2013', state:'ВЫДАНО',
            basisApp:'1245 24.06.2014', docKind:'Лицензия', seriesBlank:'ЛПИ', noBlank:'0000444', issueDate:'24.06.2013', validUntil:'04.07.2013',
            licType:'(ЛПИ) Лицензия на приобретение иностранным гражданином одной единицы гражданского оружия',
            action:'Получение лицензии на приобретение иностранным гражданином одной единицы гражданского оружия',
            licState:'ВЫДАНО', ovdd:'ОМВД РОССИИ ПО Г.БЕРДСКУ', transDate:'24.06.2013',
            basis:'№ 1245 от 24.06.2014', fee:'100', formedBy:'LRR L. L.', signedBy:'Трембач А.В.',
            saleFromShop:false, saleFromOwner:false, saleDate:'', shop:''}],
          foiv:[], gisRequests:[],
          payment:{uin:'',accId:'',accStatus:'Начисление не выставлено',sendDate:'',accName:'Сбор за выдачу лицензии',
            accSum:'',payStatus:'Нет данных',paySum:'0 руб. 00 коп.',debt:'0 руб. 00 коп.'}}
      ],
      archived:false},
    {id:2, regNo:'16426', regDate:'10.11.2010', lastName:'БРУНИ', firstName:'ЮМБО', middleName:'ИВАНОВИЧ',
      email:'', gender:'Муж', citizenship:'Эритрея', phone:'', inn:'', birthDate:'',
      documents:[], weapons:[], applications:[], archived:false}
  ];

  // ---- Частные охранники ----
  D.nationalities = ['Белоруссия','Россия','Украина','Казахстан','Узбекистан','Азербайджан','Армения','Грузия','Молдова','Кыргызстан','Таджикистан'];
  D.nouList = ['АК. БЕЗ. ПЕТРОВКА','АК. БЕЗОПАСНОСТИ И ПРАВА','АКАД. БЕЗОП. "ПЕТРОВКА"','АКАДЕМ. АЙСБЕРГ',
    'АКАДЕМИНЕКС','АКАДЕМИЯ БЕЗОПАСНОСТИ "ПЕТРОВКА"','АКАДЕМИЯ - ИНЕКС','АКАДЕМИЯ ШЕРИФ','АКАДЕМИЯ БЕЗОПАСНОСТИ "ВОЛК"'];
  D.trainingCategories = ['Подготовка','Повышение квалификации','Переподготовка'];
  D.examCategories = ['4','5','6'];
  D.examResults = ['Сдан','Не сдан'];
  D.guardLicTypes = ['','Охранник','Частный охранник 4 разряда','Частный охранник 5 разряда','Частный охранник 6 разряда'];
  D.guardDocTypes = ['Паспорт гражданина России','Паспорт иностранного гражданина','Вид на жительство','Военный билет'];
  D.guards = [
    {id:1, regNo:'1001', regDate:'01.07.2014', lastName:'БОЛЬШАКОВ', firstName:'НИКОЛАЙ', middleName:'МИХАЙЛОВИЧ',
      birthDate:'19.05.1991', inn:'', snils:'', email:'', nationality:'Белоруссия', founderCase:'12', legalEmployee:'',
      gender:'Муж', vip:false, phone:'8(495)667-02-99', licType:'', birthPlace:'', notes:'',
      documents:[{type:'Паспорт гражданина России', series:'20 04', number:'472594', date:'25.05.2005', issuer:'БУТУРЛИНОВСКИЙ РОВД'}],
      trainings:[{nou:'АКАДЕМИЯ БЕЗОПАСНОСТИ "ПЕТРОВКА"', category:'Подготовка', start:'01.07.2014', end:'03.07.2014'}],
      exams:[{nou:'АКАДЕМИЯ БЕЗОПАСНОСТИ "ПЕТРОВКА"', date:'04.07.2014', category:'6', result:'Сдан'}],
      certificates:[{nou:'АКАДЕМИЯ БЕЗОПАСНОСТИ "ПЕТРОВКА"', series:'АА', number:'1243', date:'09.07.2014', note:''}],
      applications:[
        {id:301, guardId:1, createdBy:'DVV114_OPER', blankType:'Удостоверение', docNo:'457', appealDate:'15.07.2014',
          essence:'(А,Б) Удостоверение частного охранника', actionType:'Получение удостоверения частного охранника',
          reissueReason:'', result:'Исполнено', stateDate:'15.07.2014', ovdd:'ГУОООП МВД', ticketIssued:false, acceptedBy:'Лагутин А. С.',
          prevDoc:{type:'',number:'',series:'',issueDate:''}, docs:[],
          foiv:[{provider:'ФМС', region:'', date:'15.07.2014 в 15:35:05', executor:'DVV114_OPER', status:'Получен ответ', action:'',
            response:[{param:'Статус документа', value:'301 - Не действителен'},
              {param:'Причина недействительности', value:'604 - Числится в розыске'},
              {param:'Недействителен с', value:'04.07.2009'}]}],
          gisRequests:[], payment:{appNo:'457',licType:'А,Б',uin:'18829150000051582921',accId:'',accStatus:'Начисление не выставлено',sendDate:'',accName:'Сбор за выдачу лицензии',
            accSum:'1200 руб. 00 коп.',payStatus:'Нет данных',paySum:'0 руб. 00 коп.',debt:'0 руб. 00 коп.'}}
      ],
      archived:false, archiveInfo:null},
    {id:2, regNo:'1002', regDate:'02.11.2012', lastName:'БОЛЬШЕШАПОВ', firstName:'НИКОЛАЙ', middleName:'ВАЛЕРИВИЧ',
      birthDate:'02.11.1982', inn:'', snils:'', email:'', nationality:'Россия', founderCase:'', legalEmployee:'',
      gender:'Муж', vip:false, phone:'', licType:'', birthPlace:'', notes:'',
      documents:[{type:'Паспорт гражданина России', series:'20 04', number:'512345', date:'10.12.2002', issuer:'ОВД РОССИИ'}],
      trainings:[], exams:[], certificates:[], applications:[], archived:false, archiveInfo:null},
    {id:3, regNo:'1003', regDate:'10.09.2013', lastName:'КАЗАКОВ', firstName:'СЕРГЕЙ', middleName:'НИКОЛАЕВИЧ',
      birthDate:'18.10.1978', inn:'12125', snils:'', email:'', nationality:'Россия', founderCase:'386', legalEmployee:'ООО ЧОП "СО ГАРАНТ"',
      gender:'Муж', vip:false, phone:'8(495)667-02-99', licType:'Охранник', birthPlace:'', notes:'',
      documents:[{type:'Паспорт гражданина России', series:'', number:'', date:'', issuer:''}],
      trainings:[], exams:[], certificates:[], applications:[], archived:false, archiveInfo:null}
  ];

  // ---- ФОИВ-сервисы (запросы охранников) ----
  D.foivServices = [
    {provider:'Минпромторг', desc:'(Минпромторг) Получение сведений о выданных лицензиях', sid:'SID0003411'},
    {provider:'ПФР', desc:'(ПФР) Получение СНИЛС', sid:'SID0003814'},
    {provider:'Роскомнадзор', desc:'(Роскомнадзор) Получение сведений о разрешении на использование радиочастот', sid:'SID0003374', checked:true},
    {provider:'ФМС', desc:'(ФМС) Получение сведений о действительности паспорта', sid:'SID0003418'},
    {provider:'ФНС', desc:'(ФНС) Получение выписки из ЕГРЮЛ/ЕГРИП', sid:'SID0003525'}
  ];
  D.internalSystems = [
    {provider:'ФИС ГИБДД', desc:'(ФИС ГИБДД) Получение сведений о транспортных средствах и их владельцах'},
    {provider:'СОДЧ', desc:'(СОДЧ) Получение сведений об адм. правонарушениях', checked:true}
  ];

  // ---- Бланки (инкремент 13) ----
  D.blankLicType = '(РСЛА) Разрешение на хранение и ношение при исполнении служебных обязанностей. Служебного оружия';
  D.blanks = [];
  for(let n=2927039;n<=2927069;n++){ D.blanks.push({type:D.blankLicType, series:'РСЛА', number:String(n),
    status:'Передан', unit:'ЦЛРР УМВД России по Оренбургской области', statusDate:'12.08.2010', price:'', ovd:'УВД ПО Г. ОРЕНБУРГУ'}); }
  D.blankStatuses = ['','Передан','На учете','Списан','Уничтожен'];
  D.blankTypes = [
    '(ЛПЗ) Лицензия на приобретение оружия (патронов) за пределами Российской Федерации',
    '(ЛКО) Лицензия на коллекционирование оружия (патронов)',
    '(РСЛА) Разрешение на хранение и ношение при исполнении служебных обязанностей. Служебного оружия',
    '(РОХА) Разрешение на хранение и ношение охотничьего оружия',
    '(ЛПР) Лицензия на приобретение оружия',
    '(РНГА) Разрешение на хранение и ношение газового оружия',
    '(РВГ) Разрешение на хранение и ношение оружия ограниченного поражения',
    '(ЛНКА) Лицензия на приобретение наградного оружия',
    '(РПО) Разрешение на хранение и ношение оружия',
    '(РФ) Разрешение на хранение и ношение огнестрельного оружия',
    '(РХ) Разрешение на хранение оружия'];
  D.blankUnits = [
    'АГИНСКИЙ БУРЯТСКИЙ А.О. УЛРР УВД АГИНСКОГО БУРЯТСКОГО А.О.',
    'ЦЛРР МВД по Республике Башкортостан',
    'ЦЛРР ГУ МВД России по Московской области',
    'ЦЛРР ГУ МВД России по Краснодарскому краю',
    'ЦЛРР ГУ МВД России по Свердловской области',
    'ГЛРР ОМВД РОССИИ ПО ТУАПСИНСКОМУ РАЙОНУ',
    'ОЛРР УМВД РОССИИ ПО ВОСКРЕСЕНСКОМУ РАЙОНУ'];
  const bop=(series,count)=>({blankType:(D.blankTypes.find(t=>t.startsWith('('+series+')'))||series), series, numFrom:'', numTo:'', price:'', count});
  D.blankRegister = [
    {docNo:'111111', docDate:'', powerNo:'', powerDate:'', signedBy:'', receiveDate:'', requestNo:'', confirmDate:'', totalCount:'', execDate:'', ops:[bop('ЛНКА','2'),bop('РПО','2')], locked:true},
    {docNo:'КАС', docDate:'08.09.2014', powerNo:'123', powerDate:'', signedBy:'', receiveDate:'10.09.2014', requestNo:'', confirmDate:'05.09.2014', totalCount:'500', execDate:'', ops:[bop('ЛПЗ','500')], locked:true},
    {docNo:'18072014_01', docDate:'01.07.2014', powerNo:'000333', powerDate:'', signedBy:'', receiveDate:'12.06.2014', requestNo:'', confirmDate:'09.04.2014', totalCount:'', execDate:'', ops:[bop('РФ','5'),bop('РХ','5')], locked:true},
    {docNo:'890', docDate:'16.05.2014', powerNo:'', powerDate:'', signedBy:'', receiveDate:'', requestNo:'', confirmDate:'', totalCount:'', execDate:'', ops:[bop('ЛПР','2')], locked:true},
    {docNo:'20140429', docDate:'', powerNo:'', powerDate:'', signedBy:'', receiveDate:'', requestNo:'', confirmDate:'', totalCount:'', execDate:'', ops:[bop('РВГ','101')], locked:true},
    {docNo:'20140429', docDate:'29.04.2014', powerNo:'', powerDate:'', signedBy:'', receiveDate:'', requestNo:'', confirmDate:'', totalCount:'', execDate:'', ops:[bop('РОХА','3')], locked:true},
    {docNo:'20140428', docDate:'28.04.2014', powerNo:'', powerDate:'', signedBy:'', receiveDate:'', requestNo:'', confirmDate:'', totalCount:'', execDate:'', ops:[bop('РОХА','2')], locked:true},
    {docNo:'SyncMaster', docDate:'', powerNo:'', powerDate:'', signedBy:'', receiveDate:'', requestNo:'', confirmDate:'', totalCount:'', execDate:'', ops:[bop('РНГА','1')], locked:false}
  ];
  D.blankTransfer = [
    {from:'ГУООП МВД', to:'ЦЛРР МВД по Республике Башкортостан', powerNo:'0000015', powerDate:'20.11.2012', signedBy:'АХМАДИЕВ А.М.', totalCount:'', ops:[], locked:false},
    {from:'ГУООП МВД', to:'ЦЛРР МВД по Республике Башкортостан', powerNo:'0000014', powerDate:'20.11.2012', signedBy:'АХМАДИЕВ А.М.', totalCount:'', ops:[], locked:false},
    {from:'ГУООП МВД', to:'ЦЛРР ГУ МВД России по Московской области', powerNo:'0000013', powerDate:'20.11.2012', signedBy:'СТРЕЛКОВА Н.Ю.', totalCount:'', ops:[], locked:false},
    {from:'ГУООП МВД', to:'ЦЛРР ГУ МВД России по Московской области', powerNo:'0000012', powerDate:'20.11.2012', signedBy:'СТРЕЛКОВА Н.Ю.', totalCount:'', ops:[], locked:false},
    {from:'ГУООП МВД', to:'ЦЛРР ГУ МВД России по Краснодарскому краю', powerNo:'0000011', powerDate:'15.11.2012', signedBy:'МАКУХИН А.Л.', totalCount:'', ops:[], locked:false},
    {from:'ГУООП МВД', to:'ЦЛРР ГУ МВД России по Свердловской области', powerNo:'0000010', powerDate:'15.11.2012', signedBy:'ПУЗЫНЯ М.В.', totalCount:'', ops:[], locked:false},
    {from:'ГУООП МВД', to:'ЦЛРР ГУ МВД России по Свердловской области', powerNo:'0LF11', powerDate:'15.11.2012', signedBy:'ПУЗЫНЯ М.В.', totalCount:'', ops:[], locked:false},
    {from:'ЦЛРР ГУ МВД России по Краснодарскому краю', to:'ГЛРР ОМВД РОССИИ ПО ТУАПСИНСКОМУ РАЙОНУ', powerNo:'000333', powerDate:'01.07.2014', signedBy:'ПОМЯЛОВ ЕВИКТ.', totalCount:'', ops:[], locked:true},
    {from:'ГУООП МВД', to:'ЦЛРР ГУ МВД России по Краснодарскому краю', powerNo:'000333', powerDate:'01.07.2014', signedBy:'ПОМЯЛОВ ЕВИКТ.', totalCount:'', ops:[], locked:true},
    {from:'ГУООП МВД', to:'ОЛРР УМВД РОССИИ ПО ВОСКРЕСЕНСКОМУ РАЙОНУ', powerNo:'456', powerDate:'16.05.2014', signedBy:'ПЕТРОВ', totalCount:'', ops:[], locked:true}
  ];
  const wop=(s,c)=>({blankType:(D.blankTypes.find(t=>t.startsWith('('+s+')'))||s), series:s, numFrom:'', numTo:'', price:'', count:c});
  const rep=(s,c,n)=>Array.from({length:n},()=>wop(s,c));
  D.blankWriteoff = [
    {docNo:'36', docDate:'16.05.2014', trustee:'СИДОРОВ', totalCount:'1', ops:[wop('ЛПА','1')], locked:true},
    {docNo:'', docDate:'', trustee:'', totalCount:'', ops:[], locked:false},
    {docNo:'', docDate:'', trustee:'ЗАМЕСТИТЕЛЬ НАЧАЛЬНИКА ГУВД', totalCount:'', ops:[wop('А','1')], locked:false},
    {docNo:'14/2715', docDate:'28.06.2010', trustee:'ЗАМЕСТИТЕЛЬ НАЧАЛЬНИКА ГУВД', totalCount:'1', ops:[], locked:false},
    {docNo:'1', docDate:'13.11.2010', trustee:'ЗАМЕСТИТЕЛЬ НАЧАЛЬНИКА ГУВД', totalCount:'6', ops:[wop('РОХА','1'),wop('РОХА','5')], locked:false},
    {docNo:'1', docDate:'01.01.2001', trustee:'wwww', totalCount:'', ops:[wop('ЛГА','1')], locked:false},
    {docNo:'14/1480', docDate:'19.04.2010', trustee:'Заместитель начальника ГУВД', totalCount:'4', ops:[wop('ЛОА','1'),wop('ЛОА','1'),wop('ЛОА','1'),wop('ЛПР','1')], locked:false},
    {docNo:'14/1480', docDate:'19.04.2010', trustee:'Заместитель начальника ГУВД', totalCount:'10', ops:rep('ЛОА','1',10), locked:false},
    {docNo:'14/1479', docDate:'19.04.2010', trustee:'Заместитель начальника ГУВД', totalCount:'5', ops:[wop('РОХА','1'),wop('РОХА','1'),wop('РОХА','1'),wop('РОХА','1'),wop('ЛНА','1')], locked:false},
    {docNo:'14/452', docDate:'28.01.2010', trustee:'', totalCount:'9', ops:[wop('ЛНА','1'),wop('ЛНА','1'),wop('ЛНА','1'),wop('ЛНА','1'),wop('ЛНА','1'),wop('ЛТО','2'),wop('РСЛА','1'),wop('РСЛА','1'),wop('ЛГА','1')], locked:false},
    {docNo:'14/452', docDate:'28.01.2010', trustee:'', totalCount:'13', ops:[wop('ЛНА','1'),wop('ЛНА','1'),wop('ЛНА','1'),wop('ЛНА','3'),wop('ЛНА','1'),wop('ЛНА','1'),wop('ЛНА','1'),wop('ЛНА','2'),wop('ЛНА','1'),wop('ЛНА','1')], locked:false},
    {docNo:'14/452', docDate:'28.01.2010', trustee:'', totalCount:'12', ops:[wop('РОХА','2'),wop('РОХА','1'),wop('РОХА','2'),wop('ЛПР','1'),wop('ЛОА','1'),wop('ЛОА','1'),wop('ЛГА','1'),wop('ЛГА','1'),wop('ЛГА','1'),wop('ЛНА','1')], locked:false},
    {docNo:'14/452', docDate:'28.01.2010', trustee:'', totalCount:'10', ops:rep('РОХА','1',10), locked:false},
    {docNo:'14/452', docDate:'29.01.2010', trustee:'.о. начальника МОБ ГУВД по Вор...', totalCount:'1', ops:[wop('ЛОА','1')], locked:false}
  ];

  // ---- Модуль наградного оружия (инкремент 14) ----
  D.awardTabs = [
    {id:'input', label:'Ввод и редактирование'},
    {id:'search', label:'Поиск'},
    {id:'reports', label:'Отчеты'},
    {id:'exchange', label:'Обмен данными'}];
  D.awardSearchTabs = [
    {id:'weapon', label:'По оружию'},
    {id:'agency', label:'По ведомству'},
    {id:'order', label:'По номеру приказа'},
    {id:'free', label:'Произвольный поиск'}];
  D.awardRegions = ['МОСКОВСКАЯ ОБЛ.','Г.МОСКВА','ЛЕНИНГРАДСКАЯ ОБЛ.','КРАСНОДАРСКИЙ КРАЙ','СВЕРДЛОВСКАЯ ОБЛ.'];
  D.awardCategories = ['БЫВШИЙ СОТРУДНИК ОРГАНОВ БЕЗОПАСНОСТИ','БЫВШИЙ СОТРУДНИК ОВД','ВОЕННОСЛУЖАЩИЙ','ГОСУДАРСТВЕННЫЙ СЛУЖАЩИЙ','ИНОЙ ГРАЖДАНИН'];
  D.awardDocTypes = ['Приказ','Постановление','Указ'];
  D.awardAgencies = ['ФСБ РОССИИ','МВД РОССИИ','МИНОБОРОНЫ РОССИИ','ФСО РОССИИ','СВР РОССИИ'];
  D.awardPersons = [
    {code:'50 097', lastName:'', firstName:'', middleName:'', birthDate:''},
    {code:'24 770', lastName:'АБАЗОВ', firstName:'МУХАМЕД', middleName:'АХМЕДОВИЧ', birthDate:'19.07.1952'},
    {code:'27 634', lastName:'АБАКУМОВ', firstName:'ИВАН', middleName:'ВАСИЛЬЕВИЧ', birthDate:'30.04.1964'},
    {code:'44 359', lastName:'АБАЛОВ', firstName:'ДМИТРИЙ', middleName:'ВЛАДИМИРОВИЧ', birthDate:'30.09.1969'},
    {code:'45 752', lastName:'Абашкин', firstName:'Максим', middleName:'Анатольевич', birthDate:'08.08.1967'},
    {code:'26 584', lastName:'АБДРАХИМОВ', firstName:'КАМИЛЬ', middleName:'МУНИРОВИЧ', birthDate:'26.11.1953'},
    {code:'30 796', lastName:'АБДРЕЕВ', firstName:'ИРЕК', middleName:'ГАБДРАХМАНОВИЧ', birthDate:'01.12.1949'},
    {code:'47 233', lastName:'АБДРЯХИМОВ', firstName:'ХАМИТ', middleName:'АБДУЛЯРЯРОВИЧ', birthDate:'13.01.1961'},
    {code:'26 148', lastName:'АБДУЛВАГАБОВ', firstName:'МУСА', middleName:'ЭМИРОВИЧ', birthDate:'13.08.1976'},
    {code:'33 255', lastName:'АБДУЛЕЗИЗОВ', firstName:'САДИГ', middleName:'АБДУЛЕЗИЗОВИЧ', birthDate:'01.10.1968'},
    {code:'32 918', lastName:'АБДУЛ-КАДЫРОВ', firstName:'ШАРПУДДИ', middleName:'МУАЙДОВИЧ', birthDate:'05.10.1965'},
    {code:'26 187', lastName:'АБДУРАЗАКОВ', firstName:'МАГОМЕД', middleName:'ГИТИНОВИЧ', birthDate:'16.12.1939'},
    {code:'47 337', lastName:'АБДУРАХМАНОВ', firstName:'ВИКТОР', middleName:'ЮСУПОВИЧ', birthDate:'14.01.1952'},
    {code:'24 332', lastName:'АБДУРАХМАНОВ', firstName:'ЗИЯУТДИН', middleName:'АБДУЛЛАЕВИЧ', birthDate:'20.01.1945'},
    {code:'28 342', lastName:'АБДЮШЕВ', firstName:'ХИФЗУЛЛА', middleName:'ХАБИБУЛОВИЧ', birthDate:'01.10.1951'},
    {code:'44 265', lastName:'АБЕЛЕВ', firstName:'АЛЕКСАНДР', middleName:'БОРИСОВИЧ', birthDate:'18.02.1970'}
  ];
  D.awardSearchResults = [
    {code:'30796', lastName:'АБДРЕЕВ', firstName:'ИРЕК', middleName:'ГАБДРАХМАНОВИЧ', birthDate:'01.12.1949', docNo:'62', awardDate:'01.02.2002', weapon:'КОРТИК'},
    {code:'26148', lastName:'АБДУЛВАГАБОВ', firstName:'МУСА', middleName:'ЭМИРОВИЧ', birthDate:'13.08.1976', docNo:'0112', awardDate:'13.04.2005', weapon:'НОЖ БОЕВОЙ'},
    {code:'47098', lastName:'АБРАШИН', firstName:'СЕРГЕЙ', middleName:'НИКОЛАЕВИЧ', birthDate:'15.01.1959', docNo:'739/ДСП', awardDate:'15.12.2005', weapon:'НОЖ БОЕВОЙ'},
    {code:'47098', lastName:'АБРАШИН', firstName:'СЕРГЕЙ', middleName:'НИКОЛАЕВИЧ', birthDate:'15.01.1959', docNo:'884-ЛС', awardDate:'30.08.2006', weapon:'ПМ (56-А-125)'},
    {code:'47641', lastName:'АВЕН', firstName:'ПЕТР', middleName:'ОЛЕГОВИЧ', birthDate:'16.03.1955', docNo:'141', awardDate:'14.03.2005', weapon:'ПСМ (6П23)'},
    {code:'48025', lastName:'АВСЕЕНКО', firstName:'СЕРГЕЙ', middleName:'ЭДУАРДОВИЧ', birthDate:'25.05.1967', docNo:'236', awardDate:'08.04.2004', weapon:'ИЖ-27М(12/70;12/70)'},
    {code:'46377', lastName:'АВТАЕВ', firstName:'АЛЕКСАНДР', middleName:'БОРИСОВИЧ', birthDate:'26.03.1962', docNo:'021', awardDate:'26.01.2009', weapon:'ТИГР "СОК-5"'},
    {code:'28177', lastName:'АГАМАЛЯН', firstName:'СЕРГЕЙ', middleName:'ГЕННАДЬЕВИЧ', birthDate:'03.07.1973', docNo:'86', awardDate:'03.02.2007', weapon:'НОЖ БОЕВОЙ'}
  ];
  D.awardCardSeed = {code:'50093', lastName:'Лаврухин', firstName:'Иван', middleName:'Иванович', birthDate:'01.07.1950',
    region:'МОСКОВСКАЯ ОБЛ.', workPlace:'Пенсионный фонд', position:'Инспектор', category:'БЫВШИЙ СОТРУДНИК ОРГАНОВ БЕЗОПАСНОСТИ',
    docType:'Приказ', docNo:'345', docDate:'08.07.2000', signedBy:'Генерал Петров', agency:'ФСБ РОССИИ',
    permitDate:'01.07.2001', permitSeries:'РСПА', permitNo:'784569'};

  // ---- Инкремент 15: Отчеты / Обмен данными АРМ ----
  D.awardReportTabs = [{id:'period', label:'За период'}, {id:'region', label:'По региону'}];
  D.awardExchangeTabs = [{id:'import', label:'Импорт данных'}];

  // ---- Реестр охр. объектов ----
  D.objectOwnership = ['Все','Свои','Чужие'];
  D.securityObjects = [
    {legal:'ООО ОП "ЦЕЗАРЬ-ЭСКОРТ"', obj:'М-Н "ОХОТНИК РЫБОЛОВ, ТУРИСТ"', foreign:false, region:'ПОДВЕДОМСТВЕННЫЙ', addr:'60 ЛЕТ ОКТЯБРЯ'},
    {legal:'ООО "ФЛОИД" МАГАЗИН "СУНАР"', obj:'МАГАЗИН "ОХОТНИК, РЫБОЛОВ, ТУРИСТ"', foreign:false, region:'ПОДВЕДОМСТВЕННЫЙ', addr:'Г. ОРЕНБУРГ, УЛ. СОВЕТСКАЯ'},
    {legal:'ООО ОП "ЦЕЗАРЬ-ЭСКОРТ"', obj:'М-Н "ОХОТНИК РЫБОЛОВ, ТУРИСТ"', foreign:false, region:'ПОДВЕДОМСТВЕННЫЙ', addr:'60 ЛЕТ ОКТЯБРЯ'},
    {legal:'ООО ОП "ЦЕЗАРЬ-ЭСКОРТ"', obj:'М-Н "ОХОТНИК РЫБОЛОВ, ТУРИСТ"', foreign:false, region:'ПОДВЕДОМСТВЕННЫЙ', addr:'60 ЛЕТ ОКТЯБРЯ'},
    {legal:'ООО ЧОП "ПРИНЦИПИУМ"', obj:'ООО "МАГАЗИН ОХОТНИК И РЫБОЛОВ"', foreign:false, region:'ПОДВЕДОМСТВЕННЫЙ', addr:'ГОРОД ВОРОНЕЖ, УЛ. ЛЕНИНА'},
    {legal:'ЧОП ЛАЗУРИТ_ТЕСТ', obj:'МАГАЗИН ОХОТНИК', foreign:false, region:'МОСКВА', addr:'ЛЮБЕРЦЫ, ОКТЯБРЬСКИЙ ПРОСПЕКТ'},
    {legal:'ООО ЧОО "КАТРАН"', obj:'ГРАЖДАНИН ЛИ ПИЛНСЭНЬ', foreign:false, region:'ПОДВЕДОМСТВЕННЫЙ', addr:'ТРАНСПОРТИРОВКА ИМУЩЕСТВА'},
    {legal:'ООО ЧОО "КАТРАН"', obj:'ГР-Н ЯН БО', foreign:false, region:'ПОДВЕДОМСТВЕННЫЙ', addr:'ТРАНСПОРТИРОВКА ИМУЩЕСТВА'},
    {legal:'ООО ЧОП "АГЕНТСТВО БАСТИОН"', obj:'ООО "СТОК СЕРВИС"', foreign:false, region:'ПОДВЕДОМСТВЕННЫЙ', addr:'МОСКОВСКАЯ ОБЛАСТЬ, Р-Н МЫТИЩИНСКИЙ'},
    {legal:'ООО ЧОП "АГЕНТСТВО БАСТИОН"', obj:'ООО "КОЖУХОВСКАЯ-ИНВЕСТ"', foreign:false, region:'ПОДВЕДОМСТВЕННЫЙ', addr:'Г. МОСКВА, УЛ. КРЖИЖАНОВСКОГО'}
  ];

  // ---- Реестр лицензий ----
  D.licenseStatuses = ['Все','Действует','Приостановлена','Возобновлена','Аннулирована','Прекращена'];
  D.licenseTypes = ['Все','Торговля гражданским и служебным оружием и основными частями огнестрельного оружия',
    'Частная охранная деятельность','Частная детективная (сыскная) деятельность'];
  D.licenseRegistry = [
    {no:'0500000000001', owner:'КАЗАКОВ С.Н.', ownerType:'ФЛ', issueDate:'03.02.2014', changeDate:'04.02.2014', type:'Торговля гражданским и служебным оружием и основными частями огнестрельного оружия', status:'Возобновлена'},
    {no:'0900000000014', owner:'ПЕЧАТНЫЙ Т.Т.', ownerType:'ФЛ', issueDate:'07.02.2014', changeDate:'07.02.2014', type:'Частная охранная деятельность', status:'Действует'},
    {no:'0900000000034', owner:'ЧОП ЛАЗУРИТ_ТЕСТ', ownerType:'ЮЛ', issueDate:'12.08.2014', changeDate:'', type:'Торговля гражданским и служебным оружием и основными частями огнестрельного оружия', status:'Действует'},
    {no:'0230000000033', owner:'ФИГУРНОВ В.Э.', ownerType:'ФЛ', issueDate:'25.07.2014', changeDate:'', type:'Частная охранная деятельность', status:'Действует'},
    {no:'0900000000035', owner:'СНЕЖКОВ-САПОЖКОВ ИБН ХАТТАБ', ownerType:'ФЛ', issueDate:'29.08.2014', changeDate:'', type:'Частная охранная деятельность', status:'Действует'},
    {no:'0500000000030', owner:'МО Т..', ownerType:'ФЛ', issueDate:'10.04.2014', changeDate:'', type:'Частная детективная (сыскная) деятельность', status:'Действует'},
    {no:'0500000000020', owner:'ПЕТРОВ Д.А.', ownerType:'ФЛ', issueDate:'18.02.2014', changeDate:'', type:'Частная детективная (сыскная) деятельность', status:'Действует'},
    {no:'0500000000019', owner:'КОЛУШОВ С.А.', ownerType:'ФЛ', issueDate:'18.02.2014', changeDate:'', type:'Частная охранная деятельность', status:'Действует'},
    {no:'0500000000008', owner:'ООО "ЧОП "ГАРАНТ"', ownerType:'ЮЛ', issueDate:'06.02.2014', changeDate:'', type:'Торговля гражданским и служебным оружием и основными частями огнестрельного оружия', status:'Действует'},
    {no:'0500000000007', owner:'ШЕВЧЕНКО В.В.', ownerType:'ФЛ', issueDate:'06.02.2014', changeDate:'', type:'Частная охранная деятельность', status:'Действует'},
    {no:'0500000000022', owner:'ШЕЛУХИН В.Г.', ownerType:'ФЛ', issueDate:'18.02.2014', changeDate:'', type:'Частная охранная деятельность', status:'Действует'},
    {no:'0690000000011', owner:'СМУРЯКОВ И.Б.', ownerType:'ФЛ', issueDate:'18.06.2013', changeDate:'', type:'Торговля гражданским и служебным оружием и основными частями огнестрельного оружия', status:'Действует'},
    {no:'0900000000009', owner:'ШЕВЧЕНКО В.В.', ownerType:'ФЛ', issueDate:'06.02.2014', changeDate:'', type:'Торговля гражданским и служебным оружием и основными частями огнестрельного оружия', status:'Действует'},
    {no:'0900000000025', owner:'ПЕЧАТНЫЙ (ТОРГ)', ownerType:'ЮЛ', issueDate:'27.03.2014', changeDate:'', type:'Торговля гражданским и служебным оружием и основными частями огнестрельного оружия', status:'Действует'},
    {no:'0490000000029', owner:'ФАМИЛИЯ И.О.', ownerType:'ФЛ', issueDate:'08.04.2014', changeDate:'', type:'Частная охранная деятельность', status:'Действует'}
  ];

  // ---- Приложения: меню + АРМ Руководителя ----
  D.appsMenuLinks = [
    {id:'manager', label:'АРМ Руководителя'},
    {id:'epgu', label:'Реестр заявок с ЕПГУ'},
    {id:'common', label:'Общий реестр заявок'},
    {id:'users', label:'Управление пользователями'},
    {id:'gosres', label:'Базовые государственные информационные ресурсы'}
  ];
  D.managerReports = [
    'Количество зарегистрированных заявлений по подразделениям',
    'Количество рассмотренных заявлений сотрудниками подразделений по видам документов',
    'Результаты рассмотрения заявлений по подразделениям и сотрудникам подразделений',
    'Количество выданных разрешительных документов по подразделениям и сотрудникам подразделений',
    'Количество заявлений, по которым установленные законом сроки рассмотрения нарушены'
  ];
  D.managerReportRows = [
    {dept:'ГЛРР ОМВД РОССИИ ПО ОЗЕРСКОМУ РАЙОНУ', count:1},
    {dept:'ОЛРР МУ МВД РОССИИ «БАЛАШИХИНСКОЕ»', count:7},
    {dept:'ОЛРР МУ МВД РОССИИ «СЕРПУХОВСКОЕ»', count:1},
    {dept:'ЦЛРР ГУ МВД России по Московской области', count:22}
  ];

  // ================= Инкремент 16: ЕПГУ / Общий реестр заявок / Базовые ГИР =================
  D.epguDepartments = ['ЦЛРР ГУ МВД России по Московской области',
    'ОЛРР ОМВД РОССИИ ПО Г.О. ЖУКОВСКИЙ','ОЛРР ОМВД РОССИИ ПО Г.О. ЛЮБЕРЦЫ',
    'ОЛРР ОМВД РОССИИ ПО ЕГОРЬЕВСКОМУ РАЙОНУ','ОЛРР ОМВД РОССИИ ПО ИСТРИНСКОМУ РАЙОНУ',
    'ОЛРР ОМВД РОССИИ ПО КЛИНСКОМУ РАЙОНУ','ОЛРР ОМВД РОССИИ ПО МОЖАЙСКОМУ РАЙОНУ',
    'ОЛРР ОМВД РОССИИ ПО РУЗСКОМУ РАЙОНУ'];
  D.epguEmployees = ['aips_viewer01 aips_viewer01 aips_viewer01','dvv114_oper_vip B','mosscow09 mosscow09 mosscow09',
    'Д В','ДЕВОЧКИН Владимир Викторович','ДЕВОЧКИН Владимир Викторович','Д11.4 view B',
    'ЛАВРУХИН Алексей Сергеевич','ПЕТРОВ Сергей Иванович','СИДОРОВА Анна Петровна'];
  // Реестр заявок с ЕПГУ: [номер, дата, фамилия, имя, отчество, д.р., тип лицензии, действие, статус, подразделение, сотрудник, исполнено]
  D.epguRequests = [
    ['58723646','31.03.2014 7:33','Тарасов','Николай','Алексеевич','29.10.1965','НК','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['47482979','17.09.2013 12:57','Общество с огра…','ООО СПТО "СПА…"','','','УПО','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['39138348','18.04.2013 15:05','Чебанов','Николай','Владимирович','18.12.1963','ЛНА','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['39138677','18.04.2013 15:10','Чебанов','Николай','Владимирович','18.12.1963','ЛНА','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['39139635','18.04.2013 15:23','Чебанов','Николай','Владимирович','18.12.1963','ЛНА','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['39139750','18.04.2013 15:24','Чебанов','Николай','Владимирович','18.12.1963','ЛНА','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['39139877','18.04.2013 15:26','Чебанов','Николай','Владимирович','18.12.1963','ЛНА','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['39140573','18.04.2013 15:34','Чебанов','Николай','Владимирович','18.12.1963','ЛНА','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['39144710','18.04.2013 16:31','Чебанов','Николай','Владимирович','18.12.1963','ЛНА','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['39144844','18.04.2013 16:33','Чебанов','Николай','Владимирович','18.12.1963','ЛНА','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['9000740','18.06.2014 11:18','Цой','Алексей','Феликсович','24.08.1981','РОХА','Продление разрешения','','ЦЛРР ГУ МВД России по Московской области',''],
    ['9000744','18.06.2014 11:18','Воронков','Дмитрий','Михайлович','','УПО','Продление разрешения','','ЦЛРР ГУ МВД России по Московской области',''],
    ['9000002','16.06.2014 16:55','Аринин','Михаил','Владимирович','12.03.1959','ЛНА','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['80000607','16.06.2014 14:17','Морозов','Владимир','Николаевич','28.02.1956','ЛНА','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['57247388','11.03.2014 12:08','Данилов','Юрий','','29.12.1969','РОХА','Продление разрешения','Исполнено','ЦЛРР ГУ МВД России по Московской области',''],
    ['90000639','18.06.2014 11:15','Колбасин','Юрий','','24.08.1981','РОХА','Продление разрешения','','ЦЛРР ГУ МВД России по Московской области',''],
    ['90000637','18.06.2014 11:14','Аринин','Михаил','Владимирович','','ЛНА','Продление разрешения','','ЦЛРР ГУ МВД России по Московской области',''],
    ['90000530','18.06.2014 11:12','Аринин','Михаил','Владимирович','','ЛНА','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['10000000','17.06.2014 10:45','Морозов','Владимир','Николаевич','','ЛНА','Получение лицензии','','ЦЛРР ГУ МВД России по Московской области',''],
    ['90000216','16.06.2014 17:00','Воронков','Дмитрий','Михайлович','','УПО','Продление разрешения','','ЦЛРР ГУ МВД России по Московской области',''],
    ['90000212','16.06.2014 17:00','Цой','Алексей','Феликсович','24.08.1981','РОХА','Продление разрешения','','ЦЛРР ГУ МВД России по Московской области','']
  ];
  D.epguStats = [
    {status:'Принято от заявителя', count:2},
    {status:'Принято ведомством', count:9},
    {status:'Исполнено', count:351},
    {status:'Отказ', count:99},
    {status:'Отправлено', count:13}
  ];
  D.epguStatTabs = [{id:'total',label:'Общее количество заявлений'},
    {id:'regions',label:'Количество заявлений по регионам'},
    {id:'regtypes',label:'Количество заявлений по регионам и типам заявок'}];

  // Карточка заявки ЕПГУ (см. image-157)
  D.epguRequestCard = {
    no:'56302906',
    service:'(ЛГА) Лицензия на приобретение одной единицы охотничьего гладкоствольного длинноствольного оружия',
    procedure:'Получение лицензии на осуществление частной охранной деятельности с правом оказания охранных услуг по защите жизни и здоровья граждан, охране объектов',
    date:'11.03.2014', status:'Принято от заявителя',
    applicantType:'Физическое лицо', lastName:'Баранов', firstName:'Алексей', middleName:'Алексеевич',
    birthDate:'10.05.1984', rpgTransport:'10001686661', registeredInHealth:'Нет',
    mental:'', dismissedPsych:'Нет'
  };

  // Общий реестр заявок (image-160/161)
  D.commonRequests = [
    {no:'1', kind:'', date:'25.06.2014 0:00', lastName:'ФЕДОРЕНОК', firstName:'ОЛЕГ', middleName:'', birthDate:'17.05.2010',
     licType:'ЛНА', procedure:'Переоформление лицензии', status:'Принято ведомством', dept:'ЦЛРР ГУ МВД России по Московской области', emp:'Девочкин В. В. (Девочкин Владимир Викторович)', exec:false},
    {no:'GHFG2', kind:'', date:'19.09.2012 0:00', lastName:'ООО "ЧОП "ДУБРОВИ"', firstName:'', middleName:'', birthDate:'',
     licType:'УПО', procedure:'', status:'Принято ведомством', dept:'ЦЛРР ГУ МВД России по Московской области', emp:'Девочкин В. В. (Девочкин Владимир Викторович)', exec:false}
  ];
  D.commonRequestCard = {
    no:'1',
    service:'(ЛНА) Лицензия на приобретение одной единицы охотничьего оружия с нарезным (сменным, вкладным) стволом или одной единицы комбинированного оружия',
    procedure:'Переоформление лицензии на приобретение одной единицы охотничьего оружия с нарезным (сменным, вкладным) стволом или одной единицы комбинированного оружия в связи с изменением сведений о заявителе, непригодностью бланка лицензии либо его утратой',
    status:'Принято ведомством',
    lastName:'ФЕДОРЕНОК', firstName:'ОЛЕГ', middleName:'', birthDate:'17.05.2010', inn:'',
    date:'25.06.2014',
    docs:['Бланк лицензии, требующий замены (при наличии)',
      'Документы, послужившие основанием для внесения указанных изменений, или объяснение заявителя с указанием обстоятельств утраты или непригодности',
      'Заявление','Паспорт гражданина РФ, удостоверяющий личность гражданина РФ на территории РФ'],
    purpose:'', reason:'', talon:'',
    dept:'ЦЛРР ГУ МВД России по Московской области', emp:'Девочкин Владимир Викторович', transDate:'09.06.2014'
  };

  // Базовые государственные информационные ресурсы (image-162)
  D.gosresUser = {user:'dvv114_oper_mgr', pass:'****************'};

  // ================= Инкремент 17: вкладка Поиск =================
  D.searchSections = [
    {id:'expired-fl', label:'Просроченные разрешения физлиц'},
    {id:'expired-ul', label:'Просроченные разрешения юрлиц'},
    {id:'expired-lic', label:'Лицензии с истекшим сроком действия'},
    {id:'own-weapon', label:'Владелец оружия'},
    {id:'own-lic', label:'Владелец лицензии'},
    {id:'own-perm', label:'Владелец разрешения'},
    {id:'awards', label:'Награды'},
    {id:'dups', label:'Отсутствующие дубликаты'},
    {id:'weapon-regions', label:'Количество оружия по районам'},
    {id:'any-attrs', label:'Поиск по произвольным атрибутам'},
    {id:'lic-exp-soon', label:'Лицензии с проср. сроками рег. оружия'}
  ];

  // --- ГИР: разрешения (image-163) ---
  D.girDocs = [
    {type:'РОХА', no:'0505101', from:'18.10.2001', to:'18.10.2006', state:'ВЫДАНО', ownerType:'ФЛ', fio:'ИНОЗЕМЦЕВА СЕРГЕЙ СТАНИСЛАВОВИЧ'},
    {type:'РОХА', no:'0713209', from:'28.06.2001', to:'28.06.2006', state:'ВЫДАНО', ownerType:'ФЛ', fio:'ИНОЗЕМЦЕВА СЕРГЕЙ СТАНИСЛАВОВИЧ'},
    {type:'ЛОА', no:'4544618', from:'18.11.2002', to:'18.11.2007', state:'ВЫДАНО', ownerType:'ФЛ', fio:'ЗИЗОВ ФАЗАИЛ АЗИС ОГЛЫ'},
    {type:'ЛОА', no:'2066548', from:'27.11.2009', to:'27.11.2014', state:'ВЫДАНО', ownerType:'ФЛ', fio:'КАКАБАДЗЕ АНАСТАСИЯ ШОТОВНА'},
    {type:'А', no:'332689', from:'08.10.2010', to:'08.10.2015', state:'ВЫДАНО', ownerType:'ФЛ', fio:'ГОРКОВЕНКО АЛЕКСАНДР НИКОЛАЕВИЧ'},
    {type:'ЛОА', no:'1944298', from:'19.11.2008', to:'19.11.2013', state:'ВЫДАНО', ownerType:'ФЛ', fio:'ГОРКОВЕНКО АЛЕКСАНДР НИКОЛАЕВИЧ'},
    {type:'РОХА', no:'5883030', from:'25.03.2009', to:'25.03.2014', state:'ВЫДАНО', ownerType:'ФЛ', fio:'КАЗАНКОВ СЕРГЕЙ НИКОЛАЕВИЧ'},
    {type:'ЛГА', no:'1989663', from:'22.01.2009', to:'22.07.2009', state:'ВЫДАНО', ownerType:'ФЛ', fio:'КАЗАНКОВ СЕРГЕЙ НИКОЛАЕВИЧ'},
    {type:'РОХА', no:'5883037', from:'26.03.2009', to:'26.03.2014', state:'ВЫДАНО', ownerType:'ФЛ', fio:'КОМАШКО ВИТАЛИЙ ВАЛЕНТИНОВИЧ'},
    {type:'ЛГА', no:'1899683', from:'25.03.2009', to:'25.09.2009', state:'ВЫДАНО', ownerType:'ФЛ', fio:'КОМАШКО ВИТАЛИЙ ВАЛЕНТИНОВИЧ'},
    {type:'РОХА', no:'5204271', from:'10.05.2007', to:'10.05.2012', state:'ВЫДАНО', ownerType:'ФЛ', fio:'ЯЦКОВ АЛЕКСЕЙ ГЕОРГИЕВИЧ'},
    {type:'ЛГА', no:'1899684', from:'25.03.2009', to:'25.03.2014', state:'ВЫДАНО', ownerType:'ФЛ', fio:'НИКОДЕНКО ВАЛЕНТИНА ИВАНОВНА'}
  ];

  // --- Просроченные разрешения физлиц (image-164/165) ---
  D.expiredFlRows = [
    {fio:'АБРАМОВ ЕВГЕНИЙ ГЕННАДЬЕВИЧ', addr:'ХИМКИНСКИЙ р-н г. Г.О. ХИМКИ УЛ. АК. ГРУШИНА', perm:'РСОА номер 0327656 истекает 2010-12-15'},
    {fio:'АГАПЦЕВ СЕРГЕЙ ВЛАДИМИРОВИЧ', addr:'ХИМКИНСКИЙ р-н г. Г.ХИМКИ УЛ. МАЯКОВСКОГО', perm:'РОХА номер 2648573 истекает 2009-10-07'},
    {fio:'А А', addr:'астраханский р-н г. астрахань ул. а1 д. 2 кв. 2', perm:'РВГ номер 4444 истекает 2012-09-30'},
    {fio:'А А', addr:'Центральный р-н г. Архангельск ул. маркса д.…', perm:'РВГ номер 4444 истекает 2012-09-30'},
    {fio:'ААБ АНДРЕЙ ВИКТОРОВИЧ', addr:'ПАВЛОВСКИЙ РАЙОН р-н г. ГОРОД ПАВЛОВСК…', perm:'РОХА номер 7735768 истекает 2013-02-19'},
    {fio:'ААБ АНДРЕЙ ВИКТОРОВИЧ', addr:'ПАВЛОВСКИЙ РАЙОН р-н г. ГОРОД ПАВЛОВСК…', perm:'РОХА номер 5333292 истекает 2013-02-19'},
    {fio:'АБАДЖЯН ВАЛЕРИЙ АРШАЛУЙСОВИЧ', addr:'ПЕНИНСКИЙ РАЙОН ОРЕНБУРГА р-н г. ГОРОД ВОРОНЕЖ у…', perm:'РОХА номер 5201407 истекает 2013-08-18'},
    {fio:'АБАЕВ СУЛТАН АБДУЛАЕВИЧ', addr:'РЕПЬЕВСКИЙ РАЙОН р-н г. РЕПЬЕВСКИЙ РАЙО…', perm:'РОХА номер 5485315 истекает 2013-02-05'},
    {fio:'АБАИМОВ АНАТОЛИЙ СЕРГЕЕВИЧ', addr:'ПЕНИНСКИЙ ОРЕНБУРГА р-н г. ОРЕНБУРГ ул. …', perm:'РОХА номер 2728050 истекает 2009-09-01'},
    {fio:'АБАИМОВ АНАТОЛИЙ СЕРГЕЕВИЧ', addr:'ПЕНИНСКИЙ ОРЕНБУРГА р-н г. ОРЕНБУРГ ул. …', perm:'РОХА номер 2728051 истекает 2009-09-01'}
  ];
  D.expiredUlRows = [
    {name:'МЕТТЭМ-БЕЗОПАСНОСТЬ', addr:'КАЛУЖСКИЙ р-н г. КАЛУГА', perm:'РСЛА номер 2482165 истекает 2011-12-29'},
    {name:'МЕТТЭМ-БЕЗОПАСНОСТЬ', addr:'БАЛАШИХИНСКИЙ р-н г. БАЛАШИХА Г. ул. ЗАРЕЧЬ…', perm:'РСЛА номер 2482165 истекает 2011-12-29'},
    {name:'МЕТТЭМ-БЕЗОПАСНОСТЬ', addr:'ХИМКИНСКИЙ р-н г. ХИМКИ', perm:'РХИ номер 0073683 истекает 2012-07-05'},
    {name:'МЕТТЭМ-БЕЗОПАСНОСТЬ', addr:'БАЛАШИХИНСКИЙ р-н г. БАЛАШИХА Г. ул. ЗАРЕЧЬ…', perm:'РХИ номер 0073683 истекает 2012-07-05'},
    {name:'МЕТТЭМ-БЕЗОПАСНОСТЬ', addr:'КАЛУЖСКИЙ р-н г. КАЛУГА', perm:'РСЛА номер 2281513 истекает 2012-07-03'},
    {name:'"ОРСКИЙ ВАГОННЫЙ ЗАВОД"', addr:'ДЗЕРЖИНСКИЙ р-н г. ОРЕНБУРГ ул. ДЖАНГИ…', perm:'РХИ номер 0140592 истекает 2013-01-22', weapon:'Код: СЛУЖЕБНОЕ ГЛ…'},
    {name:'"ОРСКИЙ ВАГОННЫЙ ЗАВОД"', addr:'ОРСК р-н г. ОРСК ул. ЗАВОДСКАЯ д. 6', perm:'РХИ номер 0140592 истекает 2013-01-22', weapon:'Код: СЛУЖЕБНОЕ ГЛ…'},
    {name:'АПРЕЛЬСКОВ АЛЕКСАНДР ВАЛЕНТИНОВИЧ', addr:'ХИМКИНСКИЙ р-н г. ХИМКИ УЛ. МАЯКОВСКОГО', perm:'РОХА номер 2648573 истекает 2009-10-07'}
  ];
  D.expiredLicRows = [
    {fio:'АБРАМОВ АЛЕКСАНДР ВЛАДИМИРОВИЧ', series:'ЛПА', no:'0010266', to:'25.05.2009'},
    {fio:'АБРАМОВ ГАРЕГИН ВАЛЕНТИНОВИЧ', series:'ЛГА', no:'1946574', to:'29.04.2010'},
    {fio:'АБАЕВ СУЛТАН АБДУЛАЕВИЧ', series:'ЛГА', no:'0330950', to:'19.03.2007'},
    {fio:'АБАЕВ СУЛТАН АБДУЛАЕВИЧ', series:'РОХА', no:'1295345', to:'05.02.2008'},
    {fio:'АБАКАЕВ АЛЕКСАНДР СЕРГЕЕВИЧ', series:'ЛОА', no:'0821644', to:'20.01.2012'},
    {fio:'АБАКУМОВ ЕВГЕНИЙ ОЛЕГОВИЧ', series:'ЛГА', no:'2647439', to:'16.03.2012'},
    {fio:'АБАКУМОВ ИГОРЬ ЕВГЕНЬЕВИЧ', series:'ЛОА', no:'0957835', to:'06.08.2009'},
    {fio:'АБАКУМОВ НИКОЛАЙ ИВАНОВИЧ', series:'ЛОА', no:'0531142', to:'27.12.2011'},
    {fio:'АБАКУМОВ НИКОЛАЙ ИВАНОВИЧ', series:'ЛОА', no:'531142', to:'27.12.2011'}
  ];
  // --- Поиск владельцев ---
  D.weaponOwners = [
    {fio:'АЛЕКСЕЕВ НИКОЛАЙ АНАТОЛЬЕВИЧ', no:'0993', series:'ЛОС', date:'02.10.2009', weapon:'ГАЗОВОЕ ПИСТОЛЕТ ИЖ-78(8,0)'},
    {fio:'НИКОЛАЕВ ВАЛЕРИЙ ИВАНОВИЧ', no:'0993', series:'ВВ', date:'13.03.1996', weapon:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ'},
    {fio:'ПЕТРОВ СЕРГЕЙ ВАЛЕНТИНОВИЧ', no:'1204', series:'ЛОС', date:'14.07.2011', weapon:'ГАЗОВОЕ ПИСТОЛЕТ МР-79'}
  ];
  D.licenseOwners = [
    {fio:'НГРАДНИКОВ МАТВЕЙ', birth:'01.01.1950', series:'ЛОА', no:'0000777', from:'05.08.2010'},
    {fio:'ООО ЧОП "ВЫМПЕЛ"', birth:'', series:'ЛЧО', no:'0000777', from:'03.05.2009'},
    {fio:'КАЗАКОВ СЕРГЕЙ НИКОЛАЕВИЧ', birth:'12.04.1968', series:'ЛОА', no:'0000777', from:'17.03.2009'},
    {fio:'СМИРНОВ ОЛЕГ ПЕТРОВИЧ', birth:'23.09.1975', series:'ЛГА', no:'0011032', from:'11.02.2012'}
  ];
  D.permOwners = [
    {fio:'ИНОЗЕМЦЕВА СЕРГЕЙ СТАНИСЛАВОВИЧ', birth:'14.06.1972', no:'0505101', series:'РОХА', date:'18.10.2001'},
    {fio:'КАКАБАДЗЕ АНАСТАСИЯ ШОТОВНА', birth:'22.03.1985', no:'2066548', series:'ЛОА', date:'27.11.2009'},
    {fio:'ЯЦКОВ АЛЕКСЕЙ ГЕОРГИЕВИЧ', birth:'08.11.1968', no:'5204271', series:'РОХА', date:'10.05.2007'},
    {fio:'НГРАДНИКОВ МАТВЕЙ', birth:'01.01.1950', no:'2323433', series:'РСОА', date:'05.08.2010'}
  ];
  D.awardRows = [
    {fio:'ЛАВРУХИН ИВАН ИВАНОВИЧ', doc:'Приказ 345', date:'08.07.2000', weapon:'ПМ', agency:'ФСБ РОССИИ'},
    {fio:'АБДРЕЕВ ИРЕК ГАБДРАХМАНОВИЧ', doc:'62', date:'01.02.2002', weapon:'КОРТИК', agency:'ФСБ РОССИИ'},
    {fio:'АВТАЕВ АЛЕКСАНДР БОРИСОВИЧ', doc:'021', date:'26.01.2009', weapon:'ТИГР "СОК-5"', agency:'МВД РОССИИ'}
  ];
  // Владельцы наградного оружия (image-174)
  D.awardOwners = [
    {fio:'ЛАВРУХИН ИВАН ИВАНОВИЧ', birth:'01.07.1950', no:'4523', series:'РСПА', date:'01.07.2001', weapon:'ПМ', agency:'ФСБ РОССИИ'},
    {fio:'АБДРЕЕВ ИРЕК ГАБДРАХМАНОВИЧ', birth:'01.12.1949', no:'4523', series:'РСПА', date:'01.02.2002', weapon:'КОРТИК', agency:'ФСБ РОССИИ'},
    {fio:'АВТАЕВ АЛЕКСАНДР БОРИСОВИЧ', birth:'26.03.1962', no:'7812', series:'РСЛА', date:'26.01.2009', weapon:'ТИГР "СОК-5"', agency:'МВД РОССИИ'}
  ];
  D.dupRows = [
    {label:'Выдано лицензий', count:39781},
    {label:'Отсутствуют дубликаты из магазина', count:39781},
    {label:'Отсутствуют дубликаты у физ.лица', count:39781},
    {label:'Отсутствуют оба дубликата', count:39781}
  ];
  D.dupDate = '11.09.2014';
  D.weaponRegions = ['АЛЕКСЕЕВСКИЙ','Балашихинский','Воскресенский','Еврейский','Заводской','КАЛУЖСКИЙ',
    'КАШИРСКИЙ','КЛИНСКИЙ Р-Н','КУВАНДЫКСКИЙ','ЛЕНИНСКИЙ','МОЖАЙСКИЙ','Одинцовский','ОРЕНБУРГСКИЙ',
    'РЕПЬЕВСКИЙ','ХИМКИНСКИЙ'];
  D.weaponTypes = ['АРТИЛЛЕРИЙСКОЕ','БЕССТВОЛЬНОЕ','БОЕВОЕ РУЧНОЕ СТРЕЛКОВОЕ','ГРУППОВОЕ',
    'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ','ОХОТНИЧЬЕ КОМБИНИРОВАННОЕ','ОХОТНИЧЬЕ ПНЕВМАТИЧЕСКОЕ',
    'ОХОТНИЧЬЕ С НАРЕЗНЫМ СТВОЛОМ','СИГНАЛЬНОЕ','СЛУЖЕБНОЕ ГЛАДКОСТВОЛЬНОЕ','СЛУЖЕБНОЕ С НАРЕЗНЫМ СТВОЛОМ',
    'ГАЗОВОЕ','ОГНЕСТРЕЛЬНОЕ ОРУЖИЕ ОГРАНИЧЕННОГО ПОРАЖЕНИЯ'];
  D.weaponRegionResult = [
    {kind:'ГАЗОВОЕ', region:'БАЛАШИХИНСКИЙ', count:5},
    {kind:'ОГНЕСТРЕЛЬНОЕ ОРУЖИЕ ОГРАНИЧЕННОГО ПОРАЖЕНИЯ', region:'БАЛАШИХИНСКИЙ', count:5}
  ];
  D.girDocStates = ['ВЫДАНО','ПОГАШЕНО','АННУЛИРОВАНО','УТРАЧЕНО'];

  // ================= Инкремент 19 =================
  // Произвольные атрибуты: дерево атрибутов (image-184)
  D.anyAttrTree = [
    {id:'fl', label:'Физическое лицо', depth:0, group:true, children:'open'},
    {id:'fio', label:'Фамилия', depth:1, field:'Фамилия'},
    {id:'name', label:'Имя', depth:1, field:'Имя'},
    {id:'otch', label:'Отчество', depth:1, field:'Отчество'},
    {id:'bdate', label:'Дата рождения', depth:1, field:'Дата рождения'},
    {id:'bplace', label:'Место рождения', depth:1, field:'Место рождения'},
    {id:'pser', label:'Серия паспорта', depth:1, field:'Серия паспорта'},
    {id:'pno', label:'Номер паспорта', depth:1, field:'Номер паспорта'},
    {id:'pdate', label:'Дата выдачи паспорта', depth:1, field:'Дата выдачи паспорта'},
    {id:'pwho', label:'Кем выдан паспорт', depth:1, field:'Кем выдан паспорт'},
    {id:'inn', label:'ИНН', depth:1, field:'ИНН'},
    {id:'checks', label:'Проверки', depth:1, group:true},
    {id:'addrs', label:'Адреса', depth:1, group:true},
    {id:'weapons', label:'Оружие', depth:1, group:true, open:true},
    {id:'wser', label:'Серия', depth:2, field:'Оружие.Серия'},
    {id:'wno', label:'Номер', depth:2, field:'Оружие.Номер'},
    {id:'wyear', label:'Год производства', depth:2, field:'Оружие.Год производства'},
    {id:'wmodel', label:'Модель', depth:2, field:'Оружие.Модель'},
    {id:'windex', label:'Индекс', depth:2, field:'Оружие.Индекс'},
    {id:'wtype', label:'Тип', depth:2, field:'Оружие.Тип'},
    {id:'wkind', label:'Вид', depth:2, field:'Оружие.Вид'},
    {id:'wbarrels', label:'Количество стволов', depth:2, field:'Оружие.Количество стволов'},
    {id:'wcal1', label:'Калибр 1', depth:2, field:'Оружие.Калибр 1'},
    {id:'wcal2', label:'Калибр 2', depth:2, field:'Оружие.Калибр 2'}
  ];
  // Результаты произвольного поиска (image-184, нижняя панель)
  D.anyAttrResults = [
    {fio:'ПШЕНИЧНИКОВ МИХАИЛ ВЛАДИМИРОВИЧ', birth:'14-03-1955', cards:[
      ['фамилия','ПШЕНИЧНИКОВ'],['Имя','МИХАИЛ'],['Отчество','ВЛАДИМИРОВИЧ'],['Дата рождения','14-03-1955'],
      ['Место рождения','УЗБЕКИСТАН:НЕТ ДАННЫХ;,Г.КОКАНД'],['Серия паспорта','5300'],['Номер паспорта','307555'],
      ['Дата выдачи паспорта','11-10-2001'],['Кем выдан паспорт','ПЕРЕВОЛОЦКИЙ ОВД'],['ИНН','']]},
    {fio:'ПШЕНИЧНИКОВ АЛЕКСЕЙ ВЛАДИМИРОВИЧ', birth:'23-08-1935', cards:[]},
    {fio:'ПШЕНИЧНИКОВ АНДРЕЙ НИКОЛАЕВИЧ', birth:'21-11-1982', cards:[]}
  ];
  // Лицензии с истекшим сроком регистрации оружия (image-185)
  D.licExpRegRows = [
    {last:'ПОГОЖЕВ', first:'ДМИТРИЙ', middle:'ВАЛЕРЬЕВИЧ', series:'ЛГА', no:'7894561', buyDate:'14.04.2014'}
  ];

  // ================= Инкремент 20 =================
  // АРМ субъектов ЛРС: ЧОП и Проверки (image-193/194)
  D.subjChopRows = [
    {org:'ООО ЧОП "ГАРАНТ"', region:'МОСКОВСКАЯ ОБЛ.', guards:42, weapons:36, objects:18},
    {org:'ООО ЧОП "ЛАЗУРИТ"', region:'МОСКОВСКАЯ ОБЛ.', guards:28, weapons:24, objects:11},
    {org:'ООО ЧОП "ДУБРОВИ"', region:'Г. МОСКВА', guards:15, weapons:12, objects:6}
  ];
  D.subjChecksRows = [
    {fio:'БОЛЬШАКОВ НИКОЛАЙ ИВАНОВИЧ', date:'14.07.2014', kind:'Периодическая проверка', result:'Сдал'},
    {fio:'СМИРНОВ ОЛЕГ ПЕТРОВИЧ', date:'15.07.2014', kind:'Квалификационный экзамен', result:'Сдал'},
    {fio:'КУЗНЕЦОВ АНДРЕЙ АНАТОЛЬЕВИЧ', date:'16.07.2014', kind:'Периодическая проверка', result:'Не сдал'}
  ];
  // Мониторинг качества оказания ГУ (image-195)
  D.monitorYears = ['2013','2014','2015'];
  D.monitorQuarters = ['01 января - 31 марта (1 квартал)','01 апреля - 30 июня (2 квартал)',
    '01 июля - 30 сентября (3 квартал)','01 октября - 31 декабря (4 квартал)'];
  D.monitorServices = [
    '(ЛГА) Лицензия на приобретение одной единицы огнестрельного гладкоствольного длинноствольного оружия',
    '(ЛОА) Лицензия на приобретение газового оружия',
    '(ЛНА) Лицензия на приобретение охотничьего оружия с нарезным стволом',
    '(РСОА) Разрешение на хранение и ношение огнестрельного оружия ограниченного поражения'
  ];
  // Архив (image-196/197)
  D.archiveWeapons = [
    {kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ', system:'ABBIATICO', series:'', no:'564924', year:'1996', lic:'ЛГА 7894561',
     model:'ABBIATICO & SALVINELLI', note:'', obj:'МАГАЗИН "ОХОТНИК"'},
    {kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ', system:'ABBIATICO', series:'', no:'1116', year:'', lic:'',
     model:'ABBIATICO & SALVINELLI', note:'', obj:''}
  ];
  D.archiveDocs = [
    {doc:'Лицензия', series:'ЛГА', no:'7894561', date:'21.04.2014', status:'ВЫДАНО',
     desc:'(ЛГА) Лицензия на приобретение одной единицы огнестрельного гладкоствольного длинноствольного оружия'},
    {doc:'Разрешение', series:'РСОА', no:'0327656', date:'15.12.2010', status:'ПОГАШЕНО',
     desc:'(РСОА) Разрешение на хранение и ношение огнестрельного оружия ограниченного поражения'}
  ];
  /* --- Инкремент 30: синтетическое наполнение архива (~300 записей) --- */
  (function(){
    const KINDS=[['ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ','ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ'],
      ['ОХОТНИЧЬЕ НАРЕЗНОЕ','ОХОТНИЧЬЕ НАРЕЗНОЕ'],['СПОРТИВНОЕ ГЛАДКОСТВОЛЬНОЕ','СПОРТИВНОЕ ГЛАДКОСТВОЛЬНОЕ'],
      ['СПОРТИВНОЕ НАРЕЗНОЕ','СПОРТИВНОЕ НАРЕЗНОЕ'],['ГАЗОВОЕ','ГАЗОВОЕ ОРУЖИЕ'],
      ['ОГНЕСТРЕЛЬНОЕ ОГРАНИЧЕННОГО ПОРАЖЕНИЯ','ОГНЕСТРЕЛЬНОЕ ОРУЖИЕ ОГРАНИЧЕННОГО ПОРАЖЕНИЯ']];
    const SYSTEMS=['ABBIATICO','BENELLI','BERETTA','BLASER','BROWNING','CZ','FRANCHI','IZHMASH','MAUSER',
      'MOSSBARG','REMINGTON','RUGER','SAUER','STEYR','TIKKA','TOZ','WINCHESTER','ТОЗ','ИЖ','ВЕПРЬ','САЙГА',
      'ЛОСЬ','МЦ','ТИГР','КОРШУН','БАРС'];
    const MODELS=['ABBIATICO & SALVINELLI','МР-153','МР-155','МР-27М','МР-133','ТОЗ-34Р','ТОЗ-БМ','ИЖ-27Е',
      'ИЖ-26Е','ИЖ-18Е','ВЕПРЬ-12','САЙГА-12К','ТИГР-9','ЛОСЬ-7','МЦ 21-12','КОРШУН-18','БАРС-4',
      'BENELLI M2','BERETTA A400','BROWNING BAR','CZ 550','TIKKA T3','SAUER 100','RUGER 10/22','STEYR MANNLICHER'];
    const OBJS=['МАГАЗИН "ОХОТНИК"','ООО ЧОП "ГАРАНТ"','ООО ЧОП "ЛАЗУРИТ"','ООО ЧОП "ДУБРОВИ"',
      'СПОРТИВНЫЙ КЛУБ "ДИНАМО"','СТРЕЛКОВЫЙ КЛУБ "ВЫМПЕЛ"','ГЛРР ОМВД РОССИИ','ЧАСТНОЕ ЛИЦО','',
      'ООО "ТАЙГА-ОХОТА"'];
    const SERIES=['','','М','К','Т','АВ','ВЕ','АК'];
    const SYSMODEL={'ABBIATICO':['ABBIATICO & SALVINELLI'],'BENELLI':['BENELLI M2','BENELLI RAFFAELLO'],
      'BERETTA':['BERETTA A400','BERETTA 686'],'BLASER':['BLASER F16'],'BROWNING':['BROWNING BAR','BROWNING B525'],
      'CZ':['CZ 550','CZ 527'],'FRANCHI':['FRANCHI AFFINITY'],'IZHMASH':['МР-155','МР-27М'],
      'MAUSER':['MAUSER M12'],'MOSSBARG':['MOSSBERG 500'],'REMINGTON':['REMINGTON 870'],
      'RUGER':['RUGER 10/22'],'SAUER':['SAUER 100'],'STEYR':['STEYR MANNLICHER'],'TIKKA':['TIKKA T3'],
      'TOZ':['ТОЗ-34Р','ТОЗ-БМ'],'WINCHESTER':['WINCHESTER SXP'],'ТОЗ':['ТОЗ-34Р','ТОЗ-БМ'],
      'ИЖ':['ИЖ-27Е','ИЖ-18Е'],'ВЕПРЬ':['ВЕПРЬ-12'],'САЙГА':['САЙГА-12К'],'ЛОСЬ':['ЛОСЬ-7'],
      'МЦ':['МЦ 21-12'],'ТИГР':['ТИГР-9'],'КОРШУН':['КОРШУН-18'],'БАРС':['БАРС-4']};
    const rnd=(n)=>Math.floor(Math.random()*n);
    const pad=(v,n)=>String(v).padStart(n,'0');
    for(let i=0;i<300;i++){
      const k=KINDS[rnd(KINDS.length)];
      const sys=SYSTEMS[rnd(SYSTEMS.length)];
      const pool=SYSMODEL[sys]||MODELS; const mdl=pool[rnd(pool.length)];
      const ser=SERIES[rnd(SERIES.length)];
      const no=String(100000+rnd(900000));
      const year=(rnd(3)===0)? '' : String(1955+rnd(62));
      const lic=rnd(3)===0? '' : (['ЛГА','ЛГЗ','РСОА','РОХА'][rnd(4)]+' '+pad(1000000+rnd(8999999),7));
      D.archiveWeapons.push({kind:k[0], system:sys, series:ser, no, year, lic,
        model:mdl, note:'', obj:OBJS[rnd(OBJS.length)]});
    }
    /* документы архива — 60 записей */
    const DOCS=[['Лицензия','ЛГА','Лицензия на приобретение одной единицы огнестрельного гладкоствольного длинноствольного оружия'],
      ['Лицензия','ЛГЗ','Лицензия на приобретение газового оружия и патронов к нему'],
      ['Разрешение','РСОА','Разрешение на хранение и ношение охотничьего огнестрельного длинноствольного оружия'],
      ['Разрешение','РОХА','Разрешение на хранение и ношение огнестрельного оружия ограниченного поражения']];
    const STAT=['ВЫДАНО','ПОГАШЕНО','АННУЛИРОВАНО','УТРАЧЕНО'];
    const dd=(n)=>pad(1+rnd(28),2), mm=(n)=>pad(1+rnd(12),2);
    for(let i=0;i<60;i++){
      const d=DOCS[rnd(DOCS.length)];
      D.archiveDocs.push({doc:d[0], series:d[1], no:pad(1000000+rnd(8999999),7),
        date:pad(1+rnd(28),2)+'.'+pad(1+rnd(12),2)+'.'+(2005+rnd(10)),
        status:STAT[rnd(STAT.length)], desc:'('+d[1]+') '+d[2]});
    }
  })();
  D.archiveWeaponKinds = ['ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ','ОХОТНИЧЬЕ НАРЕЗНОЕ','ГАЗОВОЕ','СЛУЖЕБНОЕ'];
  // Электронная очередь (image-198…202)
  D.queueOrg = 'ЦЛРР ГУ МВД России по Московской области';
  D.queueMonths = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  D.queueWeekdays = 'Понедельник; Вторник; Среда; Четверг; Пятница';
  D.queueHours = ['09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'];
  D.queueBreaks = ['11:30','12:00','12:30','13:00','13:30'];
  D.queueJuly = [
    ['01.07.2014','Вт'],['02.07.2014','Ср'],['03.07.2014','Чт'],['04.07.2014','Пт'],['05.07.2014','Сб'],
    ['06.07.2014','Вс'],['07.07.2014','Пн'],['08.07.2014','Вт'],['09.07.2014','Ср'],['10.07.2014','Чт'],
    ['11.07.2014','Пт'],['12.07.2014','Сб'],['13.07.2014','Вс'],['14.07.2014','Пн'],['15.07.2014','Вт'],
    ['16.07.2014','Ср'],['17.07.2014','Чт'],['18.07.2014','Пт'],['19.07.2014','Сб'],['20.07.2014','Вс'],['21.07.2014','Пн']
  ];
  D.queueSlots = ['10:00','10:15','10:30','10:45','11:00','11:15','11:30','11:45','12:30','12:45','13:00'];
  D.queueHolidays = ['01.07.2014'];
  D.queueCardSeed = {code:'12341', service:'Получение удостоверения частного охранника',
    date:'15.07.2014', time:'11:00', lastName:'Большаков', firstName:'Николай', middleName:'', email:'', phone:'(495) 111-22-33'};
  D.queueServices = ['Получение удостоверения частного охранника','Получение лицензии на приобретение оружия',
    'Получение разрешения на хранение и ношение оружия','Постановка оружия на учет'];
  /* --- Инкремент 21: СЦУО — подсистема аудита работы пользователей --- */
  D.auditActions = [
    ['782','781','SEARCH',''],
    ['783','781','SHOW','46014_2037_698'],
    ['791','789','SEARCH',''],
    ['792','789','SHOW','46014_2037_716'],
    ['793','789','SEARCH',''],
    ['794','789','SHOW','46014_2037_671'],
    ['795','789','SEARCH',''],
    ['796','789','SHOW','46014_2037_701'],
    ['790','789','SHOW','46014_2037_713'],
    ['803','801','SHOW','46245_2040_698'],
    ['804','801','SEARCH',''],
    ['805','801','SHOW','46245_2040_671'],
    ['802','801','SEARCH',''],
    ['808','806','SHOW','46245_2040_698'],
    ['807','806','SEARCH',''],
    ['811','809','SHOW','46245_2040_716'],
    ['812','809','SEARCH',''],
    ['810','809','SEARCH',''],
    ['815','813','SHOW','46245_2040_698'],
    ['814','813','SEARCH',''],
    ['818','816','SHOW','46322_2041_698'],
    ['819','816','SHOW','46245_2040_716'],
    ['817','816','SEARCH','']
  ];
  D.auditSessions = [
    ['781','lrr','11.09.2014 08:42:15','11.09.2014 12:07:44','ЦЛРР ГУ МВД России по Московской области'],
    ['789','dvv114_oper_mgr','11.09.2014 09:15:02','11.09.2014 11:53:10','ОЛРР по г.о. Люберцы'],
    ['801','petrov_sv','10.09.2014 09:05:47','10.09.2014 13:12:20','ГЛРР ОМВД по Озерскому р-ну'],
    ['806','ivanov_ai','10.09.2014 14:20:11','10.09.2014 17:01:39','ОЛРР Клинского района'],
    ['809','sidorova_ea','09.09.2014 08:55:00','09.09.2014 10:30:12','ЦЛРР ГУ МВД России по Московской области'],
    ['813','kuznetsov_av','09.09.2014 11:02:33','09.09.2014 15:44:05','ОЛРР по г.о. Люберцы'],
    ['816','smirnov_nn','08.09.2014 08:31:19','08.09.2014 12:59:40','ОЛРР Можайского района']
  ];
  // результат поиска по объекту (как в карточке оружия)
  D.auditResults = {
    '46014_2037_698':'RDTEX1 11 1901 ПКСК', '46014_2037_716':'RDTEX2 22 2004 SIMSON',
    '46014_2037_671':'RDTEX 12345678 1234 HEYM 37 V', '46014_2037_701':'RDTEX2 12 1901 ПКСК',
    '46014_2037_713':'RDTEX2 21 1234 HEYM 37 V', '46014_2037_695':'RDTEX1 11 1901 ПКСК',
    '46245_2040_698':'RDTEX1 11 1901 ПКСК', '46245_2040_671':'RDTEX 12345678 1234 HEYM 37 V',
    '46245_2040_716':'RDTEX2 22 2004 SIMSON', '46322_2041_698':'RDTEX1 11 1901 ПКСК'
  };
  D.auditDates = {'781':'14.09.2012','789':'14.09.2012','801':'14.09.2012','806':'14.09.2012',
    '809':'14.09.2012','813':'14.09.2012','816':'14.09.2012'};
  // столбцы представления «Действия»
  D.auditColumns = [
    {id:'id',      label:'ID действия',   w:'120px'},
    {id:'session', label:'ID сессии',     w:'120px'},
    {id:'kind',    label:'Вид действия',  w:'200px'},
    {id:'object',  label:'ID объекта',    w:'200px'},
    {id:'result',  label:'Результат',     w:'280px'},
    {id:'date',    label:'Дата действия', w:'150px'},
    {id:'sql',     label:'SQL',           w:''}
  ];
  D.auditSessionColumns = [
    {id:'id',   label:'ID сессии',         w:'90px'},
    {id:'user', label:'Пользователь',      w:'170px'},
    {id:'from', label:'Начало сессии',     w:'170px'},
    {id:'to',   label:'Окончание сессии',  w:'170px'},
    {id:'dept', label:'Подразделение',     w:''}
  ];
  // ---- Управление пользователями ----
  D.userRoles = ['Администратор','Оператор','Оператор ЛРР','Руководитель','Только просмотр'];
  D.users = [
    {os:'Nikolay_Smirnov', db:'smirnov_n', last:'Смирнов', first:'Николай', middle:'',
      role:'', admin:false, email:'', host:'', desc:'', pwdChanged:'14.09.2012', created:'14.09.2012',
      blocked:'', endDate:''},
    {os:'lrr', db:'lrr', last:'Иванов', first:'Игорь', middle:'Петрович', role:'Оператор ЛРР',
      admin:false, email:'lrr@mvd.ru', host:'ARM-014', desc:'Оператор ЛРР ЦЛРР', pwdChanged:'01.09.2014',
      created:'12.03.2012', blocked:'', endDate:''},
    {os:'dvv114_oper_mgr', db:'dvv114', last:'Дьяченко', first:'Владимир', middle:'Викторович', role:'Оператор',
      admin:false, email:'dvv114@mvd.ru', host:'ARM-021', desc:'Оператор ЕПГУ', pwdChanged:'04.08.2014',
      created:'22.05.2011', blocked:'', endDate:''},
    {os:'ivanov_ai', db:'ivanov_ai', last:'Иванов', first:'Алексей', middle:'Иванович', role:'Руководитель',
      admin:true, email:'ivanov@mvd.ru', host:'ARM-002', desc:'Начальник ОЛРР', pwdChanged:'15.07.2014',
      created:'10.01.2010', blocked:'', endDate:''},
    {os:'petrov_sv', db:'petrov_sv', last:'Петров', first:'Сергей', middle:'Васильевич', role:'Только просмотр',
      admin:false, email:'', host:'ARM-033', desc:'Стажёр', pwdChanged:'20.06.2014', created:'01.02.2014',
      blocked:'20.06.2014', endDate:''}
  ];
  /* --- Инкремент 23: АРМ СЦУО --- */
  D.armTabs = [
    {id:'home', label:'Главная'},
    {id:'data', label:'Просмотр данных'},
    {id:'adm',  label:'Администрирование'},
    {id:'stat', label:'Статистика'}
  ];
  D.weaponRefTabs = [
    {id:'weapons', label:'Оружие'},
    {id:'mvd',     label:'Оружие МВД'},
    {id:'state',   label:'Состояние единицы оружия'},
    {id:'codes',   label:'Справочник кодов оружия'},
    {id:'isf',     label:'Справочник ИС ФОИВ'},
    {id:'foiv',    label:'Справочник ФОИВ'},
    {id:'models',  label:'Справочник моделей'}
  ];
  // Справочник кодов оружия (image-220)
  D.weaponCodes = [
    {series:'ТОР', no:'1238', year:'', model:'ИЖ-79(8,0)', type:'ПИСТОЛЕТ', kind:'ГАЗОВОЕ', barrels:'1', c1:'8,0', c2:'ОТСУТСТВУЕТ'},
    {series:'', no:'125266', year:'', model:'MOSSBЕRG', type:'РУЖЬЕ', kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ', barrels:'12', c1:'', c2:'ОТСУТСТВУЕТ'},
    {series:'L', no:'125266', year:'', model:'MOSSBЕRG', type:'РУЖЬЕ', kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ', barrels:'12', c1:'', c2:'ОТСУТСТВУЕТ'},
    {series:'888', no:'123', year:'1900', model:'ПМ-120', type:'МИНОМЕТ', kind:'АРТИЛЛЕРИЙСКОЕ', barrels:'1', c1:'120', c2:'ОТСУТСТВУЕТ'},
    {series:'ТГТ', no:'123', year:'1900', model:'ПМ-120', type:'МИНОМЕТ', kind:'АРТИЛЛЕРИЙСКОЕ', barrels:'1', c1:'120', c2:'ОТСУТСТВУЕТ'},
    {series:'ДДД', no:'123', year:'1900', model:'ПМ-120', type:'МИНОМЕТ', kind:'АРТИЛЛЕРИЙСКОЕ', barrels:'1', c1:'120', c2:'ОТСУТСТВУЕТ'},
    {series:'', no:'12345678', year:'', model:'САЙГА-410К', type:'КАРАБИН', kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ', barrels:'1', c1:'410/76', c2:'ОТСУТСТВУЕТ'},
    {series:'', no:'1250006', year:'', model:'САЙГА-410К', type:'КАРАБИН', kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ', barrels:'1', c1:'410/76', c2:'ОТСУТСТВУЕТ'},
    {series:'', no:'1289243', year:'', model:'САЙГА-410К', type:'КАРАБИН', kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ', barrels:'1', c1:'410/76', c2:'ОТСУТСТВУЕТ'},
    {series:'', no:'1216410', year:'', model:'САЙГА-410', type:'КАРАБИН', kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ', barrels:'1', c1:'410/76', c2:'ОТСУТСТВУЕТ'},
    {series:'', no:'1298387', year:'', model:'САЙГА-410К-01', type:'КАРАБИН', kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ', barrels:'1', c1:'410/76', c2:'ОТСУТСТВУЕТ'},
    {series:'', no:'12510', year:'', model:'ГЛАДК.РУЖЬЕ_ИН', type:'РУЖЬЕ', kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ', barrels:'2', c1:'16 [КАП. 16]', c2:'16 [КАП. 16]'},
    {series:'РС', no:'12345678', year:'2004', model:'ПКСК', type:'КАРАБИН', kind:'СЛУЖЕБНОЕ С НАРЕЗНЫМ СТВОЛОМ', barrels:'1', c1:'9Х17', c2:'ОТСУТСТВУЕТ'},
    {series:'RDTEX', no:'123456789', year:'1234', model:'ПКСК', type:'КАРАБИН', kind:'СЛУЖЕБНОЕ С НАРЕЗНЫМ СТВОЛОМ', barrels:'1', c1:'9Х17', c2:'ОТСУТСТВУЕТ'},
    {series:'RDTEX1', no:'12', year:'1901', model:'ПКСК', type:'КАРАБИН', kind:'СЛУЖЕБНОЕ С НАРЕЗНЫМ СТВОЛОМ', barrels:'1', c1:'9Х17', c2:'ОТСУТСТВУЕТ'},
    {series:'RDTEX', no:'12345678', year:'1234', model:'HEYM 37 V(20/76;20/', type:'РУЖЬЕ', kind:'ОХОТНИЧЬЕ КОМБИНИРОВАННОЕ', barrels:'4', c1:'20/76', c2:'20/76'}
  ];
  D.weaponAttrs = ['<Выберите атрибут>','Серия','Номер','Год производства','Полное наименование модели',
    'Наименование типа','Наименование вида','Количество стволов','Калибр 1','Калибр 2','Калибр 3','Калибр 4','Категория'];
  D.weaponOps = ['начинается с','равно','содержит','не равно'];
  D.weaponCombos = ['И','ИЛИ'];
  D.weaponCardSeed = {title:'Оружие M 05298 ИЖ-26Е(12/70;12/70)',
    rows:[['1. Серия','M'],['2. Номер','05298'],['3. Год производства',''],['4. Полное наименование модели','ИЖ-26Е(12/70;12/70)'],
      ['5. Наименование типа','РУЖЬЕ'],['6. Наименование вида','ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ'],['7. Количество стволов','2'],
      ['8. Калибр 1','12/70'],['9. Калибр 2','12/70'],['10. Калибр 3','ОТСУТСТВУЕТ'],['11. Калибр 4','ОТСУТСТВУЕТ'],
      ['12. Категория','']],
    state:'2020-01-09 03:00:00,0,Учтено АИПС "Оружие МВД"'};
  D.statMenu = ['Отчет по видам','Отчет по типам','Отчет по моделям','Отчет по статусам',
    'Отчет по загрузкам','Отчет по запросам','Карточка ед. Оружия'];
  D.statKinds = [
    ['АРТИЛЛЕРИЙСКОЕ',0],['БЕССТВОЛЬНОЕ',0],['БОЕВОЕ РУЧНОЕ СТРЕЛКОВОЕ',27],['ГАЗОВОЕ',71],
    ['ГРУППОВОЕ',0],['ОГРАНИЧЕННОГО ПОРАЖЕНИЯ',0],['ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',276],
    ['ОХОТНИЧЬЕ КОМБИНИРОВАННОЕ',49],['ОХОТНИЧЬЕ ПНЕВМАТИЧЕСКОЕ',4],
    ['ОХОТНИЧЬЕ С НАРЕЗНЫМ СТВОЛОМ',195],['СИГНАЛЬНОЕ',0],['СЛУЖЕБНОЕ ГЛАДКОСТВОЛЬНОЕ',0],
    ['СЛУЖЕБНОЕ ОГРАНИЧЕННОГО ПОРАЖЕНИЯ',0],['СЛУЖЕБНОЕ С НАРЕЗНЫМ СТВОЛОМ',3],
    ['СПОРТИВНОЕ ГЛАДКОСТВОЛЬНОЕ',3],['СПОРТИВНОЕ КОРОТКОСТВОЛЬНОЕ ОРУЖИЕ С НАРЕЗНЫМ СТВОЛОМ',0],
    ['СПОРТИВНОЕ ПНЕВМАТИЧЕСКОЕ',25],['СПОРТИВНОЕ С НАРЕЗНЫМ СТВОЛОМ',9],
    ['СТВОЛ',1],['ХОЛОДНОЕ',0]
  ];  /* --- Инкремент 24: АРМ Ведение глобальных классификаторов (НСИ) --- */
  D.nsiTabs = [
    {id:'exit', label:'Выход'},
    {id:'home', label:'Главная'},
    {id:'spr',  label:'Справочники'},
    {id:'own',  label:'Владельцы'},
    {id:'wpn',  label:'Оружие'},
    {id:'uch',  label:'Учет'}
  ];
  D.nsiSections = {
    spr: [
      {id:'licStatus', label:'Статусы лицензий', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Статус'}]},
      {id:'licTypes',  label:'Типы лицензий/разрешений', cols:[{k:'num',t:'№',w:'40px'},{k:'code',t:'Серия',w:'80px'},
        {k:'name',t:'Наименование'},{k:'exp',t:'Эксп./Имп.',w:'80px'},{k:'blank',t:'Перечень бланка',w:'130px'},
        {k:'owner',t:'Тип владельца',w:'130px'}]},
      {id:'countries', label:'Страны', cols:[{k:'code',t:'Код страны',w:'110px'},{k:'name',t:'Наименование страны'}]},
      {id:'regions',   label:'Регионы', cols:[{k:'code',t:'Код',w:'110px'},{k:'name',t:'Наименование области, АО, края'},{k:'capital',t:'Столица региона',w:'300px'}]},
      {id:'awards',    label:'Субъекты награждения', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Наименование субъекта'}]},
      {id:'objKinds',  label:'Виды охраняемых объектов', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Виды охраняемого объекта'}]},
      {id:'subKinds',  label:'Виды подуслуг', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Наименование подуслуги'}]},
      {id:'wpnKinds2', label:'Виды и типы оружия', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Наименование'}]},
      {id:'centers',   label:'Учебные центры', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Наименование учебного центра'}]}
    ],
    own: [
      {id:'owners',   label:'Владельцы', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Наименование владельца'}]},
      {id:'flTypes',  label:'Типы физических лиц', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Наименование категории лиц'}]},
      {id:'ulTypes',  label:'Типы юридических лиц', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Наименование категории лиц'}]},
      {id:'docTypes', label:'Типы документов, удостоверяющих личность', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Наименование документа'}]}
    ],
    wpn: [
      {id:'weapons',  label:'Оружие', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Наименование оружия'}]},
      {id:'wpnCodes', label:'Код оружия', cols:[{k:'code',t:'Код',w:'80px'},{k:'name',t:'Наименование',w:'200px'},
        {k:'model',t:'Модель',w:'110px'},{k:'type',t:'Тип',w:'110px'},{k:'kind',t:'Вид',w:'210px'},
        {k:'c1',t:'Калибр',w:'110px'},{k:'c2',t:'Калибр 2',w:'110px'},{k:'c3',t:'Калибр 3',w:'110px'},
        {k:'c4',t:'Калибр 4',w:'110px'}]},
      {id:'wpnKinds', label:'Вид оружия', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Наименование вида оружия'}]},
      {id:'wpnModels',label:'Модель оружия', cols:[{k:'code',t:'Наименование',w:'230px'},
        {k:'nameRu',t:'Наименование (русскоязычное)',w:'280px'},{k:'writing',t:'Написание',w:'120px'}]},
      {id:'wpnTypes', label:'Тип оружия', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Наименование типа оружия'}]},
      {id:'calibers', label:'Классификатор калибров', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Калибр',w:'200px'},
        {k:'sub',t:'Калибр (нетр.)',w:'230px'},{k:'use',t:'Использование',w:'150px'}]}
    ],
    uch: [
      {id:'lines',   label:'Линии учета', cols:[{k:'code',t:'Код',w:'70px'},{k:'name',t:'Наименование линии учета'}]},
      {id:'automObj',label:'Объект автоматизации', cols:[{k:'code',t:'Код объекта',w:'110px'},
        {k:'name',t:'Наименование'},{k:'region',t:'Регион',w:'230px'},{k:'regionCode',t:'Код региона',w:'110px'},
        {k:'act',t:'',w:'130px'}]}
    ]
  };
  const R = (code,name)=>({code:String(code), name});
  D.nsiData = {
    licStatus: [R(1,'ВЫДАНО'),R(2,'СДАНО'),R(3,'АННУЛИРОВАНО'),R(4,'УТРАЧЕНО'),R(5,'ПРОДЛЕНО'),
      R(6,'ИСПОЛЬЗОВАНО'),R(7,'ГОТОВО К ВЫДАЧЕ'),R(8,'ПЕРЕОФОРМЛЕНО')],
    licTypes: [
      {num:'1',code:'ЛГО',name:'УДАЛЕНО -- (ЛГО) Лицензия на торговлю гражданским и служебным оружием',exp:'',blank:'Лицензия',owner:'Юридическое'},
      {num:'2',code:'ЛГЗ',name:'(ЛГЗ) Лицензия на приобретение оружия (патронов)',exp:'',blank:'Лицензия',owner:'Юридическое'},
      {num:'3',code:'ЛГР',name:'(ЛГР) Лицензия на приобретение оружия (патронов)',exp:'',blank:'Лицензия',owner:'Юридическое'},
      {num:'4',code:'ЛГЮ',name:'(ЛГЮ) Лицензия на коллекционирование оружия (патронов)',exp:'',blank:'Лицензия',owner:'Юридическое'},
      {num:'5',code:'ЛГЭ',name:'(ЛГЭ) Лицензия на экспонирование оружия (патронов)',exp:'',blank:'Лицензия',owner:'Юридическое'},
      {num:'6',code:'ЛГИ',name:'(ЛГИ) Лицензия на приобретение иностранных граждан',exp:'',blank:'Лицензия',owner:'Иностранцы'},
      {num:'7',code:'ЛОА',name:'(ЛОА) Лицензия на приобретение, хранение и ношение оружия',exp:'',blank:'Лицензия',owner:'Физическое'},
      {num:'8',code:'ЛГА',name:'(ЛГА) Лицензия на приобретение одной единицы огнестрельного оружия',exp:'',blank:'Лицензия',owner:'Физическое'},
      {num:'9',code:'ЛНА',name:'(ЛНА) Лицензия на приобретение одной единицы охотничьего оружия',exp:'',blank:'Лицензия',owner:'Физическое'},
      {num:'10',code:'ЛПА',name:'(ЛПА) Лицензия на приобретение одной единицы охотничьего пневматического',exp:'',blank:'Лицензия',owner:'Физическое'},
      {num:'11',code:'ЛКГ',name:'(ЛКГ) Лицензия на коллекционирование оружия (патронов)',exp:'',blank:'Лицензия',owner:'Физическое'},
      {num:'12',code:'ЛЭГ',name:'(ЛЭГ) Лицензия на экспонирование оружия (патронов)',exp:'',blank:'Лицензия',owner:'Физическое'},
      {num:'13',code:'РХ',name:'(РХ) Разрешение на хранение оружия и патронов к нему',exp:'',blank:'Разрешение',owner:'Юридическое'},
      {num:'14',code:'РХТ',name:'(РХТ) Разрешение на хранение оружия и патронов к нему (транспорт)',exp:'',blank:'Разрешение',owner:'Юридическое'},
      {num:'15',code:'РХИ',name:'(РХИ) Разрешение на хранение и использование оружия',exp:'',blank:'Разрешение',owner:'Юридическое'},
      {num:'16',code:'РВО',name:'(РВО) Разрешение на ввоз-вывоз оружия (патронов)',exp:'✔',blank:'Разрешение',owner:'Юридическое'},
      {num:'17',code:'РТО',name:'(РТО) Разрешение на транспортирование оружия и патронов',exp:'✔',blank:'Разрешение',owner:'Юридическое'},
      {num:'18',code:'ЛКА',name:'(ЛКА) Лицензия на приобретение 1 единицы спортивного оружия',exp:'',blank:'Лицензия',owner:'Физическое'},
      {num:'19',code:'РВИ',name:'(РВИ) Разрешение на вывоз из РФ оружия (патронов)',exp:'✔',blank:'Разрешение',owner:'Иностранцы'},
      {num:'20',code:'РВГ',name:'(РВГ) Разрешение на ввоз (вывоз) оружия (патронов)',exp:'✔',blank:'Разрешение',owner:'Физическое'},
      {num:'21',code:'РТГ',name:'(РТГ) Разрешение на транспортирование оружия и патронов',exp:'✔',blank:'Разрешение',owner:'Физическое'},
      {num:'22',code:'РСОА',name:'(РСОА) Разрешение на хранение (без права ношения) оружия',exp:'',blank:'Разрешение',owner:'Физическое'},
      {num:'23',code:'РОХА',name:'(РОХА) Разрешение на хранение и ношение охотничьего оружия',exp:'',blank:'Разрешение',owner:'Физическое'},
      {num:'24',code:'РСПА',name:'(РСПА) Разрешение на хранение и ношение спортивного оружия',exp:'',blank:'Разрешение',owner:'Физическое'},
      {num:'25',code:'РСЛА',name:'(РСЛА) Разрешение на хранение и ношение при спортивной стрельбе',exp:'',blank:'Разрешение',owner:'Юридическое'},
      {num:'26',code:'РНГА',name:'(РНГА) Разрешение на право хранения и ношения наградного оружия',exp:'',blank:'Разрешение',owner:'Физическое'},
      {num:'27',code:'РКСА',name:'(РКСА) Разрешение на хранение и ношение короткоствольного оружия',exp:'',blank:'Разрешение',owner:'Физическое'},
      {num:'28',code:'РПЮ',name:'(РПЮ) Разрешение на перевозку оружия и патронов',exp:'✔',blank:'Разрешение',owner:'Юридическое'},
      {num:'29',code:'РФ',name:'(РФ) Разрешение на использование оружия',exp:'',blank:'Разрешение',owner:'Юридическое'},
      {num:'30',code:'УПФ',name:'(УПФ) Уведомление о предстоящей продаже (возврате) оружия',exp:'',blank:'Уведомление',owner:'Физическое'},
      {num:'31',code:'УПЮ',name:'(УПЮ) Уведомление о предстоящей продаже (возврате) оружия',exp:'',blank:'Уведомление',owner:'Юридическое'}
    ],
    countries: [R(36,'Австралия'),R(40,'Австрия'),R(31,'Азербайджан'),R(12,'Алкир'),R(114,'АМЕРИКАНСКИЕ ВИРГИНСКИЕ ОСТРОВА'),
      R(660,'Ангилья'),R(24,'Ангола'),R(20,'Андорра'),R(10,'Антарктида'),R(530,'Антильские острова'),R(446,'Аомынь (Макао)'),
      R(32,'Аргентина'),R(51,'Армения'),R(533,'Аруба'),R(4,'Афганистан'),R(44,'Багамские острова'),R(50,'Бангладеш'),
      R(52,'Барбадос'),R(48,'Бахрейн'),R(112,'БЕЛАРУСЬ'),R(84,'Белиз'),R(56,'Бельгия'),R(204,'Бенин'),
      R(60,'Бермудские острова (Брит.)'),R(100,'Болгария'),R(68,'Боливия'),R(70,'Босния и Герцеговина'),R(72,'Ботсвана'),
      R(76,'Бразилия'),R(86,'Британская территория в Индийском океане')],
    regions: [R(50,'МОСКОВСКАЯ ОБЛ.'),R(77,'Г. МОСКВА'),R(78,'Г. САНКТ-ПЕТЕРБУРГ'),R(23,'КРАСНОДАРСКИЙ КРАЙ'),
      R(61,'РОСТОВСКАЯ ОБЛ.'),R(66,'СВЕРДЛОВСКАЯ ОБЛ.'),R(2,'РЕСПУБЛИКА БАШКОРТОСТАН'),R(16,'РЕСПУБЛИКА ТАТАРСТАН')],
    awards: [R(1,'ФСБ РОССИИ'),R(2,'МИНИСТЕРСТВО ВНУТРЕННИХ ДЕЛ'),R(3,'МИНИСТЕРСТВО ОБОРОНЫ'),
      R(4,'СВР РОССИИ'),R(5,'ФСО РОССИИ'),R(6,'ПРАВИТЕЛЬСТВО РФ'),R(7,'ПРЕЗИДЕНТ РФ')],
    objKinds: [R(1,'ОБЪЕКТ ХРАНЕНИЯ'),R(2,'ОБЪЕКТ ТОРГОВЛИ'),R(3,'ТИР'),R(4,'СТРЕЛЬБИЩЕ'),
      R(5,'ОХОТНИЧЬЕ ХОЗЯЙСТВО'),R(6,'ОБЪЕКТ КОЛЛЕКЦИОНИРОВАНИЯ')],
    subKinds: [R(1,'Прием заявления'),R(2,'Выдача документа'),R(3,'Продление срока действия'),
      R(4,'Переоформление'),R(5,'Аннулирование')],
    wpnKinds2: [R(1,'БЕССТВОЛЬНОЕ'),R(2,'ГАЗОВОЕ'),R(3,'СПОРТИВНОЕ С НАРЕЗНЫМ СТВОЛОМ'),
      R(8,'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ'),R(14,'СЛУЖЕБНОЕ С НАРЕЗНЫМ СТВОЛОМ'),R(17,'АРТИЛЛЕРИЙСКОЕ')],
    centers: [R(1,'ЦПП ГУ МВД РОССИИ ПО МОСКОВСКОЙ ОБЛАСТИ'),R(2,'УЧЕБНЫЙ ЦЕНТР «ВЫСТРЕЛ»'),
      R(3,'НОУ «ЦЕНТР ПРОФЕССИОНАЛЬНОЙ ПОДГОТОВКИ»')],
    owners: [R(1,'ФИЗИЧЕСКОЕ ЛИЦО'),R(2,'ЮРИДИЧЕСКОЕ ЛИЦО'),R(3,'ИНОСТРАННОЕ ФИЗИЧЕСКОЕ ЛИЦО'),
      R(4,'ИНОСТРАННОЕ ЮРИДИЧЕСКОЕ ЛИЦО'),R(5,'ОРГАН ГОСУДАРСТВЕННОЙ ВЛАСТИ')],
    flTypes: [R(1,'ГРАЖДАНИН РОССИЙСКОЙ ФЕДЕРАЦИИ'),R(2,'ИНОСТРАННЫЙ ГРАЖДАНИН'),R(3,'ЛИЦО БЕЗ ГРАЖДАНСТВА'),
      R(4,'БЫВШИЙ СОТРУДНИК ОРГАНОВ ВНУТРЕННИХ ДЕЛ'),R(5,'ПЕНСИОНЕР МВД')],
    ulTypes: [R(127,'ГОСУДАРСТВЕННАЯ ОРГАНИЗАЦИЯ, ОСУЩЕСТВЛЯЮЩАЯ ФУНКЦИИ О'),R(113,'ГОСУДАРСТВЕННОЕ ОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ'),
      R(114,'ИНОЕ ЮРИДИЧЕСКОЕ ЛИЦО С ОСОБЫМИ УСТАВНЫМИ ЗАДАЧАМИ'),R(126,'МИНИСТЕРСТВО ИНОСТРАННЫХ ДЕЛ'),
      R(129,'НЕГОСУДАРСТВЕННОЕ ОБРАЗОВАТЕЛЬНОЕ УЧРЕЖДЕНИЕ (НОУ)'),R(108,'ОБЪЕДИНЕНИЕ ЧАСТНЫХ ДЕТЕКТИВОВ (ПРЕДПРИЯТИЙ)'),
      R(104,'ОРГАНИЗАЦИЯ, ВЕДУЩАЯ ОХОТНИЧЬЕ ХОЗЯЙСТВО'),R(128,'ОРГАНИЗАЦИЯ ГИДРОМЕТЕОРОЛОГИИ, ОСУЩЕСТВЛЯЮЩАЯ ДЕЯТЕЛЬ'),
      R(119,'ОРГАНИЗАЦИЯ, ЗАНИМАЮЩАЯСЯ ОЛЕНЕВОДСТВОМ И КОНЕВОДСТВОМ'),R(130,'ОТКРЫТОЕ АКЦИОНЕРНОЕ ОБЩЕСТВО'),
      R(115,'ПОДРАЗДЕЛЕНИЕ ВЕДОМСТВЕННОЙ ОХРАНЫ ФЕДЕРАЛЬНОГО ОРГАНА'),R(122,'ПОДРАЗДЕЛЕНИЕ РАН, ПРОВОДЯЩЕЕ ПОЛЕВЫЕ РАБОТЫ'),
      R(124,'СБЕРЕГАТЕЛЬНЫЙ БАНК РФ'),R(109,'СЛУЖБА БЕЗОПАСНОСТИ (СБ) В СТРУКТУРЕ ЮРИДИЧЕСКОГО ЛИЦА'),
      R(118,'СПЕЦИАЛИЗИРОВАННОЕ ПРЕДПРИЯТИЕ, ВЕДУЩЕЕ МОРСКОЙ ЗВЕРОБОЙНЫЙ ПРОМЫСЕЛ'),
      R(117,'СПЕЦИАЛИЗИРОВАННОЕ ПРЕДПРИЯТИЕ, ВЕДУЩЕЕ ОХОТНИЧИЙ ПРОМЫСЕЛ'),
      R(123,'СПЕЦИАЛИЗИРОВАННОЕ ПРЕДПРИЯТИЕ, ОСУЩЕСТВЛЯЮЩЕЕ ГИДРОГРАФИЮ'),
      R(105,'СПОРТИВНАЯ ОРГАНИЗАЦИЯ'),R(110,'СТРЕЛКОВЫЙ ОБЪЕКТ'),
      R(125,'ФГУП "ГЛАВНЫЙ ЦЕНТР СПЕЦИАЛЬНОЙ СВЯЗИ" РОССВЯЗИ'),R(120,'ЦЕНТРАЛЬНЫЙ БАНК РФ (В ТОМ ЧИСЛЕ РОСИНКАСС)')],
    docTypes: [R(21,'ПАСПОРТ ГРАЖДАНИНА РФ'),R(3,'СВИДЕТЕЛЬСТВО О РОЖДЕНИИ'),
      R(10,'ПАСПОРТ ИНОСТРАННОГО ГРАЖДАНИНА'),R(12,'ВОЕННЫЙ БИЛЕТ'),R(14,'УДОСТОВЕРЕНИЕ ЛИЧНОСТИ ОФИЦЕРА')],
    weapons: [R(1,'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ'),R(2,'СЛУЖЕБНОЕ НАРЕЗНОЕ'),R(3,'ГАЗОВОЕ'),R(4,'СПОРТИВНОЕ ПНЕВМАТИЧЕСКОЕ')],
    wpnCodes: [R(1,'11'),R(2,'12'),R(3,'13'),R(4,'14'),R(5,'15'),R(6,'16'),R(7,'17'),R(8,'18'),R(9,'19'),R(10,'20')],
    wpnKinds: [R(1,'БЕССТВОЛЬНОЕ'),R(2,'ГАЗОВОЕ'),R(3,'СПОРТИВНОЕ С НАРЕЗНЫМ СТВОЛОМ'),
      R(4,'СПОРТИВНОЕ ГЛАДКОСТВОЛЬНОЕ'),R(6,'СПОРТИВНОЕ ПНЕВМАТИЧЕСКОЕ'),R(7,'ОХОТНИЧЬЕ С НАРЕЗНЫМ СТВОЛОМ'),
      R(8,'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ'),R(9,'ОХОТНИЧЬЕ КОМБИНИРОВАННОЕ'),R(10,'ОХОТНИЧЬЕ ПНЕВМАТИЧЕСКОЕ'),
      R(11,'СИГНАЛЬНОЕ'),R(12,'ХОЛОДНОЕ'),R(13,'СЛУЖЕБНОЕ ГЛАДКОСТВОЛЬНОЕ'),R(14,'СЛУЖЕБНОЕ С НАРЕЗНЫМ СТВОЛОМ'),
      R(15,'БОЕВОЕ РУЧНОЕ СТРЕЛКОВОЕ'),R(16,'ГРУППОВОЕ'),R(17,'АРТИЛЛЕРИЙСКОЕ'),R(18,'СТВОЛ'),
      R(20,'ОГНЕСТРЕЛЬНОЕ ОРУЖИЕ ОГРАНИЧЕННОГО ПОРАЖЕНИЯ'),R(21,'ТЕСТОВОЕ 1')],
    wpnModels: [R(1,'ИЖ-79'),R(2,'ПМ-120'),R(3,'САЙГА-410К'),R(4,'ПКСК'),R(5,'HEYM 37 V'),
      R(6,'MOSSBЕRG'),R(7,'ИЖ-26Е'),R(8,'ТОЗ-34')],
    wpnTypes: [R(1,'КОЛЮЩЕ-РЕЖУЩЕЕ КЛИНКОВОЕ'),R(2,'КОЛЮЩЕЕ'),R(3,'ПИСТОЛЕТ'),R(4,'РЕВОЛЬВЕР'),
      R(5,'ВИНТОВКА'),R(6,'РУЖЬЕ'),R(7,'ШТУЦЕР'),R(8,'КАРАБИН'),R(9,'СТВОЛ'),R(10,'ПИСТОЛЕТ-ПУЛЕМЕТ'),
      R(11,'АВТОМАТ'),R(12,'ПУЛЕМЕТ'),R(13,'МИНОМЕТ'),R(14,'ГРАНАТОМЕТ'),R(15,'ОГНЕМЕТ'),R(16,'ПУШКА'),
      R(18,'ЗЕНИТНАЯ УСТАНОВКА'),R(19,'РАКЕТНАЯ УСТАНОВКА'),R(20,'АРТИЛЛЕРИЙСКАЯ СИСТЕМА'),R(21,'ОРУДИЕ'),
      R(22,'РАКЕТНЫЙ КОМПЛЕКС'),R(23,'ГАУБИЦА'),R(24,'КОЛЮЩЕ-РУБЯЩЕЕ КЛИНКОВОЕ'),R(25,'МЕТАТЕЛЬНОЕ'),
      R(26,'РУБЯЩЕ-РЕЖУЩЕЕ'),R(27,'УДАРНО-РАЗДРОБЛЯЮЩЕЕ'),R(29,'СТВОЛ НАРЕЗНОЙ'),
      R(30,'СТВОЛ КОМБИНИРОВАННЫЙ'),R(31,'СТВОЛ ГЛАДКОСТВОЛЬНЫЙ'),
      R(32,'АВТОМАТ (ШТУРМОВАЯ ВИНТОВКА)'),R(33,'ВИНТОВКА СПОРТИВНАЯ ПНЕВМАТИЧЕСКАЯ'),R(34,'РУЖЬЕ СПОРТИВНОЕ')],
    calibers: [{code:155,name:'Н/Д',sub:'',use:'2'},{code:70,name:'ОТСУТСТВУЕ',sub:'',use:'2'},
      {code:126,name:'10X22',sub:'КАЛ. 40',use:'2'},{code:255,name:'10X22T',sub:'',use:'2'},
      {code:258,name:'10X23T',sub:'',use:'2'},{code:328,name:'10X28',sub:'',use:'2'},
      {code:259,name:'10X32T',sub:'',use:'2'},{code:300,name:'10X32TM',sub:'',use:'2'},
      {code:86,name:'100',sub:'',use:'2'},{code:134,name:'10,16X21,5',sub:'',use:'2'},
      {code:133,name:'10,5X72',sub:'',use:'2'},{code:1,name:'10,57X72',sub:'416 REMINGTON',use:'2'},
      {code:118,name:'10,57X73',sub:'КАЛ. 416',use:'2'},{code:2,name:'10,57X73,7',sub:'416 RIGBI',use:'2'},
      {code:150,name:'10/89',sub:'',use:'1'},{code:177,name:'11',sub:'',use:''},
      {code:346,name:'11X22KT',sub:'',use:''},{code:345,name:'11X22T',sub:'',use:''},
      {code:178,name:'11,43',sub:'',use:''},{code:329,name:'11,43X32T',sub:'',use:''},
      {code:90,name:'115',sub:'',use:'2'},{code:262,name:'11,6 MM',sub:'',use:'2'},
      {code:120,name:'11,6X63,5',sub:'КАЛ. 458',use:'2'},{code:119,name:'11,94X82',sub:'КАЛ. 470',use:'2'},
      {code:96,name:'12',sub:'',use:'1'},{code:337,name:'12X35',sub:'',use:''},
      {code:317,name:'12X76',sub:'',use:''},{code:87,name:'120',sub:'',use:'2'},
      {code:3,name:'12,07X83',sub:'470NE',use:'2'},{code:91,name:'122',sub:'',use:'2'},
      {code:318,name:'12,5',sub:'',use:'2'}],
    lines: [R(1,'ПИАЦ'),R(2,'ГКВВ'),R(4,'ДООП'),R(6,'ДРО'),R(10,'ИНОЕ'),R(3,'УВДТ-ЛРР'),R(5,'УОМТО')],
    automObj: [R(1,'ЦЛРР ГУ МВД РОССИИ ПО МОСКОВСКОЙ ОБЛАСТИ'),R(2,'ОЛРР ПО Г.О. ЛЮБЕРЦЫ'),
      R(3,'ОЛРР КЛИНСКОГО РАЙОНА'),R(4,'ГЛРР ОМВД ПО ОЗЕРСКОМУ Р-НУ')]
  };
  // ---- Инкремент 25: полные справочники по скриншотам ----
  D.nsiData.regions = [
    {code:'1205',name:'АГИНСКИЙ БУРЯТСКИЙ А.О.',capital:''},
    {code:'1101',name:'АЛТАЙСКИЙ КРАЙ',capital:''},
    {code:'1110',name:'АМУРСКАЯ ОБЛ.',capital:''},
    {code:'1111',name:'АРХАНГЕЛЬСКАЯ ОБЛ.',capital:''},
    {code:'1112',name:'АСТРАХАНСКАЯ ОБЛ.',capital:''},
    {code:'1114',name:'БЕЛГОРОДСКАЯ ОБЛ.',capital:''},
    {code:'1115',name:'БРЯНСКАЯ ОБЛ.',capital:''},
    {code:'1117',name:'ВЛАДИМИРСКАЯ ОБЛ.',capital:''},
    {code:'1118',name:'ВОЛГОГРАДСКАЯ ОБЛ.',capital:''},
    {code:'1119',name:'ВОЛОГОДСКАЯ ОБЛ.',capital:''},
    {code:'1120',name:'ВОРОНЕЖСКАЯ ОБЛ.',capital:''},
    {code:'1302',name:'Г. СЕВАСТОПОЛЬ',capital:''},
    {code:'1199',name:'ЕВРЕЙСКАЯ А.О.',capital:''},
    {code:'1176',name:'ЗАБАЙКАЛЬСКИЙ КРАЙ',capital:''},
    {code:'1124',name:'ИВАНОВСКАЯ ОБЛ.',capital:''},
    {code:'1125',name:'ИРКУТСКАЯ ОБЛ.',capital:''},
    {code:'1183',name:'КАБАРДИНО-БАЛКАРСКАЯ РЕСПУБЛИКА',capital:''},
    {code:'1127',name:'КАЛИНИНГРАДСКАЯ ОБЛ.',capital:''},
    {code:'1129',name:'КАЛУЖСКАЯ ОБЛ.',capital:''},
    {code:'1130',name:'КАМЧАТСКИЙ КРАЙ',capital:''},
    {code:'1191',name:'КАРАЧАЕВО-ЧЕРКЕССКАЯ РЕСПУБЛИКА',capital:''},
    {code:'1132',name:'КЕМЕРОВСКАЯ ОБЛ.',capital:''},
    {code:'1133',name:'КИРОВСКАЯ ОБЛ.',capital:''},
    {code:'1206',name:'КОМИ - ПЕРМЯЦКИЙ А.О.',capital:''},
    {code:'1300',name:'КОМПЛЕКС БАЙКОНУР',capital:''},
    {code:'1207',name:'КОРЯКСКИЙ А.О.',capital:''},
    {code:'1134',name:'КОСТРОМСКАЯ ОБЛ.',capital:''},
    {code:'1103',name:'КРАСНОДАРСКИЙ КРАЙ',capital:''},
    {code:'1104',name:'КРАСНОЯРСКИЙ КРАЙ',capital:''},
    {code:'1137',name:'КУРГАНСКАЯ ОБЛ.',capital:''},
    {code:'1140',name:'КУРСКАЯ ОБЛ.',capital:''},
    {code:'1141',name:'ЛЕНИНГРАДСКАЯ ОБЛ.',capital:''},
    {code:'1143',name:'МОСКОВСКАЯ ОБЛ.',capital:''},
    {code:'1177',name:'МУРМАНСКАЯ ОБЛ.',capital:''},
    {code:'1186',name:'РЕСПУБЛИКА ТАТАРСТАН',capital:''},
    {code:'1178',name:'РОСТОВСКАЯ ОБЛ.',capital:''},
    {code:'1168',name:'СВЕРДЛОВСКАЯ ОБЛ.',capital:''}
  ];
  D.nsiData.awards = [
    {code:'1',name:'ПРЕЗИДЕНТ РФ'},{code:'2',name:'ПРЕДСЕДАТЕЛЬ ПРАВИТЕЛЬСТВА РФ'},
    {code:'3',name:'МИНОБОРОНЫ РОССИИ'},{code:'4',name:'МВД РОССИИ'},{code:'5',name:'МИНЮСТ РОССИИ'},
    {code:'6',name:'ФСБ РОССИИ'},{code:'7',name:'ФПС РОССИИ'},{code:'8',name:'СВР РОССИИ'},
    {code:'9',name:'ФСО РОССИИ'},{code:'10',name:'ФСНП РОССИИ'},{code:'11',name:'ГТК РОССИИ'},
    {code:'12',name:'ГЕНЕРАЛЬНАЯ ПРОКУРАТУРА РОССИИ'},{code:'13',name:'ФСЖВ РОССИИ'},
    {code:'14',name:'МЧС РОССИИ'},{code:'15',name:'ФАПСИ'},
    {code:'16',name:'ГОСУДАРСТВЕННАЯ ФЕЛЬДЪЕГЕРСКАЯ СЛУЖБА ПРИ ПРАВИТЕЛЬСТВЕ РФ'},
    {code:'17',name:'СЛУЖБА СПЕЦИАЛЬНЫХ ОБЪЕКТОВ ПРИ ПРЕЗИДЕНТЕ РФ'},
    {code:'18',name:'ГЛАВА ИНОСТРАННОГО ГОСУДАРСТВА'},
    {code:'19',name:'ПРАВИТЕЛЬСТВО ИНОСТРАННОГО ГОСУДАРСТВА'},
    {code:'20',name:'РОССПЕЦСТРОЙ'},{code:'21',name:'ГОСНАРКОКОНТРОЛЬ РОССИИ'},
    {code:'22',name:'ГВО ИНОСТРАННОГО ГОСУДАРСТВА'},{code:'23',name:'ГУО РОССИИ'},
    {code:'24',name:'КВС СТРАН СНГ'},{code:'25',name:'МГБ СССР'},{code:'26',name:'НКГБ СССР'},
    {code:'27',name:'ПРЕЗИДИУМ ВС РФ'},{code:'28',name:'СБ ПРЕЗИДЕНТА РФ'},{code:'29',name:'СПЕЦСТРОЙ РОССИИ'},
    {code:'30',name:'ФС ИСП. НАКАЗАНИЙ'},{code:'31',name:'АСУ ФСБ РОССИИ'}
  ];
  D.nsiData.objKinds = [
    {code:'1',name:'Медицинские учреждения (больницы, поликлиники и т.д.)'},
    {code:'2',name:'Объекты финансово-кредитной сферы'},
    {code:'3',name:'Стадионы и спортивные сооружения'},
    {code:'4',name:'Рынки, торговые центры, места уличной торговли'},
    {code:'5',name:'Промышленные предприятия'},{code:'6',name:'Агропромышленный комплекс'},
    {code:'7',name:'Квартиры граждан'},{code:'8',name:'ВУЗы, Техникумы'},
    {code:'9',name:'Дошкольные учреждения (ясли, детские сады)'},
    {code:'10',name:'Объекты культурно-массового отдыха (театры, музеи и т.п)'},
    {code:'11',name:'Массовые мероприятия (охрана порядка в ходе массовых мероприятий)'},
    {code:'12',name:'Гостиницы, общежития'},{code:'13',name:'Железнодорожный транспорт и метрополитен'},
    {code:'14',name:'Иные объекты'},{code:'15',name:'Обычные объекты'},{code:'16',name:'Школы, Колледжи'},
    {code:'17',name:'Объекты нефтегазового комплекса'},{code:'18',name:'ТОПЛИВНО-ЭНЕРГЕТИЧЕСКИЙ'}
  ];
  D.nsiData.flTypes = ['18|БЫВШИЙ ВОЕННОСЛУЖАЩИЙ','17|БЫВШИЙ СОТРУДНИК ВНУТРЕННИХ ВОЙСК МВД РОССИИ',
    '14|БЫВШИЙ СОТРУДНИК ДРУГИХ ПРАВ. ОРГАНОВ','13|БЫВШИЙ СОТРУДНИК ОРГАНОВ БЕЗОПАСНОСТИ',
    '12|БЫВШИЙ СОТРУДНИК ОРГАНОВ ВН. ДЕЛ','3|ВОЕННОСЛУЖАЩИЙ','0|ИНОСТРАНЕЦ','4|НАЛОГОВАЯ ПОЛИЦИЯ',
    '7|ПЕНСИОНЕР','6|ПРОКУРОР','15|ПРОЧИЕ','10|РАБОЧИЙ','11|СЛУЖ. ПРЕДПРИЯТИЯ С ОСОБ. УСТ. ЗАДАЧАМИ',
    '8|СЛУЖАЩИЙ ГОС. ПРЕДПРИЯТИЯ','9|СЛУЖАЩИЙ НЕГОС. ПРЕДПРИЯТИЯ','1|СОТРУДНИК МВД',
    '16|СОТРУДНИК ФАПСИ','2|СОТРУДНИК ФСБ','5|СУДЬЯ'].map(x=>{const [code,name]=x.split('|');return {code,name};});
  D.nsiData.ulTypes = D.nsiData.ulTypes.concat([
    {code:'107',name:'ЧАСТНОЕ ОХРАННОЕ ПРЕДПРИЯТИЕ (ЧОП)'},
    {code:'121',name:'ЮРИДИЧЕСКОЕ ЛИЦО, ЗАНИМАЮЩЕЕСЯ ИСПЫТАНИЕМ ИЗДЕЛИЙ НА ПУЛЕСТОЙКОСТЬ'},
    {code:'106',name:'ЮРИДИЧЕСКОЕ ЛИЦО, ИМЕЮЩЕЕ ЛИЦЕНЗИЮ НА КОЛЛЕКЦИОНИРОВАНИЕ ОРУЖИЯ'},
    {code:'103',name:'ЮРИДИЧЕСКОЕ ЛИЦО, ИМЕЮЩЕЕ ЛИЦЕНЗИЮ НА ПРАВО ТОРГОВЛИ ОРУЖИЕМ'},
    {code:'101',name:'ЮРИДИЧЕСКОЕ ЛИЦО, ОСУЩЕСТВЛЯЮЩЕЕ ПРОИЗВОДСТВО ОРУЖИЯ'}
  ]);
  D.nsiData.docTypes = [{code:'1',name:'Паспорт гражданина Росcии'},{code:'3',name:'Удостоверение личности'}];
  D.nsiData.wpnKinds = D.nsiData.wpnKinds.filter(k=>k.code!=='21');
  D.nsiData.wpnModels = [
    {code:'2012',name:'',nameRu:'',writing:'NLM'},{code:'2A',name:'',nameRu:'',writing:'NLM'},
    {code:'2Б',name:'',nameRu:'',writing:'NLM'},{code:'6П',name:'',nameRu:'',writing:'NLM'},
    {code:'6П57',name:'',nameRu:'',writing:'NLM'},{code:'6П7',name:'',nameRu:'',writing:'CYR'},
    {code:'92',name:'',nameRu:'',writing:'NLM'},{code:'ABBIATICO',name:'',nameRu:'',writing:'LAT'},
    {code:'ACCURACY',name:'',nameRu:'',writing:'LAT'},{code:'AIR ARMS',name:'',nameRu:'',writing:'LAT'},
    {code:'AKKAR',name:'',nameRu:'',writing:'LAT'},{code:'ALFA',name:'',nameRu:'',writing:'LAT'},
    {code:'AMADEO ROSSI',name:'',nameRu:'',writing:'LAT'},{code:'AMBRA',name:'',nameRu:'',writing:'LAT'},
    {code:'AMERICAN',name:'',nameRu:'',writing:'LAT'},{code:'AMP',name:'',nameRu:'',writing:'LAT'},
    {code:'ANSCHUTZ',name:'',nameRu:'',writing:'LAT'},{code:'ANTONIO ZOLI',name:'',nameRu:'',writing:'LAT'},
    {code:'ARCUS',name:'',nameRu:'',writing:'LAT'},{code:'ARIETTA',name:'',nameRu:'',writing:'LAT'},
    {code:'ARMINIUS',name:'',nameRu:'',writing:'LAT'},{code:'ARMSAN',name:'',nameRu:'',writing:'LAT'},
    {code:'ASTRA',name:'',nameRu:'',writing:'LAT'},{code:'ATA ARMS',name:'',nameRu:'',writing:'LAT'},
    {code:'ATIS',name:'',nameRu:'',writing:'LAT'},{code:'ATLAS',name:'',nameRu:'',writing:'LAT'},
    {code:'AUG. LEBEAU-COURALLY',name:'',nameRu:'',writing:'LAT'},{code:'AYA',name:'',nameRu:'',writing:'LAT'},
    {code:'BAIKAL-MANNLICHER',name:'',nameRu:'',writing:'LAT'},{code:'BAM',name:'',nameRu:'',writing:'LAT'},
    {code:'БАМАЛА',name:'',nameRu:'',writing:'LAT'}
  ];
  D.nsiData.wpnCodes = [
    {code:'2601',name:'ABBIATICO & SALVINELLI',model:'ABBIATICO',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'20/76',c2:'20/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'2881',name:'ACCURACY AWM 7,62',model:'ACCURACY',type:'КАРАБИН',kind:'ОХОТНИЧЬЕ С НАРЕЗНЫМ СТВОЛОМ',c1:'300WIN/7,62',c2:'ОТСУТСТВУЕТ',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'3834',name:'ACCURACY AWM.338',model:'ACCURACY',type:'КАРАБИН',kind:'ОХОТНИЧЬЕ С НАРЕЗНЫМ СТВОЛОМ',c1:'338LAPUA MAG',c2:'ОТСУТСТВУЕТ',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'2502',name:'ACCURACY AWM.308',model:'ACCURACY',type:'КАРАБИН',kind:'ОХОТНИЧЬЕ С НАРЕЗНЫМ СТВОЛОМ',c1:'8,5X64',c2:'ОТСУТСТВУЕТ',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'2880',name:'ACCURACY AWMC',model:'ACCURACY',type:'КАРАБИН',kind:'ОХОТНИЧЬЕ С НАРЕЗНЫМ СТВОЛОМ',c1:'8,76?9',c2:'ОТСУТСТВУЕТ',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'4504',name:'ACCURACY INTERCEPTION',model:'ACCURACY',type:'СНАЙПЕРСКОЕ',kind:'ЕДИНОЕ РУЧНОЕ СТРЕЛКОВОЕ',c1:'7,62Х51',c2:'ОТСУТСТВУЕТ',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'3542',name:'AIR ARMS EV-2(.4)',model:'AIR ARMS',type:'ВИНТОВКА',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'4,5',c2:'ОТСУТСТВУЕТ',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'3543',name:'AIR ARMS EV-2(.5)',model:'AIR ARMS',type:'ВИНТОВКА',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'5,5',c2:'ОТСУТСТВУЕТ',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'3632',name:'AIR ARMS S410',model:'AIR ARMS',type:'ВИНТОВКА',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'4,5',c2:'ОТСУТСТВУЕТ',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'3481',name:'AIR ARMS S410 LC',model:'AIR ARMS',type:'ВИНТОВКА',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'5,5',c2:'ОТСУТСТВУЕТ',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'3541',name:'AIR ARMS S410 TP',model:'AIR ARMS',type:'ВИНТОВКА',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'5,5',c2:'ОТСУТСТВУЕТ',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'3482',name:'AIR ARMS S410 XT',model:'AIR ARMS',type:'ВИНТОВКА',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'4,5',c2:'ОТСУТСТВУЕТ',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'3540',name:'AIR ARMS S410 XT',model:'AIR ARMS',type:'ВИНТОВКА',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'5,5',c2:'ОТСУТСТВУЕТ',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'3495',name:'AIR ARMS XTRA FA',model:'AIR ARMS',type:'ВИНТОВКА',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'4,5',c2:'ОТСУТСТВУЕТ',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7445',name:'AKKAR ALTAY CAP',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7458',name:'AKKAR ALTAY CHU',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7447',name:'AKKAR ALTAY DEL',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7344',name:'AKKAR ALTAY KAR',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7449',name:'AKKAR ALTAY MAR',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7343',name:'AKKAR ALTAY MAX',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7446',name:'AKKAR ALTAY SPE',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7444',name:'AKKAR ALTAY SYN',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7448',name:'AKKAR ALTAY TRA',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7443',name:'AKKAR ALTAY WAL',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7465',name:'AKKAR ALTAY 20',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'20/76',c2:'20/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7467',name:'AKKAR ALTAYL',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7463',name:'AKKAR ALTAYL CF',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7450',name:'AKKAR ALTAYL M',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'},
    {code:'7464',name:'AKKAR ALTAYL SP',model:'AKKAR',type:'РУЖЬЕ',kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ',c1:'12/76',c2:'12/76',c3:'ОТСУТСТВУЕТ',c4:'ОТСУТСТВУЕТ'}
  ];
  // подуслуги (нижняя панель «Виды подуслуг»)
  D.nsiSubServices = [
    {code:'-164',sym:'',name:'Получение лицензии на торговлю гражданским и служебным оружием',short:'Получение(при выдаче)',sum:'',term1:'',term2:''},
    {code:'-165',sym:'',name:'Получение лицензии на торговлю гражданским и служебным оружием',short:'Получение',sum:'',term1:'',term2:''},
    {code:'-166',sym:'',name:'Переоформление лицензии на торговлю гражданским и служебным оружием',short:'Переоформление',sum:'',term1:'',term2:''},
    {code:'-167',sym:'',name:'Получение дубликата лицензии или копии лицензии',short:'Получение дубликата',sum:'',term1:'',term2:''},
    {code:'-168',sym:'',name:'Получение выписки из реестра лицензий о конкретной лицензии',short:'Получение выписки',sum:'',term1:'',term2:''},
    {code:'10001424779',sym:'issue_lic',name:'Предоставление документа, подтверждающего наличие лицензии',short:'Предоставление пакета документов',sum:'12000',term1:'',term2:''},
    {code:'10001430760',sym:'reissue_lic',name:'Переоформление документа, подтверждающего наличие лицензии',short:'Переоформление пакета документов',sum:'2600',term1:'',term2:''}
  ];

  /* --- Инкремент 26: объекты автоматизации, руководители, типы подписей --- */
  const AO = (code,name,region,regionCode)=>({code:String(code), name, region, regionCode, act:'Редактировать'});
  D.nsiAutomObjs = [
    AO(11586,'ГЛРР КЧДОД ОМВД РОССИИ ПО МЯСНИКОВСКОМУ РАЙОНУ','РОСТОВСКАЯ ОБЛ.',1160),
    AO(11145,'ГЛРР МО МВД РОССИИ «БЕРЕЗНИКОВСКИЙ»','ПЕРМСКИЙ КРАЙ',1157),
    AO(10746,'ГЛРР ОМВД РОССИИ ПО РАЙОНУ ЗАПАДНОЕ ДЕГУНИНО Г. МОСКВЫ','МОСКВА',1145),
    AO(10981,'ГЛРР ОМВД РОССИИ ПО ВАЛДАЙСКОМУ РАЙОНУ','НОВГОРОДСКАЯ ОБЛ.',1149),
    AO(11008,'МЕЖМУНИЦИПАЛЬНЫЙ ОТДЕЛ МВД РОССИИ "БАРАБИНСКИЙ"','НОВОСИБИРСКАЯ ОБЛ.',1150),
    AO(11036,'МЕЖМУНИЦИПАЛЬНЫЙ ОТДЕЛ МВД РОССИИ "НОВОСИБИРСКИЙ"','НОВОСИБИРСКАЯ ОБЛ.',1150),
    AO(11031,'МЕЖМУНИЦИПАЛЬНЫЙ ОТДЕЛ МВД РОССИИ "КОЧУНОВСКИЙ"','НОВОСИБИРСКАЯ ОБЛ.',1150),
    AO(11020,'МЕЖМУНИЦИПАЛЬНЫЙ ОТДЕЛ МВД РОССИИ "КРАСНОЗЕРСКИЙ"','НОВОСИБИРСКАЯ ОБЛ.',1150),
    AO(11035,'МЕЖМУНИЦИПАЛЬНЫЙ ОТДЕЛ МВД РОССИИ "ТАТАРСКИЙ" ОТДЕЛЕНИЕ ПОЛИЦИИ "УСТЬ-ТАРКА"','НОВОСИБИРСКАЯ ОБЛ.',1150),
    AO(11072,'НПРР МО МВД «ГАЙСКИЙ»','ОРЕНБУРГСКАЯ ОБЛ.',1153),
    AO(11166,'НПРР МО МВД РОССИИ «АБДУЛИНСКИЙ»','ОРЕНБУРГСКАЯ ОБЛ.',1153),
    AO(11146,'НПРР (ОТ ДИСЛОКАЦИЯ Г. УСОЛЬЕ) МО МВД РОССИИ «БЕРЕЗНИКОВСКИЙ»','ПЕРМСКИЙ КРАЙ',1157),
    AO(11025,'ОТДЕЛ МВД РОССИИ ПО МОШКОВСКОМУ РАЙОНУ','НОВОСИБИРСКАЯ ОБЛ.',1150),
    AO(11038,'ОТДЕЛ МВД РОССИИ ПО ЧУЛЫМСКОМУ РАЙОНУ','НОВОСИБИРСКАЯ ОБЛ.',1150),
    AO(10988,'ГЛРР МО МВД РОССИИ «ПЕСТОВСКИЙ»','НОВГОРОДСКАЯ ОБЛ.',1149),
    AO(10989,'ГЛРР МО МВД РОССИИ «СОЛЕЦКИЙ»','НОВГОРОДСКАЯ ОБЛ.',1149),
    AO(10990,'ГЛРР МО МВД РОССИИ «ХВОЙНИНСКИЙ»','НОВГОРОДСКАЯ ОБЛ.',1149),
    AO(11110,'ГЛРР ОМВД РОССИИ ПО ВЕЙДЕЛЕВСКОМУ РАЙОНУ','БЕЛГОРОДСКАЯ ОБЛ.',1114),
    AO(11018,'ГЛРР ОМВД РОССИИ ПО ЧЕРНЯНСКОМУ РАЙОНУ','БЕЛГОРОДСКАЯ ОБЛ.',1114),
    AO(10167,'ГЛРР УМВД РОССИИ ПО Г. ВОЛГОГРАДУ','ВОЛГОГРАДСКАЯ ОБЛ.',1118),
    AO(11967,'ГЛРР ГУ МЕЖМУНИЦИПАЛЬНЫЙ ОТДЕЛ МВД РОССИИ «ВОТКИНСКИЙ»','УДМУРТСКАЯ РЕСПУБЛИКА',1194),
    AO(11971,'ГЛРР ГУ «МЕЖМУНИЦИПАЛЬНЫЙ ОТДЕЛ МВД РОССИИ «МОЖГИНСКИЙ»','УДМУРТСКАЯ РЕСПУБЛИКА',1194)
  ];
  D.nsiAutomCard = {
    code:'11586', region:'РОСТОВСКАЯ ОБЛ.',
    name:'ГЛРР КЧДОД ОМВД РОССИИ ПО МЯСНИКОВСКОМУ РАЙОНУ',
    shortName:'ГЛРР КЧДОД ОМВД РОССИИ ПО МЯСНИКОВСКОМУ РАЙОНУ',
    head:'', email:'', site:'61.mvd.ru',
    hours:'понедельник 09.00-12.00,среда 09.00-13.00, суббота 09.00-1',
    territory:'Мясниковский район',
    addr:{ index:'346800', district:'', city:'ГОРОД', street:'УЛИЦА', house:'ДОМ',
           building:'', corpus:'', room:'', phone:'', fax:'8863-49-2-22-98' },
    bank:{ payee:'УФК по РО(ГУ МВД РФ по РО)', bankName:'ГРКЦ ГУ БР по РО. Ростов-на-Д',
          account:'40101810400000010002', bik:'046015001', okato:'60401000000',
          inn:'6164049013', kbk:'', kpp:'616401001' },
    sign:'' // data-URI электронного образа подписи руководителя
  };
  D.nsiAutomCardAlt = { // вторая запись из image-252 (с подписью руководителя)
    code:'11072', region:'ОРЕНБУРГСКАЯ ОБЛ.',
    name:'НПРР МО МВД «ГАЙСКИЙ»', shortName:'НПРР МО МВД «ГАЙСКИЙ»',
    head:'руководитель', email:'', site:'', hours:'', territory:'',
    addr:{ index:'', district:'', city:'', street:'', house:'', building:'', corpus:'', room:'', phone:'', fax:'' },
    bank:{ payee:'', bankName:'', account:'', bik:'', okato:'', inn:'', kbk:'', kpp:'' },
    sign:'__default__'
  };
  /* --- Инкремент 27: «Словари → Руководители» (image-255) --- */
  const HD = (fio,zvanie,post,phone)=>({code:String(D.__hc=(D.__hc||0)+1), fio, zvanie, post, phone});
  D.nsiHeads = [
    HD('С.Г.ШМЕЛЕВ','','НАЧАЛЬНИК МОБ',''),
    HD('А.И.БЕЛОУСОВ','ПОЛКОВНИК МИЛИЦИИ','НАЧАЛЬНИК ОЛРР И КЧДОД УВД ОБЛАСТИ',''),
    HD('А.А.РЕЙМЕР','ПОЛКОВНИК МИЛИЦИИ','НАЧАЛЬНИК УВД',''),
    HD('АБАКУМОВ В.И.','ПОЛКОВНИК МИЛИЦИИ','ЗАМ. НАЧАЛЬНИКА ПОЛИЦИИ',''),
    HD('ПОПКОВ В.А.','ПОЛКОВНИК МИЛИЦИИ','И.О. НАЧАЛЬНИКА МОБ ГУВД',''),
    HD('БОЛДЫРЕВ В.А.','ГЕНЕРАЛ-МАЙОР ПОЛИЦИИ','ЗАМЕСТИТЕЛЬ НАЧАЛЬНИКА ГУ МВД',''),
    HD('ЕСИКОВ И.М.','ПОЛКОВНИК МИЛИЦИИ','ЗАМЕСТИТЕЛЬ НАЧАЛЬНИКА МОБ ГУВД','778-77-99'),
    HD('ШИПИЛОВ А.В.','','И.О. НАЧАЛЬНИКА МОБ ГУВД',''),
    HD('СЫСОЕВ А.Н.','ГЕНЕРАЛ-ЛЕЙТЕНАНТ ПОЛИЦИИ','НАЧАЛЬНИК ГУ МВД РОССИИ ПО ВОРОНЕЖСК..','555-888'),
    HD('КАЗАКОВ С.Н.','ПОЛКОВНИК ПОЛИЦИИ','НАЧАЛЬНИК ОЛРР','8(353)62-4-11-30'),
    HD('ИВАНОВ А.П.','МАЙОР ПОЛИЦИИ','ЗАМЕСТИТЕЛЬ НАЧАЛЬНИКА ОЛРР','8(342)42-6-55-10'),
    HD('ПЕТРОВ С.В.','КАПИТАН ПОЛИЦИИ','ИНСПЕКТОР ЛРР','8(816)66-2-33-41'),
    HD('КУЗНЕЦОВ Д.А.','ПОДПОЛКОВНИК ПОЛИЦИИ','РУКОВОДИТЕЛЬ ОЛРР','8(844)2-30-11-22'),
    HD('БОЛЬШАКОВ Н.В.','ЛЕЙТЕНАНТ ПОЛИЦИИ','НАЧАЛЬНИК ОТДЕЛЕНИЯ','8(863)49-2-22-98'),
    HD('СМИРНОВ Н.И.','ПОЛКОВНИК ПОЛИЦИИ','НАЧАЛЬНИК ЦЛРР','8(495)667-02-99'),
    HD('ФРОЛОВ Д.С.','СТАРШИЙ ЛЕЙТЕНАНТ ПОЛИЦИИ','ИНСПЕКТОР ОЛРР','8(495)331-14-25'),
    HD('ГУСЕВ М.А.','МАЙОР ПОЛИЦИИ','НАЧАЛЬНИК ОТДЕЛА ЛРР','8(812)271-44-61'),
    HD('ОРЛОВ П.С.','ПОДПОЛКОВНИК ПОЛИЦИИ','ЗАМЕСТИТЕЛЬ НАЧАЛЬНИКА ЦЛРР',''),
    HD('ТИМОФЕЕВ Г.А.','КАПИТАН ПОЛИЦИИ','СТАРШИЙ ИНСПЕКТОР ЛРР','8(861)255-70-08')
  ];

  /* --- Инкремент 27: «Удаление дублей» (image-256…259) --- */
  const DC = (code,name,table,tableDesc)=>({code:String(code), name, table, tableDesc});
  D.dupsCriteria = [
    DC(1025,'ИМЯ','ENT_PERSONS','Владельцы'),
    DC(1017,'Серия оружия','GUN_GUNS','Оружие'),
    DC(1014,'Серия оружия + код','GUN_GUNS','Оружие'),
    DC(1019,'Серия оружия + код+номер','GUN_GUNS','Оружие'),
    DC(1027,'Серия оружия2','GUN_GUNS','Оружие'),
    DC(1030,'Ф','ENT_PERSONS','Владельцы'),
    DC(1023,'ФАМИЛИЯ','ENT_PERSONS','Владельцы'),
    DC(1011,'ФАМИЛИЯ + ИМЯ','ENT_PERSONS','Владельцы'),
    DC(1006,'Ф.И.О.','ENT_PERSONS','Владельцы'),
    DC(1031,'ФАМИЛИЯ + ИМЯ + ОТЧЕСТВО','ENT_PERSONS','Владельцы')
  ];
  D.dupsTables = [
    {id:'ENT_PERSONS', label:'Владельцы [ENT_PERSONS]'},
    {id:'GUN_GUNS', label:'Оружие [GUN_GUNS]'}
  ];
  D.dupsColumns = {
    ENT_PERSONS:[['TITLE_SURNAME','ФАМИЛИЯ(наим.)'],['NAME','Имя'],['OTCHESTVO','Отчество'],
      ['BIRTHDAY','Дата рождения'],['PTYPE_CODE','Категория лица'],['EP_TYPE','Тип лица (ЮЛ, ФЛ, ИЛ)'],['INN','ИНН']],
    GUN_GUNS:[['CODEGUN_CODE','Код оружия'],['SERIES','Серия оружия'],['NUMB','Номер оружия'],
      ['GOD','Год пр-ва'],['MODEL','Модель оружия']]
  };
  // критерии: наборы столбцов (для таблицы «Имя столбца / Описание столбца»)
  D.dupsCriteriaCols = {
    '1025':[['NAME','Имя']],
    '1017':[['SERIES','Серия оружия']],
    '1014':[['CODEGUN_CODE','Код оружия'],['SERIES','Серия оружия']],
    '1019':[['CODEGUN_CODE','Код оружия'],['SERIES','Серия оружия'],['NUMB','Номер оружия']],
    '1027':[['SERIES2','Серия оружия2']],
    '1030':[['TITLE_SURNAME','ФАМИЛИЯ(наим.)']],
    '1023':[['TITLE_SURNAME','ФАМИЛИЯ(наим.)']],
    '1011':[['TITLE_SURNAME','ФАМИЛИЯ(наим.)'],['NAME','Имя']],
    '1006':[['TITLE_SURNAME','ФАМИЛИЯ(наим.)'],['NAME','Имя'],['OTCHESTVO','Отчество']],
    '1031':[['TITLE_SURNAME','ФАМИЛИЯ(наим.)'],['NAME','Имя'],['OTCHESTVO','Отчество']]
  };
  D.dupsOwnerRows = [
    {fio:'АБДРАХМАНОВА', name:'ЛЮДМИЛА', otch:'АЛЕКСАНДРОВНА', bd:'01.01.0001', inn:''},
    {fio:'АБДРАХМАНОВА', name:'ЛЮДМИЛА', otch:'АЛЕКСАНДРОВНА', bd:'26.07.1970', inn:''}
  ];
  D.dupsWeaponRows = [
    {code:'353', no:'0068', series:'М', year:'1993'},
    {code:'353', no:'0068', series:'М', year:'1993'}
  ];
  D.dupsFoundOwners = ['АБДРАХМАНОВА АКЖАРКИ ЖУМАБЕКОВНА','АБДРАХМАНОВА ЛЮДМИЛА АЛЕКСАНДРОВНА',
    'АБДРАШИТОВ РАМИЛЬ ГАБДУЛХАКОВИЧ','АБДРШИН РУСЛАН ИПМАРОВИЧ',
    'АБДУГАЛИЕВ СУЛТАН БАХТИГЕРЕЕВИЧ','АБДУЛЛАЕВ МАРАТ СУЛТАНОВИЧ'];
  D.dupsFoundWeapons = ['282 M575364 C844677','353 K 6026','353 M 0068','353 M 1024','353 C 6431',
    '354 M 0068'];

  /* --- Инкремент 27: «Журнал запросов из ФОИВ» (image-260…264) --- */
  // список сервисов для фильтра журнала запросов из ФОИВ (image-264)
  D.foivServiceList = ['<не указано>','CRA Центральный сыскной массив',
    'FTS Сведения о выданных разрешениях на ввоз в Российскую Федерацию и вывоз из Российской Федерации оружия и патронов к нему',
    'FSSP Сведения о ограничениях',
    'EPGU Прием заявок с Единого портала государственных услуг',
    'FTM006031 (ФИС ГИБДД) Получение сведений о транспортных средствах и их владельцах'];
  const FJ = (service,tq,tr,mnemonic,ip,msgId,uzel,code,descr)=>(
    {service, tq, tr, mnemonic, ip, msgId, uzel, code, descr});
  D.foivJournal = [
    FJ('FSSP','28.01.2014 16:54','28.01.2014 16:54','FSSP01001','46.61.162.211','5FAB7EA3-98EE-892D-52B0-821D8612A5CC','','SUCCESS',''),
    FJ('FSSP','28.01.2014 17:56','28.01.2014 17:56','FSSP01001','46.61.162.211','4723E6AA-A838-8C37-5B77-4FD4A0B1998E7','','SUCCESS',''),
    FJ('FSSP','28.01.2014 18:58','28.01.2014 18:58','FSSP01001','46.61.162.211','B00A24DA-6008-A77E-9FED-72B6E1101DA4','','SUCCESS',''),
    FJ('FTS','29.01.2014 10:36','29.01.2014 10:36','FTS001001','91.241.12.29','9dbaabf4-7a4e-44ca-805d-c013d7b9d24b','','SUCCESS',''),
    FJ('FSSP','29.01.2014 10:38','29.01.2014 10:38','FTS001001','46.61.162.211','06C7B8F-6819-186A-16F5-C4D161D1183D','','SUCCESS',''),
    FJ('FTS','29.01.2014 16:57','29.01.2014 16:57','FTS001001','91.241.12.29','93a9edd7-4c08-4cc2-9bad-9f157491ab85','','SUCCESS',''),
    FJ('FSSP','29.01.2014 16:57','29.01.2014 16:58','FSSP01001','46.61.162.211','F932ABF3-1A47-378F-B008-A5A48511CC3AF','','SUCCESS',''),
    FJ('FTS','29.01.2014 18:30','29.01.2014 18:30','FTS001001','91.241.12.29','2bcb59ef-9c3-4246-b102-e4a9086c2c3c','','SUCCESS',''),
    FJ('FSSP','29.01.2014 18:31','29.01.2014 18:31','FSSP01001','46.61.162.211','07CED294-7E21-71FB-2C86-ADBDC2654099','','SUCCESS',''),
    FJ('FTS','30.01.2014 18:59','30.01.2014 18:59','MVDROI001','91.241.12.29','cb565512-d2be-4734-889f-21 175334910d'.replace(' ',''),'','SUCCESS','2013-02-01+04:0...'),
    FJ('FSSP','30.01.2014 18:59','30.01.2014 18:59','MVDROI001','46.61.162.211','47FBA796-A51E-1749-85BC-B81C7C9220FB','','SUCCESS','PHYSICAL; Иванов Геннадий Михайлович,1953-01-01+04:00'),
    FJ('EPGU','31.01.2014 12:52','31.01.2014 12:52','MVDROI001','172.24.6.20','unknown','1','SEND_ORDER: 78...',''),
    FJ('FTS','31.01.2014 15:20','31.01.2014 15:20','MVDROI001','127.0.0.1','unknown','','WRONG_SIGNATURE','Не найдена подпись документа'),
    FJ('FTS','31.01.2014 15:24','31.01.2014 15:24','MVDROI001','127.0.0.1','unknown','','WRONG_SIGNATURE','Не найдена подпись документа'),
    FJ('FTS','31.01.2014 17:10','31.01.2014 17:10','MVDROI001','91.241.12.29','023b63e4-73a9-452c-99a2-d24a5c15a545','','SUCCESS','2013-02-01+04:00...'),
    FJ('FSSP','31.01.2014 17:11','31.01.2014 17:11','FSSP01001','46.61.162.211','B93B49D8-D848-F523-C818-AC7CDD68231','','SUCCESS','PHYSICAL; Иванов Геннадий Михайлович,1953-01-01+04:00'),
    FJ('FTS','31.01.2014 18:55','31.01.2014 18:55','MVDROI001','91.241.12.29','94d7dbc-66c-4542-9ce4-e9fa9a89db','','SUCCESS','2013-02-01+04:00...'),
    FJ('FSSP','31.01.2014 18:55','31.01.2014 18:55','FSSP01001','46.61.162.211','ASED40A3-BA1C-3E29-4CF-0BC38D0B','','SUCCESS','PHYSICAL; Иванов Геннадий Михайлович,1953-01-01+04:00'),
    FJ('FTS','31.01.2014 18:56','31.01.2014 18:56','MVDROI001','91.241.12.29','fdeaaf5-a6b-428d-89ed-06bf5b100354','','SUCCESS','2013-02-01+04:00...'),
    FJ('FTS','03.02.2014 11:15','03.02.2014 11:15','MVDROI001','91.241.12.29','47baa9cd-4418-4316-94ff-e548b52b8e','','SUCCESS','2013-02-01+04:00...'),
    FJ('EPGU','03.02.2014 11:31','03.02.2014 11:31','MVDROI001','172.24.6.20','unknown','3','CHECK_STATUS: 7...',''),
    FJ('FTS','03.02.2014 19:06','03.02.2014 19:06','MVDROI001','91.241.12.29','b6d2d1c-c6e5-4b5e-a2a53-fa48efb74','','SUCCESS','2013-02-01+04:00...'),
    FJ('FSSP','03.02.2014 19:06','03.02.2014 19:06','MVDROI001','46.61.162.211','D73E2D82-CDFE-2FA3-B0FF-B28AD5A03','','SUCCESS','PHYSICAL; Иванов Геннадий Михайлович,1953-01-01+04:00'),
    FJ('FTS','04.02.2014 11:14','04.02.2014 11:14','MVDROI001','91.241.12.29','75a970b3-42b5-4f26-94d5-039b1d5c','','SUCCESS','2013-02-01+04:00...'),
    FJ('FTS','04.02.2014 18:54','04.02.2014 18:54','MVDROI001','91.241.12.29','634fc98-4314-4865-983d-79376e812','','SUCCESS','2013-02-01+04:00...'),
    FJ('FSSP','04.02.2014 18:54','04.02.2014 18:54','FSSP01001','46.61.162.211','939C97CA-70BE-7188-6826-A0D1AF9','','SUCCESS','PHYSICAL; Иванов Геннадий Михайлович,1953-01-01+04:00'),
    FJ('FTS','05.02.2014 18:52','05.02.2014 18:52','MVDROI001','91.241.12.29','efbf5a1-58bd-4b1f-8c28-51021dd0d0','','SUCCESS','2013-02-01+04:00...'),
    FJ('FSSP','05.02.2014 18:53','05.02.2014 18:53','FSSP01001','46.61.162.211','48BAF930-04C8-09B-5137-B2E38ED34','','SUCCESS','PHYSICAL; Иванов Геннадий Михайлович,1953-01-01+04:00'),
    FJ('EPGU','06.02.2014 14:44','06.02.2014 14:44','MVDROI001','172.24.6.20','unknown','1','SEND_ORDER: 78...',''),
    FJ('EPGU','06.02.2014 14:50','06.02.2014 14:50','MVDROI001','172.24.6.20','unknown','1','SEND_ORDER: 78...',''),
    FJ('EPGU','06.02.2014 14:55','06.02.2014 14:55','MVDROI001','172.24.6.20','unknown','5','CHECK_STATUS: 7...',''),
    FJ('EPGU','06.02.2014 14:56','06.02.2014 14:56','MVDROI001','172.24.6.20','unknown','1','SEND_ORDER: 78...',''),
    FJ('EPGU','06.02.2014 14:58','06.02.2014 14:58','MVDROI001','172.24.6.20','unknown','-1','CHECK_STATUS: 7...',''),
    FJ('EPGU','06.02.2014 17:59','06.02.2014 17:59','MVDROI001','172.24.6.20','unknown','1','SEND_ORDER: 78...','')
  ];
  D.foivRequestContent = 'PHYSICAL; Иванов Геннадий Михайлович,1953-01-01+04:00';
  /* --- Инкремент 28: «Журнал обращений к ФОИВ» (image-265…267) --- */
  D.foivObrList = ['<не определено>','Минсвязь России и массовых коммуникаций',
    'Министерство промышленности и торговли Российской Федерации','Пенсионный фонд России',
    'Федеральная служба по надзору в сфере связи, информационных технологий и массовых коммуникаций',
    'Федеральная служба государственной регистрации кадастра и картографии','Федеральное казначейство',
    'Федеральная миграционная служба','Федеральная налоговая служба','Федеральная налоговая служба России'];
  const OB = (tq,type,no,caseNo,appId,gosCode,msgId,descr='')=>(
    {foiv:'ФК', tq, type, no, caseNo, appId, gosCode:gosCode||'10001686661', msgId, descr});
  D.foivObrJournal = [
    OB('23.04.2014 17:48','DoAcknowledgement','empty_821F69B8BE8549669C517B04765519BD','26967','AIPS26967','','5BCDD145-DD6C-7F61-8D53-8DBA7B1B0060','XML'),
    OB('28.03.2014 11:11','GetPayments','no_response_7749812838B0A44A8F222226B9181B70','7260','AIPS7260','',''),
    OB('03.04.2014 16:48','GetChargesStatus','empty_C55AAE1B6808461F2BF008C0B84E22DB','7260','AIPS7260','',''),
    OB('03.04.2014 16:58','GetPayments','empty_3A3BFC9D69C6441FB9768AC20EF6BC4B2','7693','AIPS7693','',''),
    OB('03.04.2014 17:00','DoAcknowledgement','empty_1A69994398F2B4CDAAF1A3D7721502F7','7693','AIPS7693','','5BCDD145-DD6C-7F61-8D53-8DBA7B1B0060','XML'),
    OB('03.04.2014 17:06','GetChargesStatus','empty_8847904594794019D9F662F8D0F053B28','7260','AIPS7260','',''),
    OB('11.04.2014 17:03','GetPayments','empty_4A83EF7E5D6C41A6_','26349','32827807','',''),
    OB('11.04.2014 17:03','DoAcknowledgement','empty_DE18BC01428149F28','26349','32827807','','5BCDD145-DD6C-7F61-8D53-8DBA7B1B0060','XML'),
    OB('11.04.2014 17:09','DoAcknowledgement','empty_5A133F40221F4F308','26349','32827807','','E1C5347F-51C3-8F4A-A1C7-9A1C0E2B4D11','XML'),
    OB('11.04.2014 17:17','GetPayments','empty_A0715968CDC84F30','26349','32827807','','2C3784F0-D21C-C9A2-B3D4-17F0E1A2C305','XML'),
    OB('11.04.2014 17:18','DoAcknowledgement','empty_B23E7777797445DC','26349','32827807','','D0E5445-E66B-4A7C-9F12-0011AB23CD45','XML'),
    OB('11.04.2014 17:26','GetPayments','empty_3B041C60CDED4045','26349','32827807','','7EDDAEB2-933C-4A1F-B8C2-3399AA01B7E2','XML'),
    OB('15.04.2014 14:52','MakeCharge','no_response_7B8AD883A49','12501','AIPS12501','10001687415',''),
    OB('15.04.2014 14:53','GetChargesStatus','empty_A3B8CC11CA4CE40F','12501','AIPS12501','10001687415','EC455C54-4657-A1B2-99C2-3A4B5C6D7E8F','XML'),
    OB('15.04.2014 14:53','GetPayments','empty_89937AB111175A73A8','12501','AIPS12501','10001687415','282EAEC1-4D72-2B3C-8D9E-0F1A2B3C4D5E','XML'),
    OB('11.04.2014 17:08','GetPayments','empty_FB07F5CF7ACE488A','26349','32827807','','4B2D1CE2-B4AE-2C3D-9E0F-1A2B3C4D5E6F','XML'),
    OB('15.04.2014 17:17','MakeCharge','18829190000000125111','12511','AIPS12511','10001687415','13BCEDAA-D060-4A1B-8C2D-3E4F5A6B7C8D','XML'),
    OB('15.04.2014 15:11','GetQuittance','empty_B07A2FC13F2F4C49','12501','AIPS12501','10001687415',''),
    OB('15.04.2014 15:12','GetPayments','empty_E66D67702F1C43F1B','12501','AIPS12501','10001687415',''),
    OB('15.04.2014 15:10','GetPayments','empty_790315B8B442C4D1D','12501','AIPS12501','10001687415',''),
    OB('15.04.2014 15:13','GetQuittance','empty_A969040D8B220422F8','12501','AIPS12501','10001687415',''),
    OB('21.04.2014 10:30','MakeCharge','empty_A85DAD69F1B4A43','26700','749279025','10001686262',''),
    OB('15.04.2014 17:17','GetChargesStatus','empty_1F7E2C09F8B9E60A','12511','AIPS12511','10001687415','B8567D14-DF4D-4A1B-9C2D-3E4F5A6B7C8D','XML'),
    OB('15.04.2014 17:17','GetPayments','empty_EC3D345A599B74087','12511','AIPS12511','10001687415','CB9EB60B-E75A-3B2C-8D9E-0F1A2B3C4D5E','XML'),
    OB('15.04.2014 17:17','DoAcknowledgement','empty_1D031AFB6E314BE39','12511','AIPS12511','10001687415','1803EE7B-C632-B1A2-93C4-5D6E7F8A9B0C','XML'),
    OB('15.04.2014 17:17','GetQuittance','empty_BE400B984F2E42739','12511','AIPS12511','10001687415','06AAE593-38C3-D1E2-94F5-6A7B8C9D0E1F','XML'),
    OB('15.04.2014 17:19','MakeCharge','18829190000000125081','12508','AIPS12508','10001687415','29763750-503D-7A6B-5C4D-3E2F1A0B9C8D','XML'),
    OB('15.04.2014 17:19','GetChargesStatus','empty_E7CD84CF3550430D','12508','AIPS12508','10001687415','A1197EB4-4F0F-1A2B-3C4D-5E6F7A8B9C0D','XML'),
    OB('15.04.2014 17:19','GetPayments','empty_49A4B0CD79364074','12508','AIPS12508','10001687415','D099FB19-9B6F-F1E2-D3C4-B5A69788796A','XML'),
    OB('21.04.2014 10:34','GetPayments','empty_C11F1DF6497EC49D0','26700','749279025','10001686262',''),
    OB('31.01.2014 13:44','MakeCharge','3e85b022-0f4e-4c07-9a07-0','','','23423433233','')
  ];
  D.foivObrDescr = ['<xml version="1.0" encoding="UT" standalone" yes ?>',
    '<ns2:getPaymentsRequestDescript xmlns:ns2="ru.mvd.services.clients.request">',
    '<kdo>21000000000771508712016</kdo><requestType>PAYER</requestType>',
    '<startDate>2014-03-28T00:00+04:00</startDate><endDate>2014-03-28T00:00+04:00</endDate>',
    '<kind>PAYMENT</kind></ns2:getPaymentsRequestDescript>'];

  /* --- Инкремент 28: «Загрузка информации по бланкам из 1С» (image-268…271) --- */
  const F1C = (name,cnt,start,end,status)=>({name,cnt,start,end,status});
  D.blnk1cRows = [
    F1C('BLNK_14082014_1.txt',46,'05.09.2014 15:29:01','05.09.2014 15:29:56','Загружен полностью'),
    F1C('BLNK_14082014(3 off).txt',1,'05.09.2014 15:28:06','05.09.2014 15:28:10','Загружен полностью'),
    F1C('BLNK_14082014(3 off).txt',1,'05.09.2014 15:27:17','05.09.2014 15:27:31','Загружен полностью'),
    F1C('BLNK_14082014(3 off).txt',1,'05.09.2014 15:21:12','05.09.2014 15:23:06','Загружен полностью'),
    F1C('BLNK_14082014(3 off).txt',1,'05.09.2014 15:09:52','05.09.2014 15:10:03','Загружен полностью'),
    F1C('BLNK_14082014(3 off).txt',1,'05.09.2014 15:07:28','05.09.2014 15:08:08','Загружен полностью'),
    F1C('BLNK_14082014(3 off).txt',1,'03.09.2014 15:50:47','','Загружен полностью'),
    F1C('BLNK_14082014(3 off).txt',1,'03.09.2014 15:42:00','','Загружен полностью'),
    F1C('BLNK_14082014(2 off).txt',1,'03.09.2014 15:41:50','','Загружен полностью'),
    F1C('BLNK_14082014(1 off).txt',28,'03.09.2014 15:32:24','03.09.2014 15:32:42','Загружен полностью'),
    F1C('BLNK_14082014_3.txt',18,'29.08.2014 17:23:12','29.08.2014 17:23:23','Загружен полностью'),
    F1C('BLNK_14082014_4.txt',22,'29.08.2014 17:18:17','29.08.2014 17:19:00','Загружен полностью'),
    F1C('oracle.xdb_11.1.0 - копия.txt',2932,'29.08.2014 15:51:25','','Не загружен'),
    F1C('BLNK_14082014_3.txt',18,'27.08.2014 10:14:44','','Загружен полностью'),
    F1C('BLNK_14082014_2.txt',12,'27.08.2014 10:13:06','','Загружен частично'),
    F1C('BLNK_14082014_1.txt',16,'26.08.2014 16:07:14','','Загружен полностью')
  ];
  D.blnk1cFile = {
    title:'BLNK_14082014_4 - Блокнот',
    lines:[
      '0000016;20112012;заявка;79;Фокин В.П.;26;00020401;00020425;1.00',
      '0000016;20112012;заявка;79;Фокин В.П.;26;00017451;00017470;1.00',
      '0000016;20112012;заявка;79;Фокин В.П.;26;00017531;00017547;1.00',
      '0000016;20112012;заявка;79;Фокин В.П.;8;03118001;03118100;1.00',
      '0000016;20112012;заявка;79;Фокин В.П.;10;00051401;00051500;1.00',
      '0000016;20112012;заявка;79;Фокин В.П.;26;00016847;00016847;1.00',
      '0000017;21112012;заявка;79;Фокин В.П.;20;00069001;00069500;1.00',
      '0000018;22112012;заявка;334;Митрошин В.П.;23;11461001;11463000;1.00',
      '0000018;22112012;заявка;334;Митрошин В.П.;23;11529001;11531000;1.00',
      '0000018;22112012;заявка;334;Митрошин В.П.;23;11505001;11507000;1.00',
      '0000018;22112012;заявка;334;Митрошин В.П.;23;11525001;11527000;1.00',
      '0000018;22112012;заявка;334;Митрошин В.П.;25;03407001;03407300;1.00',
      '0000018;22112012;заявка;334;Митрошин В.П.;25;03391501;03391700;1.00',
      '0000018;22112012;заявка;334;Митрошин В.П.;3;00634001;00634500;1.00',
      '0000019;22112012;заявка;349;Юмашев П.Е.;23;11543001;11545000;1.00',
      '0000019;22112012;заявка;349;Юмашев П.Е.;23;11661001;11663000;1.00',
      '0000019;22112012;заявка;349;Юмашев П.Е.;23;11551001;11553000;1.00',
      '0000019;22112012;заявка;349;Юмашев П.Е.;23;11619001;11621000;1.00',
      '0000019;22112012;заявка;349;Юмашев П.Е.;23;11657001;11659000;1.00',
      '0000019;22112012;заявка;349;Юмашев П.Е.;7;03454001;03454500;1.00',
      '0000019;22112012;заявка;349;Юмашев П.Е.;7;02677641;02678000;1.00',
      '0000019;22112012;заявка;349;Юмашев П.Е.;22;00954001;00954500;1.00'
    ]
  };
  /* --- Инкремент 29: раздел «Справка» --- */
  D.helpTopics = [
    {id:'about', label:'О подсистеме', title:'О подсистеме АИПС «Оружие-МВД»',
     blocks:[
       ['p','АИПС «Оружие-МВД» ведомственного сегмента СЦУО — автоматизированная информационно-поисковая система учета оружия, патронов и разрешительных документов. Подсистема обеспечивает ведение карточек владельцев, юридических лиц, единиц оружия, лицензий и разрешений, а также обмен сведениями с ЕПГУ и внешними информационными системами.'],
       ['h','Назначение'],
       ['ul',['учет физических и юридических лиц — владельцев оружия;',
             'учет единиц оружия и разрешительных документов;',
             'обработка заявлений, поступивших с Единого портала государственных услуг;',
             'формирование отчетности и статистики по обороту оружия;',
             'журналирование действий пользователей (подсистема СЦУО).']],
       ['h','Учебный режим'],
       ['p','Данный симулятор предназначен для обучения курсантов работе с интерфейсом подсистемы. Все данные вымышленные и хранятся только в памяти браузера: при перезагрузке страницы они возвращаются к демонстрационному набору. Действия в симуляторе не влияют на реальные информационные системы МВД России.']]},
    {id:'start', label:'Начало работы', title:'Начало работы',
     blocks:[
       ['h','Вход в систему'],
       ['ol',['В верхней части экрана введите имя пользователя и пароль, нажмите «Вход».',
             'Для демонстрационного входа используйте логин <b>lrr</b> и пароль <b>123</b>.',
             'После входа становится доступна панель вкладок: Главная, Ввод данных, Приложения, Поиск, Отчеты, Архив, Администрирование, Электронная очередь, Справка.']],
       ['h','Завершение работы'],
       ['p','Кнопка «Выход» в правом верхнем углу завершает сеанс и возвращает экран ввода параметров доступа.']]},
    {id:'tabs', label:'Назначение вкладок', title:'Назначение вкладок',
     blocks:[
       ['dl',[['Главная','стартовая страница с быстрыми ссылками на основные разделы.'],
              ['Ввод данных','ввод и редактирование сведений о физических и юридических лицах, оружии, документах.'],
              ['Приложения','АРМ Руководителя, реестры заявок ЕПГУ и Общий реестр, управление пользователями.'],
              ['Поиск','поиск по атрибутам, просроченные разрешения, отсутствующие дубликаты, количество оружия по районам.'],
              ['Отчеты','формирование отчетов 1РС и 2РС, сведения о субъектах контроля ЛРС, мониторинг качества госуслуг.'],
              ['Архив','карточки оружия и документов, перемещенных в архив.'],
              ['Администрирование','журнал аудита СЦУО, АРМ СЦУО, глобальные классификаторы (НСИ), удаление дублей, загрузка бланков из 1С.'],
              ['Электронная очередь','расписание приема, запись заявителей и отчетность по очереди.'],
              ['Справка','этот раздел — краткое руководство пользователя.']]]]},
    {id:'forms', label:'Работа с формами', title:'Работа с формами и сетками',
     blocks:[
       ['h','Обязательные поля'],
       ['p','Поля, помеченные знаком <span class="hlp-req">*</span>, обязательны для заполнения. При сохранении формы без обязательного поля выводится предупреждение, а карточка не записывается.'],
       ['h','Сетки и фильтры'],
       ['ul',['клик по строке выделяет запись, двойной клик открывает карточку;',
             'строка ввода над заголовками столбцов работает как фильтр по образцу (можно указывать <b>%01</b>);',
             'кнопка «Представление» управляет видимостью столбцов и сортировкой;',
             'иконка «Экспорт Excel» сохраняет текущую сетку в файл .xls, иконка «Печать» выводит таблицу на принтер.']],
       ['h','Справочники и модальные окна'],
       ['p','Значения справочников выбираются из выпадающих списков, даты — из календаря. Окна подтверждения закрываются клавишей <b>Esc</b>.']]},
    {id:'errors', label:'Типовые ситуации', title:'Типовые ситуации и сообщения',
     blocks:[
       ['dl',[['«Данные не найдены»','условию поиска не соответствует ни одна запись — измените критерий или сбросьте фильтр.'],
              ['«Выберите запись в таблице»','действие требует предварительно выделенной строки.'],
              ['«Не найдена подпись документа»','в журнале ФОИВ ответ WRONG_SIGNATURE — электронная подпись входящего документа недействительна.'],
              ['«Файл не выбран»','в диалоге загрузки не указан файл; допускаются только текстовые файлы до 200 КБ.'],
              ['«Найдено объектов: 0»','фильтр по наименованию слишком строгий, очистите строку поиска.']]]]},
    {id:'faq', label:'Вопросы и ответы', title:'Вопросы и ответы',
     blocks:[
       ['h','Как вернуть демонстрационные данные?'],
       ['p','Обновите страницу браузера (F5) — симулятор восстановит исходный набор записей.'],
       ['h','Как открыть АРМ СЦУО?'],
       ['p','Вкладка «Администрирование» → ссылка «АРМ СЦУО ⧉» в шапке журнала аудита. Если сеанс не завершен, ссылка сразу открывает рабочее место.'],
       ['h','Где вести глобальные классификаторы?'],
       ['p','«Администрирование» → «Администрирование ▸» → «Классификаторы» → «Глобальные классификаторы (НСИ)», либо «АРМ СЦУО» → вкладка «Администрирование» → «НСИ».'],
       ['h','Почему отчет не печатается?'],
       ['p','Печать открывается в новом окне. Разрешите всплывающие окна для адреса симулятора, иначе окно печати будет заблокировано.']]},
    {id:'hotkeys', label:'Горячие клавиши', title:'Горячие клавиши и сочетания',
     blocks:[
       ['dl',[['Enter','вход в систему из формы ввода параметров; подтверждение ввода.'],
              ['Esc','закрыть календарь, меню, окно подтверждения или поиска.'],
              ['F5','перезагрузка симулятора с восстановлением демонстрационных данных.']]]]},
    {id:'about-ver', label:'О программе', title:'О программе',
     blocks:[
       ['p','Учебный симулятор подсистемы АИПС «Оружие-МВД» ведомственного сегмента СЦУО.'],
       ['dl',[['Версия','1.29 (учебная сборка)'],
              ['Платформа','браузер, десктопное разрешение от 1080 px'],
              ['Разработка','кафедра информационных систем, учебный проект'],
              ['Техническая поддержка','вопросы по работе симулятора задавайте преподавателю']]],
       ['p','Симулятор не связан с реальными информационными системами МВД России и не содержит персональных данных.']]}
  ];
  D.reportSections = [
    {id:'r1', label:'Отчеты 1РС'},
    {id:'r2', label:'Отчеты 2РС'},
    {id:'subjects', label:'Субъекты контроля ЛРС. Отчеты.'},
    {id:'monitor', label:'Мониторинг кач-ва оказания ГУ'}
  ];
  // Отчеты 1РС / 2РС (image-187…190)
  D.reportSections1RS_interval = [
    'Раздел 2 [ Сведения об оказании государственных услуг в области оборота оружия (за исключением частных охранных организаций) ]',
    'Раздел 3 [ Сведения об оказании юридическим лицам государственных услуг по лицензированию в области оборота оружия ]',
    'Раздел 4 [ Сведения о контроле за соблюдением законодательства Российской Федерации юридическими лицами, имеющими лицензии на хранение оружия, реализации (торговле) и (или) хранению патронов ]',
    'Раздел 8 [ Сведения о государственном контроле за соблюдением законодательства Российской Федерации об оружии (за исключением частных охранных организаций) ]',
    'Раздел 11 [ Сведения об утраченном, похищенном оружии, патронах (за исключением частных охранных организаций) ]'
  ];
  D.reportSections1RS_date = [
    'Раздел 5 [ Сведения об учете владельцев оружия ]',
    'Раздел 6 [ Сведения об объектах хранения и использования оружия (за исключением частных охранных организаций) ]',
    'Раздел 10 [ Сведения о первичных и периодических проверках сотрудников юридических лиц с особыми уставными задачами на пригодность к действиям в условиях, связанных с применением огнестрельного оружия и специальных средств (за исключением частных охранных организаций) ]'
  ];
  D.reportSections2RS_interval = [
    'Раздел 2 [ Сведения об оказании гражданам и юридическим лицам государственных услуг в области частной детективной (сыскной) и охранной деятельности ]',
    'Раздел 3 [ Сведения об оказании частным охранным организациям государственных услуг в области оборота оружия ]',
    'Раздел 4 [ Сведения о количестве оружия у частных охранных организаций ]',
    'Раздел 6 [ Сведения о контроле за соблюдением законодательства Российской Федерации о частной детективной (сыскной) и охранной деятельности ]',
    'Раздел 9 [ Сведения об объектах, охраняемых частными охранными организациями, выявленных на них правонарушениях и мерах ]'
  ];
  D.reportSections2RS_date = [
    'Раздел 1 [ Сведения о фактически действующих частных охранных организациях, индивидуальных предпринимателях ]',
    'Раздел 5 [ Сведения о контроле за соблюдением законодательства Российской Федерации об оружии в частных охранных организациях ]',
    'Раздел 8 [ Сведения о периодической проверке частных охранников на пригодность к действиям в условиях, связанных с применением огнестрельного оружия ]'
  ];



  // ---- Юридические лица ----
  D.legalTypes = ['ЧАСТНОЕ ОХРАННОЕ ПРЕДПРИЯТИЕ (ЧОП)','ЧАСТНАЯ ОХРАННАЯ ОРГАНИЗАЦИЯ (ЧОО)',
    'СПОРТИВНАЯ ОРГАНИЗАЦИЯ','ОБРАЗОВАТЕЛЬНАЯ ОРГАНИЗАЦИЯ','ЮРИДИЧЕСКОЕ ЛИЦО'];
  D.regDocStatuses = ['Выдано','Аннулировано','На оформлении','Приостановлено'];
  D.legalAddrTypes = ['Юридический','Физический','Почтовый'];
  D.countries = ['Россия','Беларусь','Казахстан','Украина','Азербайджан','Другая'];
  D.rovdLegalList = ['ОПРР МУ МВД РОССИИ «БАЛАШИХИНСКОЕ»','ОПРР МУ МВД РОССИИ «БИЙСКОЕ»',
    'ОПРР МУ МВД РОССИИ «КОРОЛЕВСКОЕ»','ОПРР МУ МВД РОССИИ «КРАСНОЯРСКОЕ»',
    'ОПРР МУ МВД РОССИИ «ЛЮБЕРЕЦКОЕ»','ОПРР МУ МВД РОССИИ «МЫТИЩИНСКОЕ»',
    'ОПРР МУ МВД РОССИИ «НОГИНСКОЕ»','ОПРР МУ МВД РОССИИ «ОДИНЦОВСКОЕ»',
    'ОПРР МУ МВД РОССИИ «ОРЕХОВО-ЗУЕВСКОЕ»','ОПРР МУ МВД РОССИИ «ПОДОЛЬСКОЕ»',
    'ОПРР МУ МВД РОССИИ «ПУШКИНСКОЕ»','ОПРР МУ МВД РОССИИ «РАМЕНСКОЕ»',
    'ОПРР МУ МВД РОССИИ «СЕРГИЕВО-ПОСАДСКОЕ»','ОПРР МУ МВД РОССИИ «СЕРПУХОВСКОЕ»',
    'ОПРР МУ МВД РОССИИ «ЧЕХОВСКОЕ»','ОПРР МУ МВД РОССИИ «ЩЕЛКОВСКОЕ»'];
  D.legalCheckKinds = ['ПРОВЕРКА НАЛИЧИЯ, ОРГАНИЗАЦИИ ХРАНЕНИЯ И УЧЕТА ОГНЕСТРЕЛЬНОГО ОРУЖИЯ',
    'ПРОВЕРКА НАЛИЧИЯ, ОРГАНИЗАЦИИ ХРАНЕНИЯ И УЧЕТА ГАЗОВОГО ОРУЖИЯ',
    'ПРОВЕРКА СОБЛЮДЕНИЯ ЛИЦЕНЗИОННЫХ ТРЕБОВАНИЙ И УСЛОВИЙ'];
  D.legalCheckResults = ['Аннулировать лицензию','Принять меры по законодательству РФ',
    'Составить протокол об административном нарушении','Направить на повторную периодическую проверку',
    'Перенести срок проведения периодической проверки','Направить на дополнительное обучение',
    'Лишить права хранения и ношения','Прошел проверку','Не прошел проверку','НЕТ ЗАМЕЧАНИЙ',
    'Вынести предписание','Вынести предупреждение','Привлечь к уголовной ответственности',
    'Выявлены нарушения','Выявлены грубые нарушения','Привлечь к уголовной ответственности должностное лицо'];
  D.legalPrintForms = ['Перечень охраняемых объектов','Перечень вооружений','Карточка предприятия',
    'Результаты проверок','Корешок РХИ','Приложение к РХИ','Список сотрудников','Уведомление о продаже',
    'Учет количества вооружения охранников по видам и типам','Паспорт ЮЛ (краткая информация)',
    'Паспорт ЮЛ (полная информация)','Паспорт ЮЛ (с перечнем оружия)'];
  // ---- Сотрудники ЮЛ ----
  D.empRoles = ['Отв. за хран. оружия','Охранник','Руководитель','Сотрудник'];
  D.empNames = ['СОЛДАТОВ ИГОРЬ НИКОЛАЕВИЧ','ТЕРЕХИН ОЛЕГ АЛЕКСЕЕВИЧ','ТИТОВ СЕРГЕЙ АЛЕКСАНДРОВИЧ',
    'ТИШКИН АНДРЕЙ НИКОЛАЕВИЧ','УСЮКИН СТАНИСЛАВ ЮРЬЕВИЧ','ФЕДОСОВ АНДРЕЙ ВИКТОРОВИЧ','ФЕДУЛОВ ЮРИЙ ПЕТРОВИЧ',
    'ФИЛАТОВА ЕКАТЕРИНА СЕРГЕЕВНА','ХВОСТЕНКО АНДРЕЙ МИХАЙЛОВИЧ','ХРЕНОВ АНДРЕЙ ВЛАДИМИРОВИЧ',
    'ЧАКИН АЛЕКСАНДР ЮРЬЕВИЧ','ШЕВНИН СЕРГЕЙ АЛЕКСАНДРОВИЧ','ШОХОВ АЛЕКСЕЙ ВЛАДИМИРОВИЧ',
    'ШТАРКОВ АЛЕКСЕЙ ВЛАДИМИРОВИЧ','ЮПИН ЮРИЙ ВИКТОРОВИЧ','ЯМИЛОВ ЛЕНАРД ЛЕНАРДОВИЧ',
    'ИВАНЬКОВ ВЛАДИМИР ВИКТОРОВИЧ','ИВАНОВ ДМИТРИЙ ВЛАДИМИРОВИЧ'];
  // ---- Охранные объекты ----
  D.objectKinds = ['Рынки, торговые центры, места уличной торговли','Объекты промышленности',
    'Объекты образования','Объекты здравоохранения','Финансовые учреждения','Объекты культуры'];
  D.regionLevel = ['ГЛРР УМВД России по Еврейской автономной области','ГЛРР УМВД России по Чукотскому автономному округу',
    'ОЛРР И КЧДОД УВД НЕНЕЦКОГО А.О.','ОООП УВД КОМИ-ПЕРМЯЦКОГО А.О.','ТЕСТОВЫЙ ПОЛЬЗОВАТЕЛЬ',
    'УЛРР ГУОООП МВД России','УЛРР МОБ ГУВД ЛЕНИНГРАДСКОЙ ОБЛАСТИ','УЛРР УВД АГИНСКОГО БУРЯТСКОГО А.О.',
    'ЦЛРР ГУ МВД России по Волгоградской области','ЦЛРР ГУ МВД России по Алтайскому краю',
    'ЦЛРР ГУ МВД России по Воронежской области','ЦЛРР ГУ МВД России по г.Москве',
    'ЦЛРР ГУ МВД России по г.Санкт-Петербургу и Ленинградской области','ЦЛРР ГУ МВД России по Иркутской области',
    'ЦЛРР ГУ МВД России по Кемеровской области'];
  D.districtLevel = ['ГЛРР ОМВД РОССИИ ПО РАЙОНУ ЗАПАДНОЕ ДЕГУНИНО Г. МОСКВЫ',
    'ГЛРР ОВД ПО РАЙОНАМ СИЛИНО И СТАРОЕ КРЮКОВО Г.МОСКВЫ','ГЛРР ОВД ПО РАЙОНУ КРЮКОВО',
    'ГЛРР ОВД ПО РАЙОНУ ПЕРОВО','ГЛРР ОВД ПО РАЙОНАМ МАТУШКИНО И САВЕЛКИ Г. МОСКВЫ'];
  // ---- Спецсредства ----
  D.specialMeans = ['Палка резиновая "ПР-73М"','Жилет защитный 1 класс','Наручники "БРС-2"','Газовый баллончик',
    'Электрошокер','Бронежилет','Каска защитная','Средства связывания'];

  /* ---------------- Юридические лица ---------------- */
  D.legals = [
    {id:1, regNo:'5001', name:'ООО "ЗАСТАВА"', personalFile:'173', inn:'3666104393', type:'ЧАСТНОЕ ОХРАННОЕ ПРЕДПРИЯТИЕ (ЧОП)', rii:false,
      workers:'1', objects:'0', weapons:'0', head:'МАЛЬЦЕВ СЕРГЕЙ МИХАЙЛОВИЧ', address:'ВОРОНЕЖСКАЯ ОБЛ., Г. ВОРОНЕЖ', ogrn:'', okpo:'', email:'', phone:'',
      addresses:[], rovdRecords:[], documents:[], regDocs:[], founders:[], activityLicenses:[], employees:[], guardObjects:[], archived:false},
    {id:2, regNo:'5002', name:'ООО ОП "ЗАСТАВА"', personalFile:'52', inn:'3664052648', type:'ЧАСТНОЕ ОХРАННОЕ ПРЕДПРИЯТИЕ (ЧОП)', rii:false,
      workers:'1', objects:'0', weapons:'0', head:'ДАВЫДОВ ВЯЧЕСЛАВ ПЕТРОВИЧ', address:'ВОРОНЕЖСКАЯ ОБЛ., Г. ВОРОНЕЖ', ogrn:'', okpo:'', email:'', phone:'',
      addresses:[], rovdRecords:[], documents:[], regDocs:[], founders:[], activityLicenses:[], employees:[], guardObjects:[], archived:false},
    {id:3, regNo:'5003', name:'ООО ЧОО "КАЗАЧЬЯ ЗАСТАВА"', personalFile:'125', inn:'3662152205', type:'ЧАСТНОЕ ОХРАННОЕ ПРЕДПРИЯТИЕ (ЧОП)', rii:false,
      workers:'1', objects:'0', weapons:'0', head:'БОЙКО ЕВГЕНИЙ ВАЛЕРЬЕВИЧ', address:'ВОРОНЕЖСКАЯ ОБЛ., Г. ВОРОНЕЖ', ogrn:'', okpo:'', email:'', phone:'',
      addresses:[], rovdRecords:[], documents:[], regDocs:[], founders:[], activityLicenses:[], employees:[], guardObjects:[], archived:false},
    {id:4, regNo:'5004', name:'ЗАСТАВА', personalFile:'15', inn:'5611021081', type:'ЧАСТНОЕ ОХРАННОЕ ПРЕДПРИЯТИЕ (ЧОП)', rii:false,
      workers:'15', objects:'6', weapons:'0', head:'МЕШКОВ ВИКТОР ВАСИЛЬЕВИЧ', address:'ОРЕНБУРГСКАЯ ОБЛ., Г. ОРЕНБУРГ', ogrn:'', okpo:'', email:'', phone:'',
      addresses:[], rovdRecords:[], documents:[], regDocs:[], founders:[], activityLicenses:[], employees:[], guardObjects:[], archived:false},
    {id:5, regNo:'5005', name:'ЧОП ЛАЗУРИТ_ТЕСТ', shortName:'ЧОП ЛАЗУРИТ_ТЕСТ', fullName:'ЧОП ЛАЗУРИТ_ТЕСТ',
      personalFile:'1-2014', inn:'123456789', type:'ЧАСТНОЕ ОХРАННОЕ ПРЕДПРИЯТИЕ (ЧОП)', rii:false,
      workers:'', objects:'', weapons:'', head:'', address:'', ogrn:'123456', okpo:'123456', kpp:'', email:'lazurit@mail.ru', phone:'+7(910)111-22-33',
      addresses:[{type:'Юридический', country:'Россия', region:'МОСКОВСКАЯ ОБЛ.', district:'Воскресенский', city:'дер.Медведево',
        street:'', house:'12', corpus:'', flat:'', phone:'', admDistrict:'', munDistrict:'', policeDept:''}],
      rovdRecords:[{rovd:'ОПРР МУ МВД РОССИИ «ОРЕХОВО-ЗУЕВСКОЕ»', state:'Учет', stateDate:'01.07.2013', caseNo:'45',
        employee:'Петров', reason:'Дело переправлено в район'}],
      checks:[], documents:[],
      regDocs:[{docType:'Свидетельство о регистрации', issueDate:'01.07.2000', series:'СР', number:'123',
        orgName:'Регистрационная палата', providedDate:'01.07.2001', endDate:'10.07.2015', status:'Выдано'}],
      founders:[], activityLicenses:[], employees:[], guardObjects:[],
      trips:[{contractNo:'123', contractDate:'14.07.2014', org:'Приватбанк', dest:'Москва',
        startDate:'14.07.2014', endDate:'14.07.2014', orderNo:'135', orderDate:'14.07.2014',
        employees:['ПРОНИН П.П.'], weapons:'', note:''}],
      specialMeans:[{name:'Палка резиновая "ПР-73М"', count:'10'},{name:'Жилет защитный 1 класс', count:'5'}],
      weaponUnits:[{kind:'ОХОТНИЧЬЕ ГЛАДКОСТВОЛЬНОЕ', model:'AMADEO ROSSI BRIGADE', series:'ФФ', number:'5678',
        year:'', state:'Учтено', stateDate:'', supposedOwner:''}],
      legalDocs:[{code:'', docType:'Акт обследования места хранения оружия', number:'23', series:'ВВ',
        issueDate:'01.07.2014', orgName:'Орган управления', epId:'6756729', addrType:'', address:''}],
      applications:[],
      archived:false},
    {id:6, regNo:'5006', name:'ООО ЧОП "КОНДОР-1"', shortName:'ООО ЧОП "КОНДОР-1"', fullName:'ООО ЧОП "КОНДОР-1"',
      personalFile:'6471', inn:'7703635663', type:'ЧАСТНОЕ ОХРАННОЕ ПРЕДПРИЯТИЕ (ЧОП)', rii:false,
      workers:'', objects:'', weapons:'', head:'', address:'МОСКВА, Г. МОСКВА, БАРКЛАЯ УЛ., д. 18/19',
      ogrn:'5077746871417', okpo:'', kpp:'', email:'', phone:'',
      addresses:[{type:'Юридический', country:'Россия', region:'МОСКВА', district:'', city:'Г. МОСКВА',
        street:'БАРКЛАЯ УЛ.', house:'18/19', corpus:'', flat:'', phone:'', admDistrict:'', munDistrict:'', policeDept:''}],
      rovdRecords:[],
      checks:[{kind:'ПРОВЕРКА НАЛИЧИЯ, ОРГАНИЗАЦИИ ХРАНЕНИЯ И УЧЕТА ОГНЕСТРЕЛЬНОГО ОРУЖИЯ', type:'ПЛАНОВАЯ', date:'10.07.2014',
        inspector:'Майор полиции Пронин П.П., стрельбище в Мытищах', remarks:'Шкаф не опечатан', notes:'',
        controlDate:'10.08.2014', decisionDate:'11.08.2014', results:['Выявлены нарушения']}],
      documents:[], regDocs:[], founders:[], activityLicenses:[],
      employees:[
        {fio:'ПРОНИН П.П.', type:'Сотрудник', role:'Отв. за хран. оружия', head:false, position:'ген.директор', phone:'нет',
          hireNo:'12', hireDate:'10.07.2014', fireNo:'', fireDate:'', licNo:'123', licSeries:'', licIssue:'10.07.2000', licEnd:'',
          prevOrg:'МВД России', prevPos:'инспектор', prevFireDate:'', working:true},
        ...D.empNames.map(n=>({fio:n, type:'Сотрудник', role:'Сотрудник', head:false, position:'', phone:'',
          hireNo:'', hireDate:'', fireNo:'', fireDate:'', licNo:'', licSeries:'', licIssue:'', licEnd:'',
          prevOrg:'', prevPos:'', prevFireDate:'', working:true}))
      ],
      guardObjects:[
        {state:'Учет', regNo:'12345', name:'МАГАЗИН ОХОТНИК', address:'ЛЮБЕРЦЫ, ОЛИМПИЙСКИЙ ПРОСПЕКТ, 25',
          region:'ЦЛРР ГУ МВД России по г.Москве', policeDept:'ГЛРР ОВД ПО РАЙОНУ ПЕРОВО', senior:'ПРОНИН П.П.', phone:'нет',
          contractNo:'123', contractDate:'09.07.2014', kind:'Рынки, торговые центры, места уличной торговли',
          posts:'4', weapons:'2', note:'', inScheme:false, byContract:true, foreign:true, regime:'24'}
      ],
      trips:[], specialMeans:[], legalDocs:[], applications:[], archived:false},
    {id:7, regNo:'5007', name:'ООО ЧОП "ГАРАНТ СТРОЙБЕЗОПАСНОСТЬ"', shortName:'ООО ЧОП "ГАРАНТ СТРОЙБЕЗОПАСНОСТЬ"',
      fullName:'ООО ЧОП "ГАРАНТ СТРОЙБЕЗОПАСНОСТЬ"', personalFile:'4588', inn:'7709570719',
      type:'ЧАСТНОЕ ОХРАННОЕ ПРЕДПРИЯТИЕ (ЧОП)', rii:false, workers:'', objects:'', weapons:'', head:'',
      address:'МОСКВА, Г. МОСКВА, ЛЯЛИН ПЕР., д. 4, корп. 2', ogrn:'1047796751970', okpo:'', kpp:'', email:'', phone:'',
      addresses:[{type:'Юридический', country:'Россия', region:'МОСКВА', district:'', city:'Г. МОСКВА',
        street:'ЛЯЛИН ПЕР.', house:'4', corpus:'2', flat:'', phone:'', admDistrict:'', munDistrict:'', policeDept:''}],
      rovdRecords:[], checks:[], documents:[], regDocs:[], founders:[], activityLicenses:[], employees:[], guardObjects:[],
      trips:[], specialMeans:[], legalDocs:[],
      applications:[
        {id:101, legalId:7, personId:1, blankType:'Лицензия', docNo:'67', appealDate:'14.07.2014',
          essence:'(ЛПР) Лицензия на приобретение оружия (патронов) на территории РФ',
          actionType:'Получение лицензии на приобретение оружия и патронов заявитель, имеющий лицензию на приобретение оружия, разрешение на хранение или хранение и использование оружия и патронов',
          reissueReason:'', result:'Удовлетворено', stateDate:'14.07.2014',
          ovdd:'ЦЛРР ГУ МВД России по Московской области', ticketIssued:false, acceptedBy:'Лагутин А. С.',
          prevDoc:{type:'',number:'',series:'',issueDate:''},
          docs:[{docType:'ЛИЦЕНЗИЯ', desc:'(ЛПР) Лицензия на приобретение оружия (патронов) на территории РФ',
            series:'ЛПР', number:'0000789', date:'14.07.2014', state:'ВЫДАНО',
            basisApp:'67 14.07.2014', docKind:'Лицензия', seriesBlank:'ЛПР', noBlank:'0000789', issueDate:'14.07.2014', validUntil:'14.01.2015',
            licType:'(ЛПР) Лицензия на приобретение оружия (патронов) на территории РФ',
            action:'Получение лицензии на приобретение оружия и патронов заявитель, имеющий лицензию на приобретение оружия, разрешение на хранение или хранение и использование оружия и патронов',
            licState:'ВЫДАНО', ovdd:'ЦЛРР ГУ МВД России по Московской области', transDate:'14.07.2014',
            basis:'№ 67 от 14.07.2014', fee:'', formedBy:'Девочкин В. В.', signedBy:'Трембач А.В.',
            saleFromShop:false, saleFromOwner:false, saleDate:'', shop:''}],
          foiv:[], gisRequests:[],
          payment:{appNo:'17-06-14-РОХА',licType:'РОХА',uin:'18829250000051541163',accId:'',accStatus:'Начисление не выставлено',sendDate:'',accName:'Сбор за выдачу лицензии',
            accSum:'10 руб. 00 коп.',payStatus:'Нет данных',paySum:'0 руб. 00 коп.',debt:'0 руб. 00 коп.'}}
      ],
      archived:false}
  ];
  D.formedByList = ['LRR L. L.','Сидоров А.А.','Петров В.В.','Девочкин В. В.'];
  D.signedByList = ['БОЛДЫРЕВ В.А.','Иванов И.И.','Девочкин В. В.','Трембач А.В.'];

  // Заявления (демо). personId ссылается на физлицо.
  D.applications = [
    {id:1, personId:1, blankType:'Разрешение', docNo:'17-06-14-РОХА', appealDate:'17.06.2014',
      essence:'(РОХА) Разрешение на хранение и ношение охотничьего пневматического, огнестрельного оружия',
      actionType:'Получение разрешения на хранение и ношение охотничьего пневматического, огнестрельного оружия либо оружия ограниченного поражения и патронов к нему',
      reissueReason:'Ствол искривился...', result:'Исполнено', stateDate:'17.06.2014',
      ovdd:'ЦЛРР ГУ МВД России по Московской области', ticketIssued:false, acceptedBy:'Девочкин В. В.',
      prevDoc:{type:'ЛИЦЕНЗИЯ', number:'0784569', series:'ЛНА', issueDate:'17.06.2014'},
      docs:[{docType:'РАЗРЕШЕНИЕ', desc:'(РОХА) Разрешение на хранение и ношение...', series:'РОХА', number:'00005478', date:'17.06.2014', state:'ВЫДАНО',
        basisApp:'17-06-14-РОХА 17.06.2014', docKind:'Разрешение', seriesBlank:'РОХА', noBlank:'00005478', issueDate:'17.06.2014', validUntil:'17.06.2019',
        licType:'(РОХА) Разрешение на хранение и ношение охотничьего пневматического, огнестрельного оружия',
        action:'Получение разрешения на хранение и ношение охотничьего пневматического, огнестрельного оружия', licState:'ВЫДАНО',
        ovdd:'ЦЛРР ГУ МВД России по Московской области', transDate:'17.06.2014', basis:'№ 17-06-14-РОХА от 17.06.2014',
        fee:'', formedBy:'Девочкин В. В.', signedBy:'Трембач А.В.', saleFromShop:false, saleFromOwner:false, saleDate:'', shop:''}],
      foiv:[], gisRequests:[],
      payment:{uin:'18829250000051541163', accId:'', accStatus:'Начисление не выставлено', sendDate:'',
        accName:'Сбор за выдачу лицензии', accSum:'10 руб. 00 коп.', payStatus:'Нет данных', paySum:'0 руб. 00 коп.', debt:'0 руб. 00 коп.'}},
    {id:2, personId:1, blankType:'Лицензия', docNo:'1309', appealDate:'06.10.2009',
      essence:'(ЛОА) Лицензия на приобретение, хранение и ношение ОРУЖИЯ САМООБОРОНЫ',
      actionType:'', reissueReason:'', result:'Исполнено', stateDate:'06.10.2009',
      ovdd:'ЦЛРР ГУ МВД России по Московской области', ticketIssued:false, acceptedBy:'',
      prevDoc:{type:'', number:'', series:'', issueDate:''},
      docs:[{docType:'ЛИЦЕНЗИЯ', desc:'(ЛОА) Лицензия на приобретение...', series:'ЛОА', number:'1994266', date:'08.10.2009', state:'ВЫДАНО',
        basisApp:'1309 06.10.2009', docKind:'Лицензия', seriesBlank:'ЛГА', noBlank:'0001994', issueDate:'09.09.2014', validUntil:'09.03.2015',
        licType:'(ЛГА) Лицензия на приобретение одной единицы огнестрельного гладкоствольного длинноствольного оружия',
        action:'Переоформление (в связи с изменением адреса места жительства)', licState:'ВЫДАНО', ovdd:'ГУОООП МВД',
        transDate:'09.09.2014', basis:'№ 1309 от 06.10.2009', fee:'100', formedBy:'LRR L. L.', signedBy:'БОЛДЫРЕВ В.А.',
        saleFromShop:false, saleFromOwner:false, saleDate:'', shop:''}],
      foiv:[], gisRequests:[],
      payment:{uin:'', accId:'', accStatus:'Начисление не выставлено', sendDate:'', accName:'Сбор за выдачу лицензии',
        accSum:'100 руб. 00 коп.', payStatus:'Нет данных', paySum:'0 руб. 00 коп.', debt:'0 руб. 00 коп.'}}
  ];

  window.Data = D;
})();
