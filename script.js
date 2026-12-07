// DOM 선택자 모음
const tagForm = document.querySelector("#tag_form");
const tagNameInput = document.querySelector("#tag_name");
const tagSubmitButton = document.querySelector("#tagSubmitButton");
const tagList = document.querySelector("#tagList");
const tagMessage = document.querySelector("#tagMessage");
const tagDropdown = document.querySelector("#tagDropdown");
const tagCountBadge = document.querySelector("#tagCountBadge");
const newTagColorBtn = document.querySelector("#newTagColorBtn");
const newTagColorSwatch = document.querySelector("#newTagColorSwatch");
const newTagColorLabel = document.querySelector("#newTagColorLabel");
const newTagColorMenu = document.querySelector("#newTagColorMenu");

const themeButton = document.querySelector("#themeButton");
const calendarTitle = document.querySelector("#calendarTitle");
const calendarList = document.querySelector("#calendarList");
const prevMonthButton = document.querySelector("#prevMonthButton");
const nextMonthButton = document.querySelector("#nextMonthButton");
const calendarWeekdays = document.querySelector(".calendar_weekdays");

// 온보딩 및 튜토리얼 DOM 요소
const onboardingIntro = document.querySelector("#onboardingIntro");
const startTutorialBtn = document.querySelector("#startTutorialBtn");
const restartTutorialBtn = document.querySelector("#restartTutorialBtn");
const tutorialOverlay = document.querySelector("#tutorialOverlay");
const spotlightBox = document.querySelector("#spotlightBox");
const tutorialTooltip = document.querySelector("#tutorialTooltip");
const tutorialStepBadge = document.querySelector("#tutorialStepBadge");
const closeTutorialBtn = document.querySelector("#closeTutorialBtn");
const tutorialTitle = document.querySelector("#tutorialTitle");
const tutorialDesc = document.querySelector("#tutorialDesc");
const prevStepBtn = document.querySelector("#prevStepBtn");
const nextStepBtn = document.querySelector("#nextStepBtn");
const skipTutorialBtn = document.querySelector("#skipTutorialBtn");

// 일정 모달 DOM 요소
const scheduleModal = document.querySelector("#scheduleModal");
const modalDateTitle = document.querySelector("#modalDateTitle");
const scheduleForm = document.querySelector("#scheduleForm");
const scheduleText = document.querySelector("#scheduleText");
const scheduleTagSelect = document.querySelector("#scheduleTagSelect");
const existingScheduleArea = document.querySelector("#existingScheduleArea");
const existingScheduleList = document.querySelector("#existingScheduleList");
const scheduleCharCount = document.querySelector("#scheduleCharCount");
const scheduleFeedbackMsg = document.querySelector("#scheduleFeedbackMsg");
const isRangeCheckbox = document.querySelector("#isRangeCheckbox");
const rangeDateArea = document.querySelector("#rangeDateArea");
const scheduleEndDate = document.querySelector("#scheduleEndDate");
const saveScheduleBtn = document.querySelector("#saveScheduleBtn");
const modalContentCard = document.querySelector(".modal_card");
const toastNotification = document.querySelector("#toastNotification");

// 네비게이션 및 필터 DOM 요소
const navLinks = document.querySelectorAll("#mainNavList a");
const pageSections = document.querySelectorAll("main section[id]");
const stickyNav = document.querySelector(".sticky_nav");
const scheduleFilterGroup = document.querySelector("#scheduleFilterGroup");
const filterResultInfo = document.querySelector("#filterResultInfo");
const mobileMenuBtn = document.querySelector("#mobileMenuBtn");
const mainNavList = document.querySelector("#mainNavList");


// 복구 로직

const draftStatus = document.querySelector("#draftStatus");
const draftDiscardBtn = document.querySelector("#draftDiscardBtn");
const DRAFT_KEY = "calendar-schedule-draft-v1";
let selectedDisplayDateStr = "";
let isScheduleSubmitting = false;

let toastTimer = null;

let Tags = {
  "외부 일정": "pink",
  "과제": "green",
  "강의": "blue"
};

let selectedDateKey = null;
let viewDate = new Date();
let currentViewMode = window.innerWidth <= 768 ? "week" : "month";
let isSubmitTag = false;
let selectedFilterTag = "ALL";
let lastFocusedElement = null;
let openColorMenuTag = null;
let pendingNewTagColor = "purple";

const TAG_COLOR_KEYS = ["gray", "brown", "orange", "yellow", "green", "blue", "purple", "pink", "red"];
const TAG_COLOR_LABELS = {
  gray: "회색",
  brown: "갈색",
  orange: "주황",
  yellow: "노랑",
  green: "초록",
  blue: "파랑",
  purple: "보라",
  pink: "분홍",
  red: "빨강"
};

function formatDateKey(year, month, date) {
  const m = String(month + 1).padStart(2, "0");
  const d = String(date).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

const _initToday = new Date();
const _todayKey = formatDateKey(_initToday.getFullYear(), _initToday.getMonth(), _initToday.getDate());

let Schedules = {
  [_todayKey]: [
    { text: "UI/UX 과제 제출하기", tag: "과제", color: "green" },
    { text: "웹 프로그래밍 강의 수강", tag: "강의", color: "blue" }
  ],
  "2026-10-25": [
    { text: "UI/UX 중간 과제 제출", tag: "과제", color: "green" }
  ]
};

function updatePendingNewTagColorUI() {
  if (!newTagColorSwatch || !newTagColorLabel) return;
  newTagColorSwatch.className = `notion_color_swatch tag-${pendingNewTagColor}`;
  newTagColorLabel.textContent = TAG_COLOR_LABELS[pendingNewTagColor];
}

function renderNewTagColorMenu() {
  if (!newTagColorMenu) return;
  newTagColorMenu.innerHTML = "";

  const menuTitle = document.createElement("div");
  menuTitle.className = "notion_color_menu_title";
  menuTitle.textContent = "새 태그 색상";
  newTagColorMenu.appendChild(menuTitle);

  TAG_COLOR_KEYS.forEach(colorKey => {
    const optionBtn = document.createElement("button");
    optionBtn.type = "button";
    optionBtn.className = "notion_color_option";
    optionBtn.setAttribute("role", "menuitemradio");
    optionBtn.setAttribute("aria-checked", String(pendingNewTagColor === colorKey));

    const swatch = document.createElement("span");
    swatch.className = `notion_color_swatch tag-${colorKey}`;

    const label = document.createElement("span");
    label.className = "notion_color_name";
    label.textContent = TAG_COLOR_LABELS[colorKey];

    optionBtn.appendChild(swatch);
    optionBtn.appendChild(label);

    if (pendingNewTagColor === colorKey) {
      const check = document.createElement("span");
      check.className = "notion_color_check";
      check.textContent = "✓";
      optionBtn.appendChild(check);
    }

    optionBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      pendingNewTagColor = colorKey;
      updatePendingNewTagColorUI();
      newTagColorMenu.hidden = true;
      newTagColorBtn.setAttribute("aria-expanded", "false");
      if (!tagDropdown.hidden) {
        renderTagDropdown(tagNameInput.value);
      }
      tagNameInput.focus();
    });

    newTagColorMenu.appendChild(optionBtn);
  });
}

