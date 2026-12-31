"use strict";

/**
 * Interface translations are independent of users' project and task content.
 * Adding locales does not rewrite existing workspace data.
 */
(() => {
  const KEY = "coco-studio-core:language";
  const en = {
    language:"Language",workspace:"WORKSPACE",overview:"Overview",privacyNote:"Your workspace stays in this browser. No sign-in, no server, no tracking.",
    breadcrumbWorkspace:"Workspace",breadcrumbOverview:"Overview",export:"↓ Export",import:"↑ Import",newProject:"New project",
    creativeSpace:"YOUR CREATIVE SPACE",headlineMain:"Make room for",headlineAccent:"great ideas.",
    intro:"Bring your projects, plans, and next steps together in one calm workspace.",
    projectsCap:"PROJECTS",projectsStat:"Creative spaces",openTasksCap:"OPEN TASKS",openTasksStat:"Things to move forward",
    completedCap:"COMPLETED",completedStat:"Little wins add up",collection:"YOUR COLLECTION",
    projectsTitle:"Projects",createProjectLink:"+ Create project",stayOnTrack:"STAY ON TRACK",tasksTitle:"Tasks",
    searchPlaceholder:"Search tasks…",searchAria:"Search tasks",filterLabel:"Filter tasks",
    allTasks:"All tasks",openTasks:"Open",completedTasks:"Completed",addTaskButton:"+ Add task",
    footerIntro:"Made for thoughtful makers",viewGitHub:"View source on GitHub",
    newSpace:"NEW SPACE",createProject:"Create a project",createProjectIntro:"Start with a name. You can add tasks next.",
    editProject:"Edit project",editProjectIntro:"Update the details without losing your tasks.",
    saveChanges:"Save changes",createProjectSubmit:"Create project",
    projectName:"Project name",projectNamePlaceholder:"e.g. Portfolio redesign",
    description:"Description",optional:"(optional)",descriptionPlaceholder:"What are you working toward?",
    accentColor:"Accent color",cancel:"Cancel",nextStep:"NEXT STEP",addTask:"Add a task",
    project:"Project",taskTitleLabel:"What needs doing?",taskTitlePlaceholder:"Write the first draft",
    noProjectsTitle:"A blank canvas, just for you",noProjectsDesc:"Create your first project and give that next big idea a home.",
    createFirstProject:"Create your first project",noDescription:"Your next great idea starts here.",
    viewProject:"View tasks for {{name}}",editProjectAria:"Edit {{name}}",deleteProjectAria:"Delete {{name}}",
    deleteProjectConfirm:'Delete "{{name}}" and all its tasks? This cannot be undone.',
    taskEmptyTitle:"All clear",taskEmptyDesc:"No tasks in this view. Add a new step when you're ready.",
    taskEmptyNoProjects:"Create a project to start collecting tasks.",taskEmptyCreateProject:"Create project",
    taskSearchEmptyTitle:"No matching tasks",taskSearchEmptyDesc:"Try a different search, or clear the search box.",
    createFirstTip:"Create a project first",taskMark:"Mark {{name}} as {{status}}",statusOpen:"open",statusCompleted:"completed",
    deleteTaskAria:"Delete task {{name}}",projectCreated:"Project created",projectUpdated:"Project updated",
    projectDeleted:"Project deleted",taskAdded:"Task added",taskDeleted:"Task deleted",
    storageError:"Could not save. Check browser storage permissions.",
    workspaceExported:"Workspace exported",importTooLarge:"File is too large (1 MB maximum)",
    importConfirm:"Replace this browser's current workspace with the imported data?",
    workspaceImported:"Workspace imported",importInvalid:"That file is not a valid Coco Studio backup",
    taskSingular:"task",taskPlural:"tasks",
    installApp:"Install app",
    priorityLabel:"Priority",priorityNone:"No priority",priorityLow:"Low",priorityMedium:"Medium",priorityHigh:"High",
    dueDateLabel:"Due date",dueLabel:"Due",overdueLabel:"Overdue",
    editTask:"Edit task",editTaskAria:"Edit task {{name}}",editTaskTitle:"Edit task",saveTask:"Save changes",taskUpdated:"Task updated"
  };
  const ru = {
    language:"Язык",workspace:"РАБОЧЕЕ ПРОСТРАНСТВО",overview:"Обзор",
    privacyNote:"Все данные остаются в этом браузере. Без регистрации, сервера и отслеживания.",
    breadcrumbWorkspace:"Пространство",breadcrumbOverview:"Обзор",export:"↓ Экспорт",import:"↑ Импорт",newProject:"Новый проект",
    creativeSpace:"ТВОЁ ТВОРЧЕСКОЕ ПРОСТРАНСТВО",headlineMain:"Место для",headlineAccent:"больших идей.",
    intro:"Проекты, планы и следующие шаги — в одном удобном и спокойном пространстве.",
    projectsCap:"ПРОЕКТЫ",projectsStat:"Творческие проекты",openTasksCap:"АКТИВНЫЕ ЗАДАЧИ",openTasksStat:"Следующие шаги",
    completedCap:"ВЫПОЛНЕНО",completedStat:"Маленькие победы",collection:"ТВОИ ПРОЕКТЫ",
    projectsTitle:"Проекты",createProjectLink:"+ Создать проект",stayOnTrack:"ДЕРЖИМ КУРС",tasksTitle:"Задачи",
    searchPlaceholder:"Поиск задач…",searchAria:"Поиск задач",filterLabel:"Фильтр задач",
    allTasks:"Все задачи",openTasks:"Активные",completedTasks:"Выполненные",addTaskButton:"+ Добавить задачу",
    footerIntro:"Создано для творческих людей",viewGitHub:"Исходный код на GitHub",
    newSpace:"НОВЫЙ ПРОЕКТ",createProject:"Создать проект",createProjectIntro:"Начни с названия. Задачи добавим позже.",
    editProject:"Редактировать проект",editProjectIntro:"Меняй детали, не теряя задачи.",
    saveChanges:"Сохранить",createProjectSubmit:"Создать проект",
    projectName:"Название проекта",projectNamePlaceholder:"Например, редизайн портфолио",
    description:"Описание",optional:"(необязательно)",descriptionPlaceholder:"Какова цель проекта?",
    accentColor:"Цвет проекта",cancel:"Отмена",nextStep:"СЛЕДУЮЩИЙ ШАГ",addTask:"Добавить задачу",
    project:"Проект",taskTitleLabel:"Что нужно сделать?",taskTitlePlaceholder:"Написать первый черновик",
    noProjectsTitle:"Твои идеи начинаются здесь",noProjectsDesc:"Создай первый проект, чтобы собрать мысли и планы в одном месте.",
    createFirstProject:"Создать первый проект",noDescription:"Всё начинается с идеи.",
    viewProject:"Показать задачи проекта {{name}}",editProjectAria:"Редактировать {{name}}",deleteProjectAria:"Удалить {{name}}",
    deleteProjectConfirm:'Удалить проект «{{name}}» со всеми задачами? Это действие нельзя отменить.',
    taskEmptyTitle:"Здесь пока пусто",taskEmptyDesc:"В этом списке нет задач. Добавь новый шаг, когда будешь готова.",
    taskEmptyNoProjects:"Сначала создай проект, чтобы добавлять задачи.",taskEmptyCreateProject:"Создать проект",
    taskSearchEmptyTitle:"Задачи не найдены",taskSearchEmptyDesc:"Попробуй другой запрос или очисти строку поиска.",
    createFirstTip:"Сначала создай проект",taskMark:"Изменить статус задачи {{name}}: {{status}}",
    statusOpen:"активная",statusCompleted:"выполнена",
    deleteTaskAria:"Удалить задачу {{name}}",projectCreated:"Проект создан",projectUpdated:"Проект обновлён",
    projectDeleted:"Проект удалён",taskAdded:"Задача добавлена",taskDeleted:"Задача удалена",
    storageError:"Не удалось сохранить данные. Проверь настройки браузера.",
    workspaceExported:"Резервная копия скачана",importTooLarge:"Файл слишком большой (не более 1 МБ)",
    importConfirm:"Заменить текущие проекты и задачи данными из файла?",
    workspaceImported:"Данные восстановлены",importInvalid:"Это не резервная копия Coco Studio",
    taskSingular:"задача",taskPlural:"задач",
    installApp:"Установить",
    priorityLabel:"Приоритет",priorityNone:"Без приоритета",priorityLow:"Низкий",priorityMedium:"Средний",priorityHigh:"Высокий",
    dueDateLabel:"Срок выполнения",dueLabel:"Срок",overdueLabel:"Просрочено",
    editTask:"Редактировать задачу",editTaskAria:"Изменить задачу {{name}}",editTaskTitle:"Редактировать задачу",saveTask:"Сохранить",taskUpdated:"Задача обновлена"
  };
  const strings = { en, ru };
  function readSavedLanguage() {
    try { return localStorage.getItem(KEY); } catch { return null; }
  }
  let language = ["en", "ru"].includes(readSavedLanguage()) ? readSavedLanguage()
    : (navigator.language || "").toLowerCase().startsWith("ru") ? "ru" : "en";
  function t(key, vars = {}) {
    const template = strings[language][key] ?? en[key] ?? key;
    return template.replace(/\{\{(\w+)\}\}/g, (_, match) => String(vars[match] ?? ""));
  }
  function taskCount(count) {
    if (language === "en") return count + " " + t(count === 1 ? "taskSingular" : "taskPlural");
    const mod10 = count % 10, mod100 = count % 100;
    const noun = mod10 === 1 && mod100 !== 11 ? "задача"
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? "задачи" : "задач";
    return count + " " + noun;
  }
  function apply() {
    document.documentElement.lang = language;
    document.querySelectorAll("[data-i18n]").forEach((node) => { node.textContent = t(node.dataset.i18n); });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      node.placeholder = t(node.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
      node.setAttribute("aria-label", t(node.dataset.i18nAria));
    });
    const select = document.querySelector("#languageSelect");
    if (select) select.value = language;
  }
  function setLanguage(nextLanguage) {
    if (!["en", "ru"].includes(nextLanguage)) return;
    language = nextLanguage;
    try { localStorage.setItem(KEY, language); } catch { /* still allow UI change */ }
    apply();
    dispatchEvent(new Event("coco:languagechange"));
  }
  window.CocoI18n = Object.freeze({ t, taskCount, apply, setLanguage, getLanguage: () => language });
})();
