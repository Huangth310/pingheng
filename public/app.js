const state = {
  today: localDateString(new Date()),
  weekdayLimitMinutes: 270,
  weekendLimitMinutes: 360,
  weeklyLimitMinutes: 2040,
  exercisePlan: [],
  exercise: { completedDays: 0, currentStreak: 0 },
  ai: { configured: false, model: "", endpointHost: "" },
  records: [],
  stats: {},
  achievements: null,
  weeklyReports: [],
  weeklyReportSchedule: null,
  selectedReportId: null,
  calendarYear: new Date().getFullYear(),
  selectedDate: localDateString(new Date()),
  checkinImageData: null,
  checkinPreviewUrl: null,
  recognizedMinutes: null,
  analyzing: false,
};

const FIVE_DAY_BADGE_TITLES = [
  "初芽",
  "小径",
  "拾光",
  "远山",
  "星轨",
  "长夏",
  "秋声",
  "灯塔",
  "年轮",
  "半程",
  "长风",
  "新页",
  "潮汐",
  "花园",
  "回声",
  "云帆",
  "琥珀",
  "极光",
  "群峰",
  "远航",
];

const FIVE_DAY_ICON_NAMES = [
  "sprout",
  "trail",
  "sun",
  "mountain",
  "orbit",
  "bloom",
  "leaf",
  "beacon",
  "rings",
  "flag",
  "wind",
  "page",
  "waves",
  "garden",
  "echo",
  "sail",
  "gem",
  "aurora",
  "peaks",
  "compass",
];

const SPECIAL_ICON_NAMES = {
  "streak-5": "flame",
  "streak-7": "candle",
  "streak-14": "crescent",
  "streak-30": "crown",
  "saved-2h": "spark",
  "saved-7h": "moon",
  "saved-24h": "sun",
  "saved-48h": "sunrise",
  "saved-100h": "waves",
};

const ACHIEVEMENT_ICON_SVGS = {
  sprout:
    '<path d="M12 20v-7"/><path d="M12 15c-4 0-6-2-6-5 4 0 6 2 6 5Z"/><path d="M12 13c3.5 0 5.5-2 5.5-5-3.5 0-5.5 2-5.5 5Z"/>',
  trail:
    '<path d="M6 19c5 0 3-5 8-5s2-5 5-7"/><circle cx="6" cy="19" r="1.2"/><circle cx="19" cy="7" r="1.2"/>',
  sun:
    '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  mountain:
    '<path d="m3 18 5.5-9 3.2 4.6L15 9l6 9H3Z"/><path d="m7 12 1.5 2 2-1"/>',
  orbit:
    '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-28 12 12)"/><circle cx="19" cy="7.5" r="1"/>',
  bloom:
    '<circle cx="12" cy="12" r="2.2"/><path d="M12 9.8C9 8 9.5 5 12 4c2.5 1 3 4 0 5.8ZM14.2 12c1.8-3 4.8-2.5 5.8 0-1 2.5-4 3-5.8 0ZM12 14.2c3 1.8 2.5 4.8 0 5.8-2.5-1-3-4 0-5.8ZM9.8 12c-1.8 3-4.8 2.5-5.8 0 1-2.5 4-3 5.8 0Z"/>',
  leaf:
    '<path d="M19 5C11 5 6 9 6 15c0 2 1 3 3 3 6 0 10-5 10-13Z"/><path d="M5 20c2-5 5-8 10-11"/>',
  beacon:
    '<path d="M9 9h6l2 11H7L9 9Z"/><path d="M10 9V7h4v2M8 6l-2-2M16 6l2-2M12 4V2"/><path d="M9 14h6"/>',
  rings:
    '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="2"/>',
  flag:
    '<path d="M6 21V4"/><path d="M6 5c4-2 7 2 12 0v8c-5 2-8-2-12 0"/>',
  wind:
    '<path d="M3 8h12c2.5 0 2.5-4 0-4-1.4 0-2 .8-2.2 1.7M3 12h17c2 0 2 3.5-.5 3.5-1.2 0-1.8-.6-2-1.4M3 16h8"/>',
  page:
    '<path d="M6 4h12v16H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  waves:
    '<path d="M3 8c2.5-2 5 2 7.5 0s5-2 7.5 0 4 1 4 1M3 13c2.5-2 5 2 7.5 0s5-2 7.5 0 4 1 4 1M3 18c2.5-2 5 2 7.5 0s5-2 7.5 0 4 1 4 1"/>',
  garden:
    '<path d="M12 21v-9M12 16c-3 0-5-1.8-5-4 2.8 0 5 1.5 5 4ZM12 14c3 0 5-1.8 5-4-2.8 0-5 1.5-5 4Z"/><circle cx="8" cy="8" r="1.4"/><circle cx="15.5" cy="6.5" r="1.2"/>',
  echo:
    '<path d="M5 18a8 8 0 1 1 14 0M8 18a5 5 0 1 1 8 0M11 18a2 2 0 1 1 2 0"/><circle cx="12" cy="18" r=".8"/>',
  sail:
    '<path d="M12 4v13M12 6c4 2 6 5 6 9H12M4 16h16l-3 4H7l-3-4Z"/>',
  gem:
    '<path d="m7 4 10 0 3 5-8 11L4 9l3-5Z"/><path d="M4 9h16M9 4l3 16 3-16"/>',
  aurora:
    '<path d="M5 21c4-3 2-7 6-10s1-5 4-7M10 21c4-3 2-7 6-10s1-4 3-6M15 21c2-2 2-4 4-6"/>',
  peaks:
    '<path d="m2 19 6-11 4 7 3-5 7 9H2Z"/><path d="m8 10 1.5 2L11 10M14.8 12l.8 1.2.9-1.5"/>',
  compass:
    '<circle cx="12" cy="12" r="8"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/><circle cx="12" cy="12" r="1"/>',
  flame:
    '<path d="M12 21c4 0 7-2.8 7-6.8 0-5.2-5.2-7.4-4.5-12.2-3 1.2-5.2 4.3-5.2 7.1 0 1.4.4 2.2-.7 2.2-1.4 0-2.3-1.7-1.8-3.9C5 9.5 4 11.5 4 14.2 4 18.2 7.8 21 12 21Z"/>',
  candle:
    '<path d="M9 12h6v9H9zM12 12V9"/><path d="M12 9c-2.2-1.2-2-4.3.4-5.5.5 2.7 2.2 3.1 2 5.5-.7.6-1.6.8-2.4 0Z"/>',
  crescent:
    '<path d="M17.5 18.5A8 8 0 0 1 10 4c-4.6 1.4-7 6.6-5 11.1 2 4.4 7.1 6.1 11.3 4.2l1.2-.8Z"/>',
  crown:
    '<path d="m5 8 3 3 4-6 4 6 3-3-2 10H7L5 8Z"/><path d="M8 21h8"/>',
  spark:
    '<path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5L12 3Z"/><path d="m19 17 .6 2.4L22 20l-2.4.6L19 23l-.6-2.4L16 20l2.4-.6L19 17Z"/>',
  moon:
    '<path d="M18 17.5A7 7 0 0 1 10.5 6c-4 1.2-6 5.8-4.2 9.7 1.8 3.8 6.4 5.3 10.2 3.2l1.5-1.4Z"/><path d="m17 5 .6 1.7L19.5 7l-1.9.4L17 9l-.5-1.6L14.5 7l2-.3L17 5Z"/>',
  sunrise:
    '<path d="M3 19h18M5 19a7 7 0 0 1 14 0"/><path d="M12 3v3M4.5 10.5l2 2M19.5 10.5l-2 2M2 15h2M20 15h2"/>',
  waves:
    '<path d="M3 8c2.5-2 5 2 7.5 0S15.5 6 18 8s4 1 4 1M3 13c2.5-2 5 2 7.5 0s5-2 7.5 0 4 1 4 1M3 18c2.5-2 5 2 7.5 0s5-2 7.5 0 4 1 4 1"/>',
};