function makeTagsMessage(tagName, createdTag) {
  return createdTag ? `'${tagName}' 태그를 생성했어요.` : `'${tagName}' 태그가 이미 존재해요.`;
}

function getTagScheduleCount(tagName) {
  return Object.values(Schedules).flat().filter(item => item.tag === tagName).length;
}

function changeTagColor(tagName, newColor) {
  if (!(tagName in Tags) || !TAG_COLOR_KEYS.includes(newColor)) return;
  Tags[tagName] = newColor;
  Object.values(Schedules).forEach(dayList => {
    dayList.forEach(item => {
      if (item.tag === tagName) item.color = newColor;
    });
  });
  openColorMenuTag = null;
  tagMessage.textContent = `'${tagName}' 태그 색상을 ${TAG_COLOR_LABELS[newColor]}으로 변경했어요.`;
  updateFilterUI();
}

function deleteTag(tagName) {
  if (!(tagName in Tags)) return;
  const usedCount = getTagScheduleCount(tagName);
  const confirmMsg = usedCount > 0
    ? `'${tagName}' 태그는 현재 ${usedCount}건의 일정에 연결되어 있어요.\n태그를 삭제하면 연결된 일정도 함께 삭제돼요. 계속할까요?`
    : `'${tagName}' 태그를 삭제할까요?`;

  if (!confirm(confirmMsg)) return;

  delete Tags[tagName];
  Object.keys(Schedules).forEach(dateKey => {
    Schedules[dateKey] = Schedules[dateKey].filter(item => item.tag !== tagName);
    if (Schedules[dateKey].length === 0) {
      delete Schedules[dateKey];
    }
  });

  if (selectedFilterTag === tagName) selectedFilterTag = "ALL";
  if (openColorMenuTag === tagName) openColorMenuTag = null;
  tagMessage.textContent = usedCount > 0
    ? `'${tagName}' 태그와 연결된 일정 ${usedCount}건을 함께 삭제했어요.`
    : `'${tagName}' 태그를 삭제했어요.`;
  updateFilterUI();
}

function renderTagList() {
  const entries = Object.entries(Tags);
  tagList.innerHTML = "";
  if (tagCountBadge) {
    tagCountBadge.textContent = `총 ${entries.length}개`;
  }

  if (entries.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "notion_tag_empty";
    emptyLi.textContent = "생성된 태그가 없습니다. 위 입력창에서 새 태그를 추가해 보세요.";
    tagList.appendChild(emptyLi);
    return;
  }

  entries.forEach(([tagName, tagColor]) => {
    const chipLi = document.createElement("li");
    chipLi.className = `notion_tag_chip tag-${tagColor}`;
    if (openColorMenuTag === tagName) {
      chipLi.classList.add("is-active");
    }

    const labelBtn = document.createElement("button");
    labelBtn.type = "button";
    labelBtn.className = "notion_tag_label";
    labelBtn.textContent = tagName;
    labelBtn.title = `'${tagName}' 태그 색상 변경`;
    labelBtn.setAttribute("aria-haspopup", "menu");
    labelBtn.setAttribute("aria-expanded", String(openColorMenuTag === tagName));
    labelBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openColorMenuTag = openColorMenuTag === tagName ? null : tagName;
      renderTagList();
    });

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "notion_tag_action notion_tag_remove";
    removeBtn.textContent = "×";
    removeBtn.setAttribute("aria-label", `${tagName} 태그 삭제`);
    removeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteTag(tagName);
    });

    chipLi.appendChild(labelBtn);
    chipLi.appendChild(removeBtn);

    if (openColorMenuTag === tagName) {
      const menu = document.createElement("div");
      menu.className = "notion_color_menu";
      menu.setAttribute("role", "menu");
      menu.setAttribute("aria-label", `${tagName} 색상 선택`);

      const menuTitle = document.createElement("div");
      menuTitle.className = "notion_color_menu_title";
      menuTitle.textContent = "색상 변경";
      menu.appendChild(menuTitle);

      TAG_COLOR_KEYS.forEach(colorKey => {
        const optionBtn = document.createElement("button");
        optionBtn.type = "button";
        optionBtn.className = "notion_color_option";
        optionBtn.setAttribute("role", "menuitemradio");
        optionBtn.setAttribute("aria-checked", String(tagColor === colorKey));

        const swatch = document.createElement("span");
        swatch.className = `notion_color_swatch tag-${colorKey}`;

        const label = document.createElement("span");
        label.className = "notion_color_name";
        label.textContent = TAG_COLOR_LABELS[colorKey];

        optionBtn.appendChild(swatch);
        optionBtn.appendChild(label);

        if (tagColor === colorKey) {
          const check = document.createElement("span");
          check.className = "notion_color_check";
          check.textContent = "✓";
          optionBtn.appendChild(check);
        }

        optionBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          changeTagColor(tagName, colorKey);
        });

        menu.appendChild(optionBtn);
      });

      chipLi.appendChild(menu);
    }

    tagList.appendChild(chipLi);
  });
}

// 토스트 알림
function showToast(message, type = "success", duration = 2000) {
  clearTimeout(toastTimer);
  toastNotification.textContent = message;
  toastNotification.className = `toast_notification toast-${type} is-show`;
  toastNotification.hidden = false;

  toastTimer = setTimeout(() => {
    toastNotification.classList.remove("is-show");
    setTimeout(() => {
      toastNotification.hidden = true;
    }, 250);
  }, duration);
}

