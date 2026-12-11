import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createApp } from "../server.js";

async function withServer(run, appOptions = {}) {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "pingheng-test-"));
  const app = createApp({
    dataDir,
    autoWeeklyReports: false,
    ...appOptions,
  });
  await new Promise((resolve) => app.listen(0, "127.0.0.1", resolve));
  const address = app.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    await run(baseUrl, dataDir);
  } finally {
    await new Promise((resolve) => app.close(resolve));
    await fs.rm(dataDir, { recursive: true, force: true });
  }
}

test("dashboard starts with the 4.5 hour default", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/dashboard`);
    assert.equal(response.status, 200);
    const payload = await response.json();
    assert.equal(payload.settings.thresholdMinutes, 270);
    assert.equal(payload.settings.weekdayLimitMinutes, 270);
    assert.equal(payload.settings.weekendLimitMinutes, 360);
    assert.equal(payload.settings.weeklyLimitMinutes, 2040);
    assert.equal(payload.settings.exercisePlan.length, 7);
    assert.match(payload.settings.exercisePlan[1], /引体向上/);
    assert.deepEqual(payload.records, []);
    assert.equal(payload.stats.recordedDays, 0);
  });
});

test("manual checkin is stored, recalculated and deleted", async () => {
  await withServer(async (baseUrl) => {
    const createResponse = await fetch(`${baseUrl}/api/checkins`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: "2026-11-16",
        durationMinutes: 265,
        note: "把手机放在抽屉里",
        journal: "完成了高数错题整理，晚上去操场跑了三公里。",
      }),
    });
    assert.equal(createResponse.status, 200);
    const created = await createResponse.json();
    assert.equal(created.status, "met");
    assert.equal(created.note, "把手机放在抽屉里");
    assert.equal(created.journal, "完成了高数错题整理，晚上去操场跑了三公里。");

    const settingsResponse = await fetch(`${baseUrl}/api/settings`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ thresholdMinutes: 240 }),
    });
    assert.equal(settingsResponse.status, 200);

    const dashboardResponse = await fetch(`${baseUrl}/api/dashboard`);
    const dashboard = await dashboardResponse.json();
    assert.equal(dashboard.records[0].status, "over");
    assert.equal(dashboard.settings.thresholdMinutes, 240);

    const exportResponse = await fetch(`${baseUrl}/api/export.csv`);
    const csv = await exportResponse.text();
    assert.match(csv, /2026-11-16/);
    assert.match(csv, /超标/);
    assert.match(csv, /高数错题整理/);

    const deleteResponse = await fetch(`${baseUrl}/api/checkins/2026-11-16`, {
      method: "DELETE",
    });
    assert.equal(deleteResponse.status, 200);

    const emptyDashboard = await (
      await fetch(`${baseUrl}/api/dashboard`)
    ).json();
    assert.equal(emptyDashboard.records.length, 0);
  });
});

test("achievements unlock five-day and streak medals", async () => {
  await withServer(async (baseUrl) => {
    for (let day = 1; day <= 5; day += 1) {
      const response = await fetch(`${baseUrl}/api/checkins`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: `2026-11-${String(day).padStart(2, "0")}`,
          durationMinutes: 220,
        }),
      });
      assert.equal(response.status, 200);
    }

    const dashboard = await (await fetch(`${baseUrl}/api/dashboard`)).json();
    assert.equal(dashboard.achievements.fiveDayBadgeCount, 1);
    assert.equal(dashboard.achievements.maxStreak, 5);
    assert.equal(dashboard.achievements.baselineMinutes, 420);
    assert.equal(dashboard.achievements.savedMinutes, 1000);
    assert.equal(
      dashboard.achievements.specialMedals.find(
        (medal) => medal.id === "streak-5",
      ).unlocked,
      true,
    );
    assert.equal(
      dashboard.achievements.specialMedals.find(
        (medal) => medal.id === "saved-2h",
      ).unlocked,
      true,
    );
    assert.equal(
      dashboard.achievements.fiveDayBadges.find(
        (badge) => badge.id === "days-5",
      ).unlocked,
      true,
    );
  });
});

test("journal archive exports every saved journal and skips empty days", async () => {
  await withServer(async (baseUrl) => {
    const checkins = [
      ["2026-11-16", "完成了高数错题整理。"],
      ["2026-11-17", "晚上读了二十分钟论文。"],
      ["2026-11-18", ""],
    ];

    for (const [date, journal] of checkins) {
      const response = await fetch(`${baseUrl}/api/checkins`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          durationMinutes: 220,
          journal,
        }),
      });
      assert.equal(response.status, 200);
    }

    const response = await fetch(`${baseUrl}/api/journals/export.md`);
    assert.equal(response.status, 200);
    const document = await response.text();
    assert.match(document, /屏衡札记全集/);
    assert.match(document, /共 2 篇/);
    assert.match(document, /完成了高数错题整理/);
    assert.match(document, /晚上读了二十分钟论文/);
    assert.doesNotMatch(document, /2026年11月18日/);
  });
});

test("analyze returns a useful error when no vision key is configured", async () => {
  await withServer(async (baseUrl) => {
    const previousVisionKey = process.env.VISION_API_KEY;
    const previousDeepseekKey = process.env.DEEPSEEK_API_KEY;
    delete process.env.VISION_API_KEY;
    delete process.env.DEEPSEEK_API_KEY;

    try {
      const response = await fetch(`${baseUrl}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: "2026-11-16",
          imageData: "data:image/png;base64,iVBORw0KGgo=",
        }),
      });
      assert.equal(response.status, 503);
      const payload = await response.json();
      assert.equal(payload.error, "AI_NOT_CONFIGURED");
    } finally {
      if (previousVisionKey !== undefined) process.env.VISION_API_KEY = previousVisionKey;
      if (previousDeepseekKey !== undefined) {
        process.env.DEEPSEEK_API_KEY = previousDeepseekKey;
      }
    }
  });
});