const elements = {
  todayLabel: document.querySelector("#todayLabel"),
  heroDescription: document.querySelector("#heroDescription"),
  previousDayButton: document.querySelector("#previousDayButton"),
  previousDayButtonText: document.querySelector("#previousDayButtonText"),
  checkinButton: document.querySelector("#checkinButton"),
  manualButton: document.querySelector("#manualButton"),
  todayStatusBadge: document.querySelector("#todayStatusBadge"),
  todayDuration: document.querySelector("#todayDuration"),
  todayDurationCaption: document.querySelector("#todayDurationCaption"),
  thresholdText: document.querySelector("#thresholdText"),
  meterMessage: document.querySelector("#meterMessage"),
  gaugeProgress: document.querySelector("#gaugeProgress"),
  streakDays: document.querySelector("#streakDays"),
  calendarYear: document.querySelector("#calendarYear"),
  previousYear: document.querySelector("#previousYear"),
  nextYear: document.querySelector("#nextYear"),
  monthRow: document.querySelector("#monthRow"),
  heatmap: document.querySelector("#heatmap"),
  calendarScroll: document.querySelector("#calendarScroll"),
  yearSummary: document.querySelector("#yearSummary"),
  exerciseStreak: document.querySelector("#exerciseStreak"),
  exerciseWeekRange: document.querySelector("#exerciseWeekRange"),
  exerciseWeekPlan: document.querySelector("#exerciseWeekPlan"),
  exerciseTodayDay: document.querySelector("#exerciseTodayDay"),
  exerciseTodayDate: document.querySelector("#exerciseTodayDate"),
  exerciseTodayStatus: document.querySelector("#exerciseTodayStatus"),
  exerciseStarGrid: document.querySelector("#exerciseStarGrid"),
  dayCardTitle: document.querySelector("#dayCardTitle"),
  dayDetail: document.querySelector("#dayDetail"),
  deleteRecordButton: document.querySelector("#deleteRecordButton"),
  recentList: document.querySelector("#recentList"),
  recordCount: document.querySelector("#recordCount"),
  statRecorded: document.querySelector("#statRecorded"),
  statRate: document.querySelector("#statRate"),
  statAverage: document.querySelector("#statAverage"),
  badgeCount: document.querySelector("#badgeCount"),
  achievementStreak: document.querySelector("#achievementStreak"),
  nextBadgeCount: document.querySelector("#nextBadgeCount"),
  latestDeposit: document.querySelector("#latestDeposit"),
  savedTimeFormula: document.querySelector("#savedTimeFormula"),
  nextBadgeText: document.querySelector("#nextBadgeText"),
  fiveDayBadgeTrack: document.querySelector("#fiveDayBadgeTrack"),
  specialMedalGrid: document.querySelector("#specialMedalGrid"),
  savedTimeText: document.querySelector("#savedTimeText"),
  weeklyStatusBadge: document.querySelector("#weeklyStatusBadge"),
  weeklyReportSelect: document.querySelector("#weeklyReportSelect"),
  weeklyExportLink: document.querySelector("#weeklyExportLink"),
  weeklyReportBody: document.querySelector("#weeklyReportBody"),
  journalButton: document.querySelector("#journalButton"),
  journalDialog: document.querySelector("#journalDialog"),
  journalCount: document.querySelector("#journalCount"),
  journalExportLink: document.querySelector("#journalExportLink"),
  journalIndexView: document.querySelector("#journalIndexView"),
  journalIndex: document.querySelector("#journalIndex"),
  journalEmpty: document.querySelector("#journalEmpty"),
  journalDetailView: document.querySelector("#journalDetailView"),
  journalDetailDate: document.querySelector("#journalDetailDate"),
  journalDetailMeta: document.querySelector("#journalDetailMeta"),
  journalDetailText: document.querySelector("#journalDetailText"),
  journalDetailSource: document.querySelector("#journalDetailSource"),
  journalBackButton: document.querySelector("#journalBackButton"),
  checkinDialog: document.querySelector("#checkinDialog"),
  checkinForm: document.querySelector("#checkinForm"),
  checkinDialogTitle: document.querySelector("#checkinDialogTitle"),
  checkinDate: document.querySelector("#checkinDate"),
  existingRecordNote: document.querySelector("#existingRecordNote"),
  uploadZone: document.querySelector("#uploadZone"),
  screenshotInput: document.querySelector("#screenshotInput"),
  uploadLabel: document.querySelector("#uploadLabel"),
  previewPanel: document.querySelector("#previewPanel"),
  screenshotPreview: document.querySelector("#screenshotPreview"),
  previewFileName: document.querySelector("#previewFileName"),
  replaceScreenshot: document.querySelector("#replaceScreenshot"),
  aiStatus: document.querySelector("#aiStatus"),
  durationHours: document.querySelector("#durationHours"),
  durationMinutes: document.querySelector("#durationMinutes"),
  durationVerdict: document.querySelector("#durationVerdict"),
  recognizedEvidence: document.querySelector("#recognizedEvidence"),
  checkinExercisePlan: document.querySelector("#checkinExercisePlan"),
  exerciseStatusInputs: document.querySelectorAll(
    'input[name="exerciseStatus"]',
  ),
  exerciseOtherField: document.querySelector("#exerciseOtherField"),
  exerciseOtherNote: document.querySelector("#exerciseOtherNote"),
  checkinJournal: document.querySelector("#checkinJournal"),
  saveCheckinButton: document.querySelector("#saveCheckinButton"),
  settingsButton: document.querySelector("#settingsButton"),
  settingsDialog: document.querySelector("#settingsDialog"),
  settingsForm: document.querySelector("#settingsForm"),
  weekdayThresholdHours: document.querySelector("#weekdayThresholdHours"),
  weekdayThresholdMinutes: document.querySelector("#weekdayThresholdMinutes"),
  weekendThresholdHours: document.querySelector("#weekendThresholdHours"),
  weekendThresholdMinutes: document.querySelector("#weekendThresholdMinutes"),
  weeklyThresholdHours: document.querySelector("#weeklyThresholdHours"),
  weeklyThresholdMinutes: document.querySelector("#weeklyThresholdMinutes"),
  planMonday: document.querySelector("#planMonday"),
  planTuesday: document.querySelector("#planTuesday"),
  planWednesday: document.querySelector("#planWednesday"),
  planThursday: document.querySelector("#planThursday"),
  planFriday: document.querySelector("#planFriday"),
  planSaturday: document.querySelector("#planSaturday"),
  planSunday: document.querySelector("#planSunday"),
  aiConnectionTitle: document.querySelector("#aiConnectionTitle"),
  aiConnectionText: document.querySelector("#aiConnectionText"),
  aiConnectionBadge: document.querySelector("#aiConnectionBadge"),
  toastRegion: document.querySelector("#toastRegion"),
};

function localDateString(date) {
  return [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function parseDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function dateFromUtc(date) {
  return [
    String(date.getUTCFullYear()).padStart(4, "0"),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

function addUtcDays(date, count) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + count);
  return next;
}

function addLocalDays(dateString, count) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day + count);
  return localDateString(date);
}

function getDailyLimitForDate(dateString) {
  const weekday = parseDate(dateString).getUTCDay();
  return weekday === 0 || weekday >= 5
    ? state.weekendLimitMinutes
    : state.weekdayLimitMinutes;
}

function getExercisePlanForDate(dateString) {
  const weekday = parseDate(dateString).getUTCDay();
  return state.exercisePlan[weekday] || "";
}

function getWeekStartDate(dateString) {
  const date = parseDate(dateString);
  const daysSinceMonday = (date.getUTCDay() + 6) % 7;
  return dateFromUtc(addUtcDays(date, -daysSinceMonday));
}

function evaluateRecordPlan(dateString, durationMinutes) {
  const dailyLimitMinutes = getDailyLimitForDate(dateString);
  const weekStart = getWeekStartDate(dateString);
  const weeklyTotalMinutes =
    state.records
      .filter(
        (record) =>
          record.date !== dateString &&
          getWeekStartDate(record.date) === weekStart,
      )
      .reduce((sum, record) => sum + record.durationMinutes, 0) +
    durationMinutes;
  const overReasons = [];
  if (durationMinutes > dailyLimitMinutes) overReasons.push("daily");
  if (weeklyTotalMinutes > state.weeklyLimitMinutes) overReasons.push("weekly");

  return {
    dailyLimitMinutes,
    weeklyLimitMinutes: state.weeklyLimitMinutes,
    weeklyTotalMinutes,
    weekStart,
    overReasons,
    met: overReasons.length === 0,
  };
}

function formatDateLong(dateString) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
    timeZone: "UTC",
  }).format(parseDate(dateString));
}

function formatMonthDay(dateString) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parseDate(dateString));
}

function formatMinutes(totalMinutes, compact = false) {
  if (totalMinutes === null || totalMinutes === undefined) return "—";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (compact) {
    if (hours === 0) return `${minutes} 分钟`;
    if (minutes === 0) return `${hours} 小时`;
    return `${hours} 小时 ${minutes} 分`;
  }
  if (hours === 0) return `${minutes} 分钟`;
  if (minutes === 0) return `${hours} 小时`;
  return `${hours} 小时 ${minutes} 分`;
}