// 조건부 기간 체크박스 토글
isRangeCheckbox.addEventListener("change", (e) => {
  const isChecked = e.target.checked;
  rangeDateArea.hidden = !isChecked;
  scheduleEndDate.disabled = !isChecked;

  if (isChecked && selectedDateKey) {
    scheduleEndDate.min = selectedDateKey;
    scheduleEndDate.value = selectedDateKey;
  } else {
    scheduleEndDate.value = "";
  }
});

// 실시간 입력 및 중복 검증
function validateScheduleInput() {
  const text = scheduleText.value.trim();
  scheduleCharCount.textContent = `${scheduleText.value.length} / 20자`;

  if (text === "") {
    scheduleFeedbackMsg.textContent = "일정 내용을 1자 이상 입력해 주세요.";
    scheduleFeedbackMsg.className = "feedback_msg is-error";
    scheduleFeedbackMsg.hidden = false;
    saveScheduleBtn.disabled = true;
    return { valid: false, reason: "empty" };
  }

  const currentList = Schedules[selectedDateKey] || [];
  const isDuplicate = currentList.some(item => item.text.toLowerCase() === text.toLowerCase());

  if (isDuplicate) {
    scheduleFeedbackMsg.textContent = "⚠️ 이미 같은 날짜에 동일한 일정이 존재해요!";
    scheduleFeedbackMsg.className = "feedback_msg is-error";
    scheduleFeedbackMsg.hidden = false;
    saveScheduleBtn.disabled = true;
    return { valid: false, reason: "duplicate" };
  }

  scheduleFeedbackMsg.textContent = "등록 가능한 일정입니다.";
  scheduleFeedbackMsg.className = "feedback_msg is-success";
  scheduleFeedbackMsg.hidden = false;
  saveScheduleBtn.disabled = false;
  return { valid: true };
}

scheduleText.addEventListener("input", validateScheduleInput);

// ==========================================
// 재사용 UI 컴포넌트 1: 공통 모달(Modal) 시스템
// ==========================================
function openCommonModal(modalEl, focusTarget = null) {
  if (!modalEl) return;
  lastFocusedElement = document.activeElement;
  modalEl.hidden = false;
  if (focusTarget && typeof focusTarget.focus === "function") {
    focusTarget.focus();
  }
}

function closeCommonModal(modalEl) {
  if (!modalEl || modalEl.hidden) return;
  if (modalEl.id === "scheduleModal" && isScheduleSubmitting) return;
  modalEl.hidden = true;

  if (modalEl.id === "scheduleModal") {
    selectedDateKey = null;
    selectedDisplayDateStr = "";
    scheduleFeedbackMsg.hidden = true;
    modalContentCard.classList.remove("submitting");
    saveScheduleBtn.textContent = "일정 저장";
  } else if (modalEl.id === "onboardingIntro") {
    sessionStorage.setItem("calendar_service_visited", "true");
  }

  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

function initGlobalClickAndKeySystem() {
  document.addEventListener("click", (e) => {
    // 1. 모달 닫기
    const closeBtn = e.target.closest("[data-modal-close]");
    if (closeBtn) {
      closeCommonModal(closeBtn.closest("[data-modal]"));
      return;
    }
    if (e.target.matches("[data-modal]")) {
      if (e.target.dataset.backdropClose !== "false") {
        closeCommonModal(e.target);
      }
      return;
    }

    // 2. 아코디언 토글
    const trigger = e.target.closest(".accordion_trigger");
    if (trigger) {
      const nextState = trigger.getAttribute("aria-expanded") !== "true";
      const targetPanel = document.getElementById(trigger.getAttribute("aria-controls"));
      const iconSpan = trigger.querySelector(".accordion_icon");

      trigger.setAttribute("aria-expanded", String(nextState));
      if (targetPanel) targetPanel.hidden = !nextState;
      if (iconSpan) iconSpan.textContent = nextState ? "−" : "+";
      return;
    }

    // 3. 태그 자동완성 드롭다운 및 색상 메뉴 외부 클릭 닫기
    if (!e.target.closest(".tag_input_wrapper")) {
      tagDropdown.hidden = true;
    }
    if (newTagColorMenu && !newTagColorMenu.hidden && !e.target.closest(".new_tag_color_picker")) {
      newTagColorMenu.hidden = true;
      newTagColorBtn.setAttribute("aria-expanded", "false");
    }
    if (openColorMenuTag && !e.target.closest(".notion_tag_chip")) {
      openColorMenuTag = null;
      renderTagList();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const openedModal = document.querySelector("[data-modal]:not([hidden])");
      if (openedModal) {
        closeCommonModal(openedModal);
        return;
      }
      if (newTagColorMenu && !newTagColorMenu.hidden) {
        newTagColorMenu.hidden = true;
        newTagColorBtn.setAttribute("aria-expanded", "false");
      }
      if (openColorMenuTag) {
        openColorMenuTag = null;
        renderTagList();
      }
      if (!tagDropdown.hidden) {
        tagDropdown.hidden = true;
      }
    }
  });
}

// 일정 모달 열기
function openScheduleModal(dateKey, displayDateStr, isRestoring = false) {
  selectedDateKey = dateKey;
  selectedDisplayDateStr = displayDateStr;
  modalDateTitle.textContent = `${displayDateStr} 일정 관리`;

  scheduleText.value = "";
  scheduleCharCount.textContent = "0 / 20자";
  scheduleFeedbackMsg.hidden = true;
  draftStatus.textContent = "";
  draftDiscardBtn.hidden = true;
  draftDiscardBtn.disabled = false;

  modalContentCard.classList.remove("submitting");
  saveScheduleBtn.disabled = true;
  saveScheduleBtn.textContent = "일정 저장";

  isRangeCheckbox.checked = false;
  rangeDateArea.hidden = true;
  scheduleEndDate.disabled = true;
  scheduleEndDate.value = "";

  scheduleTagSelect.innerHTML = "";
  Object.keys(Tags).forEach(tagName => {
    const opt = document.createElement("option");
    opt.value = tagName;
    opt.textContent = tagName;
    scheduleTagSelect.appendChild(opt);
  });

  renderExistingSchedules(dateKey);

  if (!isRestoring) {
    const savedDraft = readDraft();
    if (savedDraft && savedDraft.dateKey === dateKey) {
      applyDraftToForm(savedDraft);
      draftStatus.textContent = "작성 중이던 내용을 불러왔어요.";
      draftDiscardBtn.hidden = false;
    }
  }

  openCommonModal(scheduleModal, scheduleText);
}

// 모달 내 기존 일정 렌더링 및 삭제
function renderExistingSchedules(dateKey) {
  const list = Schedules[dateKey] || [];
  existingScheduleList.innerHTML = "";

  if (list.length === 0) {
    existingScheduleArea.hidden = true;
    return;
  }

  existingScheduleArea.hidden = false;
  list.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "existing_schedule_item";
    li.setAttribute("tabindex", "0");
    li.setAttribute("role", "button");
    li.setAttribute("aria-label", `${item.tag} 태그 일정: ${item.text}, 클릭 또는 엔터로 삭제`);
    li.innerHTML = `
      <span class="existing_item_main">
        <span class="existing_tag_pill tag-${item.color}">${item.tag}</span>
        <span class="existing_item_text">${item.text}</span>
      </span>
      <span class="delete_hint">삭제</span>
    `;

    const handleDelete = () => {
      if (confirm(`'${item.text}' 일정을 삭제하시겠어요?`)) {
        Schedules[dateKey].splice(index, 1);
        if (Schedules[dateKey].length === 0) {
          delete Schedules[dateKey];
        }
        updateFilterUI();
        renderExistingSchedules(dateKey);
        validateScheduleInput();
      }
    };

    li.addEventListener("click", handleDelete);
    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleDelete();
      }
    });

    existingScheduleList.appendChild(li);
  });
}