test("analyze reads a duration from an OpenAI-compatible vision response", async () => {
  let receivedRequest = null;
  const mockVision = http.createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    receivedRequest = JSON.parse(Buffer.concat(chunks).toString("utf8"));

    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(
      JSON.stringify({
        choices: [
          {
            message: {
              content:
                '```json\n{"durationMinutes":263,"confidence":0.96,"evidence":"屏幕使用时间 4小时23分钟"}\n```',
            },
          },
        ],
      }),
    );
  });
  await new Promise((resolve) => mockVision.listen(0, "127.0.0.1", resolve));
  const mockAddress = mockVision.address();

  const previous = {
    VISION_API_KEY: process.env.VISION_API_KEY,
    VISION_BASE_URL: process.env.VISION_BASE_URL,
    VISION_MODEL: process.env.VISION_MODEL,
  };
  process.env.VISION_API_KEY = "test-key";
  process.env.VISION_BASE_URL = `http://127.0.0.1:${mockAddress.port}/v1`;
  process.env.VISION_MODEL = "test-vision-model";

  try {
    await withServer(async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: "2026-11-16",
          imageData: "data:image/png;base64,iVBORw0KGgo=",
        }),
      });
      assert.equal(response.status, 200);
      const payload = await response.json();
      assert.equal(payload.durationMinutes, 263);
      assert.equal(payload.confidence, 0.96);
      assert.equal(payload.model, "test-vision-model");
      assert.equal(receivedRequest.model, "test-vision-model");
      assert.match(
        receivedRequest.messages[0].content[1].image_url.url,
        /^data:image\/png;base64,/,
      );
    });
  } finally {
    await new Promise((resolve) => mockVision.close(resolve));
    Object.entries(previous).forEach(([key, value]) => {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    });
  }
});

test("invalid dates and durations are rejected", async () => {
  await withServer(async (baseUrl) => {
    const badDate = await fetch(`${baseUrl}/api/checkins`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: "2026-02-30",
        durationMinutes: 120,
      }),
    });
    assert.equal(badDate.status, 400);

    const badDuration = await fetch(`${baseUrl}/api/checkins`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: "2026-11-16",
        durationMinutes: 1441,
      }),
    });
    assert.equal(badDuration.status, 400);
  });
});

test("weekend daily limit and weekly total cap are enforced", async () => {
  await withServer(async (baseUrl) => {
    const checkins = [
      ["2026-11-16", 270],
      ["2026-11-17", 270],
      ["2026-11-18", 270],
      ["2026-11-19", 270],
      ["2026-11-20", 360],
      ["2026-11-21", 360],
      ["2026-11-22", 300],
    ];

    for (const [date, durationMinutes] of checkins) {
      const response = await fetch(`${baseUrl}/api/checkins`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, durationMinutes }),
      });
      assert.equal(response.status, 200);
    }

    const dashboard = await (await fetch(`${baseUrl}/api/dashboard`)).json();
    const friday = dashboard.records.find(
      (record) => record.date === "2026-11-20",
    );
    const sunday = dashboard.records.find(
      (record) => record.date === "2026-11-22",
    );

    assert.equal(friday.dailyLimitMinutes, 360);
    assert.equal(friday.status, "met");
    assert.equal(sunday.dailyLimitMinutes, 360);
    assert.equal(sunday.weeklyTotalMinutes, 2100);
    assert.equal(sunday.status, "over");
    assert.equal(sunday.overReason, "weekly");
  });
});