function formatGaugeMinutes(totalMinutes) {
  if (totalMinutes < 60) return String(totalMinutes);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}:${String(minutes).padStart(2, "0")}`;
}

function formatLedgerBalance(totalMinutes) {
  const safeMinutes = Math.max(0, Number(totalMinutes) || 0);
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;
  return `${hours}:${String(minutes).padStart(2, "0")}`;
}

function createAchievementIcon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML =
    ACHIEVEMENT_ICON_SVGS[name] || ACHIEVEMENT_ICON_SVGS.spark;
  return svg;
}

function buildFiveDayBadgeShowcase(achievements) {
  const badges = [...(achievements.fiveDayBadges || [])];
  const existingThresholds = new Set(
    badges.map((badge) => Number(badge.threshold)),
  );
  const recordedDays = Number(state.stats.recordedDays) || 0;

  for (
    let threshold = 5;
    badges.length < FIVE_DAY_BADGE_TITLES.length;
    threshold += 5
  ) {
    if (existingThresholds.has(threshold)) continue;
    const tier = Math.floor(threshold / 5) - 1;
    badges.push({
      id: `days-${threshold}`,
      type: "five-day",
      threshold,
      title: FIVE_DAY_BADGE_TITLES[tier] || `第 ${threshold} 天`,
      unlocked: recordedDays >= threshold,
    });
  }

  return badges.sort((a, b) => a.threshold - b.threshold);
}

function getRecord(date) {
  return state.records.find((record) => record.date === date) || null;
}

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || `请求失败（HTTP ${response.status}）`);
    error.code = payload.error;
    error.status = response.status;
    throw error;
  }
  return payload;
}

async function loadDashboard() {
  try {
    const payload = await api("/api/dashboard");
    state.today = payload.today;
    state.weekdayLimitMinutes =
      payload.settings.weekdayLimitMinutes ?? payload.settings.thresholdMinutes;
    state.weekendLimitMinutes =
      payload.settings.weekendLimitMinutes ?? 360;
    state.weeklyLimitMinutes =
      payload.settings.weeklyLimitMinutes ?? 2040;
    state.exercisePlan = Array.isArray(payload.settings.exercisePlan)
      ? payload.settings.exercisePlan
      : [];
    state.exercise = payload.exercise || state.exercise;
    state.exercisePlan = Array.isArray(payload.settings.exercisePlan)
      ? payload.settings.exercisePlan
      : [];
    state.exercise = payload.exercise || {
      completedDays: 0,
      currentStreak: 0,
    };
    state.ai = payload.settings.ai;
    state.records = payload.records;
    state.stats = payload.stats;
    state.achievements = payload.achievements;
    state.weeklyReportSchedule = payload.weeklyReports;
    state.selectedDate = getRecord(state.today) ? state.today : state.records[0]?.date || state.today;
    state.calendarYear = Number(state.today.slice(0, 4));
    renderAll();
    loadWeeklyReports();
  } catch (error) {
    showToast("无法读取本地记录，请确认服务仍在运行。", true);
    console.error(error);
  }
}

function renderAll() {
  renderToday();
  renderCalendar();
  renderExercise();
  renderDayDetail(state.selectedDate);
  renderRecentRecords();
  renderStats();
  renderAchievements();
  renderSettingsSummary();
}

function renderToday() {
  const yesterday = addLocalDays(state.today, -1);
  const record = getRecord(yesterday);
  const date = new Date(`${state.today}T00:00:00`);
  const weekday = new Intl.DateTimeFormat("zh-CN", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
  const todayLimitMinutes = getDailyLimitForDate(state.today);

  elements.todayLabel.textContent = `${weekday} / ${date.getFullYear()}`;
  elements.thresholdText.textContent = formatMinutes(todayLimitMinutes, true);
  elements.streakDays.textContent = String(state.stats.currentStreak || 0);
  elements.checkinButton.textContent = "今日打卡";
  elements.previousDayButtonText.textContent = "昨日打卡";

  elements.todayStatusBadge.className = "status-badge is-empty";
  elements.gaugeProgress.setAttribute("class", "gauge-progress is-empty");
  elements.gaugeProgress.style.strokeDashoffset = "364.42";

  if (!record) {
    elements.todayDuration.textContent = "—";
    elements.todayDurationCaption.textContent = "尚未打卡";
    elements.todayStatusBadge.textContent = "待记录";
    elements.heroDescription.textContent =
      "昨天还没有留下记录；如果今天已经结束，也可以直接上传今日截图。";
    elements.meterMessage.textContent = `本周已记录 ${formatMinutes(state.stats.currentWeekMinutes || 0, true)} / ${formatMinutes(state.weeklyLimitMinutes, true)}。`;
    return;
  }

  const recordDailyLimit = record.dailyLimitMinutes || todayLimitMinutes;
  const ratio = Math.min(record.durationMinutes / recordDailyLimit, 1);
  const dashOffset = 364.42 * (1 - ratio);
  const isMet = record.status === "met";
  elements.todayDuration.textContent = formatGaugeMinutes(record.durationMinutes);
  elements.todayDurationCaption.textContent =
    record.durationMinutes >= 60
      ? "昨日 · 时 : 分"
      : "昨日 · 分钟";
  elements.todayStatusBadge.textContent = isMet ? "达标" : "超标";
  elements.todayStatusBadge.className = `status-badge ${isMet ? "is-met" : "is-over"}`;
  elements.gaugeProgress.setAttribute(
    "class",
    `gauge-progress ${isMet ? "" : "is-over"}`,
  );
  elements.gaugeProgress.style.strokeDashoffset = String(dashOffset);

  if (isMet) {
    const remaining = recordDailyLimit - record.durationMinutes;
    elements.heroDescription.textContent = `昨天守住了屏幕边界，距离当日上限还有 ${formatMinutes(remaining, true)}。`;
    elements.meterMessage.textContent = `本周累计 ${formatMinutes(record.weeklyTotalMinutes, true)} / ${formatMinutes(record.weeklyLimitMinutes, true)}。`;
  } else {
    const dailyExcess = Math.max(0, record.durationMinutes - recordDailyLimit);
    const weeklyExcess = Math.max(
      0,
      record.weeklyTotalMinutes - record.weeklyLimitMinutes,
    );
    if (record.overReason === "weekly") {
      elements.heroDescription.textContent = `昨天虽未超过 ${formatMinutes(recordDailyLimit, true)}，但本周累计超过总上限 ${formatMinutes(weeklyExcess, true)}。`;
      elements.meterMessage.textContent = `本周累计 ${formatMinutes(record.weeklyTotalMinutes, true)} / ${formatMinutes(record.weeklyLimitMinutes, true)}。`;
    } else {
      elements.heroDescription.textContent =
        dailyExcess > 0
          ? `昨天比当日上限多用了 ${formatMinutes(dailyExcess, true)}。今天把边界重新找回来。`
          : "昨天的总量触碰了屏幕边界。";
      elements.meterMessage.textContent =
        weeklyExcess > 0
          ? `本周累计超出 ${formatMinutes(weeklyExcess, true)}。`
          : `超出 ${formatMinutes(dailyExcess, true)}，记录它，也是一种进步。`;
    }
  }
}

function renderCalendar() {
  elements.calendarYear.textContent = String(state.calendarYear);
  elements.nextYear.disabled = state.calendarYear >= Number(state.today.slice(0, 4));

  const firstDay = new Date(Date.UTC(state.calendarYear, 0, 1));
  const lastDay = new Date(Date.UTC(state.calendarYear, 11, 31));
  const gridStart = addUtcDays(firstDay, -firstDay.getUTCDay());
  const gridEnd = addUtcDays(lastDay, 6 - lastDay.getUTCDay());
  const totalDays =
    Math.round((gridEnd.getTime() - gridStart.getTime()) / 86_400_000) + 1;
  const weeks = totalDays / 7;

  elements.monthRow.style.setProperty("--weeks", String(weeks));
  elements.monthRow.replaceChildren();
  elements.heatmap.replaceChildren();

  const recordMap = new Map(state.records.map((record) => [record.date, record]));
  const firstDayOfMonthCols = [];
  for (let month = 0; month < 12; month += 1) {
    const monthStart = new Date(Date.UTC(state.calendarYear, month, 1));
    const col = Math.floor(
      (monthStart.getTime() - gridStart.getTime()) / 86_400_000 / 7,
    );
    firstDayOfMonthCols.push(col);
  }

  firstDayOfMonthCols.forEach((col, month) => {
    const label = document.createElement("span");
    label.style.gridColumn = String(col + 1);
    label.textContent = `${month + 1}月`;
    elements.monthRow.append(label);
  });

  let yearRecorded = 0;
  let yearCompliant = 0;

  for (let index = 0; index < totalDays; index += 1) {
    const date = addUtcDays(gridStart, index);
    const dateString = dateFromUtc(date);
    const inYear = date.getUTCFullYear() === state.calendarYear;
    const isFuture = dateString > state.today;
    const record = inYear ? recordMap.get(dateString) : null;

    if (record) {
      yearRecorded += 1;
      if (record.status === "met") yearCompliant += 1;
    }

    const cell = document.createElement(record ? "button" : "span");
    if (record) cell.type = "button";
    cell.className = "heat-cell";
    if (!inYear) cell.classList.add("is-outside");
    if (isFuture && inYear) cell.classList.add("is-future");
    if (record) cell.classList.add(record.status === "met" ? "is-met" : "is-over");
    if (dateString === state.today) cell.classList.add("is-today");
    if (dateString === state.selectedDate && record) {
      cell.setAttribute("aria-current", "true");
    }

    const statusText = record
      ? `${formatMinutes(record.durationMinutes, true)}，${record.status === "met" ? "达标" : "超标"}`
      : isFuture
        ? "未来"
        : "未记录";
    cell.title = `${formatMonthDay(dateString)}：${statusText}`;
    cell.setAttribute("role", "gridcell");
    cell.setAttribute("aria-label", `${formatDateLong(dateString)}，${statusText}`);

    if (record) {
      cell.dataset.tooltip = `${formatMonthDay(dateString)} · ${statusText}`;
      cell.addEventListener("click", () => {
        state.selectedDate = record.date;
        renderCalendar();
        renderDayDetail(record.date);
        document.querySelector(".day-card").scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
    }
    elements.heatmap.append(cell);
  }

  if (yearRecorded === 0) {
    elements.yearSummary.textContent = `${state.calendarYear} 年还没有记录，第一格从今天开始。`;
  } else {
    const rate = Math.round((yearCompliant / yearRecorded) * 100);
    elements.yearSummary.textContent = `${state.calendarYear} 年记录了 ${yearRecorded} 天，其中 ${yearCompliant} 天达标，达标率 ${rate}%。`;
  }

  requestAnimationFrame(() => {
    elements.calendarScroll.scrollLeft =
      elements.calendarScroll.scrollWidth;
  });
}

function renderExercise() {
  elements.exerciseStreak.textContent = String(
    state.exercise?.currentStreak || 0,
  );
  const weekStart = getWeekStartDate(state.today);
  const weekStartDate = parseDate(weekStart);
  const weekEnd = dateFromUtc(addUtcDays(weekStartDate, 6));
  elements.exerciseWeekRange.textContent =
    `${formatMonthDay(weekStart)} — ${formatMonthDay(weekEnd)}`;
  const weekdayNames = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const todayDate = parseDate(state.today);
  const todayRecord = getRecord(state.today);
  const todayStatus = todayRecord?.exerciseStatus || null;
  const weekdayIndex = (todayDate.getUTCDay() + 6) % 7;
  elements.exerciseTodayDay.textContent = weekdayNames[weekdayIndex];
  elements.exerciseTodayDate.textContent = formatMonthDay(state.today);
  const planText = getExercisePlanForDate(state.today) || "自由安排";
  elements.exerciseWeekPlan.textContent =
    todayStatus === "other" && todayRecord?.exerciseNote
      ? `${planText}\n其他：${todayRecord.exerciseNote}`
      : planText;
  const todayStatusInfo = exerciseStatusInfo(todayStatus, state.today);
  elements.exerciseTodayStatus.className =
    `exercise-status ${todayStatusInfo.className}`;
  elements.exerciseTodayStatus.textContent = todayStatusInfo.label;

  elements.exerciseStarGrid.replaceChildren();
  const starStart = addUtcDays(weekStartDate, -11 * 7);
  for (let index = 0; index < 12 * 7; index += 1) {
    const date = dateFromUtc(addUtcDays(starStart, index));
    const record = getRecord(date);
    const cell = document.createElement("span");
    cell.className = "exercise-star-cell";
    if (record?.exerciseStatus === "completed") {
      cell.classList.add("is-completed");
      cell.textContent = "★";
    }
    if (date === state.today) cell.classList.add("is-today");
    if (date > state.today) cell.classList.add("is-future");
    const statusInfo = exerciseStatusInfo(record?.exerciseStatus || null, date);
    cell.title = `${formatDateLong(date)} · ${statusInfo.label}`;
    cell.setAttribute(
      "aria-label",
      `${formatDateLong(date)}，运动${statusInfo.label}`,
    );
    elements.exerciseStarGrid.append(cell);
  }
}

function exerciseStatusInfo(status, date) {
  if (status === "completed") {
    return { label: "完成", className: "is-completed" };
  }
  if (status === "incomplete") {
    return { label: "未完成", className: "is-incomplete" };
  }
  if (status === "other") {
    return { label: "其他", className: "is-other" };
  }
  return {
    label: date > state.today ? "待进行" : "未记录",
    className: "is-missing",
  };
}

function renderDayDetail(date) {
  const record = getRecord(date);
  elements.deleteRecordButton.hidden = !record;

  if (!record) {
    elements.dayCardTitle.textContent =
      date === state.today ? "今天" : formatMonthDay(date);
    elements.dayDetail.replaceChildren(createEmptyDay(date));
    return;
  }

  elements.dayCardTitle.textContent =
    date === state.today ? "今天" : formatMonthDay(date);

  const wrapper = document.createElement("div");
  wrapper.className = "record-detail";

  const main = document.createElement("div");
  main.className = "record-main";

  const dateLine = document.createElement("p");
  dateLine.className = "record-date";
  dateLine.textContent = formatDateLong(record.date);

  const duration = document.createElement("p");
  duration.className = "record-duration";
  const hours = Math.floor(record.durationMinutes / 60);
  const minutes = record.durationMinutes % 60;
  duration.textContent = hours > 0 ? `${hours} 小时 ` : "";
  const minuteNode = document.createElement("small");
  minuteNode.textContent = hours > 0 ? `${minutes} 分钟` : `${record.durationMinutes} 分钟`;
  if (hours > 0) duration.append(minuteNode);

  const verdict = document.createElement("p");
  verdict.className = `record-verdict ${record.status === "over" ? "is-over" : ""}`;
  const dailyLimit = record.dailyLimitMinutes || getDailyLimitForDate(record.date);
  const weeklyTotal = record.weeklyTotalMinutes ?? record.durationMinutes;
  const weeklyLimit = record.weeklyLimitMinutes || state.weeklyLimitMinutes;
  const dailyExcess = Math.max(0, record.durationMinutes - dailyLimit);
  const weeklyExcess = Math.max(0, weeklyTotal - weeklyLimit);
  verdict.textContent =
    record.status === "met"
      ? `单日达标 · 本周累计 ${formatMinutes(weeklyTotal, true)} / ${formatMinutes(weeklyLimit, true)}`
      : record.overReason === "weekly"
        ? `单日未超限 · 本周累计超出 ${formatMinutes(weeklyExcess, true)}`
        : `单日超出 ${formatMinutes(dailyExcess, true)} · 本周累计 ${formatMinutes(weeklyTotal, true)}`;

  main.append(
    dateLine,
    duration,
    verdict,
    createRecordExerciseDetail(record),
  );

  const journal = record.journal || record.note;
  if (journal) {
    const note = document.createElement("blockquote");
    note.className = `record-note ${record.status === "over" ? "is-over" : ""}`;
    note.textContent = `“${journal}”`;
    main.append(note);
  }

  const image = document.createElement("div");
  image.className = "record-image";
  if (record.imageUrl) {
    const imageElement = document.createElement("img");
    imageElement.src = record.imageUrl;
    imageElement.alt = `${formatMonthDay(record.date)}屏幕使用时长截图`;
    imageElement.loading = "lazy";
    const imageLink = document.createElement("a");
    imageLink.href = record.imageUrl;
    imageLink.target = "_blank";
    imageLink.rel = "noopener";
    imageLink.textContent = "查看原图";
    image.append(imageElement, imageLink);
  } else {
    const placeholder = document.createElement("span");
    placeholder.className = "image-placeholder";
    placeholder.textContent = "手动记录，没有截图";
    image.append(placeholder);
  }

  wrapper.append(main, image);
  elements.dayDetail.replaceChildren(wrapper);
}

function createRecordExerciseDetail(record) {
  const plan = getExercisePlanForDate(record.date) || "没有固定运动计划";
  const status = record.exerciseStatus || null;
  const statusInfo = exerciseStatusInfo(status, record.date);
  const wrapper = document.createElement("div");
  wrapper.className = `record-exercise-detail ${statusInfo.className}`;

  const icon = document.createElement("span");
  icon.className = "record-exercise-icon";
  icon.textContent = status === "completed" ? "★" : "·";

  const copy = document.createElement("div");
  copy.className = "record-exercise-copy";
  const heading = document.createElement("strong");
  heading.textContent = `运动计划 · ${statusInfo.label}`;
  const planText = document.createElement("p");
  planText.textContent = plan;
  copy.append(heading, planText);
  if (status === "other" && record.exerciseNote) {
    const note = document.createElement("small");
    note.textContent = `其他：${record.exerciseNote}`;
    copy.append(note);
  }

  wrapper.append(icon, copy);
  return wrapper;
}

function createEmptyDay(date) {
  const wrapper = document.createElement("div");
  wrapper.className = "empty-day";

  const orbit = document.createElement("div");
  orbit.className = "empty-orbit";
  orbit.setAttribute("aria-hidden", "true");
  orbit.append(document.createElement("span"));

  const copy = document.createElement("div");
  const title = document.createElement("strong");
  const body = document.createElement("p");
  if (date === state.today) {
    title.textContent = "今天还没有留下记录";
    body.textContent = "上传一张屏幕使用时长截图，完成第一次打卡。";
  } else {
    title.textContent = "这一天没有打卡";
    body.textContent = "选择今天上传截图，明天的日历会继续向前生长。";
  }
  copy.append(title, body);
  wrapper.append(orbit, copy);
  return wrapper;
}

function renderRecentRecords() {
  const recentRecords = state.records.slice(0, 6);
  elements.recordCount.textContent = `${state.stats.recordedDays || 0} 天`;
  elements.recentList.replaceChildren();

  if (recentRecords.length === 0) {
    const empty = document.createElement("div");
    empty.className = "recent-empty";
    empty.textContent = "还没有记录。上传第一张截图，这里会出现你克制过的日子。";
    elements.recentList.append(empty);
    return;
  }

  recentRecords.forEach((record) => {
    const date = parseDate(record.date);
    const button = document.createElement("button");
    button.className = "recent-item";
    button.type = "button";
    button.addEventListener("click", () => {
      state.selectedDate = record.date;
      renderCalendar();
      renderDayDetail(record.date);
      document.querySelector(".day-card").scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });

    const dateBox = document.createElement("span");
    dateBox.className = "recent-date";
    const month = document.createElement("small");
    month.textContent = `${date.getUTCMonth() + 1}月`;
    const day = document.createElement("strong");
    day.textContent = String(date.getUTCDate()).padStart(2, "0");
    dateBox.append(month, day);

    const copy = document.createElement("span");
    copy.className = "recent-copy";
    const title = document.createElement("strong");
    title.textContent = formatMinutes(record.durationMinutes, true);
    const note = document.createElement("span");
    note.textContent =
      record.journal ||
      record.note ||
      (record.status === "met" ? "守住了每日上限" : "超出了每日上限");
    copy.append(title, note);

    const status = document.createElement("span");
    status.className = `recent-status ${record.status === "over" ? "is-over" : ""}`;
    status.title = record.status === "met" ? "达标" : "超标";

    button.append(dateBox, copy, status);
    elements.recentList.append(button);
  });
}

function renderStats() {
  elements.statRecorded.textContent = `${state.stats.recordedDays || 0} 天`;
  elements.statRate.textContent =
    state.stats.complianceRate === null ? "—" : `${state.stats.complianceRate}%`;
  elements.statAverage.textContent =
    state.stats.averageMinutes === null
      ? "—"
      : formatMinutes(state.stats.averageMinutes, true);
}

function renderAchievements() {
  const achievements = state.achievements;
  if (!achievements) return;

  elements.badgeCount.textContent = String(achievements.earnedCount || 0);
  elements.achievementStreak.textContent = String(
    achievements.currentStreak || 0,
  );
  elements.nextBadgeCount.textContent = String(achievements.nextFiveDayIn || 5);
  elements.savedTimeText.textContent = formatLedgerBalance(
    achievements.savedMinutes,
  );
  elements.savedTimeText.setAttribute(
    "aria-label",
    `屏幕外时间存款 ${formatMinutes(achievements.savedMinutes || 0, true)}`,
  );

  const latestRecord = state.records[0];
  const baseline = achievements.baselineMinutes || 420;
  if (latestRecord) {
    const latestNet = baseline - latestRecord.durationMinutes;
    const latestSaving = Math.max(0, latestNet);
    elements.latestDeposit.textContent =
      latestSaving > 0
        ? `${formatMonthDay(latestRecord.date)} · 存入 ${formatMinutes(latestSaving, true)}`
        : `${formatMonthDay(latestRecord.date)} · 没有新增存款`;
    elements.savedTimeFormula.textContent =
      latestNet >= 0
        ? `7 小时 − ${formatMinutes(latestRecord.durationMinutes, true)} = ${formatMinutes(latestNet, true)}`
        : `7 小时 − ${formatMinutes(latestRecord.durationMinutes, true)} = −${formatMinutes(Math.abs(latestNet), true)}，当天没有新增存款`;
  } else {
    elements.latestDeposit.textContent = "第一笔存款正在等你";
    elements.savedTimeFormula.textContent =
      "7 小时 − 当天屏幕时长 = 存下来的时间";
  }

  elements.nextBadgeText.textContent =
    achievements.fiveDayBadgeCount === 0
      ? `已经走过 ${achievements.nextFiveDayProgress} 格，再完成 ${achievements.nextFiveDayIn} 次记录，盖下第一枚邮票。`
      : `下一枚邮票还差 ${achievements.nextFiveDayIn} 次记录，当前这一枚进度 ${achievements.nextFiveDayProgress}/5。`;

  elements.fiveDayBadgeTrack.replaceChildren();
  const fiveDayShowcase = buildFiveDayBadgeShowcase(achievements);
  const nextBadge = fiveDayShowcase.find((badge) => !badge.unlocked);
  fiveDayShowcase.forEach((badge) => {
    const item = document.createElement("div");
    item.className = `day-badge ${badge.unlocked ? "" : "is-locked"}`;
    if (badge.id === nextBadge?.id) item.classList.add("is-next");
    const index = document.createElement("span");
    index.className = "stamp-index";
    index.textContent = `第 ${Math.floor(badge.threshold / 5)} 枚 · ${badge.threshold} 次`;
    const seal = document.createElement("div");
    seal.className = "badge-seal";
    const tier = Math.floor(badge.threshold / 5) - 1;
    seal.append(
      createAchievementIcon(FIVE_DAY_ICON_NAMES[tier] || "page"),
    );
    const title = document.createElement("strong");
    title.textContent = badge.title;
    const requirement = document.createElement("span");
    requirement.className = "stamp-requirement";
    requirement.textContent = badge.unlocked ? "已盖下这枚印章" : badge.title === nextBadge?.title ? "正在走向这里" : "尚未抵达";
    const progress = document.createElement("div");
    progress.className = "stamp-progress";
    const filled = badge.unlocked
      ? 5
      : badge.id === nextBadge?.id
        ? achievements.nextFiveDayProgress
        : 0;
    for (let step = 0; step < 5; step += 1) {
      const dot = document.createElement("i");
      if (step < filled) dot.classList.add("is-filled");
      progress.append(dot);
    }
    item.append(index, seal, title, requirement, progress);
    elements.fiveDayBadgeTrack.append(item);
  });

  elements.specialMedalGrid.replaceChildren();
  achievements.specialMedals.forEach((medal) => {
    const item = document.createElement("div");
    item.className = `special-medal ${medal.unlocked ? "" : "is-locked"}`;
    item.classList.add(
      medal.type === "streak" ? "is-streak" : "is-saved",
    );
    item.title = medal.description;
    const seal = document.createElement("div");
    seal.className = "medal-seal";
    seal.append(
      createAchievementIcon(SPECIAL_ICON_NAMES[medal.id] || "spark"),
    );
    const copy = document.createElement("div");
    copy.className = "medal-copy";
    const type = document.createElement("span");
    type.className = "medal-type";
    type.textContent = medal.type === "streak" ? "连续守望" : "屏幕外存款";
    const title = document.createElement("strong");
    title.textContent = medal.title;
    const description = document.createElement("p");
    description.textContent = medal.description;
    const progress = document.createElement("div");
    progress.className = "medal-progress";
    const progressFill = document.createElement("i");
    progressFill.style.width = `${Math.round((medal.progress || 0) * 100)}%`;
    progress.append(progressFill);
    const progressLabel = document.createElement("span");
    progressLabel.className = "medal-progress-label";
    progressLabel.textContent =
      medal.type === "streak"
        ? `${medal.currentValue} / ${medal.threshold} 天`
        : `${formatMinutes(medal.currentValue, true)} / ${formatMinutes(medal.threshold, true)}`;
    copy.append(type, title, description, progress, progressLabel);
    item.append(seal, copy);
    elements.specialMedalGrid.append(item);
  });
}

async function loadWeeklyReports() {
  elements.weeklyStatusBadge.textContent = "正在检查周报";
  elements.weeklyStatusBadge.className = "weekly-status";

  try {
    const payload = await api("/api/weekly-reports");
    state.weeklyReports = payload.reports;
    state.weeklyReportSchedule = payload.schedule;
    state.weeklyGenerationStatus = payload.generationStatus;
    state.weeklyGenerationMessage = payload.generationMessage;

    if (
      !state.selectedReportId ||
      !state.weeklyReports.some(
        (report) => report.id === state.selectedReportId,
      )
    ) {
      state.selectedReportId = state.weeklyReports[0]?.id || null;
    }
    renderWeeklyReports();
  } catch (error) {
    elements.weeklyStatusBadge.textContent = "周报暂不可用";
    elements.weeklyReportBody.replaceChildren(
      createWeeklyEmpty(
        "暂时无法读取周报",
        error.message || "请确认本地服务仍在运行。",
      ),
    );
  }
}

function renderWeeklyReports() {
  const reports = state.weeklyReports;
  elements.weeklyReportSelect.replaceChildren();

  reports.forEach((report) => {
    const option = document.createElement("option");
    option.value = report.id;
    option.textContent = `${formatMonthDay(report.weekStart)} — ${formatMonthDay(report.weekEnd)}`;
    elements.weeklyReportSelect.append(option);
  });
  elements.weeklyReportSelect.hidden = reports.length < 2;
  if (state.selectedReportId) {
    elements.weeklyReportSelect.value = state.selectedReportId;
  }

  const selected =
    reports.find((report) => report.id === state.selectedReportId) ||
    reports[0];
  if (!selected) {
    elements.weeklyStatusBadge.textContent =
      state.weeklyGenerationStatus === "error"
        ? "生成待重试"
        : "等待记录";
    elements.weeklyExportLink.hidden = true;
    const nextDate =
      state.weeklyReportSchedule?.nextScheduledDate ||
      state.weeklyReportSchedule?.startDate;
    const description =
      state.weeklyGenerationMessage ||
      (nextDate
        ? `首份周报将在 ${formatDateLong(nextDate)} 自动生成；若当天没有打开电脑，下次启动时会补生成。`
        : "每周二整理过去七天的屏幕时间和生活札记。");
    elements.weeklyReportBody.replaceChildren(
      createWeeklyEmpty("第一份周报还在路上", description),
    );
    return;
  }

  state.selectedReportId = selected.id;
  elements.weeklyStatusBadge.textContent = `已生成 ${reports.length} 份`;
  elements.weeklyStatusBadge.className = "weekly-status is-ready";
  elements.weeklyExportLink.hidden = false;
  elements.weeklyExportLink.href = `/api/weekly-reports/${selected.id}/export.md`;

  const meta = document.createElement("div");
  meta.className = "weekly-report-meta";
  const titleBlock = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = `${formatMonthDay(selected.weekStart)} — ${formatMonthDay(selected.weekEnd)}`;
  const generated = document.createElement("span");
  generated.textContent = `由 ${selected.model} 于 ${new Date(selected.generatedAt).toLocaleString("zh-CN")} 生成`;
  titleBlock.append(title, generated);

  const metrics = document.createElement("div");
  metrics.className = "weekly-metrics";
  [
    ["记录", `${selected.stats.recordedDays} 天`],
    ["达标", `${selected.stats.compliantDays} 天`],
    ["屏幕外存款", formatMinutes(selected.stats.savedMinutes, true)],
  ].forEach(([label, value]) => {
    const metric = document.createElement("div");
    const metricLabel = document.createElement("span");
    metricLabel.textContent = label;
    const metricValue = document.createElement("strong");
    metricValue.textContent = value;
    metric.append(metricLabel, metricValue);
    metrics.append(metric);
  });
  meta.append(titleBlock, metrics);

  const content = document.createElement("div");
  content.className = "weekly-markdown";
  renderSafeMarkdown(content, selected.content);
  elements.weeklyReportBody.replaceChildren(meta, content);
}

function createWeeklyEmpty(titleText, descriptionText) {
  const wrapper = document.createElement("div");
  wrapper.className = "weekly-empty";
  const orbit = document.createElement("span");
  orbit.className = "weekly-orbit";
  orbit.setAttribute("aria-hidden", "true");
  const copy = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = titleText;
  const description = document.createElement("p");
  description.textContent = descriptionText;
  copy.append(title, description);
  wrapper.append(orbit, copy);
  return wrapper;
}

function renderSafeMarkdown(container, markdown) {
  const lines = String(markdown || "").replace(/\r/g, "").split("\n");
  let activeList = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      activeList = null;
      continue;
    }

    const headingMatch = line.match(/^#{2,4}\s+(.+)$/);
    if (headingMatch) {
      activeList = null;
      const heading = document.createElement("h3");
      heading.textContent = cleanInlineMarkdown(headingMatch[1]);
      container.append(heading);
      continue;
    }

    const listMatch = line.match(/^[-*]\s+(.+)$/);
    if (listMatch) {
      if (!activeList) {
        activeList = document.createElement("ul");
        container.append(activeList);
      }
      const item = document.createElement("li");
      item.textContent = cleanInlineMarkdown(listMatch[1]);
      activeList.append(item);
      continue;
    }

    activeList = null;
    const paragraph = document.createElement("p");
    paragraph.textContent = cleanInlineMarkdown(line);
    container.append(paragraph);
  }
}

function cleanInlineMarkdown(value) {
  return value
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}

function openJournalLibrary() {
  renderJournalLibrary();
  elements.journalDialog.showModal();
}

function renderJournalLibrary() {
  const journals = state.records.filter((record) =>
    String(record.journal || record.note || "").trim(),
  );
  elements.journalCount.textContent = `${journals.length} 篇札记`;
  elements.journalExportLink.hidden = journals.length === 0;
  elements.journalIndexView.hidden = false;
  elements.journalDetailView.hidden = true;
  elements.journalIndex.replaceChildren();
  elements.journalEmpty.hidden = journals.length > 0;
  elements.journalIndex.hidden = journals.length === 0;

  const months = new Map();
  for (const record of journals) {
    const monthKey = record.date.slice(0, 7);
    const monthRecords = months.get(monthKey) || [];
    monthRecords.push(record);
    months.set(monthKey, monthRecords);
  }

  for (const [monthKey, records] of months) {
    const [year, month] = monthKey.split("-").map(Number);
    const section = document.createElement("section");
    section.className = "journal-month";
    const heading = document.createElement("h3");
    heading.className = "journal-month-heading";
    heading.textContent = `${year} 年 ${month} 月`;
    const grid = document.createElement("div");
    grid.className = "journal-grid";

    for (const record of records) {
      grid.append(createJournalCard(record));
    }
    section.append(heading, grid);
    elements.journalIndex.append(section);
  }

  elements.journalIndexView.scrollTop = 0;
}

function createJournalCard(record) {
  const date = parseDate(record.date);
  const journal = String(record.journal || record.note).trim();
  const normalized = journal.replace(/\s+/g, " ");
  const lead = normalized.slice(0, 42);
  const excerpt = normalized.slice(42, 170);
  const button = document.createElement("button");
  button.className = `journal-card ${record.status === "over" ? "is-over" : ""}`;
  button.type = "button";
  button.setAttribute("aria-label", `查看 ${formatDateLong(record.date)} 的札记`);

  const dateBlock = document.createElement("span");
  dateBlock.className = "journal-card-date";
  const day = document.createElement("strong");
  day.textContent = String(date.getUTCDate()).padStart(2, "0");
  const weekday = document.createElement("span");
  weekday.textContent = new Intl.DateTimeFormat("zh-CN", {
    weekday: "short",
    timeZone: "UTC",
  }).format(date);
  dateBlock.append(day, weekday);

  const copy = document.createElement("span");
  copy.className = "journal-card-copy";
  const title = document.createElement("strong");
  title.textContent = `${lead}${normalized.length > 42 ? "…" : ""}`;
  const summary = document.createElement("span");
  summary.textContent = excerpt
    ? `${excerpt}${normalized.length > 170 ? "…" : ""}`
    : "打开查看完整札记";
  copy.append(title, summary);

  const footer = document.createElement("span");
  footer.className = "journal-card-footer";
  const status = document.createElement("span");
  status.textContent = journalStatusLabel(record);
  const duration = document.createElement("span");
  duration.textContent = formatMinutes(record.durationMinutes, true);
  footer.append(status, duration);
  copy.append(footer);

  button.append(dateBlock, copy);
  button.addEventListener("click", () => showJournalDetail(record));
  return button;
}

function showJournalDetail(record) {
  const journal = String(record.journal || record.note).trim();
  elements.journalIndexView.hidden = true;
  elements.journalDetailView.hidden = false;
  elements.journalDetailDate.textContent = formatDateLong(record.date);
  elements.journalDetailMeta.replaceChildren();

  const metadata = [
    formatMinutes(record.durationMinutes, true),
    journalStatusLabel(record),
    `本周累计 ${formatMinutes(record.weeklyTotalMinutes, true)}`,
  ];
  metadata.forEach((text, index) => {
    const chip = document.createElement("span");
    chip.textContent = text;
    if (index === 1 && record.status === "over") chip.classList.add("is-over");
    elements.journalDetailMeta.append(chip);
  });

  elements.journalDetailText.textContent = journal;
  elements.journalDetailText.className =
    `journal-detail-text ${record.status === "over" ? "is-over" : ""}`;
  elements.journalDetailSource.hidden = !record.imageUrl;
  if (record.imageUrl) {
    elements.journalDetailSource.href = record.imageUrl;
  } else {
    elements.journalDetailSource.removeAttribute("href");
  }
}

function journalStatusLabel(record) {
  if (record.status === "met") return "达标";
  return record.overReason === "weekly" ? "本周累计超标" : "单日超标";
}

function renderSettingsSummary() {
  if (state.ai.configured) {
    elements.aiConnectionTitle.textContent = "视觉识别已配置";
    elements.aiConnectionText.textContent = `${state.ai.model} · ${state.ai.endpointHost}`;
    elements.aiConnectionBadge.textContent = "已连接";
    elements.aiConnectionBadge.className = "connection-badge is-on";
  } else {
    elements.aiConnectionTitle.textContent = "尚未配置视觉识别";
    elements.aiConnectionText.textContent =
      "在 .env 中填写 DEEPSEEK_API_KEY 与支持图片的模型后重启服务。手动记录仍可使用。";
    elements.aiConnectionBadge.textContent = "仅手动";
    elements.aiConnectionBadge.className = "connection-badge";
  }
}

function openCheckin(date = state.today, focusManual = false) {
  resetCheckinForm();
  setCheckinDate(date);
  elements.checkinDialog.showModal();
  if (focusManual) {
    requestAnimationFrame(() => elements.durationHours.focus());
  } else {
    requestAnimationFrame(() => elements.screenshotInput.focus());
  }
}

function resetCheckinForm() {
  state.checkinImageData = null;
  state.recognizedMinutes = null;
  state.analyzing = false;
  if (state.checkinPreviewUrl?.startsWith("blob:")) {
    URL.revokeObjectURL(state.checkinPreviewUrl);
  }
  state.checkinPreviewUrl = null;
  elements.screenshotInput.value = "";
  elements.durationHours.value = "";
  elements.durationMinutes.value = "";
  elements.exerciseStatusInputs.forEach((input) => {
    input.checked = false;
  });
  elements.exerciseOtherNote.value = "";
  elements.exerciseOtherField.hidden = true;
  elements.checkinJournal.value = "";
  elements.previewPanel.hidden = true;
  elements.uploadLabel.hidden = false;
  elements.screenshotPreview.removeAttribute("src");
  elements.previewFileName.textContent = "截图";
  elements.saveCheckinButton.disabled = false;
  elements.aiStatus.className = "ai-status";
  elements.aiStatus.lastElementChild.textContent =
    "选择截图后自动识别总使用时长";
  elements.recognizedEvidence.textContent =
    "可以随时手动校正。识别值和图片会一起保存在本机。";
  elements.durationVerdict.textContent = "";
  elements.durationVerdict.className = "mini-verdict";
}

function setCheckinDate(date) {
  elements.checkinDate.value = date;
  elements.checkinDate.max = state.today;
  elements.checkinDialogTitle.textContent =
    date === state.today
      ? "上传今天的屏幕时间"
      : date === addLocalDays(state.today, -1)
        ? "上传昨日的屏幕时间"
        : `补记 ${formatMonthDay(date)} 的屏幕时间`;
  prefillExistingRecord(date);
  updateExercisePlanPreview(date);
}

function updateExercisePlanPreview(date) {
  const plan = getExercisePlanForDate(date);
  elements.checkinExercisePlan.textContent = plan || "当天没有固定运动计划。";
}

function prefillExistingRecord(date) {
  const record = getRecord(date);
  elements.existingRecordNote.hidden = !record;
  if (!record) {
    setExerciseStatus(null, "");
    updateDurationVerdict();
    return;
  }

  elements.existingRecordNote.textContent = `这一天已有记录（${formatMinutes(record.durationMinutes, true)}），保存会覆盖原记录。`;
  if (!state.checkinImageData) {
    elements.durationHours.value = String(Math.floor(record.durationMinutes / 60));
    elements.durationMinutes.value = String(record.durationMinutes % 60);
    elements.checkinJournal.value = record.journal || record.note || "";
    setExerciseStatus(
      record.exerciseStatus || null,
      record.exerciseNote || "",
    );
    state.recognizedMinutes = record.recognizedMinutes ?? null;
    if (record.imageUrl) {
      state.checkinPreviewUrl = record.imageUrl;
      elements.screenshotPreview.src = record.imageUrl;
      elements.previewFileName.textContent = "已有截图";
      elements.previewPanel.hidden = false;
      elements.uploadLabel.hidden = true;
    }
  }
  updateDurationVerdict();
}

function setExerciseStatus(status, note = "") {
  elements.exerciseStatusInputs.forEach((input) => {
    input.checked = input.value === status;
  });
  elements.exerciseOtherNote.value = note;
  elements.exerciseOtherField.hidden = status !== "other";
}

function getSelectedExerciseStatus() {
  return (
    [...elements.exerciseStatusInputs].find((input) => input.checked)?.value ||
    null
  );
}

async function handleFile(file) {
  if (!file) return;
  const hasImageExtension = /\.(jpe?g|png|webp|heic|heif|gif|bmp)$/i.test(file.name);
  if (!file.type.startsWith("image/") && !hasImageExtension) {
    showToast("请选择图片文件。", true);
    return;
  }
  if (file.size > 12 * 1024 * 1024) {
    showToast("截图需小于 12 MB。", true);
    return;
  }

  if (state.checkinPreviewUrl?.startsWith("blob:")) {
    URL.revokeObjectURL(state.checkinPreviewUrl);
  }

  state.checkinPreviewUrl = URL.createObjectURL(file);
  elements.screenshotPreview.src = state.checkinPreviewUrl;
  elements.previewFileName.textContent = file.name;
  elements.previewPanel.hidden = false;
  elements.uploadLabel.hidden = true;

  try {
    state.checkinImageData = await fileToDataUrl(file);
  } catch {
    showToast("无法读取这张图片，请换一张后重试。", true);
    return;
  }

  await analyzeCurrentScreenshot();
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function analyzeCurrentScreenshot() {
  if (!state.checkinImageData || state.analyzing) return;
  state.analyzing = true;
  elements.saveCheckinButton.disabled = true;
  elements.aiStatus.className = "ai-status is-loading";
  elements.aiStatus.lastElementChild.textContent = "正在识别总屏幕使用时长…";

  try {
    const result = await api("/api/analyze", {
      method: "POST",
      body: JSON.stringify({
        date: elements.checkinDate.value,
        imageData: state.checkinImageData,
      }),
    });

    if (result.durationMinutes === null) {
      state.recognizedMinutes = null;
      elements.aiStatus.className = "ai-status is-error";
      elements.aiStatus.lastElementChild.textContent =
        "没有找到总使用时长，请在下方面板手动填写。";
      elements.recognizedEvidence.textContent = result.evidence || "未识别出有效时长。";
    } else {
      state.recognizedMinutes = result.durationMinutes;
      elements.durationHours.value = String(Math.floor(result.durationMinutes / 60));
      elements.durationMinutes.value = String(result.durationMinutes % 60);
      const confidence =
        result.confidence > 0 ? `，置信度 ${Math.round(result.confidence * 100)}%` : "";
      elements.aiStatus.className = "ai-status is-success";
      elements.aiStatus.lastElementChild.textContent = `已识别为 ${formatMinutes(result.durationMinutes, true)}${confidence}。保存前可以校正。`;
      elements.recognizedEvidence.textContent = result.evidence
        ? `识别依据：${result.evidence}`
        : "识别完成，可以在保存前手动校正。";
    }
  } catch (error) {
    state.recognizedMinutes = null;
    elements.aiStatus.className = "ai-status is-error";
    elements.aiStatus.lastElementChild.textContent = error.message;
    elements.recognizedEvidence.textContent =
      error.code === "AI_NOT_CONFIGURED"
        ? "视觉识别尚未开启，但截图仍可保存；请手动填写总使用时长。"
        : "识别没有完成，请手动填写总使用时长。截图仍会保存在本机。";
  } finally {
    state.analyzing = false;
    elements.saveCheckinButton.disabled = false;
    updateDurationVerdict();
  }
}

function getEnteredDuration() {
  const hoursText = elements.durationHours.value.trim();
  const minutesText = elements.durationMinutes.value.trim();
  if (!hoursText && !minutesText) return null;
  const hours = Number(hoursText || 0);
  const minutes = Number(minutesText || 0);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 24 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  const total = hours * 60 + minutes;
  return total <= 1440 ? total : null;
}

function updateDurationVerdict() {
  const duration = getEnteredDuration();
  if (duration === null) {
    elements.durationVerdict.textContent = "";
    elements.durationVerdict.className = "mini-verdict";
    return;
  }
  const date = elements.checkinDate.value || state.today;
  const plan = evaluateRecordPlan(date, duration);
  elements.durationVerdict.textContent = plan.met
    ? `达标 · 当日 ${formatMinutes(plan.dailyLimitMinutes, true)} · 本周 ${formatMinutes(plan.weeklyTotalMinutes, true)}`
    : plan.overReasons.includes("weekly") &&
        !plan.overReasons.includes("daily")
      ? `本周累计超出 ${formatMinutes(plan.weeklyTotalMinutes - plan.weeklyLimitMinutes, true)}`
      : `单日超出 ${formatMinutes(duration - plan.dailyLimitMinutes, true)}`;
  elements.durationVerdict.className = `mini-verdict ${plan.met ? "" : "is-over"}`;
}

async function saveCheckin(event) {
  event.preventDefault();
  const duration = getEnteredDuration();
  if (duration === null) {
    showToast("请填写有效的总使用时长。", true);
    (elements.durationHours.value ? elements.durationMinutes : elements.durationHours).focus();
    return;
  }
  if (elements.checkinDate.value > state.today) {
    showToast("不能为未来日期打卡。", true);
    return;
  }
  const exerciseStatus = getSelectedExerciseStatus();
  const exerciseNote = elements.exerciseOtherNote.value.trim();
  if (exerciseStatus === "other" && !exerciseNote) {
    showToast("选择“其他”时，请填写原因或替代活动。", true);
    elements.exerciseOtherNote.focus();
    return;
  }
  const plan = evaluateRecordPlan(elements.checkinDate.value, duration);

  elements.saveCheckinButton.disabled = true;
  elements.saveCheckinButton.textContent = "正在保存…";
  try {
    await api("/api/checkins", {
      method: "POST",
      body: JSON.stringify({
        date: elements.checkinDate.value,
        durationMinutes: duration,
        recognizedMinutes: state.recognizedMinutes,
        journal: elements.checkinJournal.value,
        exerciseStatus,
        exerciseNote,
        imageData: state.checkinImageData,
      }),
    });
    elements.checkinDialog.close();
    const wasToday = elements.checkinDate.value === state.today;
    state.selectedDate = elements.checkinDate.value;
    await loadDashboard();
    state.selectedDate = wasToday ? state.today : elements.checkinDate.value;
    renderCalendar();
    renderDayDetail(state.selectedDate);
    showToast(
      plan.met
        ? "记录已保存。今天守住了。"
        : "记录已保存。看见偏差，就是调整的开始。",
    );
  } catch (error) {
    showToast(error.message, true);
  } finally {
    elements.saveCheckinButton.disabled = false;
    elements.saveCheckinButton.textContent = "保存这天的记录";
  }
}

async function openSettings() {
  try {
    const payload = await api("/api/dashboard");
    state.today = payload.today;
    state.weekdayLimitMinutes =
      payload.settings.weekdayLimitMinutes ?? payload.settings.thresholdMinutes;
    state.weekendLimitMinutes =
      payload.settings.weekendLimitMinutes ?? 360;
    state.weeklyLimitMinutes =
      payload.settings.weeklyLimitMinutes ?? 2040;
    state.ai = payload.settings.ai;
    state.records = payload.records;
    state.stats = payload.stats;
  } catch (error) {
    showToast("暂时无法确认视觉识别状态，请稍后重试。", true);
    console.error(error);
  }

  mergeDurationInputs(
    elements.weekdayThresholdHours,
    elements.weekdayThresholdMinutes,
    state.weekdayLimitMinutes,
  );
  mergeDurationInputs(
    elements.weekendThresholdHours,
    elements.weekendThresholdMinutes,
    state.weekendLimitMinutes,
  );
  mergeDurationInputs(
    elements.weeklyThresholdHours,
    elements.weeklyThresholdMinutes,
    state.weeklyLimitMinutes,
  );
  renderExercisePlanEditor();
  renderSettingsSummary();
  elements.settingsDialog.showModal();
}

function mergeDurationInputs(hoursElement, minutesElement, totalMinutes) {
  hoursElement.value = String(Math.floor(totalMinutes / 60));
  minutesElement.value = String(totalMinutes % 60);
}

function readDurationInputs(hoursElement, minutesElement, maxHours = 24) {
  const hours = Number(hoursElement.value || 0);
  const minutes = Number(minutesElement.value || 0);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > maxHours ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  const total = hours * 60 + minutes;
  return total >= 15 && total <= maxHours * 60 ? total : null;
}

function renderExercisePlanEditor() {
  const inputs = getExercisePlanInputs();
  Object.entries(inputs).forEach(([weekday, input]) => {
    input.value = state.exercisePlan[Number(weekday)] || "";
  });
}

function getExercisePlanInputs() {
  return {
    1: elements.planMonday,
    2: elements.planTuesday,
    3: elements.planWednesday,
    4: elements.planThursday,
    5: elements.planFriday,
    6: elements.planSaturday,
    0: elements.planSunday,
  };
}

function readExercisePlan() {
  const plan = new Array(7).fill("");
  Object.entries(getExercisePlanInputs()).forEach(([weekday, input]) => {
    plan[Number(weekday)] = input.value.trim().slice(0, 500);
  });
  return plan;
}

async function saveSettings(event) {
  event.preventDefault();
  const weekdayLimitMinutes = readDurationInputs(
    elements.weekdayThresholdHours,
    elements.weekdayThresholdMinutes,
  );
  const weekendLimitMinutes = readDurationInputs(
    elements.weekendThresholdHours,
    elements.weekendThresholdMinutes,
  );
  const weeklyLimitMinutes = readDurationInputs(
    elements.weeklyThresholdHours,
    elements.weeklyThresholdMinutes,
    168,
  );
  if (
    weekdayLimitMinutes === null ||
    weekendLimitMinutes === null ||
    weeklyLimitMinutes === null
  ) {
    showToast("请填写有效的日上限和每周总上限。", true);
    return;
  }
  if (
    weeklyLimitMinutes < Math.max(weekdayLimitMinutes, weekendLimitMinutes)
  ) {
    showToast("每周总上限不能低于任何一个单日上限。", true);
    return;
  }

  try {
    await api("/api/settings", {
      method: "PUT",
      body: JSON.stringify({
        weekdayLimitMinutes,
        weekendLimitMinutes,
        weeklyLimitMinutes,
        exercisePlan: readExercisePlan(),
      }),
    });
    elements.settingsDialog.close();
    await loadDashboard();
    showToast("屏幕时间规则已更新。");
  } catch (error) {
    showToast(error.message, true);
  }
}

async function deleteSelectedRecord() {
  const record = getRecord(state.selectedDate);
  if (!record) return;
  const confirmed = window.confirm(
    `删除 ${formatMonthDay(record.date)} 的打卡记录和本地截图？这个操作无法撤销。`,
  );
  if (!confirmed) return;

  try {
    await api(`/api/checkins/${record.date}`, { method: "DELETE" });
    state.selectedDate = state.today;
    await loadDashboard();
    showToast("这一天的记录已删除。");
  } catch (error) {
    showToast(error.message, true);
  }
}

function showToast(message, isError = false) {
  const toast = document.createElement("div");
  toast.className = `toast ${isError ? "is-error" : ""}`;
  toast.textContent = message;
  elements.toastRegion.append(toast);
  window.setTimeout(() => {
    toast.remove();
  }, 4200);
}

function closeDialog(dialogId) {
  document.querySelector(`#${dialogId}`)?.close();
}