// 일정 등록 폼 제출
scheduleForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (isScheduleSubmitting) return;

  const checkResult = validateScheduleInput();
  if (!checkResult.valid) {
    showToast(
      checkResult.reason === "empty" ? "일정 내용을 입력해 주세요." : "중복된 일정이 존재해요.",
      "error"
    );
    scheduleText.focus();
    return;
  }

  if (isRangeCheckbox.checked) {
    if (!scheduleEndDate.value) {
      showToast("종료 날짜를 선택해 주세요.", "error");
      scheduleEndDate.focus();
      return;
    }
    if (scheduleEndDate.value < selectedDateKey) {
      showToast("종료 날짜는 시작 날짜보다 빠를 수 없어요.", "error");
      scheduleEndDate.focus();
      return;
    }
  }

  const text = scheduleText.value.trim();
  isScheduleSubmitting = true;
  saveScheduleBtn.disabled = true;
  draftDiscardBtn.disabled = true;
  saveScheduleBtn.textContent = "등록 중...";
  showToast("일정을 등록 중이에요...", "success");
  modalContentCard.classList.add("submitting");

  const selectedTag = scheduleTagSelect.value;
  const tagColor = Tags[selectedTag] || "purple";

  setTimeout(() => {
    try {
      if (isRangeCheckbox.checked) {
        const [sY, sM, sD] = selectedDateKey.split("-").map(Number);
        const [eY, eM, eD] = scheduleEndDate.value.split("-").map(Number);

        const currentIter = new Date(sY, sM - 1, sD);
        const endLimit = new Date(eY, eM - 1, eD);

        while (currentIter <= endLimit) {
          const k = formatDateKey(currentIter.getFullYear(), currentIter.getMonth(), currentIter.getDate());
          if (!Schedules[k]) Schedules[k] = [];

          if (!Schedules[k].some(item => item.text.toLowerCase() === text.toLowerCase())) {
            Schedules[k].push({
              text,
              tag: selectedTag,
              color: tagColor
            });
          }
          currentIter.setDate(currentIter.getDate() + 1);
        }
      } else {
        if (!Schedules[selectedDateKey]) Schedules[selectedDateKey] = [];
        Schedules[selectedDateKey].push({
          text,
          tag: selectedTag,
          color: tagColor
        });
      }

      clearDraft();
      updateFilterUI();
      showToast("일정이 저장되었어요!", "success");
      isScheduleSubmitting = false;
      draftDiscardBtn.disabled = false;
      closeCommonModal(scheduleModal);
    } catch (err) {
      console.error("일정 등록 중 오류:", err);
      isScheduleSubmitting = false;
      modalContentCard.classList.remove("submitting");
      saveScheduleBtn.disabled = false;
      draftDiscardBtn.disabled = false;
      saveScheduleBtn.textContent = "일정 저장";
      showToast("일정 저장 중 오류가 발생했습니다. 입력한 내용은 유지돼요.", "error");
    }
  }, 350);
});

// 태그 생성
function lockSubmitButton() {
  isSubmitTag = true;
  tagSubmitButton.disabled = true;
  tagSubmitButton.classList.add("is-success");

  setTimeout(() => {
    isSubmitTag = false;
    tagSubmitButton.disabled = false;
    tagSubmitButton.classList.remove("is-success");
    tagNameInput.focus();
  }, 500);
}

function createNewTag(rawName) {
  if (isSubmitTag) return;
  const tagName = rawName.trim();

  if (tagName === "") {
    tagMessage.textContent = "태그 입력란이 비어있어요!";
    tagNameInput.focus();
    return;
  }

  if (tagName in Tags) {
    tagMessage.textContent = makeTagsMessage(tagName, false);
  } else {
    Tags[tagName] = pendingNewTagColor;
    tagMessage.textContent = makeTagsMessage(tagName, true);
    updateFilterUI();
    lockSubmitButton();
  }

  tagNameInput.value = "";
  tagDropdown.hidden = true;
  tagNameInput.focus();
}

function handleTagSubmit(event) {
  event.preventDefault();
  createNewTag(tagNameInput.value);
}

// 캘린더 렌더링
function getWeekNumber(date) {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  return Math.ceil((date.getDate() + firstDay) / 7);
}