test("current streak resets after a broken day", async () => {
  await withServer(
    async (baseUrl) => {
      const checkins = [
        ["2026-11-17", 200],
        ["2026-11-18", 200],
        ["2026-11-19", 200],
        ["2026-11-20", 366],
        ["2026-11-21", 300],
      ];

      for (const [date, durationMinutes] of checkins) {
        const response = await fetch(`${baseUrl}/api/checkins`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ date, durationMinutes }),
        });
        assert.equal(response.status, 200);
      }

      const dashboard = await (await fetch(`${baseUrl}/api/dashboard`)).json();
      const streakMedal = dashboard.achievements.specialMedals.find(
        (medal) => medal.id === "streak-5",
      );

      assert.equal(dashboard.stats.currentStreak, 1);
      assert.equal(dashboard.achievements.currentStreak, 1);
      assert.equal(dashboard.achievements.maxStreak, 3);
      assert.equal(streakMedal.currentValue, 1);
      assert.equal(streakMedal.progress, 0.2);
      assert.equal(streakMedal.unlocked, false);
    },
    { today: "2026-11-22" },
  );
});

test("exercise checkins, stars and editable weekly plan are stored", async () => {
  await withServer(
    async (baseUrl) => {
      const completedDates = ["2026-11-27", "2026-11-28"];
      for (const date of completedDates) {
        const response = await fetch(`${baseUrl}/api/checkins`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            date,
            durationMinutes: 240,
            exerciseStatus: "completed",
          }),
        });
        assert.equal(response.status, 200);
      }

      const otherDate = await fetch(`${baseUrl}/api/checkins`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: "2026-11-26",
          durationMinutes: 240,
          exerciseStatus: "other",
          exerciseNote: "下雨，改去游泳。",
        }),
      });
      assert.equal(otherDate.status, 200);

      const missingNote = await fetch(`${baseUrl}/api/checkins`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: "2026-11-25",
          durationMinutes: 240,
          exerciseStatus: "other",
        }),
      });
      assert.equal(missingNote.status, 400);

      const plan = new Array(7).fill("");
      plan[1] = "上午：引体向上\n晚上：走一万步";
      plan[0] = "休息";
      const settingsResponse = await fetch(`${baseUrl}/api/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          weekdayLimitMinutes: 270,
          weekendLimitMinutes: 360,
          weeklyLimitMinutes: 2040,
          exercisePlan: plan,
        }),
      });
      assert.equal(settingsResponse.status, 200);

      const dashboard = await (await fetch(`${baseUrl}/api/dashboard`)).json();
      assert.equal(dashboard.exercise.completedDays, 2);
      assert.equal(dashboard.exercise.currentStreak, 2);
      assert.match(dashboard.settings.exercisePlan[1], /走一万步/);
      assert.equal(
        dashboard.records.find((record) => record.date === "2026-11-26")
          .exerciseNote,
        "下雨，改去游泳。",
      );
    },
    { today: "2026-11-28" },
  );
});

test("weekly report waits until Tuesday", async () => {
  await withServer(
    async (baseUrl) => {
      const response = await fetch(`${baseUrl}/api/weekly-reports`);
      assert.equal(response.status, 200);
      const payload = await response.json();
      assert.equal(payload.generationStatus, "not_due");
      assert.equal(payload.schedule.startDate, "2026-11-24");
      assert.equal(payload.reports.length, 0);
    },
    {
      today: "2026-11-23",
      weeklyReportStartDate: "2026-11-24",
    },
  );
});

test("weekly report is generated, stored and exported", async () => {
  const mockAi = http.createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    assert.equal(payload.model, "test-vision-model");
    assert.match(payload.messages[0].content, /2026-11-16 至 2026-11-22/);

    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(
      JSON.stringify({
        choices: [
          {
            message: {
              content: JSON.stringify({
                light:
                  "这一周有两次完整记录，屏幕使用都保持在单日边界以内。整体节奏稳定，也留下了可以继续观察的空间。记录不是用来追求完美，而是帮助你看清哪些时间真正回到了生活里。",
                life:
                  "你整理了课程笔记，也在晚饭后出门散步。学习与生活并不是分开的两条线，稳定的记录让这些具体的行动更容易被看见。即使偶尔偏离计划，那些完成的课程整理和短距离散步仍然构成了这一周真实而可靠的部分。",
                advice: "下周选一个晚饭后的时间，把手机留在桌上，出门走十分钟再回来。",
              }),
            },
            finish_reason: "stop",
          },
        ],
      }),
    );
  });
  await new Promise((resolve) => mockAi.listen(0, "127.0.0.1", resolve));
  const address = mockAi.address();

  const previous = {
    VISION_API_KEY: process.env.VISION_API_KEY,
    VISION_BASE_URL: process.env.VISION_BASE_URL,
    VISION_MODEL: process.env.VISION_MODEL,
  };
  process.env.VISION_API_KEY = "test-key";
  process.env.VISION_BASE_URL = `http://127.0.0.1:${address.port}/v1`;
  process.env.VISION_MODEL = "test-vision-model";

  try {
    await withServer(
      async (baseUrl) => {
        for (const date of ["2026-11-16", "2026-11-17"]) {
          await fetch(`${baseUrl}/api/checkins`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              date,
              durationMinutes: 230,
              journal: "整理课程笔记，晚饭后散步。",
            }),
          });
        }

        const reportsResponse = await fetch(`${baseUrl}/api/weekly-reports`);
        assert.equal(reportsResponse.status, 200);
        const reports = await reportsResponse.json();
        assert.equal(reports.generationStatus, "generated");
        assert.equal(reports.reports.length, 1);
        assert.equal(reports.reports[0].weekStart, "2026-11-16");
        assert.equal(reports.reports[0].weekEnd, "2026-11-22");
        assert.equal(reports.reports[0].stats.recordedDays, 2);
        assert.match(reports.reports[0].content, /这一周的光线/);

        const exportResponse = await fetch(
          `${baseUrl}/api/weekly-reports/${reports.reports[0].id}/export.md`,
        );
        assert.equal(exportResponse.status, 200);
        const document = await exportResponse.text();
        assert.match(document, /2026-11-16 至 2026-11-22 周记简报/);
        assert.match(document, /学习与生活/);
      },
      {
        today: "2026-11-24",
        weeklyReportStartDate: "2026-11-24",
      },
    );
  } finally {
    await new Promise((resolve) => mockAi.close(resolve));
    Object.entries(previous).forEach(([key, value]) => {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    });
  }
});