elements.previousDayButton.addEventListener("click", () =>
  openCheckin(addLocalDays(state.today, -1)),
);
elements.checkinButton.addEventListener("click", () => openCheckin(state.today));
elements.manualButton.addEventListener("click", () => openCheckin(state.today, true));
elements.journalButton.addEventListener("click", openJournalLibrary);
elements.journalBackButton.addEventListener("click", renderJournalLibrary);
elements.settingsButton.addEventListener("click", openSettings);
elements.weeklyReportSelect.addEventListener("change", () => {
  state.selectedReportId = elements.weeklyReportSelect.value;
  renderWeeklyReports();
});
elements.previousYear.addEventListener("click", () => {
  state.calendarYear -= 1;
  renderCalendar();
});
elements.nextYear.addEventListener("click", () => {
  if (state.calendarYear < Number(state.today.slice(0, 4))) {
    state.calendarYear += 1;
    renderCalendar();
  }
});
elements.checkinDate.addEventListener("change", () => {
  if (!isValidDateInput(elements.checkinDate.value)) return;
  setCheckinDate(elements.checkinDate.value);
});
elements.screenshotInput.addEventListener("change", (event) => {
  handleFile(event.target.files?.[0]);
});
elements.replaceScreenshot.addEventListener("click", () => {
  elements.screenshotInput.value = "";
  elements.screenshotInput.click();
});
elements.durationHours.addEventListener("input", updateDurationVerdict);
elements.durationMinutes.addEventListener("input", updateDurationVerdict);
elements.exerciseStatusInputs.forEach((input) => {
  input.addEventListener("change", () => {
    const status = getSelectedExerciseStatus();
    elements.exerciseOtherField.hidden = status !== "other";
    if (status === "other") {
      requestAnimationFrame(() => elements.exerciseOtherNote.focus());
    }
  });
});
elements.checkinForm.addEventListener("submit", saveCheckin);
elements.settingsForm.addEventListener("submit", saveSettings);
elements.deleteRecordButton.addEventListener("click", deleteSelectedRecord);

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => closeDialog(button.dataset.closeDialog));
});

[elements.checkinDialog, elements.journalDialog, elements.settingsDialog].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

["dragenter", "dragover"].forEach((eventName) => {
  elements.uploadZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    elements.uploadZone.classList.add("is-dragging");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  elements.uploadZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    elements.uploadZone.classList.remove("is-dragging");
  });
});

elements.uploadZone.addEventListener("drop", (event) => {
  handleFile(event.dataTransfer?.files?.[0]);
});

function isValidDateInput(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

loadDashboard();