function createCalendarCell(year, month, date, isOtherMonth = false) {
  const li = document.createElement("li");
  li.className = "calendar_box";
  if (isOtherMonth) li.classList.add("other-month");

  const today = new Date();
  const dateKey = formatDateKey(year, month, date);
  const displayStr = `${year}년 ${month + 1}월 ${date}일`;
  const daySchedules = Schedules[dateKey] || [];

  li.setAttribute("tabindex", "0");
  li.setAttribute("role", "button");
  li.setAttribute("aria-label", `${displayStr}, 등록된 일정 ${daySchedules.length}건`);

  const numSpan = document.createElement("span");
  numSpan.className = "date_num";
  numSpan.textContent = date;
  li.appendChild(numSpan);

  if (year === today.getFullYear() && month === today.getMonth() && date === today.getDate()) {
    li.classList.add("is-today");
  }

  if (selectedFilterTag !== "ALL") {
    const hasMatchedTag = daySchedules.some(item => item.tag === selectedFilterTag);
    if (hasMatchedTag) {
      const tagColor = Tags[selectedFilterTag] || "purple";
      li.classList.add("is-filter-match", `match-${tagColor}`);
    } else {
      li.classList.add("is-filter-dimmed");
    }
  }

  const badgeUl = document.createElement("ul");
  badgeUl.className = "schedule_badge_list";

  daySchedules.forEach(item => {
    const badgeLi = document.createElement("li");
    badgeLi.className = `schedule_badge tag-${item.color}`;
    badgeLi.textContent = item.text;
    badgeUl.appendChild(badgeLi);
  });
  li.appendChild(badgeUl);

  const handleOpen = () => openScheduleModal(dateKey, displayStr);
  li.addEventListener("click", handleOpen);
  li.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleOpen();
    }
  });

  return li;
}

function renderCalendar() {
  const currentYear = viewDate.getFullYear();
  const currentMonth = viewDate.getMonth();
  const currentDate = viewDate.getDate();

  calendarList.innerHTML = "";

  if (currentViewMode === "month") {
    calendarWeekdays.hidden = false;
    calendarList.classList.remove("week-mode", "day-mode");
    calendarTitle.textContent = `${currentYear}년 ${currentMonth + 1}월`;

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const lastDate = new Date(currentYear, currentMonth + 1, 0).getDate();
    const prevLastDate = new Date(currentYear, currentMonth, 0).getDate();

    for (let i = firstDay - 1; i >= 0; i--) {
      const li = document.createElement("li");
      li.className = "calendar_box other-month";
      li.textContent = prevLastDate - i;
      calendarList.appendChild(li);
    }

    for (let date = 1; date <= lastDate; date++) {
      calendarList.appendChild(createCalendarCell(currentYear, currentMonth, date));
    }

    const totalCells = calendarList.children.length;
    const targetTotal = totalCells <= 35 ? 35 : 42;
    for (let date = 1; date <= targetTotal - totalCells; date++) {
      const li = document.createElement("li");
      li.className = "calendar_box other-month";
      li.textContent = date;
      calendarList.appendChild(li);
    }
  } else if (currentViewMode === "week") {
    calendarWeekdays.hidden = false;
    calendarList.classList.remove("day-mode");
    calendarList.classList.add("week-mode");

    calendarTitle.textContent = `${currentYear}년 ${currentMonth + 1}월 ${getWeekNumber(viewDate)}주차`;

    const startOfWeek = new Date(viewDate);
    startOfWeek.setDate(viewDate.getDate() - viewDate.getDay());

    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(startOfWeek);
      dayDate.setDate(startOfWeek.getDate() + i);
      calendarList.appendChild(
        createCalendarCell(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(), dayDate.getMonth() !== currentMonth)
      );
    }
  } else {
    calendarWeekdays.hidden = true;
    calendarList.classList.remove("week-mode");
    calendarList.classList.add("day-mode");

    const dayNames = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
    calendarTitle.textContent = `${currentYear}년 ${currentMonth + 1}월 ${currentDate}일 (${dayNames[viewDate.getDay()]})`;

    const dateKey = formatDateKey(currentYear, currentMonth, currentDate);
    const rawSchedules = Schedules[dateKey] || [];
    const daySchedules = selectedFilterTag === "ALL"
      ? rawSchedules
      : rawSchedules.filter(item => item.tag === selectedFilterTag);
    const displayDateStr = `${currentYear}년 ${currentMonth + 1}월 ${currentDate}일`;

    const container = document.createElement("li");
    container.className = "day_view_container";
    container.innerHTML = `
      <div class="day_view_header">
        <h4 class="day_info_title">오늘의 집중 일정 (<span>${daySchedules.length}</span>건)</h4>
        <button type="button" class="btn_add_day_schedule" id="btnDayAddSchedule">+ 새 일정 등록</button>
      </div>
      <ul class="day_schedule_card_list" id="dayScheduleCardList"></ul>
    `;

    const cardListEl = container.querySelector("#dayScheduleCardList");

    if (daySchedules.length === 0) {
      cardListEl.innerHTML = `<div class="day_schedule_empty">등록된 일정이 없습니다. 새 일정을 추가해 보세요!</div>`;
    } else {
      daySchedules.forEach(item => {
        const cardLi = document.createElement("li");
        cardLi.className = `day_schedule_card tag-${item.color}`;
        cardLi.setAttribute("tabindex", "0");
        cardLi.setAttribute("role", "button");
        cardLi.setAttribute("aria-label", `${item.tag} 일정 ${item.text}, 클릭 또는 엔터로 관리`);
        cardLi.innerHTML = `
          <span><span class="card_badge">${item.tag}</span>${item.text}</span>
          <span class="delete_hint" style="font-size:12px; color:var(--text-sub);">관리 / 삭제</span>
        `;
        const handleOpen = () => openScheduleModal(dateKey, displayDateStr);
        cardLi.addEventListener("click", handleOpen);
        cardLi.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpen();
          }
        });
        cardListEl.appendChild(cardLi);
      });
    }

    container.querySelector("#btnDayAddSchedule").addEventListener("click", () => {
      openScheduleModal(dateKey, displayDateStr);
    });

    calendarList.appendChild(container);
  }
}

// ==========================================
// 재사용 UI 컴포넌트 2: 공통 탭(Tabs) 시스템
// ==========================================
function setActiveCalendarTab(mode, shouldRender = true) {
  currentViewMode = mode;
  document.querySelectorAll('.view_tab_group [role="tab"]').forEach(tab => {
    const isSelected = tab.dataset.view === mode;
    tab.setAttribute("aria-selected", String(isSelected));
    tab.setAttribute("tabindex", isSelected ? "0" : "-1");
  });
  if (shouldRender) renderCalendar();
}

function initTabSystem() {
  document.querySelectorAll('[role="tablist"]').forEach(tabList => {
    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));

    tabList.addEventListener("click", (e) => {
      const clickedTab = e.target.closest('[role="tab"]');
      if (clickedTab?.dataset.view) {
        setActiveCalendarTab(clickedTab.dataset.view);
      }
    });

    tabList.addEventListener("keydown", (e) => {
      const currentIndex = tabs.indexOf(document.activeElement);
      if (currentIndex === -1) return;

      let nextIndex = null;
      if (e.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
      else if (e.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;

      if (nextIndex !== null) {
        e.preventDefault();
        tabs[nextIndex].focus();
        tabs[nextIndex].click();
      }
    });
  });
}

