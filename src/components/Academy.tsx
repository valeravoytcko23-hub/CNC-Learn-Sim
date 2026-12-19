import { useMemo, useState } from 'react'
import './Academy.css'

type Lesson = { id:string; title:string; text:string[]; question:string; options:string[]; correct:number; why:string }
const courseCatalog:{icon:string;title:string;subtitle:string;lessons:Lesson[]}[] = [
{icon:'🏭',title:'Введение в ЧПУ',subtitle:'Устройство станков и основы профессии',lessons:[
{id:'intro-1',title:'Что такое ЧПУ',text:['ЧПУ — числовое программное управление. Контроллер читает управляющую программу и преобразует команды в перемещения осей и другие действия станка.','Оператор подготавливает процесс, проверяет программу и контролирует выполнение операций.'],question:'Что означает сокращение ЧПУ?',options:['Числовое программное управление','Центральный привод устройства','Частотная подача узла'],correct:0,why:'ЧПУ расшифровывается как числовое программное управление.'},
{id:'intro-2',title:'Основные узлы станка',text:['У типового станка есть станина, рабочие узлы, система управления, приводы и ограждения.','Конструкция зависит от модели. Для реальной работы изучают руководство и правила предприятия.'],question:'Для чего нужна система управления?',options:['Для хранения стружки','Для обработки команд и управления станком','Для охлаждения помещения'],correct:1,why:'Система управления интерпретирует программу и управляет узлами станка.'}]},
{icon:'⚙️',title:'Токарная обработка',subtitle:'Станок, резцы, заготовки и операции',lessons:[
{id:'turn-1',title:'Оси токарного станка',text:['В распространённой токарной системе X связан с поперечным перемещением инструмента, а Z — с перемещением вдоль оси шпинделя.','Направления и способ задания X зависят от системы управления и настроек станка.'],question:'Какие оси обычно используют в базовой токарной системе?',options:['X и Z','X и Y','Только Y'],correct:0,why:'Для базовой токарной кинематики обычно используют X и Z.'},
{id:'turn-2',title:'Назначение резца',text:['Режущий инструмент снимает материал с заготовки. Геометрию инструмента и пластину подбирают под материал и операцию.','В тренажёре инструмент показан условно: физика резания не рассчитывается.'],question:'Какова основная функция токарного резца?',options:['Измерять температуру','Снимать материал с заготовки','Фиксировать дверцу'],correct:1,why:'Резец выполняет резание и формирует поверхность детали.'}]},
{icon:'📐',title:'Чертежи и измерения',subtitle:'Размеры, допуски и измерительный инструмент',lessons:[
{id:'draw-1',title:'Размер и допуск',text:['Номинальный размер — заданное на чертеже значение. Допуск определяет допустимый диапазон отклонения размера.','Допуски помогают обеспечить точность и собираемость деталей.'],question:'Что задаёт допуск?',options:['Допустимый диапазон отклонения размера','Цвет детали','Скорость шпинделя'],correct:0,why:'Допуск ограничивает допустимое отклонение действительного размера.'},
{id:'draw-2',title:'Измерительный инструмент',text:['Штангенциркуль применяют для измерения наружных и внутренних размеров и глубины в пределах его конструкции.','Микрометр используют для более точных измерений в заданном диапазоне.'],question:'Какой инструмент обычно применяют для точного измерения небольших размеров?',options:['Микрометр','Молоток','Разметочный угольник'],correct:0,why:'Микрометр предназначен для точных измерений в заданном диапазоне.'}]},
{icon:'💻',title:'G-код и M-код',subtitle:'Основы программирования станков',lessons:[
{id:'gcode-1',title:'Подготовительные команды',text:['G-коды задают режимы и виды движения. В распространённом наборе G00 — быстрое позиционирование, G01 — линейное движение с подачей.','Значение и доступность команд зависят от системы ЧПУ. Примеры симулятора ограничены учебным набором.'],question:'Что обозначает G01 в учебном парсере?',options:['Линейное движение с подачей','Завершение программы','Выбор инструмента'],correct:0,why:'В поддерживаемом учебном наборе G01 — линейное движение.'},
{id:'gcode-2',title:'Абсолютные и относительные координаты',text:['G90 обычно включает абсолютное задание координат относительно выбранного нуля.','G91 обычно включает приращения от текущего положения. Важно понимать активный режим.'],question:'Что обычно включает G90?',options:['Относительные координаты','Абсолютные координаты','Останов подачи'],correct:1,why:'G90 задаёт абсолютный режим координат в распространённых системах.'}]},
{icon:'🔩',title:'Фрезерная обработка',subtitle:'Оси, инструменты и фрезерные операции',lessons:[
{id:'mill-1',title:'Оси фрезерного станка',text:['В базовой трёхосевой системе X и Y задают перемещения в плоскости стола, а Z — вертикальное перемещение.','Расположение осей и направления знаков проверяют по документации конкретного станка.'],question:'Сколько линейных осей в базовой трёхосевой системе?',options:['Две','Три','Пять'],correct:1,why:'Базовая трёхосевая система использует X, Y и Z.'},
{id:'mill-2',title:'Фреза и заготовка',text:['Фреза — многолезвийный режущий инструмент. В зависимости от типа оборудования вращается инструмент или заготовка.','Выбор инструмента, крепления и режимов выполняют по технологической документации и под контролем специалиста.'],question:'Что характерно для фрезы?',options:['Несколько режущих зубьев','Измерительная шкала','Резьба как основная функция'],correct:0,why:'Фреза обычно имеет несколько режущих зубьев.'}]},
{icon:'🧠',title:'Технология обработки',subtitle:'Материалы и технологические процессы',lessons:[
{id:'tech-1',title:'Материалы заготовок',text:['Материал влияет на выбор инструмента, режимов обработки, охлаждения и последовательности операций.','Свойства материала определяют по маркировке и технической документации, а не только по внешнему виду.'],question:'Почему важно знать материал заготовки?',options:['Он влияет на выбор инструмента и технологии','Только для цвета интерфейса','Это не имеет значения'],correct:0,why:'Материал влияет на технологию и требования к обработке.'},
{id:'tech-2',title:'Технологический процесс',text:['Технологический процесс описывает последовательность операций, оборудование, оснастку, инструмент и контроль качества.','Перед реальной работой процесс утверждают ответственные специалисты по правилам предприятия.'],question:'Что описывает технологический процесс?',options:['Только название детали','Последовательность операций и средства их выполнения','Только внешний вид станка'],correct:1,why:'Технологический процесс определяет порядок и средства изготовления детали.'}]},
{icon:'🦺',title:'Безопасность и рабочее место',subtitle:'Риски, ограждения, порядок и ответственность',lessons:[
{id:'safe-1',title:'Безопасность — часть профессии',text:['Оператор-наладчик отвечает не только за размер детали, но и за безопасную организацию процесса. Ограждения, блокировки, аварийные устройства и инструкции — обязательная часть системы безопасности.','Нельзя обходить защиту, вмешиваться в движущиеся узлы или выполнять незнакомые действия без допуска. Любые реальные операции — только по правилам учебной мастерской и под контролем преподавателя.'],question:'Что делать, если защитное устройство или блокировка работает неправильно?',options:['Продолжить на малой скорости','Не начинать работу и сообщить ответственному преподавателю','Самостоятельно отключить защиту'],correct:1,why:'Неисправная защита — основание остановить подготовку и сообщить ответственному. Обходить блокировки нельзя.'},
{id:'safe-2',title:'Порядок перед началом задания',text:['До практической работы изучают задание, чертёж, технологическую документацию, требования безопасности и состояние рабочего места.','Если обозначения, инструмент или требования непонятны — сначала уточняют их у преподавателя. Не заменяй неизвестные данные догадками.'],question:'Что важнее всего, если в задании есть непонятное требование?',options:['Угадать по похожему примеру','Уточнить у преподавателя и сверить документацию','Пропустить этот пункт'],correct:1,why:'Неясные требования нужно уточнять до начала реальной работы.'}]},
{icon:'🗜️',title:'Заготовки и оснастка',subtitle:'Патроны, центры, тиски и назначение крепления',lessons:[
{id:'fixture-1',title:'Зачем нужна оснастка',text:['Оснастка удерживает заготовку или инструмент в заданном положении. От правильного выбора и состояния крепления зависят точность, повторяемость и безопасность.','Тип оснастки выбирают по форме детали, операции, станку и технологической документации. Внешне похожие крепления не обязательно взаимозаменяемы.'],question:'Для чего предназначена оснастка?',options:['Для удержания и позиционирования заготовки или инструмента','Для изменения цвета детали','Для хранения управляющей программы'],correct:0,why:'Оснастка обеспечивает нужное положение и удержание объекта обработки.'},
{id:'fixture-2',title:'Базирование и закрепление',text:['Базирование определяет положение детали относительно выбранной системы координат. Закрепление удерживает её в этом положении.','Ошибки базирования могут привести к смещению размеров и нарушению взаимного расположения поверхностей. Конкретную схему определяют по чертежу и техпроцессу.'],question:'Чем базирование отличается от закрепления?',options:['Это одно и то же','Базирование задаёт положение, закрепление удерживает его','Закрепление задаёт размер на чертеже'],correct:1,why:'Базирование задаёт положение детали, а закрепление удерживает это положение.'}]},
{icon:'🎛️',title:'Оператор-наладчик ЧПУ',subtitle:'Роль специалиста, документация и логика подготовки',lessons:[
{id:'setup-1',title:'Что проверяет наладчик',text:['Наладчик сопоставляет чертёж, технологический процесс, инструмент, оснастку и данные программы. Он проверяет, что все элементы относятся к одному заданию и версии документации.','Нули, коррекции и привязки — связанные, но разные понятия. Их назначение изучают по руководству конкретной системы ЧПУ и на учебном стенде под контролем преподавателя.'],question:'Почему нельзя брать коррекции из чужого задания?',options:['Они могут не соответствовать станку, инструменту и установке','Коррекции всегда одинаковые','Они нужны только для оформления'],correct:0,why:'Коррекции зависят от конкретной конфигурации и не должны переноситься вслепую.'},
{id:'setup-2',title:'Проверка управляющей программы',text:['Перед применением программы проверяют её соответствие чертежу, версии техпроцесса, системе ЧПУ и установленной оснастке. Симуляция помогает заметить часть логических ошибок, но не доказывает безопасность реальной обработки.','В учебном приложении можно изучать структуру блоков, координаты и модальные состояния. Оно не выполняет проверку реального станка или столкновений.'],question:'Что доказывает успешное прохождение учебной симуляции?',options:['Что программа гарантированно безопасна на любом станке','Только то, что поддерживаемая учебная модель смогла разобрать и показать команды','Что можно пропустить проверку преподавателя'],correct:1,why:'Симулятор проверяет только собственную ограниченную модель. Реальную программу проверяют по правилам мастерской.'}]},
{icon:'📏',title:'Контроль качества',subtitle:'Измерения, допуски, дефекты и анализ причин',lessons:[
{id:'quality-1',title:'Контроль размера',text:['Измеренный размер сравнивают с номиналом и предельными отклонениями на чертеже. Важно учитывать диапазон измерения, состояние и пригодность измерительного инструмента.','Одно измерение не всегда описывает всю деталь: метод и точки контроля задаются чертежом и планом контроля.'],question:'С чем сравнивают измеренный размер?',options:['С номиналом и допустимыми отклонениями на чертеже','С размером похожей детали на глаз','Только с показанием предыдущей смены'],correct:0,why:'Результат контроля оценивают по требованиям чертежа и документации.'},
{id:'quality-2',title:'Если размер вне допуска',text:['Если результат измерения не соответствует требованиям, деталь не считают годной автоматически. Результат фиксируют и сообщают ответственному специалисту по правилам мастерской.','Причину ищут системно: проверяют достоверность измерения, соответствие документации и состояние процесса. Не исправляй параметры станка наугад.'],question:'Как правильно поступить при результате вне допуска?',options:['Скрыть результат и продолжить','Зафиксировать отклонение и сообщить ответственному','Самостоятельно изменить все коррекции'],correct:1,why:'Отклонение нужно зафиксировать и передать ответственному для контролируемого разбора.'}]}
]
const courses = [courseCatalog[8],courseCatalog[1],courseCatalog[0],courseCatalog[2],courseCatalog[3],courseCatalog[4],courseCatalog[5],courseCatalog[6],courseCatalog[7],courseCatalog[9]]
export const ACADEMY_TOTAL_LESSONS = courses.reduce((n,c)=>n+c.lessons.length,0)
function LessonMotion({courseIndex}:{courseIndex:number}) {
 const [active,setActive]=useState(0)
 const scenes = courseIndex===0
  ? [
    {label:'Документы',title:'Изучение задания',detail:'Виртуальная карточка показывает, какую информацию специалист изучает до начала учебного сценария.',kind:'docs'},
    {label:'Система ЧПУ',title:'Знакомство с управлением',detail:'Разберись, где на условной панели находятся экран, область статуса и информационные разделы.',kind:'control'},
    {label:'Модель',title:'Виртуальная проверка',detail:'Изучи условную 3D-модель и взаимное расположение её основных узлов.',kind:'model'},
    {label:'Контроль',title:'Оценка результата',detail:'Сопоставь итог учебной симуляции с исходным заданием и отметь обнаруженные несоответствия.',kind:'check'}
   ]
  : courseIndex===1
   ? [
    {label:'Узлы',title:'Устройство станка',detail:'Рассмотри основные группы компонентов на условной схеме.',kind:'model'},
    {label:'Оси',title:'Координатная идея',detail:'Познакомься с условными направлениями осей на учебной иллюстрации.',kind:'axis'},
    {label:'Инструмент',title:'Группы инструмента',detail:'Сравни назначение элементов на безопасной справочной схеме.',kind:'tool'},
    {label:'Итог',title:'Проверка понимания',detail:'Закрепи терминологию и взаимосвязи компонентов.',kind:'check'}
   ]
   : [
    {label:'Понятие',title:'Главная идея темы',detail:'Выдели ключевое понятие и его назначение.',kind:'docs'},
    {label:'Схема',title:'Визуальная модель',detail:'Рассмотри условные элементы и их взаимосвязи.',kind:'model'},
    {label:'Проверка',title:'Разбор примера',detail:'Проверь, как изученное понятие применяется в учебной ситуации.',kind:'control'},
    {label:'Вывод',title:'Закрепление',detail:'Сформулируй главное и переходи к контрольному вопросу.',kind:'check'}
   ]
 const scene=scenes[active]
 return <section className="lesson-motion" aria-label="Интерактивная учебная сцена">
  <div className="lesson-motion-top"><span className="eyebrow">ИНТЕРАКТИВНАЯ СЦЕНА</span><span className="motion-live"><i/>УЧЕБНЫЙ РЕЖИМ</span></div>
  <div className={`motion-visual motion-${scene.kind}`} aria-hidden="true">
   <div className="motion-visual-grid"/>
   {scene.kind==='docs'&&<div className="motion-document"><span/><span/><span/><b>ТЕХНИЧЕСКОЕ ЗАДАНИЕ</b><i/></div>}
   {scene.kind==='control'&&<div className="motion-panel"><div className="motion-panel-screen"><i/><i/><i/></div><div className="motion-panel-keys"><i/><i/><i/><i/><i/><i/></div><span className="motion-panel-light"/></div>}
   {scene.kind==='model'&&<div className="motion-machine"><div className="motion-machine-top"/><div className="motion-machine-window"><i/><b/></div><div className="motion-machine-base"/><span className="motion-machine-glow"/></div>}
   {scene.kind==='axis'&&<div className="motion-axis"><i className="axis-x">X</i><i className="axis-z">Z</i><b/></div>}
   {scene.kind==='tool'&&<div className="motion-tool"><i/><b/><span/></div>}
   {scene.kind==='check'&&<div className="motion-check"><i>✓</i><b>ПРОВЕРЕНО</b><span>Учебная модель</span></div>}
   <span className="motion-visual-caption">CNC LEARN SIM · CONCEPT VIEW</span>
  </div>
  <div className="motion-stage-copy"><span className="eyebrow">ЭТАП {String(active+1).padStart(2,'0')} / 04</span><strong>{scene.title}</strong><p>{scene.detail}</p></div>
  <div className="motion-track">{scenes.map((item,i)=><button type="button" className={`motion-step ${active===i?'active':''} ${i<active?'passed':''}`} key={item.label} onClick={()=>setActive(i)} aria-pressed={active===i}><span className="motion-node">{i<active?'✓':String(i+1).padStart(2,'0')}</span><strong>{item.label}</strong></button>)}</div>
 </section>
}
export default function Academy({completed,onComplete,onOpenTrainer}:{completed:string[];onComplete:(id:string)=>void;onOpenTrainer:(machine:'lathe'|'mill')=>void}) {
 const [courseIndex,setCourseIndex]=useState<number|null>(null)
 const [lessonIndex,setLessonIndex]=useState(0)
 const [answer,setAnswer]=useState<number|null>(null)
 const [checked,setChecked]=useState(false)
 const done=useMemo(()=>new Set(completed),[completed])
 const course=courseIndex===null?null:courses[courseIndex]
 const lesson=course?.lessons[lessonIndex]
 const resetAnswer=()=>{setAnswer(null);setChecked(false)}
 if(course&&lesson) return <div className="academy-view">
  <button className="academy-back" onClick={()=>{setCourseIndex(null);resetAnswer()}}>← Все курсы</button>
  <div className="academy-lesson-head"><span className="eyebrow">МОДУЛЬ {String(courseIndex!+1).padStart(2,'0')} · УРОК {lessonIndex+1}</span><h2>{lesson.title}</h2><p>{course.title}</p></div>
  <LessonMotion courseIndex={courseIndex!}/><div className="academy-lesson-copy">{lesson.text.map((p,i)=><p key={i}>{p}</p>)}</div>
  <div className="academy-quiz"><span className="eyebrow">ПРОВЕРЬ СЕБЯ</span><h3>{lesson.question}</h3>
   <div className="academy-answers">{lesson.options.map((option,i)=><button key={option} disabled={checked} className={`academy-answer ${answer===i?'selected':''} ${checked&&i===lesson.correct?'correct':''} ${checked&&answer===i&&answer!==lesson.correct?'wrong':''}`} onClick={()=>setAnswer(i)}><b>{String.fromCharCode(65+i)}</b>{option}</button>)}</div>
   {checked&&<div className={`academy-feedback ${answer===lesson.correct?'success':'retry'}`}><strong>{answer===lesson.correct?'Верно!':'Попробуй ещё раз'}</strong><p>{lesson.why}</p></div>}
   <div className="academy-quiz-actions">{!checked?<button className="academy-primary" disabled={answer===null} onClick={()=>setChecked(true)}>Проверить ответ</button>:<button className="academy-primary" onClick={()=>{if(answer!==lesson.correct){resetAnswer();return}if(!done.has(lesson.id))onComplete(lesson.id);if(lessonIndex<course.lessons.length-1){setLessonIndex(i=>i+1);resetAnswer()}else{setCourseIndex(null);resetAnswer()}}}>{answer===lesson.correct?'Завершить и далее':'Продолжить'}</button>}</div>
  </div>
  {(courseIndex===1||courseIndex===4||courseIndex===5)&&<div className="academy-practice-link">
   <div><span className="eyebrow">ЗАКРЕПИ МАТЕРИАЛ</span><strong>{courseIndex===5?'Фрезерный тренажёр':'Токарный тренажёр'}</strong><p>Открой учебную 3D-среду и изучи расположение виртуальных узлов и координат.</p></div>
   <button className="academy-primary" onClick={()=>onOpenTrainer(courseIndex===5?'mill':'lathe')}>Открыть тренажёр →</button>
  </div>}
  <div className="academy-lesson-footer"><span>Урок {lessonIndex+1} из {course.lessons.length}</span><span>{done.has(lesson.id)?'Урок пройден':'Прогресс сохраняется на устройстве'}</span></div>
 </div>
 return <div className="academy-view">
  <div className="intro-card"><span className="eyebrow">ОТ НУЛЯ ДО ПРОДВИНУТОГО УРОВНЯ</span><h2>Твоя программа подготовки</h2><p>Выбирай модуль, изучай короткие уроки и проверяй знания. Прогресс сохраняется на этом устройстве.</p><div className="academy-overall"><strong>{completed.length} / {ACADEMY_TOTAL_LESSONS}</strong><div className="academy-progress-track"><span style={{width:`${completed.length/ACADEMY_TOTAL_LESSONS*100}%`}}/></div><small>{Math.round(completed.length/ACADEMY_TOTAL_LESSONS*100)}% программы</small></div></div>
  <div className="course-list">{courses.map((item,i)=>{const count=item.lessons.filter(l=>done.has(l.id)).length;return <button className="academy-course academy-course-button" key={item.title} onClick={()=>{setCourseIndex(i);setLessonIndex(0);resetAnswer()}}><span className="course-icon large">{item.icon}</span><span className="academy-course-info"><span className="eyebrow">МОДУЛЬ {String(i+1).padStart(2,'0')}</span><strong>{item.title}</strong><span className="academy-course-description">{item.subtitle}</span><span className="course-meta">{count} / {item.lessons.length} уроков пройдено</span></span><span className="locked-arrow">→</span></button>})}</div>
  <div className="notice-card"><span>ⓘ</span><p>Материалы учебные. Симулятор не заменяет инструктаж, документацию станка и контроль квалифицированного специалиста.</p></div>
 </div>
}