test("incomplete weekly report is rejected without being saved", async () => {
  let attempts = 0;
  const mockAi = http.createServer(async (request, response) => {
    for await (const _chunk of request) {
      // Drain the request body before responding.
    }
    attempts += 1;
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(
      JSON.stringify({
        choices: [
          {
            message: {
              content: JSON.stringify({
                light: "只有一句过短的观察。",
                life: "",
                advice: "",
              }),
            },
            finish_reason: "length",
          },
        ],
      }),
    );
  });
  await new Promise((resolve) => mockAi.listen(0, "127.0.0.1", resolve));
  const address = mockAi.address();
  const previous = {
    VISION_API_KEY: process.env.VISION_API_KEY,
    VISION_BASE_URL: process.env.VISION_BASE_URL,
    VISION_MODEL: process.env.VISION_MODEL,
  };
  process.env.VISION_API_KEY = "test-key";
  process.env.VISION_BASE_URL = `http://127.0.0.1:${address.port}/v1`;
  process.env.VISION_MODEL = "test-vision-model";

  try {
    await withServer(
      async (baseUrl) => {
        await fetch(`${baseUrl}/api/checkins`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            date: "2026-11-16",
            durationMinutes: 230,
            journal: "整理课程笔记。",
          }),
        });
        const response = await fetch(`${baseUrl}/api/weekly-reports`);
        const payload = await response.json();
        assert.equal(payload.generationStatus, "error");
        assert.equal(payload.reports.length, 0);
        assert.equal(attempts, 2);
      },
      {
        today: "2026-11-24",
        weeklyReportStartDate: "2026-11-24",
      },
    );
  } finally {
    await new Promise((resolve) => mockAi.close(resolve));
    Object.entries(previous).forEach(([key, value]) => {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    });
  }
});