// 태그 자동완성 드롭다운 (Notion 스타일)
function renderTagDropdown(filterKeyword = "") {
  tagDropdown.innerHTML = "";
  const trimmed = filterKeyword.trim();
  const keyword = trimmed.toLowerCase();
  const matchedTags = Object.entries(Tags).filter(([tagName]) =>
    tagName.toLowerCase().includes(keyword)
  );
  const hasExactMatch = Object.keys(Tags).some(tagName => tagName.toLowerCase() === keyword);

  const headerLi = document.createElement("li");
  headerLi.className = "notion_dropdown_header";
  headerLi.textContent = "옵션 선택 또는 생성";
  tagDropdown.appendChild(headerLi);

  matchedTags.forEach(([tagName, colorKey]) => {
    const li = document.createElement("li");
    li.className = "notion_dropdown_item";

    const pill = document.createElement("span");
    pill.className = `notion_tag_pill tag-${colorKey}`;
    pill.textContent = tagName;

    const meta = document.createElement("span");
    meta.className = "notion_dropdown_meta";
    meta.textContent = `${getTagScheduleCount(tagName)}건`;

    li.appendChild(pill);
    li.appendChild(meta);

    li.addEventListener("mousedown", (e) => {
      e.preventDefault();
      tagNameInput.value = tagName;
      tagDropdown.hidden = true;
      tagNameInput.focus();
    });
    tagDropdown.appendChild(li);
  });

  if (trimmed !== "" && !hasExactMatch) {
    const createLi = document.createElement("li");
    createLi.className = "notion_dropdown_item notion_dropdown_create";

    const createLabel = document.createElement("span");
    createLabel.className = "notion_create_prefix";
    createLabel.textContent = "생성";

    const previewPill = document.createElement("span");
    previewPill.className = `notion_tag_pill tag-${pendingNewTagColor}`;
    previewPill.textContent = trimmed;

    const colorHint = document.createElement("span");
    colorHint.className = "notion_dropdown_meta";
    colorHint.textContent = `${TAG_COLOR_LABELS[pendingNewTagColor]} · 클릭하여 생성`;

    createLi.appendChild(createLabel);
    createLi.appendChild(previewPill);
    createLi.appendChild(colorHint);

    createLi.addEventListener("mousedown", (e) => {
      e.preventDefault();
      createNewTag(trimmed);
    });
    tagDropdown.appendChild(createLi);
  }

  tagDropdown.hidden = false;
}

// 튜토리얼
const TUTORIAL_STEPS = [
  {
    targetSelector: "#calendar",
    title: "캘린더 뷰 모드 전환",
    desc: "월간, 주간, 일간 뷰를 전환해 보세요. 모바일 접속 시 주간 뷰가 기본 적용돼요.",
    position: "bottom"
  },
  {
    targetSelector: "#tag",
    title: "태그 검색·생성 및 색상 변경",
    desc: "입력창에서 태그를 검색하거나 추가하고, 생성된 태그를 클릭해 색상을 바로 변경할 수 있어요.",
    position: "top"
  }
];

let currentTutorialStep = 0;

function openTutorial() {
  onboardingIntro.hidden = true;
  tutorialOverlay.hidden = false;
  document.body.classList.add("scroll-lock");
  currentTutorialStep = 0;
  renderTutorialStep(0);
}

function completeOnboarding() {
  sessionStorage.setItem("calendar_service_visited", "true");
  tutorialOverlay.hidden = true;
  document.body.classList.remove("scroll-lock");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function checkOnboardingStatus() {
  if (!sessionStorage.getItem("calendar_service_visited")) {
    openCommonModal(onboardingIntro);
  }
}

function updateSpotlightPosition(targetEl, step) {
  const rect = targetEl.getBoundingClientRect();
  const padding = 10;
  spotlightBox.style.top = `${rect.top - padding}px`;
  spotlightBox.style.left = `${rect.left - padding}px`;
  spotlightBox.style.width = `${rect.width + padding * 2}px`;
  spotlightBox.style.height = `${rect.height + padding * 2}px`;

  if (window.innerWidth > 768) {
    if (step.position === "bottom") {
      tutorialTooltip.style.top = `${Math.min(window.innerHeight - 220, rect.bottom + 16)}px`;
      tutorialTooltip.style.left = `${Math.max(20, rect.left)}px`;
    } else {
      const tooltipHeight = tutorialTooltip.offsetHeight || 190;
      tutorialTooltip.style.top = `${Math.max(20, rect.top - tooltipHeight - 16)}px`;
      tutorialTooltip.style.left = `${Math.max(20, rect.left)}px`;
    }
  } else {
    tutorialTooltip.style.top = "";
    tutorialTooltip.style.left = "";
  }
}

function renderTutorialStep(stepIndex) {
  const step = TUTORIAL_STEPS[stepIndex];
  const targetEl = document.querySelector(step.targetSelector);
  if (!targetEl) return;

  tutorialStepBadge.textContent = `Step ${stepIndex + 1}/${TUTORIAL_STEPS.length}`;
  tutorialTitle.textContent = step.title;
  tutorialDesc.textContent = step.desc;

  prevStepBtn.disabled = stepIndex === 0;
  nextStepBtn.textContent = stepIndex === TUTORIAL_STEPS.length - 1 ? "완료" : "다음";

  const targetRect = targetEl.getBoundingClientRect();
  const targetScrollTop = Math.max(0, window.scrollY + targetRect.top - (window.innerHeight / 2) + (targetRect.height / 2));

  if (Math.abs(window.scrollY - targetScrollTop) < 5) {
    updateSpotlightPosition(targetEl, step);
    return;
  }

  let scrollTimeout = null;
  const onScrollFinished = () => {
    window.removeEventListener("scroll", handleScroll);
    updateSpotlightPosition(targetEl, step);
  };
  const handleScroll = () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(onScrollFinished, 60);
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  scrollTimeout = setTimeout(onScrollFinished, 200);
  window.scrollTo({ top: targetScrollTop, behavior: "smooth" });
}

function goToNextStep() {
  if (currentTutorialStep < TUTORIAL_STEPS.length - 1) {
    currentTutorialStep++;
    renderTutorialStep(currentTutorialStep);
  } else {
    completeOnboarding();
  }
}

function goToPrevStep() {
  if (currentTutorialStep > 0) {
    currentTutorialStep--;
    renderTutorialStep(currentTutorialStep);
  }
}

// 공통 이벤트 리스너
prevMonthButton.addEventListener("click", () => {
  if (currentViewMode === "month") viewDate.setMonth(viewDate.getMonth() - 1);
  else if (currentViewMode === "week") viewDate.setDate(viewDate.getDate() - 7);
  else viewDate.setDate(viewDate.getDate() - 1);
  renderCalendar();
});

nextMonthButton.addEventListener("click", () => {
  if (currentViewMode === "month") viewDate.setMonth(viewDate.getMonth() + 1);
  else if (currentViewMode === "week") viewDate.setDate(viewDate.getDate() + 7);
  else viewDate.setDate(viewDate.getDate() + 1);
  renderCalendar();
});

themeButton.addEventListener("click", () => {
  document.body.classList.toggle("night-mode");
  const isNightMode = document.body.classList.contains("night-mode");
  themeButton.textContent = isNightMode ? "🌙" : "☀️";
  themeButton.setAttribute(
    "aria-label",
    isNightMode ? "테마 전환 (현재 다크 모드)" : "테마 전환 (현재 라이트 모드)"
  );
});

tagForm.addEventListener("submit", handleTagSubmit);
tagNameInput.addEventListener("focus", () => renderTagDropdown(tagNameInput.value));
tagNameInput.addEventListener("input", (e) => renderTagDropdown(e.target.value));

if (newTagColorBtn && newTagColorMenu) {
  newTagColorBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const shouldOpen = newTagColorMenu.hidden;
    if (shouldOpen) renderNewTagColorMenu();
    newTagColorMenu.hidden = !shouldOpen;
    newTagColorBtn.setAttribute("aria-expanded", String(shouldOpen));
  });
}

