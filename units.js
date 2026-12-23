// Study guides. Text pairs are [English, Russian].
// Point: [citation, EN, RU, checked] — checked=1 means the rule was compared with the published text in December 2026.
const UNITS = [
{ id:"state", grade:[8,11], hours:4, uz:"Davlat va huquq",
  t:["State and law","Государство и право"],
  d:["What a state is, what a legal rule is made of, and which act beats which.","Что такое государство, из чего состоит норма права и какой акт главнее."],
  s:[
   [["What makes a state","Признаки государства"],[
    ["","Territory, population, public power, sovereignty, a system of law, and taxes. If one is missing, it is an organisation, not a state.","Территория, население, публичная власть, суверенитет, система права и налоги. Без одного из признаков перед нами организация, а не государство.",1],
    ["Const. 1, 3, 7","In Uzbekistan the people are the only source of state power, and the state sets its own domestic and foreign policy.","В Узбекистане единственный источник государственной власти — народ, а государство само определяет внутреннюю и внешнюю политику.",1]]],
   [["Form of the state","Форма государства"],[
    ["","Form of government: monarchy or republic. Form of structure: unitary state, federation or confederation. Political regime: democratic or anti-democratic.","Форма правления: монархия или республика. Форма устройства: унитарное государство, федерация, конфедерация. Политический режим: демократический или антидемократический.",1],
    ["Const. 1, 85","Uzbekistan is a republic. It is described as a unitary state that includes the sovereign Republic of Karakalpakstan.","Узбекистан — республика. Его характеризуют как унитарное государство, в составе которого есть суверенная Республика Каракалпакстан.",1]]],
   [["Inside a legal norm","Структура правовой нормы"],[
    ["","Hypothesis: when the rule applies. Disposition: what must be done. Sanction: what follows a breach.","Гипотеза: когда норма действует. Диспозиция: как нужно поступать. Санкция: что последует за нарушение.",1],
    ["","Norms can prohibit, oblige or permit. Law differs from morality because the state sets it and enforces it.","Нормы бывают запрещающие, обязывающие и управомочивающие. От морали право отличается тем, что его устанавливает и обеспечивает государство.",1]]],
   [["Sources and their order","Источники права и их иерархия"],[
    ["Const. 15, 16","The Constitution stands above everything and applies directly. No act may contradict it.","Конституция стоит выше всех актов и действует напрямую. Ни один акт не может ей противоречить.",1],
    ["Law on normative legal acts","Below it: laws; resolutions of the chambers of the Oliy Majlis; decrees and resolutions of the President; resolutions of the Cabinet of Ministers; acts of ministries; decisions of local authorities.","Ниже: законы; постановления палат Олий Мажлиса; указы и постановления Президента; постановления Кабинета Министров; акты министерств; решения местных органов власти.",0],
    ["Civil Code 7","If an international treaty of Uzbekistan sets different rules from the Civil Code, the treaty applies.","Если международный договор Узбекистана устанавливает иные правила, чем Гражданский кодекс, применяется договор.",1]]],
   [["Legal relations, offences and liability","Правоотношения, правонарушения, ответственность"],[
    ["","A legal relation has subjects (who), an object (about what) and content (rights and duties).","В правоотношении есть субъекты (кто), объект (по поводу чего) и содержание (права и обязанности).",1],
    ["","An offence has four elements: object, objective side, subject, subjective side. Without all four there is no liability.","Состав правонарушения: объект, объективная сторона, субъект, субъективная сторона. Нет хотя бы одного элемента — нет ответственности.",1],
    ["","Types of liability: criminal, administrative, civil and disciplinary (with material liability in labour law).","Виды ответственности: уголовная, административная, гражданско-правовая, дисциплинарная (в трудовом праве — и материальная).",1]]]],
  trap:["Form of government and form of structure are different questions. “Republic” answers the first, “unitary” the second.","Форма правления и форма устройства — разные вопросы. «Республика» отвечает на первый, «унитарное» — на второй."],
  kase:[["A ministry order requires a document that a law says is not needed. Which one do you follow?","The law. It has higher legal force than a ministry order, and the order may be challenged."],["Приказ министерства требует документ, который по закону не нужен. Чему следовать?","Закону. Он имеет большую юридическую силу, чем ведомственный приказ, а сам приказ можно оспорить."]]
},
{ id:"constitution", grade:[8,9], hours:4, uz:"Konstitutsiya asoslari",
  t:["Foundations of the Constitution","Основы Конституции"],
  d:["The 2023 edition: its structure, its principles and what changed in July 2026.","Редакция 2023 года: структура, принципы и изменения июля 2026 года."],
  s:[
   [["History in three dates","История в трёх датах"],[
    ["8 December 1992","The first Constitution of independent Uzbekistan was adopted. 8 December is Constitution Day and a non-working holiday.","Принята первая Конституция независимого Узбекистана. 8 декабря — День Конституции, нерабочий праздничный день.",1],
    ["30 April 2023","The present edition was adopted by referendum. It has a preamble, six sections, 27 chapters and 155 articles; the old text had 128 articles.","Действующая редакция принята на референдуме: преамбула, шесть разделов, 27 глав и 155 статей; прежде было 128.",1],
    ["13 July 2026","Constitutional law ZRU-1158 changed Articles 15, 109, 131, 134 and 151, among others. In force from 25 July 2026. It allows a special legal regime in particular territories.","Конституционный закон № ЗРУ-1158 изменил в том числе статьи 15, 109, 131, 134 и 151. Действует с 25 июля 2026 г. Он допускает особый правовой режим на отдельных территориях.",1]]],
   [["Principles you must be able to name","Принципы, которые нужно знать"],[
    ["Const. 1","Five words describe the state: sovereign, democratic, rule-of-law, social, secular. The form of government is republican.","Пять слов о государстве: суверенное, демократическое, правовое, социальное, светское. Форма правления — республиканская.",1],
    ["Const. 7–10","Power belongs to the people. Only the Oliy Majlis and the President may speak in the people's name.","Власть принадлежит народу. От имени народа выступают только Олий Мажлис и Президент.",1],
    ["Const. 11","Power is divided into legislative, executive and judicial.","Власть делится на законодательную, исполнительную и судебную.",1],
    ["Const. 12","Political pluralism. No ideology can be the state ideology.","Политический плюрализм. Государственной идеологии нет.",1]]],
   [["Society and the economy","Общество и экономика"],[
    ["Const. 65","All forms of property are equal. Private property can be taken only by law and by a court decision.","Все формы собственности равны. Лишить частной собственности можно только по закону и решению суда.",1],
    ["Const. 75","Religious organisations are separate from the state.","Религиозные организации отделены от государства.",1],
    ["Const. 82","Censorship is not allowed.","Цензура не допускается.",1]]],
   [["Karakalpakstan and changing the text","Каракалпакстан и порядок изменений"],[
    ["Const. 85–90","Karakalpakstan has its own Constitution. Its borders cannot change without its consent.","Каракалпакстан имеет свою Конституцию. Её границы нельзя изменить без её согласия.",1],
    ["Const. 154","To change the Constitution you need two-thirds of all deputies and all senators, or a referendum. Article 1 cannot be revised.","Для изменения Конституции нужны две трети всех депутатов и всех сенаторов либо референдум. Статья 1 пересмотру не подлежит.",1]]]],
  trap:["Older textbooks (2019) still teach 128 articles, a five-year presidential term and a 100-seat Senate. Today it is 155, seven years and 65.","В учебниках 2019 года ещё 128 статей, пятилетний срок Президента и 100 сенаторов. Сейчас — 155, семь лет и 65."],
  kase:[["A deputy proposes to replace the republic with another form of government by a two-thirds vote. Is this possible?","No. Article 154 says Article 1, which fixes the republican form, cannot be revised, whatever the majority."],["Депутат предлагает двумя третями голосов заменить республику другой формой правления. Возможно ли это?","Нет. По статье 154 статья 1, закрепляющая республиканскую форму, пересмотру не подлежит при любом большинстве."]]
},
{ id:"rights", grade:[8,9], hours:5, uz:"Inson huquqlari, erkinliklari va burchlari",
  t:["Rights, freedoms and duties","Права, свободы и обязанности"],
  d:["Articles 19 to 64: what you may demand, what you must do, and who protects you.","Статьи 19–64: чего можно требовать, что нужно исполнять и кто защищает."],
  s:[
   [["Personal rights","Личные права"],[
    ["Const. 25","Right to life. The death penalty is prohibited.","Право на жизнь. Смертная казнь запрещена.",1],
    ["Const. 27","Detention without a court decision lasts 48 hours at most.","Задержание без решения суда — не более 48 часов.",1],
    ["Const. 28","Presumption of innocence. You do not have to testify against yourself or close relatives.","Презумпция невиновности. Можно не свидетельствовать против себя и близких родственников.",1],
    ["Const. 29","A lawyer at any stage of criminal proceedings. Unlawful evidence is out.","Адвокат на любой стадии уголовного процесса. Незаконные доказательства недопустимы.",1],
    ["Const. 31","Private life, letters, calls and personal data are protected.","Частная жизнь, переписка, переговоры и персональные данные защищены.",1]]],
   [["Political rights","Политические права"],[
    ["Const. 36–40","Taking part in government, access to the civil service, assembly, association, and petitions.","Участие в управлении, доступ к госслужбе, собрания, объединения, обращения.",1],
    ["Const. 128","Citizens vote from the age of 18.","Право голоса — с 18 лет.",1]]],
   [["Economic, social, cultural and environmental rights","Экономические, социальные, культурные и экологические права"],[
    ["Const. 41–47","Property, decent work, rest, social security, housing.","Собственность, достойный труд, отдых, социальное обеспечение, жильё.",1],
    ["Const. 48–51","Health care, a favourable environment, education. General secondary education is free and compulsory.","Охрана здоровья, благоприятная среда, образование. Общее среднее образование бесплатно и обязательно.",1]]],
   [["Limits and guarantees","Ограничения и гарантии"],[
    ["Const. 21","Rights are limited only by law and only as far as needed to protect the constitutional order, health, morals, others' rights and public safety.","Права ограничиваются только законом и лишь в мере, нужной для защиты конституционного строя, здоровья, нравственности, прав других, безопасности.",1],
    ["Const. 54–56","Protection routes: a complaint, the court, the Ombudsman (Authorised Person for Human Rights) and international bodies under treaties.","Пути защиты: жалоба, суд, Омбудсман (Уполномоченный по правам человека), международные органы по договорам.",1]]],
   [["Duties","Обязанности"],[
    ["Const. 60–64","Obey the Constitution, protect heritage, care for nature, pay taxes, defend the country.","Соблюдать Конституцию, беречь наследие и природу, платить налоги, защищать страну.",1],
    ["Const. 77, 80","Parents must raise and support children; adult children must care for parents.","Родители обязаны воспитывать и содержать детей, взрослые дети — заботиться о родителях.",1]]]],
  trap:["Some articles speak of “everyone”, others of “citizens”. Voting belongs to citizens; the right to a lawyer belongs to everyone.","Одни статьи говорят «каждый», другие — «граждане». Голосовать могут граждане, а право на адвоката имеет каждый."],
  kase:[["Police hold Aziz for three days and no court has looked at his case. What is wrong?","Three days is 72 hours. Article 27 allows 48 hours at most without a court decision, so the detention beyond that is unlawful."],["Азиза держат трое суток, суд его дело не рассматривал. Что нарушено?","Трое суток — это 72 часа. Статья 27 допускает без решения суда не более 48 часов, дальше задержание незаконно."]]
},
{ id:"power", grade:[9,9], hours:5, uz:"Davlat hokimiyati tashkiloti",
  t:["State bodies","Органы государственной власти"],
  d:["Parliament, President, Cabinet and local power: numbers, terms and who appoints whom.","Парламент, Президент, Кабинет Министров и местная власть: числа, сроки, кто кого назначает."],
  s:[
   [["Oliy Majlis","Олий Мажлис"],[
    ["Const. 91, 92","Two chambers, five-year term. Legislative Chamber: 150 deputies.","Две палаты, срок пять лет. Законодательная палата — 150 депутатов.",1],
    ["Const. 92","Senate: 4 senators × 14 territories = 56, plus 9 appointed by the President = 65.","Сенат: 4 сенатора × 14 территорий = 56, плюс 9 назначенных Президентом = 65.",1],
    ["Const. 92","A candidate must be at least 25 on election day and have lived permanently in Uzbekistan for at least five years.","Кандидат: не моложе 25 лет ко дню выборов и постоянное проживание не менее пяти лет.",1]]],
   [["How a bill becomes law","Путь закона"],[
    ["Const. 98, 99","Initiative → adoption by the Legislative Chamber → approval by the Senate → signature of the President → official publication.","Инициатива → принятие Законодательной палатой → одобрение Сенатом → подпись Президента → официальное опубликование.",1],
    ["Const. 98","At least 100,000 citizens with the right to vote may submit a legislative proposal.","Не менее 100 000 граждан с избирательным правом могут внести законодательное предложение.",1],
    ["Const. 99","If the Senate rejects a law, the Legislative Chamber can overcome this with two-thirds of its deputies.","Если Сенат отклонил закон, Законодательная палата может преодолеть это двумя третями голосов депутатов.",1]]],
   [["President","Президент"],[
    ["Const. 106","At least 35 years old, fluent in Uzbek, 10 years' residence before the election. Seven-year term, no more than two in a row.","Не моложе 35 лет, свободно владеет узбекским, проживает в стране не менее 10 лет перед выборами. Срок — семь лет, не более двух подряд.",1],
    ["Const. 112","If the President cannot act, the Chairperson of the Senate steps in and elections follow within three months.","Если Президент не может исполнять обязанности, их временно исполняет Председатель Сената, выборы — в течение трёх месяцев.",1]]],
   [["Cabinet of Ministers","Кабинет Министров"],[
    ["Const. 114–119","Executive power. The Prime Minister is approved by more than half of the deputies. No confidence: started by one-third, passed by two-thirds.","Исполнительная власть. Премьер-министра одобряют более половины депутатов. Вотум недоверия: инициирует одна треть, принимают две трети.",1]]],
   [["Local power and elections","Местная власть и выборы"],[
    ["Const. 120–127","Kengashes (councils) represent the people locally; hokims lead the executive. Both serve five-year terms. The mahalla is self-government, not a state body.","Кенгаши представляют население, хокимы возглавляют исполнительную власть. Срок — пять лет. Махалля — самоуправление, а не государственный орган.",1],
    ["Const. 128","Regular elections: the first Sunday of the last ten days of October.","Очередные выборы — первое воскресенье третьей декады октября.",1]]]],
  trap:["Deputies are elected directly by voters. Senators are elected by local council deputies, and nine are appointed.","Депутатов избирают напрямую граждане. Сенаторов — депутаты местных Кенгашей, а девять назначаются."],
  kase:[["Malika, 24, has lived in Tashkent all her life and wants to stand for the Legislative Chamber. Can she?","No. A candidate must be at least 25 on election day. Her residence is enough, her age is not."],["Малика, 24 года, всю жизнь живёт в Ташкенте и хочет баллотироваться в Законодательную палату. Может ли она?","Нет. Ко дню выборов кандидату должно быть не менее 25 лет. Срок проживания подходит, возраст — нет."]]
},
{ id:"civil", grade:[10,11], hours:6, uz:"Fuqarolik huquqi",
  t:["Civil law","Гражданское право"],
  d:["People, companies, property and contracts between equals.","Граждане, компании, собственность и договоры между равными."],
  s:[
   [["Starting points","Основные начала"],[
    ["Civil Code 1","Equality of the parties, inviolability of property, freedom of contract, no arbitrary interference in private affairs.","Равенство участников, неприкосновенность собственности, свобода договора, недопустимость произвольного вмешательства в частные дела.",1],
    ["Civil Code 4","As a rule, civil legislation has no retroactive force.","Гражданское законодательство, как правило, обратной силы не имеет.",1]]],
   [["Capacity by age","Дееспособность по возрасту"],[
    ["Civil Code 17","Legal capacity (to have rights) begins at birth and ends at death. It is equal for everyone.","Правоспособность возникает с рождением и прекращается смертью. Она равна для всех.",1],
    ["Civil Code 29","Under 14: parents act for the child. From 6 to 14 a child may make small everyday transactions.","До 14 лет сделки совершают родители. С 6 до 14 лет ребёнок может совершать мелкие бытовые сделки.",1],
    ["Civil Code 27","From 14 to 18: transactions need the written consent of parents or a guardian, except small everyday ones and some others.","С 14 до 18 лет — с письменного согласия родителей или попечителя, кроме мелких бытовых и некоторых других сделок.",1],
    ["Civil Code 28","Emancipation: from 16, a minor who works under a contract or runs a business can be declared fully capable.","Эмансипация: с 16 лет работающий по договору или занимающийся предпринимательством может быть объявлен полностью дееспособным.",1],
    ["Civil Code 22","Full capacity: 18, or earlier through a lawful marriage.","Полная дееспособность: с 18 лет или раньше при законном вступлении в брак.",1]]],
   [["Property","Собственность"],[
    ["Const. 66; Civil Code 164","An owner may possess, use and dispose of a thing.","Собственник вправе владеть, пользоваться и распоряжаться вещью.",1],
    ["Civil Code 25","A person answers for debts with all their property, except what the law protects from seizure.","Гражданин отвечает по долгам всем своим имуществом, кроме того, на которое нельзя обратить взыскание.",1]]],
   [["Transactions and contracts","Сделки и договоры"],[
    ["Civil Code 105–108","A transaction can be oral or written. Written form is simple or notarised.","Сделка бывает устной и письменной. Письменная форма — простая или нотариальная.",1],
    ["Civil Code 113–126","Invalid transactions are void (invalid by law) or voidable (invalid by a court). Typical grounds: mistake, fraud, threats, lack of capacity.","Недействительные сделки: ничтожные (в силу закона) и оспоримые (по решению суда). Основания: заблуждение, обман, угроза, недееспособность.",1],
    ["Civil Code 129–139","Someone else can act for you by representation, usually under a power of attorney.","За вас может действовать представитель, обычно по доверенности.",1],
    ["Civil Code 150","The general limitation period for going to court is three years.","Общий срок исковой давности — три года.",1]]],
   [["Business","Предпринимательство"],[
    ["Civil Code 24","A citizen may do business only after state registration as an individual entrepreneur.","Гражданин вправе заниматься предпринимательством после регистрации как индивидуальный предприниматель.",1],
    ["","A legal entity has separate property and its own liability, and can sue and be sued in its own name.","Юридическое лицо имеет обособленное имущество, само отвечает по обязательствам, может быть истцом и ответчиком.",1]]]],
  trap:["Legal capacity (правоспособность) starts at birth. Active capacity (дееспособность) grows with age. A baby can own a flat but cannot sell it.","Правоспособность есть с рождения, дееспособность растёт с возрастом. Младенец может владеть квартирой, но не продать её."],
  kase:[["Timur, 15, sells his laptop to a shop without telling his parents. Is the sale safe for the shop?","No. At 15 he needs written consent for a transaction that is not small and everyday. Without it a court can declare the sale invalid."],["Тимур, 15 лет, продал ноутбук магазину без ведома родителей. Надёжна ли сделка?","Нет. В 15 лет нужно письменное согласие родителей, если сделка не мелкая бытовая. Без согласия суд может признать продажу недействительной."]]
},
{ id:"family", grade:[8,10], hours:3, uz:"Oila huquqi",
  t:["Family law","Семейное право"],
  d:["Marriage, property of spouses, children and child support.","Брак, имущество супругов, дети и алименты."],
  s:[
   [["Entering a marriage","Вступление в брак"],[
    ["Const. 76","Marriage needs free consent and equality of the parties.","Брак основан на добровольном согласии и равноправии.",1],
    ["Family Code 15","The marriage age is 18 for both men and women. In exceptional cases, for good reasons, the hokim of the district or city may lower it by no more than one year.","Брачный возраст — 18 лет для мужчин и женщин. В исключительных случаях при уважительных причинах хоким района или города может снизить его не более чем на один год.",1],
    ["Family Code 13","Only a marriage registered at the civil registry office (FHDYo, ЗАГС) creates legal rights. A religious ceremony alone does not.","Права порождает только брак, зарегистрированный в органах ЗАГС. Религиозный обряд сам по себе правового значения не имеет.",1]]],
   [["Property of spouses","Имущество супругов"],[
    ["Family Code 23, 25","Property earned during marriage is joint. Property owned before marriage, received as a gift or inherited stays personal.","Нажитое в браке — общее. Добрачное, подаренное и унаследованное — личное.",1],
    ["Family Code 29–33","A marriage contract can change this regime. It must be in writing and notarised.","Брачный договор может изменить этот режим. Он заключается письменно и удостоверяется нотариально.",1]]],
   [["Children","Дети"],[
    ["Family Code 82, 96","Two ages to remember: at 10 the child must agree to the restoration of parental rights; at 14 the child may sue for support.","Два возраста: в 10 лет нужно согласие ребёнка на восстановление родительских прав, в 14 лет он сам может подать иск об алиментах.",1],
    ["Family Code 90","Parents do not own a minor child's property, and the child does not own the parents' property.","Родители не имеют права собственности на имущество ребёнка, а ребёнок — на имущество родителей.",1]]],
   [["Child support","Алименты"],[
    ["Family Code 99","One child: 1/4 of income. Two: 1/3. Three or more: 1/2. The court may change the share.","Один ребёнок — 1/4 дохода, двое — 1/3, трое и более — 1/2. Суд может изменить долю.",1],
    ["Family Code 99","At least 26.5% of the statutory minimum wage for each child.","Не менее 26,5% установленного законодательством минимального размера оплаты труда на каждого ребёнка.",1],
    ["Family Code 109","Adult children who can work must support parents who cannot work and need help.","Трудоспособные взрослые дети обязаны содержать нетрудоспособных нуждающихся родителей.",1]]]],
  trap:["A flat inherited by the wife during marriage is not joint property. The question is how it was acquired, not only when.","Квартира, унаследованная женой во время брака, не общая. Важно не только когда, но и как получено имущество."],
  kase:[["A father earns 6,000,000 so‘m a month and has two children living with their mother. What share does the Code set?","One-third: 2,000,000 so‘m in total. The court may raise or lower it for good reasons."],["Отец зарабатывает 6 000 000 сумов в месяц, двое детей живут с матерью. Какую долю устанавливает кодекс?","Одну треть: 2 000 000 сумов на двоих. Суд может увеличить или уменьшить долю при веских обстоятельствах."]]
},
{ id:"labour", grade:[10,11], hours:4, uz:"Mehnat huquqi",
  t:["Labour law","Трудовое право"],
  d:["The new Labour Code, in force since 30 April 2023: hiring, hours, rest, dismissal.","Новый Трудовой кодекс, действует с 30 апреля 2023 года: приём, время, отдых, увольнение."],
  s:[
   [["Getting hired","Приём на работу"],[
    ["Labour Code 118","Work is allowed from 16. From 15, light work outside study hours is possible with a parent's written consent.","Работать можно с 16 лет. С 15 лет — лёгкая работа в свободное от учёбы время с письменного согласия родителя.",1],
    ["Const. 42; Labour Code 392","It is prohibited to refuse, dismiss or pay less because of pregnancy or children.","Запрещено отказывать в приёме, увольнять или снижать оплату из-за беременности или наличия детей.",1],
    ["Labour Code 13","A contract or company rule may add rights for the worker but may not make things worse than the Code.","Договор или локальный акт может дать работнику больше прав, но не ухудшить положение по сравнению с кодексом.",1]]],
   [["Working time","Рабочее время"],[
    ["Labour Code 182","Normal time: no more than 40 hours a week.","Нормальная продолжительность — не более 40 часов в неделю.",1],
    ["Labour Code 185","Daily limit: 8 hours on a five-day week, 7 hours on a six-day week.","В день: 8 часов при пятидневке, 7 часов при шестидневке.",1],
    ["Labour Code 183","Workers under 18, people with group I or II disability and some others have reduced hours without a pay cut.","Работникам до 18 лет, лицам с инвалидностью I и II групп и некоторым другим время сокращают без уменьшения оплаты.",1],
    ["Labour Code 188","Night time runs from 22:00 to 06:00.","Ночное время — с 22:00 до 06:00.",1],
    ["Labour Code 189, 190","Overtime needs the worker's written consent and may not exceed 4 hours over two days in a row.","Сверхурочная работа — с письменного согласия, не более 4 часов в течение двух дней подряд.",1]]],
   [["Rest","Время отдыха"],[
    ["Labour Code 204","A meal break of 30 minutes to 2 hours. It is not working time.","Перерыв для отдыха и питания — от 30 минут до 2 часов, в рабочее время не входит.",1],
    ["Labour Code 206, 207","At least 12 hours between shifts. Two days off on a five-day week, one on a six-day week.","Между сменами — не менее 12 часов. При пятидневке два выходных, при шестидневке один.",1],
    ["Labour Code 217, 418","Minimum annual leave is 21 calendar days; workers under 18 get an extended leave.","Минимальный ежегодный отпуск — 21 календарный день; работникам до 18 лет полагается удлинённый отпуск.",1]]],
   [["Ending the contract","Прекращение договора"],[
    ["Labour Code 160","A worker may leave by giving written notice, 14 calendar days in advance; for some workers the period is different.","Работник вправе уволиться, письменно предупредив работодателя, за 14 календарных дней; для некоторых категорий срок другой.",1],
    ["","An employer needs a ground listed in the Code. “We no longer like you” is not one.","Работодателю нужно основание, прямо указанное в кодексе. «Вы нам не нравитесь» — не основание.",1]]]],
  trap:["Many printed books still use the 1995 Labour Code. It lost force when the 2022 Code took effect on 30 April 2023, so old article numbers are wrong.","Во многих книгах ещё кодекс 1995 года. Он утратил силу с введением кодекса 2022 года 30 апреля 2023 года, поэтому старые номера статей неверны."],
  kase:[["A café asks Dilnoza to work three extra hours on Monday and three more on Tuesday. She agrees in writing. Is this lawful?","No. Six hours over two days in a row is more than the four allowed, even with consent."],["Кафе просит Дильнозу отработать сверхурочно три часа в понедельник и три во вторник. Она согласна письменно. Законно ли это?","Нет. Шесть часов за два дня подряд превышают допустимые четыре даже при согласии."]]
},
{ id:"admin", grade:[8,11], hours:3, uz:"Ma’muriy huquq",
  t:["Administrative law","Административное право"],
  d:["Less serious offences: fines, points on a licence and how to appeal.","Менее опасные правонарушения: штрафы, баллы водителей и обжалование."],
  s:[
   [["What it is","Что это такое"],[
    ["Admin. Liability Code 10","An administrative offence is an unlawful, guilty act or omission for which the Code sets administrative liability.","Административное правонарушение — противоправное виновное действие или бездействие, за которое кодекс устанавливает ответственность.",1],
    ["Admin. Liability Code 11, 12","It can be committed on purpose or through negligence.","Оно может быть совершено умышленно или по неосторожности.",1]]],
   [["Who answers","Кто отвечает"],[
    ["Admin. Liability Code 13","The general age is 16 at the time of the offence.","Общий возраст ответственности — 16 лет к моменту правонарушения.",1],
    ["Admin. Liability Code 14","People of 16 to 18 are normally dealt with under the rules on commissions for minors; for listed offences they answer on general grounds.","К лицам 16–18 лет, как правило, применяют меры по положению о комиссиях по делам несовершеннолетних; за перечисленные нарушения они отвечают на общих основаниях.",1],
    ["Admin. Liability Code 9","The law in force at the time and place of the offence applies.","Применяется закон, действующий во время и по месту совершения.",1]]],
   [["Penalties","Взыскания"],[
    ["Admin. Liability Code 23","They are a warning, a fine, paid seizure of the item, confiscation, loss of a special right (such as a driving licence), paid community work, administrative arrest and expulsion of foreigners.","Это предупреждение, штраф, возмездное изъятие предмета, конфискация, лишение специального права (например, водительского), оплачиваемые общественные работы, административный арест и выдворение иностранцев.",1],
    ["Admin. Liability Code 29","Administrative arrest lasts from 3 to 15 days. It is not used for minors, pregnant women, women with a child under 3, people with group I or II disability and those raising a child under 14 alone.","Административный арест — от 3 до 15 суток. Его не применяют к несовершеннолетним, беременным, женщинам с ребёнком до 3 лет, лицам с инвалидностью I и II групп и тем, кто один воспитывает ребёнка до 14 лет.",1],
    ["Admin. Liability Code 34-1","Drivers: more than 12 penalty points in a year means losing the licence for at least six months, decided by a court.","Водители: более 12 штрафных баллов за год — лишение прав не менее чем на шесть месяцев по решению суда.",1]]],
   [["Defending yourself","Защита своих прав"],[
    ["Const. 55","Any decision by an official can be appealed to a court.","Решение должностного лица можно обжаловать в суд.",1],
    ["","Read the record before signing, write your objections in it and ask for a copy.","Прочитайте протокол до подписи, впишите возражения и попросите копию.",1]]]],
  trap:["A fine can be an administrative penalty or a criminal one. Look at which code the article belongs to: only a crime creates a criminal record.","Штраф бывает и административным, и уголовным. Смотрите, из какого кодекса статья: судимость даёт только преступление."],
  kase:[["A driver collects 13 penalty points in one year. What follows?","More than 12 points in a year, so a court takes away the licence for no less than six months."],["Водитель набрал 13 штрафных баллов за год. Что будет?","Больше 12 баллов за год — суд лишает его прав на срок не менее шести месяцев."]]
},
{ id:"criminal", grade:[8,11], hours:6, uz:"Jinoyat huquqi",
  t:["Criminal law","Уголовное право"],
  d:["What a crime is, how grave it is, who answers for it and when an act is not a crime.","Что такое преступление, насколько оно тяжкое, кто отвечает и когда деяние не преступление."],
  s:[
   [["Principles","Принципы"],[
    ["Criminal Code 4–10","Legality, equality before the law, democratism, humanism, justice, liability for guilt, inevitability of liability.","Законность, равенство перед законом, демократизм, гуманизм, справедливость, виновная ответственность, неотвратимость ответственности.",1]]],
   [["What a crime is","Понятие преступления"],[
    ["Criminal Code 14","A guilty, socially dangerous act or omission that the Code prohibits under threat of punishment.","Виновное общественно опасное деяние (действие или бездействие), запрещённое кодексом под угрозой наказания.",1],
    ["Criminal Code 15","Not of great danger: intentional up to 3 years, negligent up to 5. Less grave: intentional over 3 to 5, negligent over 5.","Не представляющие большой общественной опасности: умышленные до 3 лет, неосторожные до 5. Менее тяжкие: умышленные свыше 3 до 5, неосторожные свыше 5.",1],
    ["Criminal Code 15","Grave: intentional over 5 to 10 years. Especially grave: over 10 years or life imprisonment.","Тяжкие: умышленные свыше 5 до 10 лет. Особо тяжкие: свыше 10 лет или пожизненное лишение свободы.",1]]],
   [["Who answers","Кто отвечает"],[
    ["Criminal Code 17","The general age is 16. For listed crimes such as theft, robbery, hooliganism, murder it starts at 14; for some others only at 18.","Общий возраст — 16 лет. За перечисленные преступления (кража, разбой, хулиганство, убийство и др.) — с 14, за некоторые — только с 18.",1],
    ["Criminal Code 18","A person who, because of a mental disorder, could not understand or control the act is not criminally liable.","Лицо, которое из-за психического расстройства не понимало значения действий или не могло ими руководить, ответственности не несёт.",1],
    ["Criminal Code 19","Being drunk or drugged does not free anyone from liability.","Состояние опьянения от ответственности не освобождает.",1]]],
   [["Fault, stages, accomplices","Вина, стадии, соучастие"],[
    ["Criminal Code 21, 22","Intent is direct or indirect. Negligence is over-confidence or carelessness.","Умысел прямой или косвенный. Неосторожность — самонадеянность или небрежность.",1],
    ["Criminal Code 25, 26","Preparation → attempt → completed crime. Someone who voluntarily stops is not liable, unless what was done is already another crime.","Приготовление → покушение → оконченное преступление. Добровольно отказавшийся не отвечает, если в содеянном нет другого преступления.",1],
    ["Criminal Code 28","Roles: perpetrator, organiser, instigator, accomplice.","Роли: исполнитель, организатор, подстрекатель, пособник.",1]]],
   [["When an act is not a crime","Когда деяние не преступление"],[
    ["Criminal Code 36–41-1","Minor significance, necessary defence, extreme necessity, harm when detaining an offender, following an order, justified professional or business risk, coercion or threat.","Малозначительность, необходимая оборона, крайняя необходимость, причинение вреда при задержании, исполнение приказа, оправданный риск, принуждение или угроза.",1]]],
   [["Punishment","Наказание"],[
    ["Criminal Code 43","Main penalties include a fine, loss of a certain right, community service, corrective labour, restriction of liberty, imprisonment and life imprisonment.","Основные наказания: штраф, лишение определённого права, обязательные общественные работы, исправительные работы, ограничение свободы, лишение свободы, пожизненное лишение свободы.",1],
    ["Const. 25","The death penalty is prohibited.","Смертная казнь запрещена.",1],
    ["Criminal Code 51","Life imprisonment is not applied to women, to people who were under 18 at the time of the crime, or to men over 60.","Пожизненное лишение свободы не назначают женщинам, совершившим преступление до 18 лет и мужчинам старше 60 лет.",1]]]],
  trap:["Necessary defence is against an attacker. Extreme necessity harms a third party's interest to avoid a bigger harm. Exams love to swap them.","Необходимая оборона направлена против нападающего. При крайней необходимости вред причиняют чужим интересам, чтобы избежать большего. На экзаменах их любят путать."],
  kase:[["A hiker breaks into an empty cabin during a snowstorm to avoid freezing. Crime?","No, if the danger could not be avoided otherwise and the harm caused was smaller than the harm avoided. This is extreme necessity, Article 38."],["Турист в метель взламывает пустой дом, чтобы не замёрзнуть. Преступление?","Нет, если опасность нельзя было устранить иначе и вред меньше предотвращённого. Это крайняя необходимость, статья 38."]]
},
{ id:"courts", grade:[9,11], hours:4, uz:"Sud, advokatura va prokuratura",
  t:["Courts, the Bar and prosecutors","Суд, адвокатура, прокуратура"],
  d:["Who judges, who defends, who supervises, and how a case moves.","Кто судит, кто защищает, кто надзирает и как движется дело."],
  s:[
   [["The court system","Судебная система"],[
    ["Const. 130, 131","Only courts administer justice. Extraordinary courts are not allowed.","Правосудие осуществляет только суд. Чрезвычайные суды не допускаются.",1],
    ["Const. 132, 133","The Constitutional Court checks laws against the Constitution. Judges serve ten years, once. Its decisions are final.","Конституционный суд проверяет законы на соответствие Конституции. Судьи — на десять лет, один раз. Решения окончательны.",1],
    ["Const. 134","The Supreme Court is the top court for civil, criminal, economic and administrative cases.","Верховный суд — высшая инстанция по гражданским, уголовным, экономическим и административным делам.",1]]],
   [["Guarantees of a fair trial","Гарантии справедливого суда"],[
    ["Const. 136","Judges are independent and immune. They cannot belong to a party.","Судьи независимы и неприкосновенны. Они не могут состоять в партиях.",1],
    ["Const. 137, 139","Hearings are open. If you do not know the language of the case, you get an interpreter.","Заседания открытые. Не знающим языка обеспечивают переводчика.",1],
    ["Const. 138","A court act binds everyone.","Судебный акт обязателен для всех.",1]]],
   [["The Bar and the prosecutor","Адвокат и прокурор"],[
    ["Const. 141, 142","Lawyers (advocates) give qualified legal help on the principles of legality, independence and self-government.","Адвокаты оказывают квалифицированную юридическую помощь на принципах законности, независимости, самоуправления.",1],
    ["Const. 143–145","The Prosecutor General and prosecutors supervise the exact and uniform execution of laws. Term: five years.","Генеральный прокурор и прокуроры надзирают за точным и единообразным исполнением законов. Срок — пять лет.",1]]],
   [["Which procedure applies","Какой процесс применяется"],[
    ["","Civil: a dispute between citizens. Economic: a dispute between businesses. Administrative: a person against a state body. Criminal: the state against an accused person.","Гражданский: спор граждан. Экономический: спор предпринимателей. Административный: человек против госоргана. Уголовный: государство против обвиняемого.",1],
    ["","In a civil case each side proves what it claims. In a criminal case the accused does not have to prove innocence.","В гражданском деле каждый доказывает свои доводы. В уголовном обвиняемый не обязан доказывать невиновность.",1]]]],
  trap:["The Constitutional Court does not retry your case. It answers whether a law or act fits the Constitution.","Конституционный суд не пересматривает ваше дело. Он решает, соответствует ли акт Конституции."],
  kase:[["A company wants to cancel a fine imposed by a state inspection. Which kind of case is it?","A public-law dispute with a state body, so think of administrative court procedure first and check the exact rules on jurisdiction."],["Компания хочет отменить решение государственной инспекции. Какое это дело?","Публично-правовой спор с госорганом: сначала проверьте административное судопроизводство и правила подсудности."]]
},
{ id:"international", grade:[10,11], hours:3, uz:"Xalqaro huquq",
  t:["International law","Международное право"],
  d:["The UN, human rights treaties and how they work inside Uzbekistan.","ООН, договоры о правах человека и их действие в Узбекистане."],
  s:[
   [["Subjects and sources","Субъекты и источники"],[
    ["","Main subjects: states and international organisations. Main sources: treaties, custom and general principles of law.","Основные субъекты: государства и международные организации. Основные источники: договоры, обычаи и общие принципы права.",1],
    ["Const. 17, 18","Uzbekistan is a full subject. Its policy rests on sovereign equality, non-use of force and non-interference.","Узбекистан — полноправный субъект. Его политика основана на суверенном равенстве, неприменении силы, невмешательстве.",1]]],
   [["The United Nations","Организация Объединённых Наций"],[
    ["UN Charter","Signed on 26 June 1945, in force since 24 October 1945. Uzbekistan joined on 2 March 1992.","Подписан 26 июня 1945 г., в силе с 24 октября 1945 г. Узбекистан вступил 2 марта 1992 г.",1],
    ["UN Charter","Six main organs: General Assembly, Security Council, Economic and Social Council, Trusteeship Council, International Court of Justice, Secretariat.","Шесть главных органов: Генеральная Ассамблея, Совет Безопасности, Экономический и Социальный Совет, Совет по Опеке, Международный Суд, Секретариат.",0],
    ["UN Charter","The Security Council has 15 members, five of them permanent with a veto.","В Совете Безопасности 15 членов, пять постоянных имеют право вето.",0]]],
   [["Human rights documents","Документы о правах человека"],[
    ["10 December 1948","Universal Declaration of Human Rights. It is a declaration, not a treaty.","Всеобщая декларация прав человека. Это декларация, а не договор.",0],
    ["16 December 1966","Two covenants: civil and political rights; economic, social and cultural rights.","Два пакта: о гражданских и политических правах; об экономических, социальных и культурных правах.",0],
    ["20 November 1989","Convention on the Rights of the Child. A child is a person under 18.","Конвенция о правах ребёнка. Ребёнок — человек до 18 лет.",0]]],
   [["Inside Uzbekistan","Действие в Узбекистане"],[
    ["Const. 19","Rights are guaranteed under generally recognised norms of international law and the Constitution.","Права гарантируются по общепризнанным нормам международного права и Конституции.",1],
    ["Const. 93, 109","The President negotiates and signs treaties; the Oliy Majlis ratifies them.","Президент ведёт переговоры и подписывает договоры; Олий Мажлис их ратифицирует.",1]]]],
  trap:["Public international law is between states. Private international law decides which country's law governs, for example, a marriage of two citizens of different states.","Международное публичное право — отношения государств. Международное частное право решает, чьё право применить, например, к браку граждан разных стран."],
  kase:[["A treaty of Uzbekistan and the Civil Code give different deadlines. Which applies?","The treaty. Article 7 of the Civil Code gives priority to the rules of an international treaty."],["Договор Узбекистана и Гражданский кодекс дают разные сроки. Что применять?","Договор. Статья 7 Гражданского кодекса отдаёт приоритет правилам международного договора."]]
},
{ id:"environment", grade:[10,11], hours:2, uz:"Ekologiya huquqi",
  t:["Environmental law","Экологическое право"],
  d:["Nature as national wealth, the Aral Sea and liability for harm.","Природа как национальное богатство, Арал и ответственность за вред."],
  s:[
   [["Constitutional base","Конституционная основа"],[
    ["Const. 49","Everyone has the right to a favourable environment and reliable information about its state.","Каждый имеет право на благоприятную окружающую среду и достоверную информацию о её состоянии.",1],
    ["Const. 62","Citizens must treat nature with care.","Граждане обязаны бережно относиться к природе.",1],
    ["Const. 68","Land, subsoil, water, plants and animals are national wealth under state protection.","Земля, недра, вода, растительный и животный мир — общенациональное богатство под охраной государства.",1],
    ["Const. 49","The state takes measures to protect and restore the environment of the Aral Sea region.","Государство принимает меры по охране и восстановлению экологии Приаралья.",1]]],
   [["Legislation","Законодательство"],[
    ["9 December 1992","The basic Law “On Nature Protection”.","Базовый Закон «Об охране природы».",0],
    ["30 July 2025","The Water Code was approved by law ZRU-1076.","Законом № ЗРУ-1076 утверждён Водный кодекс.",1],
    ["30 April 1998","The Land Code. Private ownership of land is possible under conditions set by law.","Земельный кодекс. Частная собственность на землю возможна на условиях, установленных законом.",1]]],
   [["Liability","Ответственность"],[
    ["","Environmental harm can lead to administrative or criminal liability, and the harm must also be compensated under civil law.","За экологический вред возможна административная или уголовная ответственность, а сам вред возмещается по гражданскому праву.",1],
    ["Const. 66","An owner's use of property must not harm the environment.","Использование имущества собственником не должно вредить окружающей среде.",1]]]],
  trap:["Paying a fine does not cancel the duty to compensate the damage. They are two different kinds of liability.","Уплата штрафа не отменяет обязанности возместить вред. Это два разных вида ответственности."],
  kase:[["A plant pollutes a canal, pays a fine and says the matter is closed. Is it?","No. The fine is a public penalty. The owner still has to compensate the harm, and people may demand information under Article 49."],["Завод загрязнил канал, заплатил штраф и считает вопрос закрытым. Так ли это?","Нет. Штраф — публичное наказание. Вред всё равно нужно возместить, а жители вправе требовать информацию по статье 49."]]
}
];