startTutorialBtn.addEventListener("click", openTutorial);
nextStepBtn.addEventListener("click", goToNextStep);
prevStepBtn.addEventListener("click", goToPrevStep);
skipTutorialBtn.addEventListener("click", completeOnboarding);
closeTutorialBtn.addEventListener("click", completeOnboarding);
spotlightBox.addEventListener("click", goToNextStep);

restartTutorialBtn.addEventListener("click", () => {
  sessionStorage.removeItem("calendar_service_visited");
  window.scrollTo({ top: 0, behavior: "instant" });
  openTutorial();
});

window.addEventListener("resize", () => {
  if (!tutorialOverlay.hidden) {
    renderTutorialStep(currentTutorialStep);
  }
});

// 네비게이션 및 모바일 메뉴
function setActiveNavByHash(hash) {
  const targetHash = hash && document.querySelector(hash) ? hash : "#about";
  navLinks.forEach(link => {
    if (link.getAttribute("href") === targetHash) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function toggleMobileMenu(forceClose = false) {
  if (!mobileMenuBtn || !mainNavList) return;
  const shouldOpen = forceClose ? false : !mainNavList.classList.contains("is-open");
  mainNavList.classList.toggle("is-open", shouldOpen);
  mobileMenuBtn.setAttribute("aria-expanded", String(shouldOpen));
  mobileMenuBtn.textContent = shouldOpen ? "메뉴 닫기" : "메뉴 열기";
}

if (mobileMenuBtn) {
  mobileMenuBtn.addEventListener("click", () => toggleMobileMenu());
}

let navScrollAnimationId = null;

function cancelNavScrollAnimation() {
  if (navScrollAnimationId !== null) {
    cancelAnimationFrame(navScrollAnimationId);
    navScrollAnimationId = null;
  }
}

function smoothScrollToTarget(targetEl) {
  if (!targetEl) return;
  cancelNavScrollAnimation();

  const navOffset = stickyNav ? stickyNav.offsetHeight + 16 : 76;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const startY = window.scrollY;
  const targetY = Math.min(maxScroll, Math.max(0, targetEl.getBoundingClientRect().top + startY - navOffset));
  const distance = targetY - startY;

  if (Math.abs(distance) < 2) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo({ top: targetY, behavior: "instant" });
    return;
  }

  const duration = Math.min(800, Math.max(480, Math.abs(distance) * 0.45));
  const startTime = performance.now();

  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const nextY = startY + distance * easeInOutCubic(progress);

    window.scrollTo({ top: nextY, behavior: "instant" });

    if (progress < 1) {
      navScrollAnimationId = requestAnimationFrame(step);
    } else {
      navScrollAnimationId = null;
      syncNavOnScroll();
    }
  }

  navScrollAnimationId = requestAnimationFrame(step);
}

window.addEventListener("wheel", cancelNavScrollAnimation, { passive: true });
window.addEventListener("touchstart", cancelNavScrollAnimation, { passive: true });

navLinks.forEach(link => {
  link.addEventListener("click", (e) => {
    const hash = link.getAttribute("href");
    const targetEl = hash ? document.querySelector(hash) : null;
    if (!targetEl) return;

    e.preventDefault();
    toggleMobileMenu(true);
    setActiveNavByHash(hash);

    if (window.location.hash !== hash) {
      history.pushState(null, "", hash);
    }

    smoothScrollToTarget(targetEl);
  });
});

["hashchange", "popstate"].forEach(eventName => {
  window.addEventListener(eventName, () => setActiveNavByHash(window.location.hash));
});

function syncNavOnScroll() {
  if (stickyNav) {
    stickyNav.classList.toggle("is-stuck", stickyNav.getBoundingClientRect().top <= 1);
  }

  if (navScrollAnimationId !== null) return;

  if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 20) {
    const lastSection = pageSections[pageSections.length - 1];
    if (lastSection) setActiveNavByHash(`#${lastSection.id}`);
    return;
  }

  const scrollPosition = window.scrollY + 140;
  pageSections.forEach(section => {
    if (scrollPosition >= section.offsetTop && scrollPosition < section.offsetTop + section.offsetHeight) {
      setActiveNavByHash(`#${section.id}`);
    }
  });
}

window.addEventListener("scroll", syncNavOnScroll, { passive: true });

function initNavigation() {
  if (window.location.hash) {
    setActiveNavByHash(window.location.hash);
  } else {
    syncNavOnScroll();
  }
}

// 필터 버튼 및 결과 안내
function renderFilterButtons() {
  scheduleFilterGroup.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = "filter_btn filter-all";
  allBtn.textContent = "전체";
  allBtn.setAttribute("aria-pressed", String(selectedFilterTag === "ALL"));
  allBtn.addEventListener("click", () => {
    selectedFilterTag = "ALL";
    updateFilterUI();
  });
  scheduleFilterGroup.appendChild(allBtn);

  Object.entries(Tags).forEach(([tagName, colorKey]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `filter_btn tag-${colorKey}`;
    btn.textContent = tagName;
    btn.setAttribute("aria-pressed", String(selectedFilterTag === tagName));
    btn.addEventListener("click", () => {
      selectedFilterTag = tagName;
      updateFilterUI();
    });
    scheduleFilterGroup.appendChild(btn);
  });
}

function updateFilterResultInfo() {
  const allItems = Object.values(Schedules).flat();
  const totalCount = allItems.length;

  if (totalCount === 0) {
    filterResultInfo.textContent = "아직 등록된 일정이 없습니다. 캘린더 날짜를 클릭해 새 일정을 추가해 보세요.";
    filterResultInfo.classList.add("is-empty");
    return;
  }

  if (selectedFilterTag === "ALL") {
    filterResultInfo.textContent = `전체 일정 총 ${totalCount}건이 표시되고 있습니다.`;
    filterResultInfo.classList.remove("is-empty");
  } else {
    const matchedCount = allItems.filter(item => item.tag === selectedFilterTag).length;
    if (matchedCount === 0) {
      filterResultInfo.textContent = `선택한 '${selectedFilterTag}' 태그에 해당하는 일정이 없습니다.`;
      filterResultInfo.classList.add("is-empty");
    } else {
      filterResultInfo.textContent = `'${selectedFilterTag}' 태그 일정 총 ${matchedCount}건이 강조 표시되고 있습니다.`;
      filterResultInfo.classList.remove("is-empty");
    }
  }
}

// 복구 로직
function getDraftValues() {
  return {
    dateKey: selectedDateKey,
    displayDateStr: selectedDisplayDateStr,
    viewMode: currentViewMode,
    text: scheduleText.value,
    tag: scheduleTagSelect.value,
    isRange: isRangeCheckbox.checked,
    endDate: scheduleEndDate.value
  };
}

function hasDraftInput(draft) {
  const defaultTag = Object.keys(Tags)[0] || "";
  return Boolean(
    draft.text.trim() !== "" ||
    (draft.tag && draft.tag !== defaultTag) ||
    draft.isRange === true
  );
}

function clearDraft() {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    /* 저장소에 접근할 수 없는 경우 */
  }
  draftDiscardBtn.hidden = true;
  draftStatus.textContent = "";
}

function saveDraft() {
  if (!selectedDateKey || scheduleModal.hidden || isScheduleSubmitting) return;
  const draft = getDraftValues();

  if (!hasDraftInput(draft)) {
    clearDraft();
    return;
  }

  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    const savedMessage = "작성 내용을 임시 보관했어요.";
    if (draftStatus.textContent !== savedMessage) {
      draftStatus.textContent = savedMessage;
    }
    draftDiscardBtn.hidden = false;
  } catch {
    draftStatus.textContent = "작성 내용을 임시 보관하지 못했어요. 새로고침하면 작성 내용이 사라질 수 있어요.";
  }
}

function readDraft() {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw);
    if (
      !draft ||
      typeof draft.dateKey !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(draft.dateKey) ||
      typeof draft.text !== "string"
    ) {
      return null;
    }
    return draft;
  } catch {
    return null;
  }
}

function applyDraftToForm(draft) {
  scheduleText.value = draft.text.slice(0, 20);
  if (draft.tag && draft.tag in Tags) {
    scheduleTagSelect.value = draft.tag;
  }

  isRangeCheckbox.checked = draft.isRange === true;
  rangeDateArea.hidden = !isRangeCheckbox.checked;
  scheduleEndDate.disabled = !isRangeCheckbox.checked;
  if (isRangeCheckbox.checked) {
    scheduleEndDate.min = draft.dateKey;
    scheduleEndDate.value =
      typeof draft.endDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(draft.endDate) &&
      draft.endDate >= draft.dateKey
        ? draft.endDate
        : draft.dateKey;
  } else {
    scheduleEndDate.value = "";
  }

  scheduleCharCount.textContent = `${scheduleText.value.length} / 20자`;
  if (scheduleText.value.length > 0) {
    validateScheduleInput();
  }
}

function restoreDraft() {
  const draft = readDraft();
  if (!draft) return false;

  const [y, m, d] = draft.dateKey.split("-").map(Number);
  if (!Number.isNaN(y) && !Number.isNaN(m) && !Number.isNaN(d)) {
    viewDate = new Date(y, m - 1, d);
  }
  if (["month", "week", "day"].includes(draft.viewMode)) {
    setActiveCalendarTab(draft.viewMode);
  } else {
    renderCalendar();
  }

  const fallbackDisplay = `${y}년 ${m}월 ${d}일`;
  openScheduleModal(draft.dateKey, draft.displayDateStr || fallbackDisplay, true);
  applyDraftToForm(draft);

  draftStatus.textContent = "작성 내용을 불러왔어요!";
  draftDiscardBtn.hidden = false;
  return true;
}

scheduleForm.addEventListener("input", saveDraft);
scheduleForm.addEventListener("change", saveDraft);

draftDiscardBtn.addEventListener("click", () => {
  if (isScheduleSubmitting) return;
  clearDraft();

  scheduleText.value = "";
  scheduleCharCount.textContent = "0 / 20자";
  scheduleFeedbackMsg.hidden = true;
  saveScheduleBtn.disabled = true;

  const firstTag = Object.keys(Tags)[0];
  if (firstTag) scheduleTagSelect.value = firstTag;

  isRangeCheckbox.checked = false;
  rangeDateArea.hidden = true;
  scheduleEndDate.disabled = true;
  scheduleEndDate.value = "";

  draftStatus.textContent = "처음부터 입력할 수 있어요!";
  scheduleText.focus();
});

function updateFilterUI() {
  renderTagList();
  renderFilterButtons();
  updateFilterResultInfo();
  renderCalendar();
}

// 초기 실행
updatePendingNewTagColorUI();
setActiveCalendarTab(currentViewMode, false);
updateFilterUI();
initNavigation();
initGlobalClickAndKeySystem();
initTabSystem();
if (!restoreDraft()) {
  checkOnboardingStatus();
}