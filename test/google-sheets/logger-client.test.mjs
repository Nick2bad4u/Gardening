import {
    DOMRect,
    Element,
    EventTarget,
    HTMLAnchorElement,
    HTMLButtonElement,
    HTMLDetailsElement,
    HTMLDialogElement,
    HTMLElement,
    HTMLFormElement,
    HTMLImageElement,
    HTMLInputElement,
    HTMLOptionElement,
    HTMLSelectElement,
    HTMLTextAreaElement,
    IntersectionObserver,
    IntersectionObserverEntry,
    Window,
} from "happy-dom";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";

import { comparePlantsByNaturalLabel } from "../../docs/layouts/plant-tracker-data.js";
import { getWateringPlacements } from "../../site/lib/watering-placement.mjs";
import { queryElement, queryElements, required } from "../helpers/required.mjs";
import {
    jsonRecord,
    parseStoredJson,
    parseStoredQueue,
    parseStoredRecord,
} from "../helpers/stored-json.mjs";

const html = fs.readFileSync(
    new URL("../../scripts/google-sheets/Index.html", import.meta.url),
    "utf8"
);
const scripts = Array.from(
    html.matchAll(/<script>(?<source>[\s\S]*?)<\/script>/gv)
);
const scriptSource = required(scripts.at(-1)?.groups?.["source"]);
const portraitRevision = required(
    /const PLANT_ICON_REVISION = "(?<revision>[0-9a-f]+)";/v.exec(html)
        ?.groups?.["revision"]
);

/** @type {Set<Window>} */
const loggerWindows = new Set();
/** @type {Map<ReturnType<typeof setTimeout>, typeof clearTimeout>} */
const loggerTimers = new Map();

/**
 * @param {Parameters<typeof setTimeout>[0]} callback
 * @param {number} [delay]
 * @param {unknown[]} args
 */
function trackedLoggerTimeout(callback, delay, ...args) {
    const timer = setTimeout(callback, delay, ...args);
    loggerTimers.set(timer, clearTimeout);
    return timer;
}

/** @type {import("../logger-fixtures.d.ts").Bootstrap} */
const bootstrap = {
    events: [
        "Water",
        "Weigh",
        "Measure",
        "Humidity",
        "Inspect",
        "Light",
        "Check",
        "Rotation",
        "Clean",
        "Prune",
        "Repot",
        "Flower",
        "Photo",
        "Pest",
        "Other",
        "Mist",
        "Move",
        "Temperature",
        "Environment",
        "Propagate",
        "Leaf VPD",
    ],
    links: {
        calendar: "https://example.test/calendar",
        fieldGuide: "https://example.test/guide",
        layout: "https://example.test/layout",
        photos: "https://example.test/photos",
        quickLog: "https://example.test/quick",
        spreadsheet: "https://example.test/sheet",
        tracker: "https://example.test/tracker",
    },
    plants: [
        {
            currentPotSize: "4 in",
            daysSinceWater: 15,
            dryOrLowestWeight: 398,
            dryOrLowestWeightBasis: "Completed cycle",
            dryOrLowestWeightDate: "Aug 10, 2026",
            fieldGuideUrl:
                "https://example.test/guide#gymnocalycium-mihanovichii-variegated",
            historyUrl: "https://example.test/history?id=P01",
            id: "P01",
            label: "A1",
            lastWatered: "Jul 31, 2026",
            latestWeight: 420,
            name: "Moon cactus",
            potSetup: 2,
            scientificName: "Gymnocalycium mihanovichii",
        },
        {
            currentPotSize: "4 in",
            daysSinceWater: 1,
            dryOrLowestWeight: 475,
            dryOrLowestWeightBasis: "Completed cycle",
            dryOrLowestWeightDate: "Aug 2, 2026",
            fieldGuideUrl: "https://example.test/guide#parodia-leninghausii",
            historyUrl: "https://example.test/history?id=P02",
            id: "P02",
            label: "F3",
            lastWatered: "Aug 15, 2026",
            latestWeight: 510,
            name: "Yellow tower cactus",
            potSetup: 2,
            scientificName: "Parodia leninghausii",
        },
    ],
    recent: [],
    serverTime: "2026-08-15T14:00:00.000Z",
    version: "test",
};

const recentExample = {
    event: "Weigh",
    name: "Moon cactus",
    observedAt: "Sep 5, 2026",
    plantId: "P01",
    weight: 430,
    weightState: "Routine",
};

/** @param {Window} window @param {string} id @param {string} value */
function changeWorkflowSelect(window, id, value) {
    const select = queryElement(window.document, `#${id}`, HTMLSelectElement);
    select.value = value;
    select.dispatchEvent(new window.Event("change", { bubbles: true }));
}

/** @param {Window} window @param {string} id @param {string} value */
function enterWorkflowValue(window, id, value) {
    const input = queryElement(window.document, `#${id}`, HTMLInputElement);
    input.value = value;
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
}

/** @param {import("../logger-fixtures.d.ts").ScriptCall[]} calls */
function lastObservationSave(calls) {
    return required(
        calls.findLast(
            (call) =>
                call.method === "saveWebObservation" ||
                call.method === "saveBulkCareObservation"
        )
    ).args[0];
}

/** @param {Window} window */
function refreshWorkflow(window) {
    queryElement(
        window.document,
        "#refreshDataButton",
        HTMLButtonElement
    ).click();
}

/** @param {Window} window @param {"entryForm" | "bulkWaterForm"} formId */
function submitObservationForm(window, formId) {
    const buttonId =
        formId === "bulkWaterForm" ? "bulkSaveButton" : "saveButton";
    queryElement(window.document, `#${formId}`, HTMLFormElement).dispatchEvent(
        new window.SubmitEvent("submit", {
            bubbles: true,
            cancelable: true,
            submitter: queryElement(
                window.document,
                `#${buttonId}`,
                HTMLButtonElement
            ),
        })
    );
}

/** @returns {import("../logger-fixtures.d.ts").Bootstrap} */
function workflowBootstrap() {
    return {
        ...bootstrap,
        dayKey: "2026-09-06",
        dayStartHour: 4,
        plants: bootstrap.plants.map((plant) => ({
            ...plant,
            latestWeightAt: "2026-09-05T16:00:00.000Z",
            weightSeries: {
                excludedCount: 1,
                points: [
                    {
                        breakBefore: false,
                        observationId: "first",
                        observedAt: "2026-09-01T16:00:00.000Z",
                        weight: 480,
                    },
                    {
                        breakBefore: false,
                        observationId: "second",
                        observedAt: "2026-09-02T16:00:00.000Z",
                        weight: 460,
                    },
                    {
                        breakBefore: true,
                        observationId: "third",
                        observedAt: "2026-09-03T16:00:00.000Z",
                        weight: 445,
                    },
                    {
                        breakBefore: false,
                        observationId: "fourth",
                        observedAt: "2026-09-05T17:00:00.000Z",
                        weight: 420,
                    },
                ],
                potSetup: 2,
                previousDry: {
                    observedAt: "2026-08-31T16:00:00.000Z",
                    weight: 400,
                },
                setupStartedAt: "2026-08-14T16:00:00.000Z",
                startedAt: "2026-09-01T16:00:00.000Z",
                startKind: "Water",
                waterings: [
                    {
                        application: "Thorough",
                        observedAt: "2026-09-01T16:00:00.000Z",
                    },
                ],
            },
        })),
        serverTime: "2026-09-06T16:00:00.000Z",
        timeZone: "America/New_York",
        weighedTodayPlantIds: ["P01"],
    };
}

describe("garden logger observation times", () => {
    afterEach(restoreLoggerMocks);

    it("does not pin an unsent automatic timestamp after local storage fails", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-14T23:41:00Z"));
        const { calls, window } = createLoggerWindow();
        const originalSet = window.localStorage.setItem.bind(
            window.localStorage
        );
        let isStorageFails = true;
        vi.spyOn(window.localStorage, "setItem").mockImplementation(
            (key, value) => {
                if (key === "gardenLoggerPendingSaveV1" && isStorageFails)
                    throw new Error("Storage full");
                originalSet(key, value);
            }
        );
        confirmSummarySave(window, "single");

        expect(calls.map((call) => call.method)).not.toContain(
            "saveWebObservation"
        );

        isStorageFails = false;
        vi.setSystemTime(new Date("2026-09-15T00:58:19.123Z"));
        confirmSummarySave(window, "single");

        expect(lastObservationSave(calls).observedAt).toBe(
            "2026-09-15T00:58:19.123Z"
        );
    });

    it.each([
        ["single", false],
        ["bulk", false],
        ["single", true],
        ["bulk", true],
    ])(
        "retains the original %s instant and request ID on retry (reload: %s)",
        (mode, reload) => {
            expect.hasAssertions();

            vi.useFakeTimers();
            vi.setSystemTime(new Date("2026-09-14T23:41:00Z"));
            const original = createLoggerWindow();
            const method =
                mode === "bulk"
                    ? "saveBulkCareObservation"
                    : "saveWebObservation";
            original.behaviors[method] = ({ failure }) => {
                failure({ message: "Temporary connection failure" });
            };
            vi.setSystemTime(new Date("2026-09-15T00:58:19.123Z"));
            confirmSummarySave(original.window, mode);
            const first = lastObservationSave(original.calls);

            expect(first.observedAt).toBe("2026-09-15T00:58:19.123Z");

            vi.setSystemTime(new Date("2026-09-15T01:45:57Z"));
            const key =
                mode === "bulk"
                    ? "gardenLoggerBulkPendingV1"
                    : "gardenLoggerPendingSaveV1";
            const recovered = reload
                ? createLoggerWindow({
                      storage: {
                          [key]: required(
                              original.window.localStorage.getItem(key)
                          ),
                      },
                  })
                : original;
            confirmSummarySave(recovered.window, mode);
            const retried = lastObservationSave(recovered.calls);

            expect(retried.observedAt).toBe(first.observedAt);
            expect(retried.requestId).toBe(first.requestId);
            expect(
                recovered.calls.filter((call) => call.method === method)
            ).toHaveLength(reload ? 1 : 2);
        }
    );

    it.each(["single", "bulk"])(
        "keeps edited %s times fixed through clock refreshes and can return to current time",
        (mode) => {
            expect.hasAssertions();

            vi.useFakeTimers();
            vi.setSystemTime(new Date("2026-09-14T23:41:00Z"));
            const { calls, window } = createLoggerWindow();
            const id = mode === "bulk" ? "bulkObservedAt" : "observedAt";
            enterWorkflowValue(window, id, "2026-09-12T19:30");
            const currentTimeButton = queryElement(
                window.document,
                `#${id}Now`,
                HTMLButtonElement
            );

            expect(currentTimeButton.getAttribute("aria-label")).toBe(
                "Use current time"
            );
            expect(currentTimeButton.getAttribute("aria-pressed")).toBe(
                "false"
            );

            vi.advanceTimersByTime(120_000);

            expect(
                queryElement(window.document, `#${id}`, HTMLInputElement).value
            ).toBe("2026-09-12T19:30");

            queryElement(
                window.document,
                `#${id}Now`,
                HTMLButtonElement
            ).click();

            expect(currentTimeButton.getAttribute("aria-pressed")).toBe("true");

            vi.advanceTimersByTime(60_000);
            const shown = queryElement(
                window.document,
                `#${id}`,
                HTMLInputElement
            ).value;
            const shownDate = new Date(shown);

            expect(shownDate.toISOString()).toBe("2026-09-14T23:44:00.000Z");

            confirmSummarySave(window, mode);

            expect(lastObservationSave(calls).observedAt).toBe(
                "2026-09-14T23:44:00.000Z"
            );
        }
    );

    it.each(["single", "bulk"])(
        "rejects a cleared %s time instead of replacing an intentional edit",
        (mode) => {
            expect.hasAssertions();

            const { calls, window } = createLoggerWindow();
            enterWorkflowValue(
                window,
                mode === "bulk" ? "bulkObservedAt" : "observedAt",
                ""
            );
            confirmSummarySave(window, mode);
            const saves = calls.filter(
                (call) =>
                    call.method === "saveBulkCareObservation" ||
                    call.method === "saveWebObservation"
            );

            expect(saves).toHaveLength(0);
            expect(
                queryElement(
                    window.document,
                    mode === "bulk"
                        ? "#bulkEntryValidation"
                        : "#entryValidation",
                    HTMLElement
                ).textContent
            ).toContain("Choose a valid");
        }
    );

    it.each(["single", "bulk"])(
        "uses the current time for a delayed %s save",
        (mode) => {
            expect.hasAssertions();

            vi.useFakeTimers();
            vi.setSystemTime(new Date("2026-09-14T23:41:00Z"));
            const { calls, window } = createLoggerWindow({
                bootstrapData: {
                    ...bootstrap,
                    serverTime: "2026-09-14T23:41:00Z",
                },
            });
            vi.setSystemTime(new Date("2026-09-15T00:58:19.123Z"));
            confirmSummarySave(window, mode);

            expect(lastObservationSave(calls).observedAt).toBe(
                "2026-09-15T00:58:19.123Z"
            );
        }
    );

    it.each(["single", "bulk"])(
        "preserves an explicitly edited %s time even when it matches the initial display",
        (mode) => {
            expect.hasAssertions();

            vi.useFakeTimers();
            vi.setSystemTime(new Date("2026-09-14T23:41:00Z"));
            const { calls, window } = createLoggerWindow();
            const id = mode === "bulk" ? "bulkObservedAt" : "observedAt";
            const input = queryElement(
                window.document,
                `#${id}`,
                HTMLInputElement
            );
            const manualTime = input.value;
            enterWorkflowValue(window, id, manualTime);
            vi.setSystemTime(new Date("2026-09-15T00:58:19.123Z"));
            confirmSummarySave(window, mode);
            const manualDate = new Date(manualTime);

            expect(lastObservationSave(calls).observedAt).toBe(
                manualDate.toISOString()
            );
        }
    );

    it("captures queue time and retains it when the phone uploads much later", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-14T23:41:00Z"));
        const { calls, window } = createLoggerWindow();
        enterWorkflowValue(window, "weight", "361.5");
        vi.setSystemTime(new Date("2026-09-14T23:43:27.456Z"));
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();
        const queued = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(required(queued[0]).payload.observedAt).toBe(
            "2026-09-14T23:43:27.456Z"
        );

        vi.setSystemTime(new Date("2026-09-15T00:56:55Z"));
        confirmSummarySave(window, "queue");
        const batch = required(
            calls.find((call) => call.method === "saveWebObservationBatch")
        ).args[0];

        expect(required(batch[0]).observedAt).toBe("2026-09-14T23:43:27.456Z");
    });
});

describe("garden logger 4 a.m. weighing day", () => {
    afterEach(restoreLoggerMocks);

    it.each([
        ["2026-09-07T04:00:00Z", "2026-09-06"],
        ["2026-09-07T07:59:59Z", "2026-09-06"],
        ["2026-09-07T08:00:00Z", "2026-09-07"],
        ["2026-03-08T07:59:59Z", "2026-03-07"],
        ["2026-03-08T08:00:00Z", "2026-03-08"],
        ["2026-11-01T05:30:00Z", "2026-10-31"],
        ["2026-11-01T06:30:00Z", "2026-10-31"],
        ["2026-11-01T08:59:59Z", "2026-10-31"],
        ["2026-11-01T09:00:00Z", "2026-11-01"],
        ["2026-01-01T08:59:59Z", "2025-12-31"],
        ["2024-03-01T08:59:59Z", "2024-02-29"],
    ])("retains the correct round's saved badges at %s", (at, dayKey) => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date(at));
        const { window } = createLoggerWindow({
            bootstrapData: { ...workflowBootstrap(), dayKey, serverTime: at },
            storage: { gardenLoggerPlantPickerModeV1: "labels" },
        });

        expect(
            queryElement(window.document, "#roundProgress", HTMLElement)
                .textContent
        ).toContain("1 weighed today");
        expect(
            queryElement(window.document, "#roundProgress", HTMLElement)
                .textContent
        ).not.toContain("Day starts");
        expect(
            queryElement(
                window.document,
                '#labelPicker [data-plant-id="P01"]',
                HTMLButtonElement
            ).dataset["savedToday"]
        ).toBe("true");
    });

    it("keeps saved progress through midnight without refreshing Google", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-07T03:59:30Z"));
        const { calls, window } = createLoggerWindow({
            bootstrapData: workflowBootstrap(),
        });
        const refreshes = calls.filter(
            (call) => call.method === "getWebAppBootstrap"
        ).length;
        vi.advanceTimersByTime(60_000);

        expect(
            calls.filter((call) => call.method === "getWebAppBootstrap")
        ).toHaveLength(refreshes);
        expect(
            queryElement(window.document, "#roundProgress", HTMLElement)
                .textContent
        ).toContain("1 weighed today");
    });

    it("withholds midnight-based cached progress until a fresh read confirms the new cutoff", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-06T16:05:00Z"));
        const old = workflowBootstrap();
        delete old.dayStartHour;
        const { window } = createLoggerWindow({
            online: false,
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap: old,
                    savedAt: Date.now(),
                }),
            },
        });

        expect(
            queryElement(window.document, "#roundProgress", HTMLElement)
                .textContent
        ).toContain("Today's weighing count is unavailable");
    });
});

describe("garden logger chart reading details", () => {
    afterEach(restoreLoggerMocks);

    it("excludes invalid measurements from the previous-reading comparison", () => {
        expect.hasAssertions();

        const data = workflowBootstrap();
        const series = required(required(data.plants[0]).weightSeries);
        required(series.points[2]).weight = NaN;
        series.points.push({
            breakBefore: false,
            observationId: "invalid-time",
            observedAt: "invalid",
            weight: 900,
        });
        const { window } = createLoggerWindow({ bootstrapData: data });
        const chart = queryElement(
            window.document,
            ".weight-chart",
            HTMLElement
        );

        expect(chart.querySelectorAll(":scope .chart-point")).toHaveLength(3);
        expect(chart.textContent).not.toContain("NaN");
        expect(
            queryElement(
                chart,
                ".chart-reading-list .chart-change",
                HTMLElement
            ).textContent
        ).toBe("-40 g vs previous reading");
    });

    it("lists readings and watering markers newest first while comparing the preceding measured weight", () => {
        expect.hasAssertions();

        const data = workflowBootstrap();
        const series = required(required(data.plants[0]).weightSeries);
        series.points = series.points.toReversed();
        series.waterings.push({
            application: "Spot",
            observedAt: "2026-09-04T16:00:00.000Z",
        });
        const { window } = createLoggerWindow({ bootstrapData: data });
        const items = queryElements(
            window.document,
            ".chart-reading-list > li",
            HTMLElement
        );

        expect(
            items.map((item) =>
                queryElement(item, "time", HTMLElement).getAttribute("datetime")
            )
        ).toStrictEqual([
            "2026-09-05T17:00:00.000Z",
            "2026-09-04T16:00:00.000Z",
            "2026-09-03T16:00:00.000Z",
            "2026-09-02T16:00:00.000Z",
            "2026-09-01T16:00:00.000Z",
            "2026-09-01T16:00:00.000Z",
        ]);
        expect(
            items.map(
                (item) => item.querySelector(".chart-change")?.textContent
            )
        ).toStrictEqual([
            "-25 g vs previous reading",
            undefined,
            "-15 g vs previous reading",
            "-20 g vs previous reading",
            "First reading in this cycle",
            undefined,
        ]);
        expect(required(items[1]).textContent).toContain("Water (W)Spot");
        expect(required(items[0]).textContent).toContain(
            "Gap before this reading"
        );
        expect(
            queryElements(window.document, ".chart-notes > li", HTMLElement)
                .length
        ).toBeGreaterThan(3);
        expect(series.points[0]?.observationId).toBe("fourth");
    });

    it.each([
        [420, "0 g"],
        [420.15, "+0.2 g"],
        [419.84, "-0.2 g"],
    ])(
        "shows a signed measured weight change for %s g in both the chart popover and readings",
        (weight, difference) => {
            expect.hasAssertions();

            const data = workflowBootstrap();
            const series = required(required(data.plants[0]).weightSeries);
            series.points.push({
                breakBefore: false,
                observationId: "newest",
                observedAt: "2026-09-06T16:00:00.000Z",
                weight,
            });
            const { window } = createLoggerWindow({ bootstrapData: data });
            const dot = queryElement(
                window.document,
                '[data-observation-id="newest"]',
                Element
            );
            const panel = queryElement(
                window.document,
                `#${required(dot.getAttribute("aria-controls"))}`,
                HTMLElement
            );

            expect(panel.textContent).toContain(
                `${difference} vs previous reading`
            );
            expect(panel.textContent).toContain("Previous reading420 g");
            expect(
                queryElement(
                    window.document,
                    ".chart-reading-list .chart-change",
                    HTMLElement
                ).textContent
            ).toBe(`${difference} vs previous reading`);
            expect(dot.querySelector("title")).toBeNull();
        }
    );

    it("uses formatted chart popovers with hover, keyboard pinning, close focus and outside dismissal", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: workflowBootstrap(),
        });
        const dot = queryElement(
            window.document,
            '[data-observation-id="fourth"]',
            Element
        );
        const panel = queryElement(
            window.document,
            `#${required(dot.getAttribute("aria-controls"))}`,
            HTMLElement
        );
        const help = queryElement(
            window.document,
            `details:has(> #${panel.id})`,
            HTMLDetailsElement
        );
        dot.dispatchEvent(
            new window.PointerEvent("pointerenter", { pointerType: "mouse" })
        );

        expect(help.open).toBe(true);
        expect(dot.getAttribute("aria-expanded")).toBe("true");
        expect(
            panel.querySelectorAll(":scope .chart-facts > div")
        ).toHaveLength(4);
        expect(panel.textContent).toContain("-25 g vs previous reading");

        dot.dispatchEvent(
            new window.KeyboardEvent("keydown", { bubbles: true, key: "Enter" })
        );

        expect(help.dataset["pinned"]).toBe("true");

        dot.dispatchEvent(
            new window.KeyboardEvent("keydown", { bubbles: true, key: " " })
        );

        expect(help.open).toBe(false);

        dot.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
        const close = queryElement(panel, ".help-close", HTMLButtonElement);
        close.focus();
        close.click();

        expect(help.open).toBe(false);
        expect(window.document.activeElement).toBe(dot);
        expect(dot.getAttribute("aria-expanded")).toBe("false");

        dot.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
        queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        ).dispatchEvent(new window.MouseEvent("click", { bubbles: true }));

        expect(help.open).toBe(false);
    });
});

describe("garden logger daily progress, filtered History and measured charts", () => {
    afterEach(restoreLoggerMocks);

    it("shows independent saved and queued markers, keeps the selected completed plant accessible, and reuses portraits", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-06T16:05:00Z"));
        const { window } = createLoggerWindow({
            bootstrapData: workflowBootstrap(),
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify([
                    queuedWeight(),
                    queuedWeight({
                        plantId: "P02",
                        requestId: "garden-second-queued-12345",
                    }),
                ]),
                gardenLoggerPlantPickerModeV1: "labels",
            },
        });
        const first = queryElement(
            window.document,
            '#labelPicker [data-plant-id="P01"]',
            HTMLButtonElement
        );
        const portrait = required(first.querySelector(".plant-choice-icon"));

        expect(first.dataset["savedToday"]).toBe("true");
        expect(first.dataset["queuedWeighed"]).toBe("true");
        expect(first.getAttribute("aria-label")).toContain(
            "Queued on this phone · Weighed today"
        );
        expect(
            queryElements(
                window.document,
                ".round-progress-stat",
                HTMLElement
            ).map((stat) => stat.textContent)
        ).toStrictEqual(["1 weighed today", "2 queued observations"]);

        queryElement(
            window.document,
            "#notWeighedToday",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(window.document, "#plantFilterStatus", HTMLElement)
                .textContent
        ).toContain("No remaining plants");
        expect(first.hidden).toBe(false);
        expect(
            queryElement(
                window.document,
                '#labelPicker [data-plant-id="P02"]',
                HTMLButtonElement
            ).hidden
        ).toBe(true);
        expect(
            queryElement(window.document, "#plantSelect", HTMLSelectElement)
                .value
        ).toBe("P01");

        queryElement(
            window.document,
            "#notWeighedToday",
            HTMLButtonElement
        ).click();

        expect(first.querySelector(".plant-choice-icon")).toBe(portrait);
        expect(
            queryElement(
                window.document,
                '#labelPicker [data-plant-id="P02"]',
                HTMLButtonElement
            ).hidden
        ).toBe(false);
    });

    it("expires previous-day saved markers at 4 a.m. while offline and preserves queued weights and pot setup", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-07T07:59:30Z"));
        const { window } = createLoggerWindow({
            bootstrapData: workflowBootstrap(),
            online: false,
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify([
                    queuedWeight(),
                ]),
                gardenLoggerPlantPickerModeV1: "labels",
            },
        });
        enterWorkflowValue(window, "potSetup", "7");
        enterWorkflowValue(window, "weight", "419.5");
        queryElement(
            window.document,
            "#notWeighedToday",
            HTMLButtonElement
        ).click();
        vi.advanceTimersByTime(60_000);

        expect(
            queryElement(window.document, "#roundProgress", HTMLElement)
                .textContent
        ).toContain("Today's weighing count is unavailable");

        const button = queryElement(
            window.document,
            '#labelPicker [data-plant-id="P01"]',
            HTMLButtonElement
        );

        expect(button.dataset["savedToday"]).toBe("false");
        expect(button.dataset["queuedWeighed"]).toBe("true");
        expect(
            queryElement(window.document, "#potSetup", HTMLInputElement).value
        ).toBe("7");
        expect(
            queryElement(window.document, "#weight", HTMLInputElement).value
        ).toBe("419.5");
    });

    it("restores History-backed progress from the bootstrap cache without inventing absent fields", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-06T16:05:00Z"));
        const current = createLoggerWindow({
            online: false,
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap: workflowBootstrap(),
                    savedAt: Date.now(),
                }),
            },
        });

        expect(
            queryElement(current.window.document, "#roundProgress", HTMLElement)
                .textContent
        ).toContain("1 weighed today");

        const old = { ...bootstrap, serverTime: "" };
        const legacy = createLoggerWindow({
            online: false,
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap: old,
                    savedAt: Date.now(),
                }),
            },
        });

        expect(
            queryElement(legacy.window.document, "#roundProgress", HTMLElement)
                .textContent
        ).toContain("Today's weighing count is unavailable");
        expect(
            queryElement(legacy.window.document, "#dataFreshness", HTMLElement)
                .textContent
        ).toBe("Update time unavailable");
        expect(
            queryElement(legacy.window.document, ".weight-chart", HTMLElement)
                .textContent
        ).toContain("chart data unavailable");
    });

    it.each(["single", "queue"])(
        "updates saved-today progress after a confirmed %s send and persists it for reload",
        (mode) => {
            expect.hasAssertions();

            vi.useFakeTimers();
            vi.setSystemTime(new Date("2026-09-06T16:05:00Z"));
            const initial = {
                ...workflowBootstrap(),
                weighedTodayPlantIds: [],
            };
            const { behaviors, window } = createLoggerWindow({
                bootstrapData: initial,
                storage:
                    mode === "queue"
                        ? {
                              gardenLoggerObservationQueueV1: JSON.stringify([
                                  queuedWeight(),
                              ]),
                          }
                        : {},
            });
            behaviors.getWebAppBootstrap = ({ success }) => {
                success(workflowBootstrap());
            };
            behaviors.saveWebObservation = ({ success }) => {
                success({ message: "Saved" });
            };
            behaviors.saveWebObservationBatch = ({ args, success }) => {
                success({
                    failedCount: 0,
                    ok: true,
                    results: args[0].map(({ requestId }) => ({
                        ok: true,
                        requestId,
                    })),
                    savedCount: args[0].length,
                });
            };
            confirmSummarySave(window, mode);

            expect(
                queryElements(
                    window.document,
                    ".round-progress-stat",
                    HTMLElement
                ).map((stat) => stat.textContent)
            ).toStrictEqual(["1 weighed today", "0 queued observations"]);

            const reload = createLoggerWindow({
                online: false,
                storage: {
                    gardenLoggerBootstrapV5: required(
                        window.localStorage.getItem("gardenLoggerBootstrapV5")
                    ),
                },
            });

            expect(
                queryElement(
                    reload.window.document,
                    "#roundProgress",
                    HTMLElement
                ).textContent
            ).toContain("1 weighed today");
        }
    );

    it("does not invent saved-today progress when the successful-send refresh fails", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-06T16:05:00Z"));
        const { behaviors, window } = createLoggerWindow({
            bootstrapData: { ...workflowBootstrap(), weighedTodayPlantIds: [] },
        });
        behaviors.saveWebObservation = ({ success }) => {
            success({ message: "Saved" });
        };
        behaviors.getWebAppBootstrap = ({ failure }) => {
            failure(new Error("Read failed"));
        };
        confirmSummarySave(window, "single");

        expect(
            queryElement(window.document, "#roundProgress", HTMLElement)
                .textContent
        ).toContain("0 weighed today");
        expect(
            queryElement(window.document, "#dataFreshness", HTMLElement)
                .textContent
        ).toContain("5 min ago");
    });

    it("filters History before the server limit and ignores old callbacks after event and plant changes", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createLoggerWindow({
            bootstrapData: { ...bootstrap, recent: [recentExample] },
        });
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getRecentWebObservations">[]} */
        const pending = [];
        behaviors.getRecentWebObservations = (handlers) => {
            pending.push(handlers);
        };
        changeWorkflowSelect(window, "recentScope", "plant");
        changeWorkflowSelect(window, "recentEvent", "Water");
        changeWorkflowSelect(window, "plantSelect", "P02");

        expect(
            structuredClone(
                calls
                    .filter(
                        ({ method }) => method === "getRecentWebObservations"
                    )
                    .map(({ args }) => args)
            )
        ).toStrictEqual([
            [10, { event: "", plantId: "P01" }],
            [10, { event: "Water", plantId: "P01" }],
            [10, { event: "Water", plantId: "P02" }],
        ]);

        const list = queryElement(window.document, "#recentList", HTMLElement);

        expect(list.children).toHaveLength(0);

        required(pending[2]).success([
            {
                ...recentExample,
                event: "Water",
                name: "Newest plant",
                plantId: "P02",
                weight: "",
            },
        ]);
        required(pending[0]).success([recentExample]);
        required(pending[1]).failure(new Error("Old failure"));

        expect(list.textContent).toContain("Newest plant");
        expect(list.textContent).not.toContain("Moon cactus");
        expect(
            queryElement(window.document, "#recentStatus", HTMLElement)
                .textContent
        ).toBe("Showing 1 recent entry.");
    });

    it("keeps every History filter visible on initial empty, filtered empty, offline, and no-selected-plant states", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();

        expect(
            queryElement(window.document, "#recentCard", HTMLElement).hidden
        ).toBe(false);

        const expectedEventValues = [
            "",
            ...bootstrap.events,
            "Support",
        ];

        expect(
            queryElements(
                window.document,
                "#recentEvent option",
                HTMLOptionElement
            )
                .map((option) => option.value)
                .toSorted((left, right) => left.localeCompare(right))
        ).toStrictEqual(
            expectedEventValues.toSorted((left, right) =>
                left.localeCompare(right)
            )
        );

        changeWorkflowSelect(window, "recentEvent", "Repot");

        expect(
            queryElement(window.document, "#recentStatus", HTMLElement)
                .textContent
        ).toBe("No History entries match these filters.");

        enterWorkflowValue(window, "plantSearch", "no such plant");
        const count = calls.length;
        changeWorkflowSelect(window, "recentScope", "plant");

        expect(calls).toHaveLength(count);
        expect(
            queryElement(window.document, "#recentStatus", HTMLElement)
                .textContent
        ).toBe("Choose a plant to view its History.");
        expect(
            queryElement(window.document, "#recentEvent", HTMLSelectElement)
                .disabled
        ).toBe(false);
        expect(
            queryElement(window.document, "#recentScope", HTMLSelectElement)
                .disabled
        ).toBe(false);

        Object.defineProperty(window.navigator, "onLine", {
            configurable: true,
            value: false,
        });
        changeWorkflowSelect(window, "recentScope", "all");

        expect(
            queryElement(window.document, "#recentStatus", HTMLElement)
                .textContent
        ).toContain("Offline");
        expect(
            queryElement(window.document, "#recentCard", HTMLElement).hidden
        ).toBe(false);
    });
});

describe("garden logger History details and current-cycle charts", () => {
    it("expands escaped event details with original measurement units and preserves the correction observation ID", () => {
        expect.hasAssertions();

        const { behaviors, window } = createLoggerWindow();
        /** @type {import("../logger-workflow-fixtures.d.ts").WebRecentObservation} */
        const entry = {
            ...recentExample,
            details: {
                height: 2.5,
                heightCm: 6.35,
                measurementMethod: "Ruler",
                measurementUnit: "in",
                notes: "<img src=x onerror=alert(1)>\nsecond line",
                observationQuality: "Measured",
                potSetup: 2,
                recordedAtIso: "2026-09-05T16:14:50.833Z",
                recordStatus: "Active",
                saveGroup: "example-save-group",
                width: 1.25,
            },
            event: "Measure",
            observationId: "observation-correct-later",
            observedAtIso: "2026-09-05T16:00:00Z",
            weight: "",
        };
        behaviors.getRecentWebObservations = ({ success }) => {
            success([entry]);
        };
        changeWorkflowSelect(window, "recentEvent", "Measure");
        const item = queryElement(window.document, ".recent-item", HTMLElement);

        expect(item.dataset["observationId"]).toBe("observation-correct-later");

        const details = queryElement(
            item,
            ".history-details",
            HTMLDetailsElement
        );

        expect(details.open).toBe(false);

        queryElement(details, "summary", HTMLElement).click();

        expect(details.open).toBe(true);
        expect(details.textContent).toContain("2.5");
        expect(details.textContent).toContain("Original Measurement Unitin");

        const recorded = queryElement(
            details,
            '[data-field="recordedAtIso"] time',
            HTMLElement
        );

        expect(recorded.getAttribute("datetime")).toBe(
            "2026-09-05T16:14:50.833Z"
        );
        expect(recorded.title).toBe(recorded.getAttribute("datetime"));
        expect(recorded.textContent).not.toContain("T16:14:50.833Z");
        expect(
            queryElement(details, '[data-field="recordStatus"] dd', HTMLElement)
                .textContent
        ).toBe("Active");
        expect(
            queryElement(details, '[data-field="saveGroup"] dd', HTMLElement)
                .textContent
        ).toBe("example-save-group");
        expect(details.textContent).toContain(
            "<img src=x onerror=alert(1)>\nsecond line"
        );
        expect(details.querySelector("img")).toBeNull();
        expect(details.textContent).toContain("Ruler");
    });

    it("connects excluded and long gaps with dotted lines while keeping measured points and nearby segments", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: workflowBootstrap(),
        });
        const chart = queryElement(
            window.document,
            ".weight-chart",
            HTMLElement
        );

        expect(chart.querySelectorAll(".chart-point")).toHaveLength(4);
        expect(chart.querySelectorAll(".chart-segment")).toHaveLength(1);
        expect(chart.querySelectorAll(".chart-gap")).toHaveLength(2);
        expect(chart.textContent).toContain("Gap · dotted connector");
        expect(chart.querySelectorAll(".chart-watering")).toHaveLength(1);
        expect(chart.querySelectorAll(".chart-dry")).toHaveLength(1);
        expect(chart.textContent).toContain("Setup 2");

        const readings = queryElement(
            chart,
            ".chart-readings",
            HTMLDetailsElement
        );

        expect(readings.open).toBe(false);
        expect(readings.textContent).toContain("Aug 14, 2026");
        expect(readings.textContent).toContain("400 g");
        expect(readings.textContent).toContain("48 hours");
        expect(readings.textContent).toContain("1 reading excluded.");
        expect(readings.textContent).toContain("Thorough");
        expect(
            [...chart.children]
                .filter((child) => child.tagName === "P")
                .map((child) => child.textContent)
                .join(" ")
        ).not.toMatch(/48 hours|readings excluded|setup started/v);
        expect(
            queryElement(chart, 'svg[role="group"]', Element).getAttribute(
                "aria-label"
            )
        ).toContain("4 measured weights in grams");
        expect(
            chart.querySelectorAll(":scope .chart-reading-list > li")
        ).toHaveLength(5);
        expect(
            queryElement(
                chart,
                '.chart-point[data-observation-id="fourth"]',
                Element
            ).getAttribute("aria-label")
        ).toContain("420 g");
    });

    it.each([0, 1])(
        "shows an honest current-cycle state for %s measured points",
        (count) => {
            expect.hasAssertions();

            const data = workflowBootstrap();
            const plant = required(data.plants[0]);
            const series = required(plant.weightSeries);
            plant.weightSeries = {
                ...series,
                excludedCount: 0,
                points: series.points.slice(0, count),
                previousDry: null,
            };
            const { window } = createLoggerWindow({ bootstrapData: data });
            const chart = queryElement(
                window.document,
                ".weight-chart",
                HTMLElement
            );

            expect(chart.textContent).toContain(
                count ? "One measured point" : "No measured weights"
            );
            expect(chart.querySelectorAll(".chart-point")).toHaveLength(count);
            expect(chart.querySelectorAll(".chart-segment")).toHaveLength(0);
            expect(chart.querySelectorAll(".chart-gap")).toHaveLength(0);
            expect(chart.textContent).toContain("No completed dry reference");
            expect(chart.textContent).toContain("Water (W)");
        }
    );

    it("rejects a mismatched-setup series instead of joining old-pot weights", () => {
        expect.hasAssertions();

        const data = workflowBootstrap();
        const plant = required(data.plants[0]);
        plant.weightSeries = { ...required(plant.weightSeries), potSetup: 1 };
        const { window } = createLoggerWindow({ bootstrapData: data });

        expect(
            queryElement(window.document, ".weight-chart", HTMLElement)
                .textContent
        ).toContain("chart data unavailable");
        expect(window.document.querySelector(".chart-point")).toBeNull();
    });

    it("refreshes read data and automatic setup context while preserving entered draft controls, bulk selection, queue, and an external correction hook", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-06T16:05:00Z"));
        const { behaviors, window } = createLoggerWindow({
            bootstrapData: workflowBootstrap(),
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify([
                    queuedWeight(),
                ]),
            },
        });
        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).click();
        queryElement(
            window.document,
            "#bulkPlantList input",
            HTMLInputElement
        ).click();
        enterWorkflowValue(window, "bulkSearch", "Moon");
        enterWorkflowValue(window, "plantSearch", "Moon");
        enterWorkflowValue(window, "weight", "419.1");
        enterWorkflowValue(window, "height", "2.25");
        enterWorkflowValue(window, "width", "1.5");
        enterWorkflowValue(window, "potSetup", "9");
        enterWorkflowValue(window, "observedAt", "2026-09-05T10:31");
        enterWorkflowValue(window, "bulkObservedAt", "2026-09-04T11:42");
        queryElement(window.document, "#notes", HTMLTextAreaElement).value =
            "  exact draft\nkeep spaces  ";
        queryElement(window.document, "#bulkNotes", HTMLTextAreaElement).value =
            "bulk draft";
        changeWorkflowSelect(window, "recentScope", "plant");
        changeWorkflowSelect(window, "recentEvent", "Water");
        const hook = window.document.createElement("input");
        hook.id = "externalCorrectionDraft";
        hook.value = "pending correction integration";
        window.document.body.append(hook);
        const controls = () =>
            [
                ...queryElements(window.document, "input", HTMLInputElement),
                ...queryElements(window.document, "select", HTMLSelectElement),
                ...queryElements(
                    window.document,
                    "textarea",
                    HTMLTextAreaElement
                ),
            ].map((control) => ({
                checked:
                    control instanceof HTMLInputElement
                        ? control.checked
                        : false,
                disabled: control.disabled,
                id: control.id,
                value: control.value,
            }));
        const before = controls();
        const rotationState = required(
            before.find((control) => control.id === "bulkRotationState")
        );
        const refreshedRotation = parseStoredRecord(rotationState.value);
        jsonRecord(refreshedRotation["P01"])["potSetup"] = 3;
        rotationState.value = JSON.stringify(refreshedRotation);
        const queue = window.localStorage.getItem(
            "gardenLoggerObservationQueueV1"
        );
        const eventChoices = queryElement(
            window.document,
            "#eventChips",
            HTMLElement
        ).getHTML();
        const bulkChoices = queryElement(
            window.document,
            "#bulkEventChips",
            HTMLElement
        ).getHTML();
        behaviors.getWebAppBootstrap = ({ success }) => {
            window.setTimeout(() => {
                success({
                    ...workflowBootstrap(),
                    plants: workflowBootstrap().plants.map((plant) => ({
                        ...plant,
                        latestWeight: 418,
                        potSetup: 3,
                    })),
                    serverTime: "2026-09-06T16:06:15Z",
                });
            }, 75_000);
        };
        refreshWorkflow(window);
        vi.advanceTimersByTime(75_000);

        expect(controls()).toStrictEqual(before);
        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBe(queue);
        expect(
            queryElement(window.document, "#eventChips", HTMLElement).getHTML()
        ).toBe(eventChoices);
        expect(
            queryElement(
                window.document,
                "#bulkEventChips",
                HTMLElement
            ).getHTML()
        ).toBe(bulkChoices);
        expect(
            queryElement(window.document, "#bulkWaterForm", HTMLFormElement)
                .hidden
        ).toBe(false);
        expect(
            queryElement(window.document, "#dataFreshness", HTMLElement)
                .textContent
        ).toContain("Updated just now");
        expect(
            queryElement(window.document, ".metrics", HTMLElement).textContent
        ).toContain("Sep 5, 2026");
        expect(
            queryElement(
                window.document,
                "#externalCorrectionDraft",
                HTMLInputElement
            )
        ).toBe(hook);
    });

    it.each([
        "single",
        "bulk",
        "queue",
    ])(
        "refresh keeps an active %s save locked with its original draft and retry ID",
        (mode) => {
            expect.hasAssertions();

            const { behaviors, calls, window } = createLoggerWindow({
                bootstrapData: workflowBootstrap(),
                storage:
                    mode === "queue"
                        ? {
                              gardenLoggerObservationQueueV1: JSON.stringify([
                                  queuedWeight(),
                              ]),
                          }
                        : {},
            });
            confirmSummarySave(window, mode);
            const pending = window.localStorage.getItem(
                "gardenLoggerPendingSaveV1"
            );
            const bulk = window.localStorage.getItem(
                "gardenLoggerBulkPendingV1"
            );
            const queue = window.localStorage.getItem(
                "gardenLoggerObservationQueueV1"
            );
            const savingStatus = queryElement(
                window.document,
                "#connectionStatus",
                HTMLElement
            ).textContent;

            expect(
                queryElement(window.document, "#saveButton", HTMLButtonElement)
                    .disabled
            ).toBe(true);
            expect(
                queryElement(
                    window.document,
                    "#refreshDataButton",
                    HTMLButtonElement
                ).disabled
            ).toBe(false);

            behaviors.getWebAppBootstrap = ({ success }) => {
                success(workflowBootstrap());
            };
            refreshWorkflow(window);

            expect(
                window.localStorage.getItem("gardenLoggerPendingSaveV1")
            ).toBe(pending);
            expect(
                window.localStorage.getItem("gardenLoggerBulkPendingV1")
            ).toBe(bulk);
            expect(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            ).toBe(queue);
            expect(
                queryElement(window.document, "#saveButton", HTMLButtonElement)
                    .disabled
            ).toBe(true);
            expect(
                queryElement(window.document, "#weight", HTMLInputElement)
                    .disabled
            ).toBe(true);
            expect(
                queryElements(
                    window.document,
                    "#plantChoiceList button",
                    HTMLButtonElement
                ).every((button) => button.disabled)
            ).toBe(true);
            expect(
                queryElement(window.document, "#connectionStatus", HTMLElement)
                    .textContent
            ).toBe(savingStatus);
            expect(
                calls.filter(({ method }) => method.startsWith("save"))
            ).toHaveLength(1);
            expect(
                queryElements(
                    window.document,
                    "#bulkPlantList input",
                    HTMLInputElement
                ).every((input) => input.disabled)
            ).toBe(true);
        }
    );

    it("keeps a slow manual refresh bounded without losing drafts, selection, cache or History", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { behaviors, calls, window } = createLoggerWindow({
            bootstrapData: { ...workflowBootstrap(), recent: [recentExample] },
        });
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">[]} */
        const summaries = [];
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getRecentWebObservations">[]} */
        const history = [];
        behaviors.getWebAppBootstrap = (handlers) => {
            summaries.push(handlers);
        };
        behaviors.getRecentWebObservations = (handlers) => {
            history.push(handlers);
        };
        enterWorkflowValue(window, "weight", "419.1");
        enterWorkflowValue(window, "plantSearch", "Moon");
        const selected = queryElement(
            window.document,
            "#plantSelect",
            HTMLSelectElement
        ).value;
        const cache = window.localStorage.getItem("gardenLoggerBootstrapV5");
        const list = queryElement(window.document, "#recentList", HTMLElement);
        const historyBefore = list.getHTML();
        const refresh = queryElement(
            window.document,
            "#refreshDataButton",
            HTMLButtonElement
        );
        refreshWorkflow(window);
        refreshWorkflow(window);
        vi.advanceTimersByTime(75_000);
        refreshWorkflow(window);

        expect(summaries).toHaveLength(1);
        expect(history).toHaveLength(0);
        expect(refresh.getAttribute("aria-busy")).toBe("true");
        expect(list.getAttribute("aria-busy")).toBe("true");

        vi.advanceTimersByTime(45_000);

        expect(refresh.getAttribute("aria-busy")).toBe("false");
        expect(list.getAttribute("aria-busy")).toBe("false");

        required(summaries[0]).success({
            ...workflowBootstrap(),
            version: "expired",
        });

        expect(window.localStorage.getItem("gardenLoggerBootstrapV5")).toBe(
            cache
        );
        expect(list.getHTML()).toBe(historyBefore);
        expect(
            queryElement(window.document, "#weight", HTMLInputElement).value
        ).toBe("419.1");
        expect(
            queryElement(window.document, "#plantSearch", HTMLInputElement)
                .value
        ).toBe("Moon");
        expect(
            queryElement(window.document, "#plantSelect", HTMLSelectElement)
                .value
        ).toBe(selected);
        expect(
            calls.filter(({ method }) => method.startsWith("save"))
        ).toHaveLength(0);

        refreshWorkflow(window);

        expect(summaries).toHaveLength(2);
        expect(history).toHaveLength(0);
    });

    it("ignores stale summary and History refreshes and timed-out callbacks without advancing freshness", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-06T16:05:00Z"));
        const { behaviors, window } = createLoggerWindow({
            bootstrapData: workflowBootstrap(),
        });
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">[]} */
        const summaries = [];
        behaviors.getWebAppBootstrap = (handlers) => {
            summaries.push(handlers);
        };
        refreshWorkflow(window);
        vi.advanceTimersByTime(120_000);
        refreshWorkflow(window);
        required(summaries[1]).success({
            ...workflowBootstrap(),
            recent: [{ ...recentExample, weight: 418 }],
            serverTime: "2026-09-06T16:07:00Z",
            weighedTodayPlantIds: ["P01", "P02"],
        });
        required(summaries[0]).success({
            ...workflowBootstrap(),
            recent: [{ ...recentExample, weight: 999 }],
        });
        required(summaries[1]).failure(new Error("Duplicate old callback"));

        expect(
            queryElement(window.document, "#roundProgress", HTMLElement)
                .textContent
        ).toContain("2 weighed today");
        expect(
            queryElement(window.document, "#recentList", HTMLElement)
                .textContent
        ).toContain("418 g");
        expect(
            queryElement(window.document, "#dataFreshness", HTMLElement)
                .textContent
        ).toContain("Updated just now");
        expect(
            queryElement(window.document, "#connectionStatus", HTMLElement)
                .textContent
        ).toContain("Connected");

        refreshWorkflow(window);
        vi.advanceTimersByTime(120_000);
        required(summaries[2]).success(workflowBootstrap());

        expect(
            queryElement(window.document, "#roundProgress", HTMLElement)
                .textContent
        ).toContain("2 weighed today");
        expect(
            queryElement(window.document, "#recentList", HTMLElement)
                .textContent
        ).toContain("418 g");
        expect(
            queryElement(
                window.document,
                "#refreshDataButton",
                HTMLButtonElement
            ).getAttribute("aria-busy")
        ).toBe("false");
    });
});

describe("garden logger input weight comparisons", () => {
    afterEach(restoreLoggerMocks);

    it("shows signed input changes and elapsed observation time, clears invalid input, and never changes the entered value", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-06T16:00:00Z"));
        const { window } = createLoggerWindow({
            bootstrapData: workflowBootstrap(),
        });
        const feedback = queryElement(
            window.document,
            "#weightFeedback",
            HTMLElement
        );
        enterWorkflowValue(window, "weight", "425.5");

        expect(feedback.textContent).toContain(
            "+5.5 g vs latest 420 g · 1 d 0 h since latest reading"
        );
        expect(feedback.textContent).toContain("+27.5 g vs last dry 398 g");

        enterWorkflowValue(window, "weight", "400");

        expect(feedback.textContent).toContain("-20 g");

        enterWorkflowValue(window, "weight", "420");

        expect(feedback.textContent).toContain("0 g vs latest");

        enterWorkflowValue(window, "potSetup", "3");

        expect(feedback.textContent).toContain("Different pot setup");
        expect(feedback.textContent).not.toContain("vs last dry");
        expect(
            queryElement(window.document, "#weight", HTMLInputElement).value
        ).toBe("420");

        enterWorkflowValue(window, "weight", "0");

        expect(feedback.hidden).toBe(true);

        enterWorkflowValue(window, "weight", "");

        expect(feedback.textContent).toBe("");
    });

    it.each([
        { dry: 398, expected: "+2 g vs last dry 398 g", latest: "" },
        { dry: 400, expected: "0 g vs last dry 400 g", latest: "" },
        { dry: 420.1, expected: "-20.1 g vs last dry 420.1 g", latest: "" },
        { dry: "", expected: "-20 g vs latest 420 g", latest: 420 },
        { dry: 0, expected: "-20 g vs latest 420 g", latest: 420 },
        { dry: -1, expected: "-20 g vs latest 420 g", latest: 420 },
        { dry: "invalid", expected: "-20 g vs latest 420 g", latest: 420 },
        { dry: "", expected: "", latest: "" },
    ])(
        "compares a measured entry only with available positive anchors: $latest / $dry",
        ({ dry, expected, latest }) => {
            expect.hasAssertions();

            const data = workflowBootstrap();
            const { window } = createLoggerWindow({
                bootstrapData: {
                    ...data,
                    plants: data.plants.map((plant) => ({
                        ...plant,
                        dryOrLowestWeight: dry,
                        latestWeight: latest,
                    })),
                },
            });
            enterWorkflowValue(window, "weight", "400");
            const feedback = queryElement(
                window.document,
                "#weightFeedback",
                HTMLElement
            );

            expect(feedback.textContent).toContain(expected);
            expect(feedback.hidden).toBe(!expected);
            expect(feedback.textContent?.includes("vs last dry")).toBe(
                expected.includes("vs last dry")
            );
            expect(feedback.textContent?.includes("vs latest")).toBe(
                latest !== ""
            );
        }
    );
});

/** @param {Window} window @param {string} value */
function changeRecentLimit(window, value) {
    const select = queryElement(
        window.document,
        "#recentLimit",
        HTMLSelectElement
    );
    select.value = value;
    select.dispatchEvent(new window.Event("change", { bubbles: true }));
}

const correctionDraftKey = "gardenLoggerCorrectionDraftV1";
const correctionPendingKey = "gardenLoggerCorrectionPendingV1";
const correctionPayloadDigest = "a".repeat(64);
const correctionOperationDigest = "b".repeat(64);

/** @param {Window} window @param {string} id */
function clickCorrection(window, id) {
    queryElement(window.document, `#${id}`, HTMLButtonElement).click();
}

/**
 * @param {string} [event] @returns
 *   {import("../logger-correction-fixtures.d.ts").CorrectionContext}
 */
function correctionContext(event = "Weigh") {
    /**
     * @type {Record<
     *     string,
     *     import("../logger-correction-fixtures.d.ts").CorrectionField[]
     * >}
     */
    const eventFields = {
        Check: [
            correctionField("condition", "select", "", ["Healthy", "Watch"]),
            correctionField("soilMoisture", "select", "", ["Dry", "Damp"]),
        ],
        Clean: [],
        Flower: [
            correctionField("flowerCount", "number"),
            correctionField("flowerDetails"),
        ],
        Humidity: [correctionField("relativeHumidity", "number", "% RH")],
        Inspect: [correctionField("condition")],
        Light: [
            correctionField("ppfd", "number", "µmol/m²/s"),
            correctionField("lux", "number", "lux"),
        ],
        Measure: [
            correctionField("heightCm", "number", "cm"),
            correctionField("widthCm", "number", "cm"),
            correctionField("measurementUnit", "select", "", ["cm", "in"]),
        ],
        Note: [],
        Other: [],
        Pest: [correctionField("pestIssue"), correctionField("pestTreatment")],
        Photo: [correctionField("photoUrl", "url")],
        Prune: [],
        Repot: [
            correctionField("previousPotSize"),
            correctionField("potSize"),
            correctionField("medium"),
        ],
        Rotation: [correctionField("rotationDegrees", "number", "°")],
        Water: [
            correctionField("nutrientsUsed", "select", "", ["No", "Yes"]),
            correctionField("nutrientProduct"),
            correctionField("nutrientAmount"),
            correctionField("wateringApplication", "select", "", [
                "Thorough",
                "Partial",
            ]),
            correctionField("waterAmount", "number", "mL"),
        ],
        Weigh: [correctionField("weight", "number", "g")],
    };
    const fields = [
        correctionField("observationDate", "datetime"),
        ...required(eventFields[event]),
        correctionField("notes"),
    ];
    if (["Measure", "Weigh"].includes(event))
        fields.push(
            correctionField("measurementQuality", "select", "", [
                "Measured",
                "Estimated",
            ]),
            correctionField("measurementMethod", "select", "", [
                "Scale",
                "Ruler",
            ])
        );
    const values = Object.fromEntries(
        fields.map((field) => [
            field.key,
            field.type === "number" ? 10 : (field.options[0] ?? "saved text"),
        ])
    );
    values["observationDate"] = "2026-09-05T16:23:47.123Z";
    values["notes"] = "=SUM(A1:A2)\n<img src=x onerror=alert(1)>";
    switch (event) {
        case "Measure": {
            values["heightCm"] = 6.350000000000001;
            values["widthCm"] = 4.572;
            values["measurementUnit"] = "in";
            break;
        }
        case "Photo": {
            values["photoUrl"] = "https://example.test/photo";
            break;
        }
        default: {
            break;
        }
    }
    return {
        baseRevision: "saved-revision-1",
        contextDigest: "context-1",
        fields,
        notices: [
            "Only this event is corrected. Other events retain their dates.",
            "The pot setup boundary is unchanged.",
        ],
        original: {
            correctionReason: "",
            correctsObservationId: "",
            event,
            label: "A1",
            observationDate: values["observationDate"],
            observationId: "saved-observation-1",
            plantId: "P01",
            potSetup: 2,
            recordedAt: "2026-09-05T16:25:00Z",
            recordStatus: "Active",
            requestId: "saved-group-request",
            saveGroupId: "saved-group-request",
            values,
        },
        siblings: [],
        timeZone: "America/New_York",
    };
}

/**
 * @param {string} key
 * @param {import("../logger-correction-fixtures.d.ts").CorrectionField["type"]} [type]
 * @param {string} [unit]
 * @param {string[]} [options]
 *
 * @returns {import("../logger-correction-fixtures.d.ts").CorrectionField}
 */
function correctionField(key, type = "text", unit = "", options = []) {
    return {
        key,
        label: key,
        options,
        required: key === "observationDate",
        type,
        unit,
    };
}

/**
 * @param {import("../logger-correction-fixtures.d.ts").CorrectionContext} context
 * @param {import("../logger-correction-fixtures.d.ts").CorrectionPreviewPayload} payload
 *
 * @returns {import("../logger-correction-fixtures.d.ts").CorrectionPreview}
 */
function correctionPreview(context, payload) {
    const replacement = {
        ...context.original,
        values: { ...context.original.values, ...payload.changes },
    };
    switch (payload.action) {
        case "edit":
        case undefined: {
            break;
        }
        case "move": {
            replacement.plantId = payload.destinationPlantId ?? "";
            replacement.label = "B1";
            replacement.potSetup = 1;
            break;
        }
        case "remove": {
            replacement.recordStatus = "Removed";
            break;
        }
    }
    return {
        ...context,
        differences: Object.entries(payload.changes).map(([key, after]) => ({
            after,
            before: context.original.values[key] ?? "",
            key,
            label: key,
        })),
        payloadDigest: correctionPayloadDigest,
        previewToken: "signed-preview-token",
        replacement,
    };
}

/**
 * @param {import("../logger-correction-fixtures.d.ts").CorrectionSavePayload} payload
 *
 * @returns {import("../logger-correction-fixtures.d.ts").CorrectionReceipt}
 */
function correctionReceipt(payload) {
    return {
        observationId: payload.observationId,
        operationDigest: correctionOperationDigest,
        originalObservationId: payload.observationId,
        payloadDigest: correctionPayloadDigest,
        replacementObservationId: `correction:${payload.requestId}:${correctionOperationDigest}`,
        requestId: payload.requestId,
        status: "saved",
    };
}

/**
 * @param {import("../logger-correction-fixtures.d.ts").CorrectionSavePayload} payload
 *
 * @returns {import("../logger-correction-fixtures.d.ts").CorrectionRejected}
 */
function correctionRejection(payload) {
    return {
        code: "STALE_PREVIEW",
        message: "Related History changed. Reload the entry and review again.",
        observationId: payload.observationId,
        operationDigest: createHash("sha256")
            .update(
                JSON.stringify({
                    payloadDigest: correctionPayloadDigest,
                    previewToken: payload.previewToken,
                    requestId: payload.requestId,
                })
            )
            .digest("hex"),
        payloadDigest: correctionPayloadDigest,
        requestId: payload.requestId,
        status: "rejected",
    };
}

/** @param {string} [event] */
function createCorrectionLogger(event = "Weigh") {
    const context = correctionContext(event);
    const logger = createLoggerWindow({
        bootstrapData: {
            ...workflowBootstrap(),
            recent: [
                {
                    ...recentExample,
                    event,
                    observationId: context.original.observationId,
                },
                { ...recentExample, observationId: "second-observation" },
            ],
        },
    });
    logger.behaviors.getWebCorrectionEntry = ({ success }) => {
        success(context);
    };
    logger.behaviors.previewWebObservationCorrection = ({ args, success }) => {
        success(correctionPreview(context, args[0]));
    };
    return { ...logger, context };
}

/** @param {Window} window @param {string} key @param {string} value */
function editCorrection(window, key, value) {
    const selector =
        key === "reason"
            ? "#correctionReason"
            : key === "action"
              ? "#correctionAction"
              : key === "destination"
                ? "#correctionDestination"
                : `#correctionField-${key}`;
    const input = required(window.document.querySelector(selector));
    if (
        !(input instanceof HTMLInputElement) &&
        !(input instanceof HTMLTextAreaElement) &&
        !(input instanceof HTMLSelectElement)
    )
        throw new TypeError("Expected an editable correction field.");
    input.value = value;
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
    input.dispatchEvent(new window.Event("change", { bubbles: true }));
}

/** @param {Window} window */
function openFirstCorrection(window) {
    queryElement(
        window.document,
        ".recent-item .correct-entry",
        HTMLButtonElement
    ).click();
}

/** @param {Window} window */
function prepareWeightCorrection(window) {
    openFirstCorrection(window);
    editCorrection(window, "weight", "432.5");
    editCorrection(window, "reason", "Transposed digits on scale");
    submitCorrectionReview(window);
}

/** @param {Window} window */
function submitCorrectionReview(window) {
    queryElement(
        window.document,
        "#correctionForm",
        HTMLFormElement
    ).dispatchEvent(
        new window.Event("submit", { bubbles: true, cancelable: true })
    );
}

describe("correction draft retention and discard", () => {
    afterEach(restoreLoggerMocks);

    it("does not retain an untouched editor or reopen it on reload", () => {
        expect.hasAssertions();

        const { window } = createCorrectionLogger();
        openFirstCorrection(window);

        expect(window.localStorage.getItem(correctionDraftKey)).toBeNull();
        expect(
            queryElement(window.document, "#correctionBanner", HTMLElement)
                .hidden
        ).toBe(true);

        clickCorrection(window, "correctionClose");

        expect(
            queryElement(
                window.document,
                "#correctionDialog",
                HTMLDialogElement
            ).open
        ).toBe(false);

        const reloaded = createLoggerWindow();

        expect(
            queryElement(
                reloaded.window.document,
                "#correctionDialog",
                HTMLDialogElement
            ).open
        ).toBe(false);
        expect(
            queryElement(
                reloaded.window.document,
                "#correctionBanner",
                HTMLElement
            ).hidden
        ).toBe(true);
    });

    it("cleans up an untouched legacy draft while retaining actual edits and keeping the dialog closed", () => {
        expect.hasAssertions();

        const { window } = createCorrectionLogger();
        openFirstCorrection(window);
        editCorrection(window, "reason", "Retain this edit");
        const saved = required(window.localStorage.getItem(correctionDraftKey));
        const edited = createLoggerWindow({
            storage: { [correctionDraftKey]: saved },
        });

        expect(edited.window.localStorage.getItem(correctionDraftKey)).toBe(
            saved
        );
        expect(
            queryElement(
                edited.window.document,
                "#correctionDialog",
                HTMLDialogElement
            ).open
        ).toBe(false);
        expect(
            queryElement(
                edited.window.document,
                "#correctionResume",
                HTMLButtonElement
            ).hidden
        ).toBe(false);

        const legacy = createLoggerWindow({
            storage: {
                [correctionDraftKey]: saved.replace("Retain this edit", ""),
            },
        });

        expect(
            legacy.window.localStorage.getItem(correctionDraftKey)
        ).toBeNull();
        expect(
            queryElement(
                legacy.window.document,
                "#correctionBanner",
                HTMLElement
            ).hidden
        ).toBe(true);

        editCorrection(window, "reason", "");

        expect(window.localStorage.getItem(correctionDraftKey)).toBeNull();
    });

    it.each(["correctionDiscard", "correctionDiscardEditor"])(
        "discards only the unsent correction through %s",
        (button) => {
            expect.hasAssertions();

            const { calls, window } = createCorrectionLogger();
            openFirstCorrection(window);
            editCorrection(window, "weight", "432.5");
            const ordinaryNotes = queryElement(
                window.document,
                "#notes",
                HTMLTextAreaElement
            );
            const queueKey = "gardenLoggerObservationQueueV1";
            ordinaryNotes.value = "ordinary draft retained";
            window.localStorage.setItem(queueKey, "queue retained");
            clickCorrection(window, button);

            expect(window.localStorage.getItem(correctionDraftKey)).toBeNull();
            expect(ordinaryNotes.value).toBe("ordinary draft retained");
            expect(window.localStorage.getItem(queueKey)).toBe(
                "queue retained"
            );
            expect(
                queryElement(
                    window.document,
                    "#correctionDialog",
                    HTMLDialogElement
                ).open
            ).toBe(false);
            expect(
                queryElement(window.document, "#correctionBanner", HTMLElement)
                    .hidden
            ).toBe(true);
            expect(
                calls.some(
                    (call) => call.method === "saveWebObservationCorrection"
                )
            ).toBe(false);
        }
    );

    it("preserves a draft if browser storage refuses to remove it", () => {
        expect.hasAssertions();

        const { window } = createCorrectionLogger();
        openFirstCorrection(window);
        editCorrection(window, "reason", "Keep until discarded");
        const stored = window.localStorage.getItem(correctionDraftKey);
        vi.spyOn(window.localStorage, "removeItem").mockReturnValue(undefined);
        clickCorrection(window, "correctionDiscardEditor");

        expect(window.localStorage.getItem(correctionDraftKey)).toBe(stored);
        expect(
            queryElement(
                window.document,
                "#correctionBannerStatus",
                HTMLElement
            ).textContent
        ).toContain("could not be removed");
        expect(
            queryElement(
                window.document,
                "#correctionDialog",
                HTMLDialogElement
            ).open
        ).toBe(true);
    });

    it("retains the draft when another tab has stored a pending correction", () => {
        expect.hasAssertions();

        const { window } = createCorrectionLogger();
        openFirstCorrection(window);
        editCorrection(window, "reason", "Recovery draft");
        const draft = window.localStorage.getItem(correctionDraftKey);
        window.localStorage.setItem(
            correctionPendingKey,
            "pending in another tab"
        );
        clickCorrection(window, "correctionDiscardEditor");

        expect(window.localStorage.getItem(correctionDraftKey)).toBe(draft);
        expect(window.localStorage.getItem(correctionPendingKey)).toBe(
            "pending in another tab"
        );
        expect(
            queryElement(
                window.document,
                "#correctionDialog",
                HTMLDialogElement
            ).open
        ).toBe(true);
    });

    it("cannot discard a correction awaiting a server outcome", () => {
        expect.hasAssertions();

        const { behaviors, window } = createCorrectionLogger();
        prepareWeightCorrection(window);
        behaviors.saveWebObservationCorrection = () => undefined;
        clickCorrection(window, "correctionConfirm");
        const pending = window.localStorage.getItem(correctionPendingKey);
        const draft = window.localStorage.getItem(correctionDraftKey);

        expect(pending).toContain("saved-observation-1");

        const reviewButton = queryElement(
            window.document,
            "#correctionReviewButton",
            HTMLButtonElement
        );

        expect(reviewButton.hidden).toBe(true);
        expect(reviewButton.disabled).toBe(true);

        for (const id of ["correctionDiscard", "correctionDiscardEditor"]) {
            expect(
                queryElement(window.document, `#${id}`, HTMLButtonElement)
                    .hidden
            ).toBe(true);

            clickCorrection(window, id);
        }

        expect(window.localStorage.getItem(correctionPendingKey)).toBe(pending);
        expect(window.localStorage.getItem(correctionDraftKey)).toBe(draft);
    });
});

describe("saved History move and deletion controls", () => {
    afterEach(restoreLoggerMocks);

    it("reviews and confirms moving an unchanged event to another named plant", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createCorrectionLogger("Water");
        openFirstCorrection(window);
        editCorrection(window, "action", "move");
        const destination = queryElement(
            window.document,
            "#correctionDestination",
            HTMLSelectElement
        );

        expect(destination.textContent).toContain("Yellow tower cactus");
        expect(
            [...destination.options].some((option) => option.value === "P01")
        ).toBe(false);

        editCorrection(window, "reason", "Selected the wrong plant");
        submitCorrectionReview(window);

        expect(
            queryElement(window.document, "#correctionStatus", HTMLElement)
                .textContent
        ).toContain("Choose a different plant");
        expect(
            calls.some(
                (call) => call.method === "previewWebObservationCorrection"
            )
        ).toBe(false);

        editCorrection(window, "destination", "P02");
        submitCorrectionReview(window);
        const preview = required(
            calls.find(
                (call) => call.method === "previewWebObservationCorrection"
            )
        );

        expect(structuredClone(preview.args[0])).toMatchObject({
            action: "move",
            changes: {},
            destinationPlantId: "P02",
        });

        const review = queryElement(
            window.document,
            "#correctionReview",
            HTMLElement
        );

        expect(review.textContent).toContain("Moon cactus");
        expect(review.textContent).toContain("Yellow tower cactus");
        expect(
            queryElement(
                window.document,
                "#correctionConfirm",
                HTMLButtonElement
            ).textContent
        ).toContain("Confirm move");
        expect(
            calls.some((call) => call.method === "saveWebObservationCorrection")
        ).toBe(false);

        behaviors.saveWebObservationCorrection = ({ args, success }) => {
            success(correctionReceipt(args[0]));
        };
        clickCorrection(window, "correctionConfirm");
        const saved = required(
            calls.find((call) => call.method === "saveWebObservationCorrection")
        );

        expect(saved.args[0].action).toBe("move");
        expect(saved.args[0].destinationPlantId).toBe("P02");
        expect(window.localStorage.getItem(correctionPendingKey)).toBeNull();
    });

    it("deletes only after review, excludes typed replacements and retries the same removal request", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createCorrectionLogger();
        openFirstCorrection(window);
        editCorrection(window, "weight", "456");
        editCorrection(window, "action", "remove");

        expect(
            queryElement(window.document, "#correctionFields", HTMLElement)
                .hidden
        ).toBe(true);
        expect(
            queryElement(
                window.document,
                "#correctionField-weight",
                HTMLInputElement
            ).disabled
        ).toBe(true);
        expect(
            queryElement(window.document, "#correctionActionHint", HTMLElement)
                .textContent
        ).toContain("audit record is kept");

        editCorrection(window, "reason", "Accidental duplicate");
        submitCorrectionReview(window);

        expect(
            queryElement(window.document, "#correctionReview", HTMLElement)
                .textContent
        ).toContain("After deletion — removed from active history");
        expect(
            queryElement(
                window.document,
                "#correctionConfirm",
                HTMLButtonElement
            ).textContent
        ).toContain("Confirm deletion");

        behaviors.saveWebObservationCorrection = ({ failure }) => {
            failure(new Error("Offline"));
        };
        behaviors.getWebCorrectionStatus = ({ args, success }) => {
            success({ ...correctionReceipt(args[0]), status: "missing" });
        };
        clickCorrection(window, "correctionConfirm");
        const first = required(
            calls.find((call) => call.method === "saveWebObservationCorrection")
        );

        expect(first.args[0].action).toBe("remove");
        expect(structuredClone(first.args[0].changes)).toStrictEqual({});
        expect(window.localStorage.getItem(correctionDraftKey)).toContain(
            '"weight":"456"'
        );
        expect(window.localStorage.getItem(correctionPendingKey)).toContain(
            '"action":"remove"'
        );

        behaviors.saveWebObservationCorrection = ({ args, success }) => {
            success(correctionReceipt(args[0]));
        };
        clickCorrection(window, "correctionRetry");
        const retries = calls.filter(
            (call) => call.method === "saveWebObservationCorrection"
        );

        expect(retries).toHaveLength(2);
        expect(structuredClone(retries[1]?.args)).toStrictEqual(
            structuredClone(first.args)
        );
        expect(window.localStorage.getItem(correctionPendingKey)).toBeNull();
    });

    it("retains move destination in an unsent draft and restores it after reopening", () => {
        expect.hasAssertions();

        const { window } = createCorrectionLogger();
        openFirstCorrection(window);
        editCorrection(window, "action", "move");
        editCorrection(window, "destination", "P02");

        expect(window.localStorage.getItem(correctionDraftKey)).toContain(
            '"destinationPlantId":"P02"'
        );

        clickCorrection(window, "correctionClose");
        clickCorrection(window, "correctionResume");

        expect(
            queryElement(
                window.document,
                "#correctionAction",
                HTMLSelectElement
            ).value
        ).toBe("move");
        expect(
            queryElement(
                window.document,
                "#correctionDestination",
                HTMLSelectElement
            ).value
        ).toBe("P02");

        editCorrection(window, "action", "edit");

        expect(
            queryElement(
                window.document,
                "#correctionDestinationField",
                HTMLElement
            ).hidden
        ).toBe(true);
        expect(
            queryElement(
                window.document,
                "#correctionField-weight",
                HTMLInputElement
            ).disabled
        ).toBe(false);
    });

    it("does not offer move or deletion for a Repot setup boundary", () => {
        expect.hasAssertions();

        const { calls, window } = createCorrectionLogger("Repot");
        openFirstCorrection(window);
        const action = queryElement(
            window.document,
            "#correctionAction",
            HTMLSelectElement
        );

        expect(
            [...action.options]
                .filter((option) => option.disabled)
                .map((option) => option.value)
        ).toStrictEqual(["move", "remove"]);

        editCorrection(window, "action", "remove");
        editCorrection(window, "reason", "Wrong setup");
        submitCorrectionReview(window);

        expect(
            queryElement(window.document, "#correctionStatus", HTMLElement)
                .textContent
        ).toContain("reviewed setup correction");
        expect(
            calls.some(
                (call) => call.method === "previewWebObservationCorrection"
            )
        ).toBe(false);
    });

    it.each(["move", "remove"])("refuses a mismatched %s preview", (action) => {
        expect.hasAssertions();

        const { behaviors, context, window } = createCorrectionLogger();
        behaviors.previewWebObservationCorrection = ({ args, success }) => {
            success({
                ...correctionPreview(context, args[0]),
                replacement: context.original,
            });
        };
        openFirstCorrection(window);
        editCorrection(window, "action", action);
        editCorrection(window, "destination", "P02");
        editCorrection(window, "reason", "Wrong plant or duplicate");
        submitCorrectionReview(window);

        expect(
            queryElement(
                window.document,
                "#correctionConfirm",
                HTMLButtonElement
            ).hidden
        ).toBe(true);
        expect(
            queryElement(window.document, "#correctionStatus", HTMLElement)
                .textContent
        ).toContain("mismatched review");
    });
});

const humidityCorrectionCase = [
    "Humidity",
    "relativeHumidity",
    "0",
    "notes",
];

describe("saved History correction editor and durable recovery", () => {
    afterEach(restoreLoggerMocks);

    it("brings correction feedback into view without moving keyboard focus or disrupting later edits", () => {
        expect.hasAssertions();

        const { calls, window } = createCorrectionLogger();
        openFirstCorrection(window);
        const content = queryElement(
            window.document,
            "#correctionContent",
            HTMLElement
        );
        const reviewButton = queryElement(
            window.document,
            "#correctionReviewButton",
            HTMLButtonElement
        );
        content.scrollTop = 250;
        reviewButton.focus();
        reviewButton.click();

        expect(content.scrollTop).toBe(0);
        expect(window.document.activeElement).toBe(reviewButton);
        expect(
            queryElement(window.document, "#correctionStatus", HTMLElement)
                .textContent
        ).toContain("A reason for correction is required");
        expect(
            calls.some(
                (call) => call.method === "previewWebObservationCorrection"
            )
        ).toBe(false);

        const reason = queryElement(
            window.document,
            "#correctionReason",
            HTMLTextAreaElement
        );
        reason.focus();
        content.scrollTop = 250;
        editCorrection(window, "reason", "Correct a transposed weight");

        expect(content.scrollTop).toBe(250);
        expect(window.document.activeElement).toBe(reason);
    });

    it("keeps the footer review action associated with its form and safe through loading, retry and review", () => {
        expect.hasAssertions();

        const { behaviors, calls, context, window } = createCorrectionLogger();
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebCorrectionEntry">[]} */
        const loads = [];
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"previewWebObservationCorrection">[]} */
        const previews = [];
        behaviors.getWebCorrectionEntry = (handler) => {
            loads.push(handler);
        };
        behaviors.previewWebObservationCorrection = (handler) => {
            previews.push(handler);
        };
        const reviewButton = queryElement(
            window.document,
            "#correctionReviewButton",
            HTMLButtonElement
        );
        const form = queryElement(
            window.document,
            "#correctionForm",
            HTMLFormElement
        );

        expect(reviewButton.form).toBe(form);
        expect(form.contains(reviewButton)).toBe(false);

        openFirstCorrection(window);

        expect(reviewButton.hidden).toBe(true);
        expect(reviewButton.disabled).toBe(true);

        reviewButton.click();

        expect(previews).toHaveLength(0);

        required(loads[0]).success(context);

        expect(reviewButton.hidden).toBe(false);
        expect(reviewButton.disabled).toBe(false);

        editCorrection(window, "weight", "432.5");
        editCorrection(window, "reason", "Transposed digits on scale");
        reviewButton.click();

        expect(previews).toHaveLength(1);
        expect(reviewButton.disabled).toBe(true);

        reviewButton.click();

        expect(previews).toHaveLength(1);

        required(previews[0]).failure(new Error("Temporary connection loss"));

        expect(reviewButton.hidden).toBe(false);
        expect(reviewButton.disabled).toBe(false);

        reviewButton.click();
        const preview = required(previews[1]);
        preview.success(correctionPreview(context, preview.args[0]));

        expect(reviewButton.hidden).toBe(true);
        expect(
            queryElement(
                window.document,
                "#correctionConfirm",
                HTMLButtonElement
            ).hidden
        ).toBe(false);
        expect(
            calls.filter(
                (call) => call.method === "saveWebObservationCorrection"
            )
        ).toHaveLength(0);

        clickCorrection(window, "correctionEdit");

        expect(reviewButton.hidden).toBe(false);
        expect(reviewButton.disabled).toBe(false);
        expect(
            queryElement(
                window.document,
                "#correctionField-weight",
                HTMLInputElement
            ).value
        ).toBe("432.5");
    });

    it("keeps review unavailable after an entry load fails until a successful reload", () => {
        expect.hasAssertions();

        const { behaviors, context, window } = createCorrectionLogger();
        behaviors.getWebCorrectionEntry = ({ failure }) => {
            failure(new Error("Could not load saved entry"));
        };
        openFirstCorrection(window);
        const reviewButton = queryElement(
            window.document,
            "#correctionReviewButton",
            HTMLButtonElement
        );

        expect(reviewButton.hidden).toBe(true);
        expect(reviewButton.disabled).toBe(true);

        behaviors.getWebCorrectionEntry = ({ success }) => {
            success(context);
        };
        clickCorrection(window, "correctionReload");

        expect(reviewButton.hidden).toBe(false);
        expect(reviewButton.disabled).toBe(false);
        expect(
            queryElement(
                window.document,
                "#correctionDetails",
                HTMLDetailsElement
            ).open
        ).toBe(false);
    });

    it("fetches a full Weigh entry, reviews safe stacked values and confirms without changing the ordinary draft", () => {
        expect.hasAssertions();

        const { behaviors, calls, context, window } = createCorrectionLogger();
        context.siblings = [
            {
                ...context.original,
                event: "Water",
                observationId: "saved-water-sibling",
            },
        ];
        enterWorkflowValue(window, "weight", "501");
        const ordinaryNotes = queryElement(
            window.document,
            "#notes",
            HTMLTextAreaElement
        );
        ordinaryNotes.value = "ordinary draft";
        behaviors.saveWebObservationCorrection = ({ args, success }) => {
            expect(window.localStorage.getItem(correctionPendingKey)).toContain(
                args[0].requestId
            );
            expect(window.localStorage.getItem(correctionDraftKey)).toContain(
                "Transposed digits"
            );
            expect(Object.isFrozen(args[0])).toBe(true);
            expect(Object.isFrozen(args[0].changes)).toBe(true);

            success(correctionReceipt(args[0]));
        };
        prepareWeightCorrection(window);
        const review = queryElement(
            window.document,
            "#correctionReview",
            HTMLElement
        );

        expect(
            structuredClone(
                calls.find((call) => call.method === "getWebCorrectionEntry")
                    ?.args
            )
        ).toStrictEqual(
            structuredClone([{ observationId: "saved-observation-1" }])
        );
        expect(review.hidden).toBe(false);
        expect(
            structuredClone(
                [...review.querySelectorAll(":scope > section > h3")].map(
                    (heading) => heading.textContent
                )
            )
        ).toStrictEqual(structuredClone(["Original", "Replacement"]));
        expect(review.textContent).toContain(context.original.values["notes"]);
        expect(review.querySelector("img")).toBeNull();
        expect(review.textContent).toContain("America/New_York");
        expect(review.textContent).toContain("23:47");
        expect(review.textContent).toContain("432.5 g");
        expect(review.textContent).toContain(
            "Other entries from this save (1)"
        );
        expect(review.textContent).toContain("Only this event is corrected");
        expect(
            queryElement(window.document, "#correctionIdentity", HTMLElement)
                .textContent
        ).toBe("Moon cactus · P01 · Weigh");
        expect(
            queryElement(window.document, "#correctionMetadata", HTMLElement)
                .textContent
        ).toContain("P01 · Weigh · Setup 2 · Historical label A1");
        expect(
            calls.filter(
                (call) => call.method === "saveWebObservationCorrection"
            )
        ).toHaveLength(0);

        clickCorrection(window, "correctionConfirm");
        const saved = required(
            calls.find((call) => call.method === "saveWebObservationCorrection")
        );

        expect(structuredClone(saved.args[0].changes)).toStrictEqual(
            structuredClone({ weight: 432.5 })
        );
        expect(
            queryElement(window.document, "#weight", HTMLInputElement).value
        ).toBe("501");
        expect(ordinaryNotes.value).toBe("ordinary draft");
        expect(window.localStorage.getItem(correctionPendingKey)).toBeNull();
        expect(window.localStorage.getItem(correctionDraftKey)).toBeNull();
        expect(
            queryElement(
                window.document,
                "#correctionDialog",
                HTMLDialogElement
            ).open
        ).toBe(false);
        expect(
            calls.filter((call) => call.method === "getWebAppBootstrap")
        ).toHaveLength(2);
    });

    it("hides the action for legacy History rows without an observation ID", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: { ...bootstrap, recent: [recentExample] },
        });

        expect(window.document.querySelector(".correct-entry")).toBeNull();
    });

    it("preserves exact canonical Measure values and the original instant through unit round trips and note-only edits", () => {
        expect.hasAssertions();

        const { behaviors, calls, context, window } =
            createCorrectionLogger("Measure");
        openFirstCorrection(window);

        expect(
            queryElement(
                window.document,
                "#correctionField-heightCm",
                HTMLInputElement
            ).value
        ).toBe("6.350000000000001");
        expect(
            queryElement(
                window.document,
                'label[for="correctionField-heightCm"]',
                HTMLElement
            ).textContent
        ).toContain("(cm)");
        expect(
            queryElement(window.document, "#correctionFields", HTMLElement)
                .textContent
        ).toContain("changing this unit does not convert or rewrite");

        editCorrection(window, "measurementUnit", "cm");
        editCorrection(window, "measurementUnit", "in");
        editCorrection(window, "notes", "Updated note");
        editCorrection(window, "reason", "Clarify measurement");
        submitCorrectionReview(window);
        const preview = required(
            calls.find(
                (call) => call.method === "previewWebObservationCorrection"
            )
        );

        expect(structuredClone(preview.args[0].changes)).toStrictEqual(
            structuredClone({
                notes: "Updated note",
            })
        );
        expect(context.original.values["observationDate"]).toBe(
            "2026-09-05T16:23:47.123Z"
        );
        expect(
            queryElement(window.document, "#correctionReview", HTMLElement)
                .textContent
        ).toContain("6.350000000000001 cm");

        clickCorrection(window, "correctionEdit");
        editCorrection(window, "heightCm", String(3 * 2.54));
        editCorrection(window, "measurementUnit", "cm");
        submitCorrectionReview(window);

        expect(
            structuredClone(
                calls.findLast(
                    (call) => call.method === "previewWebObservationCorrection"
                )?.args[0].changes
            )
        ).toStrictEqual(
            structuredClone({
                heightCm: 7.62,
                measurementUnit: "cm",
                notes: "Updated note",
            })
        );

        behaviors.saveWebObservationCorrection = ({ args, success }) => {
            success(correctionReceipt(args[0]));
        };
        clickCorrection(window, "correctionConfirm");
        const saved = required(
            calls.find((call) => call.method === "saveWebObservationCorrection")
        );

        expect(structuredClone(saved.args[0].changes)).toStrictEqual({
            heightCm: 7.62,
            measurementUnit: "cm",
            notes: "Updated note",
        });
        expect(window.localStorage.getItem(correctionPendingKey)).toBeNull();
    });

    it.each([
        [
            "Repot",
            "medium",
            "fresh grit",
            "potSize",
        ],
        [
            "Check",
            "condition",
            "Watch",
            "soilMoisture",
        ],
        [
            "Water",
            "waterAmount",
            "125",
            "nutrientProduct",
        ],
        [
            "Flower",
            "flowerCount",
            "3",
            "flowerDetails",
        ],
        [
            "Photo",
            "photoUrl",
            "https://example.test/new-photo",
            "notes",
        ],
        [
            "Pest",
            "pestTreatment",
            "Rinsed",
            "pestIssue",
        ],
        [
            "Rotation",
            "rotationDegrees",
            "180",
            "notes",
        ],
        humidityCorrectionCase,
        [
            "Clean",
            "notes",
            "Cleaned leaves",
            "observationDate",
        ],
        [
            "Prune",
            "notes",
            "Removed dry leaf",
            "observationDate",
        ],
        [
            "Other",
            "notes",
            "Moved shelf",
            "observationDate",
        ],
        [
            "Note",
            "notes",
            "Archived observation",
            "observationDate",
        ],
    ])(
        "exposes the server-defined %s fields and patches only the changed field",
        (event, key, value, unchanged) => {
            expect.hasAssertions();

            const { behaviors, calls, context, window } =
                createCorrectionLogger(event);
            openFirstCorrection(window);

            expect(
                window.document.querySelector(`#correctionField-${unchanged}`)
            ).not.toBeNull();
            expect(
                window.document.querySelectorAll("#correctionFields label")
            ).toHaveLength(context.fields.length);

            editCorrection(window, key, value);
            editCorrection(window, "reason", "Correct saved detail");
            submitCorrectionReview(window);
            const payload = required(
                calls.find(
                    (call) => call.method === "previewWebObservationCorrection"
                )
            ).args[0];
            const field = required(
                context.fields.find((candidate) => candidate.key === key)
            );

            expect(structuredClone(payload.changes)).toStrictEqual(
                structuredClone({
                    [key]: field.type === "number" ? Number(value) : value,
                })
            );
            expect(
                queryElement(
                    window.document,
                    "#correctionConfirm",
                    HTMLButtonElement
                ).hidden
            ).toBe(false);

            behaviors.saveWebObservationCorrection = ({ args, success }) => {
                success(correctionReceipt(args[0]));
            };
            clickCorrection(window, "correctionConfirm");
            const saved = required(
                calls.find(
                    (call) => call.method === "saveWebObservationCorrection"
                )
            );

            expect(structuredClone(saved.args[0].changes)).toStrictEqual(
                structuredClone(payload.changes)
            );
            expect(
                window.localStorage.getItem(correctionPendingKey)
            ).toBeNull();
        }
    );

    it("sends explicit blank optional clears and converts changed device dates into zoned ISO timestamps", () => {
        expect.hasAssertions();

        const { calls, window } = createCorrectionLogger("Repot");
        openFirstCorrection(window);
        editCorrection(window, "medium", "");
        editCorrection(window, "observationDate", "2026-09-04T11:22:33");
        editCorrection(
            window,
            "reason",
            "Correct date and remove medium guess"
        );
        submitCorrectionReview(window);
        const payload = required(
            calls.find(
                (call) => call.method === "previewWebObservationCorrection"
            )
        ).args[0];
        const changedDate = new Date("2026-09-04T11:22:33");
        const deviceFormatter = new Intl.DateTimeFormat();
        const dateInput = queryElement(
            window.document,
            "#correctionField-observationDate",
            HTMLInputElement
        );
        const timezoneHintId = required(
            dateInput.getAttribute("aria-describedby")
        );

        expect(structuredClone(payload.changes)).toStrictEqual(
            structuredClone({
                medium: "",
                observationDate: changedDate.toISOString(),
            })
        );
        expect(
            queryElement(window.document, `#${timezoneHintId}`, HTMLElement)
                .textContent
        ).toContain(deviceFormatter.resolvedOptions().timeZone);
    });

    it("preserves unchanged legacy blanks and historical options even when current field definitions require a value", () => {
        expect.hasAssertions();

        const { calls, context, window } = createCorrectionLogger();
        const quality = required(
            context.fields.find((field) => field.key === "measurementQuality")
        );
        quality.required = true;
        context.original.values["measurementQuality"] = "";
        context.original.values["measurementMethod"] =
            "Historical unknown method";
        openFirstCorrection(window);
        editCorrection(window, "notes", "Correct the note only");
        editCorrection(window, "reason", "Fix wording");
        submitCorrectionReview(window);
        const review = required(
            calls.find(
                (call) => call.method === "previewWebObservationCorrection"
            )
        );

        expect(structuredClone(review.args[0].changes)).toStrictEqual({
            notes: "Correct the note only",
        });
        expect(
            queryElement(window.document, "#correctionReview", HTMLElement)
                .textContent
        ).toContain("Historical unknown method");
    });

    it("requires changes and a reason, and preserves the editor on informative server validation errors", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createCorrectionLogger("Photo");
        openFirstCorrection(window);
        submitCorrectionReview(window);

        expect(
            queryElement(window.document, "#correctionStatus", HTMLElement)
                .textContent
        ).toContain("reason");

        editCorrection(window, "reason", "Correct link");
        submitCorrectionReview(window);

        expect(
            queryElement(window.document, "#correctionStatus", HTMLElement)
                .textContent
        ).toContain("Change at least one");

        behaviors.previewWebObservationCorrection = ({ failure }) => {
            failure(
                new Error("INVALID_CORRECTION: Photo URL is not accepted.")
            );
        };
        editCorrection(
            window,
            "photoUrl",
            "https://example.test/unsupported-photo"
        );
        submitCorrectionReview(window);

        expect(
            queryElement(window.document, "#correctionStatus", HTMLElement)
                .textContent
        ).toContain("INVALID_CORRECTION");
        expect(
            queryElement(
                window.document,
                "#correctionField-photoUrl",
                HTMLInputElement
            ).value
        ).toBe("https://example.test/unsupported-photo");
        expect(
            calls.filter(
                (call) => call.method === "saveWebObservationCorrection"
            )
        ).toHaveLength(0);
    });

    it("retains its draft through refresh, close, Escape cancel and a fresh reload", () => {
        expect.hasAssertions();

        const { behaviors, context, window } = createCorrectionLogger();
        openFirstCorrection(window);
        editCorrection(window, "weight", "455");
        editCorrection(window, "reason", "Keep this draft");
        behaviors.getRecentWebObservations = ({ success }) => {
            success([
                {
                    ...recentExample,
                    observationId: context.original.observationId,
                },
            ]);
        };
        refreshWorkflow(window);

        expect(
            queryElement(
                window.document,
                "#correctionField-weight",
                HTMLInputElement
            ).value
        ).toBe("455");

        queryElement(
            window.document,
            "#correctionDialog",
            HTMLDialogElement
        ).dispatchEvent(new window.Event("cancel", { cancelable: true }));

        expect(
            queryElement(
                window.document,
                "#correctionDialog",
                HTMLDialogElement
            ).open
        ).toBe(false);
        expect(window.document.activeElement?.id).toBe("correctionResume");
        expect(window.localStorage.getItem(correctionDraftKey)).toContain(
            "Keep this draft"
        );

        const reloaded = createLoggerWindow({
            storage: {
                [correctionDraftKey]: required(
                    window.localStorage.getItem(correctionDraftKey)
                ),
            },
        });
        reloaded.behaviors.getWebCorrectionEntry = ({ success }) => {
            success(context);
        };
        clickCorrection(reloaded.window, "correctionResume");

        expect(
            queryElement(
                reloaded.window.document,
                "#correctionField-weight",
                HTMLInputElement
            ).value
        ).toBe("455");
        expect(
            queryElement(
                reloaded.window.document,
                "#correctionReason",
                HTMLTextAreaElement
            ).value
        ).toBe("Keep this draft");
    });

    it("restores focus to the opening button and ignores a preview callback after closing", () => {
        expect.hasAssertions();

        const { behaviors, context, window } = createCorrectionLogger();
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"previewWebObservationCorrection">[]} */
        const previews = [];
        behaviors.previewWebObservationCorrection = (handler) => {
            previews.push(handler);
        };
        const trigger = queryElement(
            window.document,
            ".correct-entry",
            HTMLButtonElement
        );
        prepareWeightCorrection(window);
        clickCorrection(window, "correctionClose");
        const callback = required(previews[0]);
        callback.success(correctionPreview(context, callback.args[0]));

        expect(window.document.activeElement).toBe(trigger);
        expect(
            queryElement(
                window.document,
                "#correctionDialog",
                HTMLDialogElement
            ).open
        ).toBe(false);
        expect(
            queryElement(
                window.document,
                "#correctionConfirm",
                HTMLButtonElement
            ).hidden
        ).toBe(true);
    });

    it("ignores obsolete load and preview callbacks when another saved entry opens", () => {
        expect.hasAssertions();

        const { behaviors, context, window } = createCorrectionLogger();
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebCorrectionEntry">[]} */
        const loads = [];
        behaviors.getWebCorrectionEntry = (handler) => {
            loads.push(handler);
        };
        openFirstCorrection(window);
        const second = required(
            queryElements(
                window.document,
                ".correct-entry",
                HTMLButtonElement
            )[1]
        );
        second.click();
        const secondContext = {
            ...correctionContext("Repot"),
            original: {
                ...correctionContext("Repot").original,
                observationId: "second-observation",
            },
        };
        required(loads[1]).success(secondContext);
        required(loads[0]).success(context);

        expect(
            queryElement(window.document, "#correctionMetadata", HTMLElement)
                .textContent
        ).toContain("second-observation");
        expect(
            window.document.querySelector("#correctionField-weight")
        ).toBeNull();

        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"previewWebObservationCorrection">[]} */
        const previews = [];
        behaviors.previewWebObservationCorrection = (handler) => {
            previews.push(handler);
        };
        editCorrection(window, "medium", "fresh medium");
        editCorrection(window, "reason", "correct medium");
        submitCorrectionReview(window);
        const details = queryElement(
            window.document,
            "#correctionDetails",
            HTMLDetailsElement
        );
        details.open = true;
        openFirstCorrection(window);

        expect(details.open).toBe(false);

        required(loads[2]).success(context);
        const late = required(previews[0]);
        late.success(correctionPreview(secondContext, late.args[0]));

        expect(
            queryElement(window.document, "#correctionMetadata", HTMLElement)
                .textContent
        ).toContain("saved-observation-1");
        expect(
            queryElement(window.document, "#correctionReview", HTMLElement)
                .hidden
        ).toBe(true);
    });

    it("requires a fresh fetch and review after a stale preview, keeping edits until explicit reload", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createCorrectionLogger();
        behaviors.previewWebObservationCorrection = ({ failure }) => {
            failure(
                new Error("STALE_PREVIEW: Another correction changed this row.")
            );
        };
        prepareWeightCorrection(window);

        expect(
            queryElement(window.document, "#correctionStatus", HTMLElement)
                .textContent
        ).toContain("Fetch the saved entry again");
        expect(
            queryElement(
                window.document,
                "#correctionField-weight",
                HTMLInputElement
            ).value
        ).toBe("432.5");

        const reviewButton = queryElement(
            window.document,
            "#correctionReviewButton",
            HTMLButtonElement
        );

        expect(reviewButton.disabled).toBe(true);

        reviewButton.click();
        submitCorrectionReview(window);

        expect(
            calls.filter(
                (call) => call.method === "previewWebObservationCorrection"
            )
        ).toHaveLength(1);

        clickCorrection(window, "correctionReload");

        expect(
            queryElement(
                window.document,
                "#correctionField-weight",
                HTMLInputElement
            ).value
        ).toBe("10");
        expect(reviewButton.hidden).toBe(false);
        expect(reviewButton.disabled).toBe(false);
        expect(
            calls.filter((call) => call.method === "getWebCorrectionEntry")
        ).toHaveLength(2);
    });
});

describe("correction numeric boundaries", () => {
    afterEach(restoreLoggerMocks);

    it("focuses a negative device VPD correction without rejecting a zero reading", () => {
        expect.hasAssertions();

        const { calls, context, window } = createCorrectionLogger("Other");
        context.original.event = "Leaf VPD";
        context.fields.push(correctionField("leafVpd", "number"));
        context.original.values["leafVpd"] = 1;
        context.original.values["leafVpdSource"] = "Device";
        openFirstCorrection(window);
        editCorrection(window, "leafVpd", "-1");
        editCorrection(window, "reason", "Correct the device reading");
        submitCorrectionReview(window);

        expect(calls.map((call) => call.method)).not.toContain(
            "previewWebObservationCorrection"
        );
        expect(window.document.activeElement).toBe(
            queryElement(
                window.document,
                "#correctionField-leafVpd",
                HTMLInputElement
            )
        );

        editCorrection(window, "leafVpd", "0");
        submitCorrectionReview(window);
        const request = required(
            calls.find(
                (call) => call.method === "previewWebObservationCorrection"
            )
        );

        expect(request.args[0].changes["leafVpd"]).toBe(0);
    });

    it("does not block a note-only correction on an unchanged historical numeric value", () => {
        expect.hasAssertions();

        const { calls, context, window } = createCorrectionLogger("Weigh");
        context.original.values["weight"] = -2;
        openFirstCorrection(window);
        editCorrection(window, "notes", "Correct only the note");
        editCorrection(
            window,
            "reason",
            "Fix wording without rewriting evidence"
        );
        submitCorrectionReview(window);
        const request = required(
            calls.find(
                (call) => call.method === "previewWebObservationCorrection"
            )
        );

        expect(request.args[0].changes["notes"]).toBe("Correct only the note");
        expect(request.args[0].changes).not.toHaveProperty("weight");
    });

    it.each([
        [
            "Weigh",
            "weight",
            "-2",
        ],
        [
            "Weigh",
            "weight",
            "0",
        ],
        [
            "Measure",
            "heightCm",
            "0",
        ],
        [
            "Measure",
            "widthCm",
            "-1",
        ],
        [
            "Water",
            "waterAmount",
            "0",
        ],
        [
            "Mist",
            "mistAmountMl",
            "-1",
        ],
        [
            "Flower",
            "flowerCount",
            "1.5",
        ],
        [
            "Flower",
            "flowerCount",
            "0",
        ],
        [
            "Rotation",
            "rotationDegrees",
            "361",
        ],
        [
            "Rotation",
            "rotationDegrees",
            "0",
        ],
        [
            "Temperature",
            "temperatureC",
            "-274",
        ],
        [
            "Leaf VPD",
            "leafTemperatureC",
            "101",
        ],
        [
            "Leaf VPD",
            "leafAirTemperatureC",
            "-51",
        ],
        [
            "Leaf VPD",
            "leafHumidity",
            "101",
        ],
        [
            "Humidity",
            "relativeHumidity",
            "-1",
        ],
        [
            "Light",
            "ppfd",
            "-1",
        ],
        [
            "Light",
            "lux",
            "-1",
        ],
    ])(
        "rejects changed %s correction %s=%s locally and focuses the field",
        (event, key, value) => {
            expect.hasAssertions();

            const { calls, context, window } = createCorrectionLogger("Other");
            context.original.event = event;
            context.fields.push(correctionField(key, "number"));
            context.original.values[key] = 10;
            openFirstCorrection(window);
            editCorrection(window, key, value);
            editCorrection(window, "reason", "Correct the numeric reading");
            submitCorrectionReview(window);
            const input = queryElement(
                window.document,
                `#correctionField-${key}`,
                HTMLInputElement
            );

            expect(calls.map((call) => call.method)).not.toContain(
                "previewWebObservationCorrection"
            );
            expect(window.document.activeElement).toBe(input);
            expect(input.value).toBe(value);
            expect(
                queryElement(window.document, "#correctionStatus", HTMLElement)
                    .textContent
            ).toMatch(/must/v);
            expect(
                queryElement(window.document, "#correctionEditor", HTMLElement)
                    .hidden
            ).toBe(false);
        }
    );

    it.each([
        [
            "Weigh",
            "weight",
            ".25",
            0.25,
        ],
        [
            "Measure",
            "heightCm",
            ".5",
            0.5,
        ],
        [
            "Water",
            "waterAmount",
            ".25",
            0.25,
        ],
        [
            "Flower",
            "flowerCount",
            "2",
            2,
        ],
        [
            "Rotation",
            "rotationDegrees",
            "360",
            360,
        ],
        [
            "Humidity",
            "relativeHumidity",
            "0",
            0,
        ],
        [
            "Light",
            "lux",
            "0",
            0,
        ],
        [
            "Water",
            "waterAmount",
            "",
            "",
        ],
    ])(
        "reviews valid %s correction %s=%s without narrowing accepted readings",
        (event, key, value, expected) => {
            expect.hasAssertions();

            const { calls, window } = createCorrectionLogger(event);
            openFirstCorrection(window);
            editCorrection(window, key, value);
            editCorrection(window, "reason", "Correct the reading");
            submitCorrectionReview(window);
            const request = required(
                calls.find(
                    (call) => call.method === "previewWebObservationCorrection"
                )
            );

            expect(request.args[0].changes[key]).toBe(expected);
        }
    );

    it("keeps canonical temperature and signed calculated VPD valid when correcting other fields", () => {
        expect.hasAssertions();

        const { calls, context, window } = createCorrectionLogger("Other");
        context.original.event = "Leaf VPD";
        context.fields.push(correctionField("leafTemperatureC", "number"));
        Object.assign(context.original.values, {
            leafAirTemperatureC: 20,
            leafAirTemperatureUnit: "F",
            leafHumidity: 100,
            leafTemperatureC: -1,
            leafTemperatureUnit: "F",
            leafVpd: -1.77,
            leafVpdSource: "Calculated",
        });
        openFirstCorrection(window);
        editCorrection(window, "leafTemperatureC", "-2");
        editCorrection(window, "reason", "Correct canonical Celsius reading");
        submitCorrectionReview(window);
        const request = required(
            calls.find(
                (call) => call.method === "previewWebObservationCorrection"
            )
        );

        expect(structuredClone(request.args[0].changes)).toStrictEqual({
            leafTemperatureC: -2,
        });
        expect(context.original.values["leafTemperatureUnit"]).toBe("F");
        expect(context.original.values["leafVpd"]).toBe(-1.77);
    });
});

describe("saved History correction immutable requests and receipts", () => {
    afterEach(restoreLoggerMocks);

    it.each([
        "failure",
        "timeout",
        "empty",
    ])(
        "recovers a %s save callback through a matched locked status receipt",
        (mode) => {
            expect.hasAssertions();

            vi.useFakeTimers();
            const { behaviors, calls, window } = createCorrectionLogger();
            behaviors.saveWebObservationCorrection = ({ failure, success }) => {
                switch (mode) {
                    case "empty": {
                        success(undefined);
                        break;
                    }
                    case "failure": {
                        failure(new Error("Lost response"));
                        break;
                    }
                    default: {
                        break;
                    }
                }
            };
            behaviors.getWebCorrectionStatus = ({ args, success }) => {
                success(correctionReceipt(args[0]));
            };
            prepareWeightCorrection(window);
            clickCorrection(window, "correctionConfirm");
            vi.advanceTimersByTime(20_000);

            expect(
                window.localStorage.getItem(correctionPendingKey)
            ).toBeNull();
            expect(
                calls.filter(
                    (call) => call.method === "saveWebObservationCorrection"
                )
            ).toHaveLength(1);

            const save = required(
                calls.find(
                    (call) => call.method === "saveWebObservationCorrection"
                )
            );

            expect(
                structuredClone(
                    calls.find(
                        (call) => call.method === "getWebCorrectionStatus"
                    )?.args[0]
                )
            ).toStrictEqual(structuredClone(save.args[0]));
            expect(
                queryElement(
                    window.document,
                    "#correctionBannerStatus",
                    HTMLElement
                ).textContent
            ).toContain("confirmed");
        }
    );

    it("keeps one immutable request across missing status, status failure, double click, blocked new edits and exact retry", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createCorrectionLogger();
        behaviors.saveWebObservationCorrection = ({ failure }) => {
            failure(new Error("Disconnected"));
        };
        behaviors.getWebCorrectionStatus = ({ args, success }) => {
            success({ ...correctionReceipt(args[0]), status: "missing" });
        };
        prepareWeightCorrection(window);
        clickCorrection(window, "correctionConfirm");
        clickCorrection(window, "correctionConfirm");
        const stored = required(
            window.localStorage.getItem(correctionPendingKey)
        );
        openFirstCorrection(window);

        expect(
            calls.filter((call) => call.method === "getWebCorrectionEntry")
        ).toHaveLength(1);
        expect(
            calls.filter(
                (call) => call.method === "saveWebObservationCorrection"
            )
        ).toHaveLength(1);
        expect(
            queryElement(
                window.document,
                "#correctionResume",
                HTMLButtonElement
            ).hidden
        ).toBe(true);
        expect(
            queryElement(window.document, "#weight", HTMLInputElement).disabled
        ).toBe(false);

        behaviors.getWebCorrectionStatus = ({ failure }) => {
            failure(new Error("Status unavailable"));
        };
        clickCorrection(window, "correctionCheck");

        expect(window.localStorage.getItem(correctionPendingKey)).toBe(stored);
        expect(
            queryElement(
                window.document,
                "#correctionBannerStatus",
                HTMLElement
            ).textContent
        ).toContain("outcome is still unknown");

        behaviors.saveWebObservationCorrection = ({ args, success }) => {
            success(correctionReceipt(args[0]));
        };
        clickCorrection(window, "correctionRetry");
        const saves = calls.filter(
            (call) => call.method === "saveWebObservationCorrection"
        );

        expect(saves).toHaveLength(2);
        expect(structuredClone(required(saves[1]).args[0])).toStrictEqual(
            structuredClone(required(saves[0]).args[0])
        );
        expect(window.localStorage.getItem(correctionPendingKey)).toBeNull();
    });

    it("restores a pending correction after reload, checks automatically, and retries its exact payload", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const first = createCorrectionLogger();
        prepareWeightCorrection(first.window);
        clickCorrection(first.window, "correctionConfirm");
        const stored = required(
            first.window.localStorage.getItem(correctionPendingKey)
        );
        const original = required(
            first.calls.find(
                (call) => call.method === "saveWebObservationCorrection"
            )
        ).args[0];
        const reloaded = createLoggerWindow({
            storage: { [correctionPendingKey]: stored },
        });

        expect(
            structuredClone(
                reloaded.calls.find(
                    (call) => call.method === "getWebCorrectionStatus"
                )?.args[0]
            )
        ).toStrictEqual(structuredClone(original));
        expect(
            queryElement(
                reloaded.window.document,
                "#correctionBanner",
                HTMLElement
            ).hidden
        ).toBe(false);
        expect(
            queryElement(
                reloaded.window.document,
                "#correctionRetry",
                HTMLButtonElement
            ).disabled
        ).toBe(true);

        vi.advanceTimersByTime(20_000);
        reloaded.behaviors.saveWebObservationCorrection = ({
            args,
            success,
        }) => {
            success(correctionReceipt(args[0]));
        };
        clickCorrection(reloaded.window, "correctionRetry");

        expect(
            structuredClone(
                reloaded.calls.find(
                    (call) => call.method === "saveWebObservationCorrection"
                )?.args[0]
            )
        ).toStrictEqual(structuredClone(original));
        expect(
            reloaded.window.localStorage.getItem(correctionPendingKey)
        ).toBeNull();
    });

    it("does not dispatch when localStorage cannot retain the immutable pending payload", () => {
        expect.hasAssertions();

        const { calls, window } = createCorrectionLogger();
        prepareWeightCorrection(window);
        const setItem = window.localStorage.setItem.bind(window.localStorage);
        vi.spyOn(window.localStorage, "setItem").mockImplementation(
            (key, value) => {
                if (key === correctionPendingKey)
                    throw new window.DOMException(
                        "Quota exceeded",
                        "QuotaExceededError"
                    );
                setItem(key, value);
            }
        );
        clickCorrection(window, "correctionConfirm");

        expect(
            calls.filter(
                (call) => call.method === "saveWebObservationCorrection"
            )
        ).toHaveLength(0);
        expect(
            queryElement(window.document, "#correctionReview", HTMLElement)
                .hidden
        ).toBe(false);
        expect(
            queryElement(window.document, "#correctionStatus", HTMLElement)
                .textContent
        ).toContain("Correction was not sent");
        expect(window.localStorage.getItem(correctionDraftKey)).toContain(
            "432.5"
        );
    });

    it.each([
        "requestId",
        "observationId",
        "originalObservationId",
        "replacementObservationId",
        "payloadDigest",
        "operationDigest",
    ])(
        "rejects a mismatched %s receipt and preserves pending recovery",
        (key) => {
            expect.hasAssertions();

            const { behaviors, calls, window } = createCorrectionLogger();
            behaviors.saveWebObservationCorrection = ({ args, success }) => {
                success({
                    ...correctionReceipt(args[0]),
                    [key]: "wrong-receipt",
                });
            };
            behaviors.getWebCorrectionStatus = ({ args, success }) => {
                success({
                    ...correctionReceipt(args[0]),
                    [key]: "wrong-receipt",
                });
            };
            prepareWeightCorrection(window);
            clickCorrection(window, "correctionConfirm");

            expect(
                window.localStorage.getItem(correctionPendingKey)
            ).not.toBeNull();
            expect(
                queryElement(
                    window.document,
                    "#correctionBannerStatus",
                    HTMLElement
                ).textContent
            ).toContain("did not match");
            expect(
                calls.filter((call) => call.method === "getWebAppBootstrap")
            ).toHaveLength(1);
        }
    );

    it("pins a missing-status operation digest and rejects a different valid digest and replacement identity", () => {
        expect.hasAssertions();

        const { behaviors, window } = createCorrectionLogger();
        behaviors.saveWebObservationCorrection = ({ failure }) => {
            failure(new Error("No response"));
        };
        behaviors.getWebCorrectionStatus = ({ args, success }) => {
            success({ ...correctionReceipt(args[0]), status: "missing" });
        };
        prepareWeightCorrection(window);
        clickCorrection(window, "correctionConfirm");
        const stored = required(
            window.localStorage.getItem(correctionPendingKey)
        );
        behaviors.getWebCorrectionStatus = ({ args, success }) => {
            const operationDigest = "c".repeat(64);
            success({
                ...correctionReceipt(args[0]),
                operationDigest,
                replacementObservationId: `correction:${args[0].requestId}:${operationDigest}`,
            });
        };
        clickCorrection(window, "correctionCheck");

        expect(window.localStorage.getItem(correctionPendingKey)).toBe(stored);
        expect(
            queryElement(
                window.document,
                "#correctionBannerStatus",
                HTMLElement
            ).textContent
        ).toContain("did not match");
    });

    it("keeps recoverable pending state when local receipt cleanup fails and accepts the same receipt after a later correction", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createCorrectionLogger();
        const removeItem = window.localStorage.removeItem.bind(
            window.localStorage
        );
        const remove = vi
            .spyOn(window.localStorage, "removeItem")
            .mockImplementation((key) => {
                if (key === correctionPendingKey)
                    throw new Error("Storage temporarily unavailable");
                removeItem(key);
            });
        behaviors.saveWebObservationCorrection = ({ args, success }) => {
            success(correctionReceipt(args[0]));
        };
        prepareWeightCorrection(window);
        clickCorrection(window, "correctionConfirm");

        expect(
            parseStoredRecord(window.localStorage.getItem(correctionPendingKey))
        ).toMatchObject({
            payload: {
                changes: { weight: 432.5 },
                observationId: "saved-observation-1",
            },
            payloadDigest: correctionPayloadDigest,
        });
        expect(
            queryElement(
                window.document,
                "#correctionBannerStatus",
                HTMLElement
            ).textContent
        ).toContain("could not clear");

        remove.mockRestore();
        // A later correction can supersede the replacement. The terminal
        // receipt is still the same; no current row status or revision check.
        behaviors.getWebCorrectionStatus = ({ args, success }) => {
            success(correctionReceipt(args[0]));
        };
        clickCorrection(window, "correctionCheck");

        expect(window.localStorage.getItem(correctionPendingKey)).toBeNull();
        expect(
            calls.filter((call) => call.method === "getWebCorrectionEntry")
        ).toHaveLength(1);
    });

    it("accepts a late matching terminal receipt and ignores subsequent obsolete missing or failure callbacks", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { behaviors, calls, window } = createCorrectionLogger();
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"saveWebObservationCorrection">[]} */
        const saves = [];
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebCorrectionStatus">[]} */
        const statuses = [];
        behaviors.saveWebObservationCorrection = (handler) => {
            saves.push(handler);
        };
        behaviors.getWebCorrectionStatus = (handler) => {
            statuses.push(handler);
        };
        prepareWeightCorrection(window);
        clickCorrection(window, "correctionConfirm");
        vi.advanceTimersByTime(20_000);
        const save = required(saves[0]);
        save.success(correctionReceipt(save.args[0]));
        const status = required(statuses[0]);
        status.success({
            ...correctionReceipt(status.args[0]),
            status: "missing",
        });
        save.failure(new Error("Late failure"));
        save.success(correctionReceipt(save.args[0]));

        expect(window.localStorage.getItem(correctionPendingKey)).toBeNull();
        expect(
            queryElement(
                window.document,
                "#correctionBannerStatus",
                HTMLElement
            ).textContent
        ).toContain("confirmed");
        expect(
            calls.filter((call) => call.method === "getWebAppBootstrap")
        ).toHaveLength(2);
    });
});

describe("server-confirmed terminal correction recovery", () => {
    afterEach(restoreLoggerMocks);

    it("retains typed correction and ordinary drafts plus the queue, then requires a fresh review and request", async () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createCorrectionLogger();
        enterWorkflowValue(window, "weight", "499");
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();
        enterWorkflowValue(window, "weight", "501");
        const notes = queryElement(
            window.document,
            "#notes",
            HTMLTextAreaElement
        );
        notes.value = "ordinary unsaved note";
        const queueKey = "gardenLoggerObservationQueueV1";
        const queue = required(window.localStorage.getItem(queueKey));
        behaviors.saveWebObservationCorrection = ({ failure }) => {
            failure(new Error("STALE_PREVIEW: sibling changed"));
        };
        behaviors.getWebCorrectionStatus = ({ args, success }) => {
            success(correctionRejection(args[0]));
        };
        prepareWeightCorrection(window);
        const draft = window.localStorage.getItem(correctionDraftKey);
        clickCorrection(window, "correctionConfirm");
        await vi.waitFor(() => {
            expect(
                window.localStorage.getItem(correctionPendingKey)
            ).toBeNull();
        });

        expect(window.localStorage.getItem(correctionDraftKey)).toBe(draft);
        expect(window.localStorage.getItem(queueKey)).toBe(queue);
        expect(notes.value).toBe("ordinary unsaved note");
        expect(
            queryElement(window.document, "#weight", HTMLInputElement).value
        ).toBe("501");
        expect(
            queryElement(
                window.document,
                "#correctionResume",
                HTMLButtonElement
            ).hidden
        ).toBe(false);

        clickCorrection(window, "correctionResume");

        expect(
            queryElement(
                window.document,
                "#correctionField-weight",
                HTMLInputElement
            ).value
        ).toBe("432.5");
        expect(
            queryElement(
                window.document,
                "#correctionReason",
                HTMLTextAreaElement
            ).value
        ).toBe("Transposed digits on scale");
        expect(
            queryElement(
                window.document,
                "#correctionConfirm",
                HTMLButtonElement
            ).hidden
        ).toBe(true);

        clickCorrection(window, "correctionConfirm");

        expect(
            calls.filter(
                (call) => call.method === "saveWebObservationCorrection"
            )
        ).toHaveLength(1);

        submitCorrectionReview(window);
        behaviors.saveWebObservationCorrection = ({ args, success }) => {
            success(correctionReceipt(args[0]));
        };
        clickCorrection(window, "correctionConfirm");
        const saves = calls.filter(
            (call) => call.method === "saveWebObservationCorrection"
        );

        expect(saves).toHaveLength(2);
        expect(required(saves[1]).args[0].requestId).not.toBe(
            required(saves[0]).args[0].requestId
        );
    });

    it("restores the same terminal request after reload and recovers its retained typed draft", async () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const first = createCorrectionLogger();
        prepareWeightCorrection(first.window);
        clickCorrection(first.window, "correctionConfirm");
        const pending = required(
            first.window.localStorage.getItem(correctionPendingKey)
        );
        const draft = required(
            first.window.localStorage.getItem(correctionDraftKey)
        );
        const reloaded = createLoggerWindow({
            storage: {
                [correctionDraftKey]: draft,
                [correctionPendingKey]: pending,
            },
        });

        expect(
            reloaded.calls.some(
                (call) => call.method === "getWebCorrectionStatus"
            )
        ).toBe(true);

        vi.advanceTimersByTime(20_000);
        reloaded.behaviors.getWebCorrectionStatus = ({ args, success }) => {
            success(correctionRejection(args[0]));
        };
        clickCorrection(reloaded.window, "correctionCheck");
        await vi.waitFor(() => {
            expect(
                reloaded.window.localStorage.getItem(correctionPendingKey)
            ).toBeNull();
        });

        expect(reloaded.window.localStorage.getItem(correctionDraftKey)).toBe(
            draft
        );

        reloaded.behaviors.getWebCorrectionEntry = ({ success }) => {
            success(correctionContext());
        };
        clickCorrection(reloaded.window, "correctionResume");

        expect(
            queryElement(
                reloaded.window.document,
                "#correctionField-weight",
                HTMLInputElement
            ).value
        ).toBe("432.5");
        expect(
            reloaded.calls.filter(
                (call) => call.method === "saveWebObservationCorrection"
            )
        ).toHaveLength(0);
    });

    it.each([
        { fault: "throw", removeCalls: 1, storedReason: "Transposed digits" },
        { fault: "silent", removeCalls: 1, storedReason: "Transposed digits" },
        {
            fault: "different-key",
            removeCalls: 0,
            storedReason: "Another correction",
        },
    ])(
        "retains recovery when matching pending cleanup fails: $fault",
        async ({ fault, removeCalls, storedReason }) => {
            expect.hasAssertions();

            const { behaviors, window } = createCorrectionLogger();
            behaviors.saveWebObservationCorrection = ({ failure }) => {
                failure(new Error("stale commit"));
            };
            behaviors.getWebCorrectionStatus = ({ args, success }) => {
                success(correctionRejection(args[0]));
            };
            prepareWeightCorrection(window);
            const remove = window.localStorage.removeItem.bind(
                window.localStorage
            );
            const removal = vi
                .spyOn(window.localStorage, "removeItem")
                .mockImplementation((key) => {
                    if (key !== correctionPendingKey) {
                        remove(key);
                        return;
                    }
                    if (fault === "throw")
                        throw new Error("Storage unavailable");
                });
            clickCorrection(window, "correctionConfirm");
            const pending = required(
                window.localStorage.getItem(correctionPendingKey)
            );
            window.localStorage.setItem(
                correctionPendingKey,
                pending.replace("Transposed digits", () => storedReason)
            );
            const retained = window.localStorage.getItem(correctionPendingKey);
            await vi.waitFor(() => {
                expect(
                    queryElement(
                        window.document,
                        "#correctionBannerStatus",
                        HTMLElement
                    ).textContent
                ).toContain("could not be verified");
            });

            expect(window.localStorage.getItem(correctionPendingKey)).toBe(
                retained
            );
            expect(window.localStorage.getItem(correctionDraftKey)).toContain(
                "Transposed digits"
            );
            expect(
                queryElement(
                    window.document,
                    "#correctionResume",
                    HTMLButtonElement
                ).hidden
            ).toBe(true);

            expect(removal).toHaveBeenCalledTimes(removeCalls);

            removal.mockRestore();
            window.localStorage.setItem(correctionPendingKey, pending);
            clickCorrection(window, "correctionCheck");
            await vi.waitFor(() => {
                expect(
                    window.localStorage.getItem(correctionPendingKey)
                ).toBeNull();
            });
        }
    );

    it.each([
        "requestId",
        "observationId",
        "payloadDigest",
        "operationDigest",
        "code",
        "message",
        "status",
    ])("keeps a mismatched rejected %s protected", async (field) => {
        expect.hasAssertions();

        const { behaviors, window } = createCorrectionLogger();
        behaviors.saveWebObservationCorrection = ({ failure }) => {
            failure(new Error("STALE_PREVIEW"));
        };
        behaviors.getWebCorrectionStatus = ({ args, success }) => {
            success({
                ...correctionRejection(args[0]),
                [field]: field === "message" ? "" : "f".repeat(64),
            });
        };
        prepareWeightCorrection(window);
        clickCorrection(window, "correctionConfirm");
        const pending = window.localStorage.getItem(correctionPendingKey);
        await vi.waitFor(() => {
            expect(
                queryElement(
                    window.document,
                    "#correctionCheck",
                    HTMLButtonElement
                ).disabled
            ).toBe(false);
        });

        expect(window.localStorage.getItem(correctionPendingKey)).toBe(pending);
        expect(
            queryElement(
                window.document,
                "#correctionResume",
                HTMLButtonElement
            ).hidden
        ).toBe(true);
    });

    it("restores the exact pending key if removal succeeds but its verification read fails", async () => {
        expect.hasAssertions();

        const { behaviors, window } = createCorrectionLogger();
        behaviors.saveWebObservationCorrection = ({ failure }) => {
            failure(new Error("STALE_PREVIEW"));
        };
        behaviors.getWebCorrectionStatus = ({ args, success }) => {
            success(correctionRejection(args[0]));
        };
        prepareWeightCorrection(window);
        const remove = window.localStorage.removeItem.bind(window.localStorage);
        const removal = vi
            .spyOn(window.localStorage, "removeItem")
            .mockImplementation((key) => {
                remove(key);
                if (key === correctionPendingKey)
                    vi.spyOn(
                        window.localStorage,
                        "getItem"
                    ).mockImplementationOnce(() => {
                        throw new Error("Read-back unavailable");
                    });
            });
        clickCorrection(window, "correctionConfirm");
        const pending = window.localStorage.getItem(correctionPendingKey);
        await vi.waitFor(() => {
            expect(
                queryElement(
                    window.document,
                    "#correctionBannerStatus",
                    HTMLElement
                ).textContent
            ).toContain("could not be verified");
        });

        expect(window.localStorage.getItem(correctionPendingKey)).toBe(pending);
        expect(window.localStorage.getItem(correctionDraftKey)).toContain(
            "Transposed digits"
        );

        removal.mockRestore();
        clickCorrection(window, "correctionCheck");
        await vi.waitFor(() => {
            expect(
                window.localStorage.getItem(correctionPendingKey)
            ).toBeNull();
        });
    });
});

const canonicalPlantLabels = [
    "A1",
    "A2",
    "A3",
    "B1",
    "B2",
    "B3",
    "C1",
    "C2",
    "C3",
    "D1",
    "D2",
    "D3",
    "E1",
    "E2",
    "E3",
    "F1",
    "F2",
    "F3",
    "#1",
    "#2",
    "#3",
    "#4",
    "G2",
    "H1",
    "H2",
    "H3",
    "G1",
    "G3",
    "#5",
    "#6",
];

const p23ImageUrls = {
    currentImageUrl:
        "https://thumb.gyazo.com/thumb/960/387921a6f4930d7051201ed54fb9339d.jpg",
    nurseryLabelImageUrl:
        "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-08-29-p23-paper-spine-label.webp",
};

/** @returns {import("../logger-fixtures.d.ts").Bootstrap} */
function canonicalBootstrap() {
    return {
        ...bootstrap,
        plants: canonicalPlantLabels.map((label, index) => {
            const id = `P${String(index + 1).padStart(2, "0")}`;
            return {
                currentImageUrl:
                    id === "P23" ? p23ImageUrls.currentImageUrl : "",
                currentPotSize: "4 in",
                daysSinceWater: "",
                dryOrLowestWeight: "",
                dryOrLowestWeightBasis: "",
                dryOrLowestWeightDate: "",
                fieldGuideUrl: `https://example.test/guide#${id}`,
                historyUrl: `https://example.test/history?id=${id}`,
                id,
                label,
                lastWatered: "",
                latestWeight: "",
                name: `Plant ${id}`,
                nurseryLabelImageUrl:
                    id === "P23" ? p23ImageUrls.nurseryLabelImageUrl : "",
                potSetup: 1,
                scientificName: `Scientific ${id}`,
            };
        }),
    };
}

/** @param {Window} window @param {string} mode */
function confirmSummarySave(window, mode) {
    if (mode === "queue") {
        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).click();
        return;
    }
    if (mode === "bulk") {
        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).click();
        queryElement(
            window.document,
            "#bulkNutrientsUsed",
            HTMLInputElement
        ).checked = false;
        const checkbox = queryElement(
            window.document,
            "#bulkPlantList input[type='checkbox']",
            HTMLInputElement
        );
        checkbox.checked = true;
        checkbox.dispatchEvent(new window.Event("change", { bubbles: true }));
    } else {
        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        weight.value = "450";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));
    }
    submitObservationForm(
        window,
        mode === "bulk" ? "bulkWaterForm" : "entryForm"
    );
}

/** @param {import("../logger-fixtures.d.ts").LoggerOptions} [options] */
function createLoggerWindow({
    batchSaveStatus = "missing",
    bootstrapBehavior,
    bootstrapData = bootstrap,
    configureWindow = () => {},
    matchMediaUnavailable = false,
    nutrientApiAvailable = true,
    nutrientBehaviors = createNutrientService().behaviors,
    online = true,
    pendingSave,
    saveStatus = "missing",
    storage = {},
    storageUnavailable = false,
} = {}) {
    const window = new Window({
        url: "https://script.google.com/macros/s/test/exec",
    });
    loggerWindows.add(window);
    // Keep the VM clock aligned with test timers for workbook-day rollover.
    Object.defineProperty(window, "Date", { configurable: true, value: Date });
    Object.defineProperties(window.navigator, {
        onLine: { configurable: true, value: online },
    });
    // Single-window tests grant uncontended locks immediately, matching the
    // synchronous Google bridge below. Cross-tab tests supply a shared manager
    // that retains exclusive ownership until the returned promise settles.
    Object.defineProperty(window.navigator, "locks", {
        configurable: true,
        value: {
            /**
             * @param {string} name
             * @param {{ mode: string; ifAvailable: boolean }} options
             * @param {(lock: { name: string; mode: string }) => unknown} callback
             */
            async request(name, options, callback) {
                const grantedLock = { mode: options.mode, name };
                return await callback(grantedLock);
            },
        },
    });
    window.setTimeout = trackedLoggerTimeout;
    window.clearTimeout = clearTimeout;
    window.document.write(html);
    for (const [key, value] of Object.entries(storage))
        window.localStorage.setItem(key, value);
    if (pendingSave) {
        window.localStorage.setItem(
            "gardenLoggerPendingSaveV1",
            JSON.stringify(pendingSave)
        );
    }
    if (storageUnavailable) {
        const unavailable = () => {
            throw new window.DOMException(
                "Storage is unavailable",
                "SecurityError"
            );
        };
        for (const target of [window.localStorage, window.sessionStorage]) {
            vi.spyOn(target, "getItem").mockImplementation(unavailable);
            vi.spyOn(target, "setItem").mockImplementation(unavailable);
            vi.spyOn(target, "removeItem").mockImplementation(unavailable);
        }
    }
    if (matchMediaUnavailable) {
        Object.defineProperty(window, "matchMedia", {
            configurable: true,
            value: () => {
                throw new window.DOMException(
                    "Media queries are unavailable",
                    "NotSupportedError"
                );
            },
        });
    }

    /** @type {import("../logger-fixtures.d.ts").ScriptCall[]} */
    const calls = [];
    /** @type {import("../logger-fixtures.d.ts").ScriptBehaviors} */
    const behaviors = {
        getRecentWebObservations: ({ success }) => {
            success([]);
        },
        getWebAppBootstrap:
            bootstrapBehavior ??
            (({ success }) => {
                success(bootstrapData);
            }),
        getWebBatchSaveStatus: ({ args, success }) => {
            success(
                args[0].map((request) => ({
                    requestId:
                        typeof request === "string"
                            ? request
                            : request.requestId,
                    state:
                        typeof batchSaveStatus === "function"
                            ? batchSaveStatus(request)
                            : batchSaveStatus,
                }))
            );
        },
        getWebSaveStatus: ({ success }) => {
            success({
                message: "Status checked",
                state: saveStatus,
            });
        },
        ...nutrientBehaviors,
    };
    const createChain = createScriptRunner(behaviors, calls);
    Object.defineProperty(window, "google", {
        value: {
            script: {
                get run() {
                    const chain = createChain();
                    if (!nutrientApiAvailable) {
                        Reflect.deleteProperty(
                            chain,
                            "syncWebNutrientPreferences"
                        );
                        Reflect.deleteProperty(chain, "saveWebNutrientDose");
                    }
                    return chain;
                },
            },
        },
    });

    configureWindow(window);
    window.eval(scriptSource);
    return { behaviors, calls, window };
}

/** @param {import("../logger-fixtures.d.ts").NutrientPreferences} [initial] */
function createNutrientService(initial) {
    /** @type {import("../logger-fixtures.d.ts").NutrientPreferences} */
    const preferences = initial
        ? structuredClone(initial)
        : { doses: {}, product: "" };
    /**
     * @type {Pick<
     *     import("../logger-fixtures.d.ts").ScriptBehaviors,
     *     "saveWebNutrientDose" | "syncWebNutrientPreferences"
     * >}
     */
    const behaviors = {
        saveWebNutrientDose: ({ args, success }) => {
            const [request] = args;
            const isSaved =
                (preferences.doses[request.product] ?? "") ===
                request.expectedAmount;
            if (isSaved) {
                preferences.doses[request.product] = request.amount;
                preferences.product = request.product;
            }
            success({
                preferences: structuredClone(preferences),
                saved: isSaved,
            });
        },
        syncWebNutrientPreferences: ({ args, success }) => {
            const [legacy] = args;
            if (legacy) {
                const doses = Object.entries(legacy.doses);
                for (const [product, amount] of doses) {
                    if (!Object.hasOwn(preferences.doses, product))
                        preferences.doses[product] = amount;
                }
                if (preferences.product === "" && legacy.product !== "")
                    preferences.product = legacy.product;
            }
            success(structuredClone(preferences));
        },
    };
    return { behaviors, snapshot: () => structuredClone(preferences) };
}

/**
 * @param {import("../logger-fixtures.d.ts").ScriptBehaviors} behaviors
 * @param {import("../logger-fixtures.d.ts").ScriptCall[]} calls
 */
function createScriptRunner(behaviors, calls) {
    return function createChain() {
        /** @type {(response: unknown) => void} */
        let successHandler = () => {};
        /** @type {(error: unknown) => void} */
        let failureHandler = () => {};
        /**
         * @template {keyof import("../logger-fixtures.d.ts").ScriptArguments} M
         *
         * @param {M} method
         * @param {import("../logger-fixtures.d.ts").ScriptArguments[M]} args
         */
        function invoke(method, args) {
            // The browser calls each named endpoint through its real public
            // argument shape; keep method/arguments paired in the call receipt.
            const call =
                /** @type {import("../logger-fixtures.d.ts").ScriptCall} */ ({
                    args,
                    method,
                });
            calls.push(call);
            behaviors[method]?.({
                args,
                failure: failureHandler,
                success: successHandler,
            });
        }
        const chain = {
            /**
             * @param {number} limit @param
             *   {import("../logger-workflow-fixtures.d.ts").WebHistoryFilters}
             *   [filters]
             */
            getRecentWebObservations(limit, filters = {}) {
                invoke("getRecentWebObservations", [limit, filters]);
            },
            getWebAppBootstrap() {
                invoke("getWebAppBootstrap", []);
            },
            /** @param {import("../logger-fixtures.d.ts").ObservationPayload[]} requests */
            getWebBatchSaveStatus(requests) {
                invoke("getWebBatchSaveStatus", [requests]);
            },
            /** @param {import("../logger-fixtures.d.ts").ScriptArguments["getWebCorrectionEntry"][0]} request */
            getWebCorrectionEntry(request) {
                invoke("getWebCorrectionEntry", [request]);
            },
            /** @param {import("../logger-correction-fixtures.d.ts").CorrectionSavePayload} request */
            getWebCorrectionStatus(request) {
                invoke("getWebCorrectionStatus", [request]);
            },
            /** @param {import("../logger-fixtures.d.ts").ObservationPayload} request */
            getWebSaveStatus(request) {
                invoke("getWebSaveStatus", [request]);
            },
            /** @param {import("../logger-correction-fixtures.d.ts").CorrectionPreviewPayload} request */
            previewWebObservationCorrection(request) {
                invoke("previewWebObservationCorrection", [request]);
            },
            recalculateGardenWorkbook() {
                invoke("recalculateGardenWorkbook", []);
            },
            /** @param {import("../logger-fixtures.d.ts").ObservationPayload} payload */
            saveBulkCareObservation(payload) {
                invoke("saveBulkCareObservation", [payload]);
            },
            /** @param {import("../logger-fixtures.d.ts").ScriptArguments["saveWebNutrientDose"][0]} payload */
            saveWebNutrientDose(payload) {
                invoke("saveWebNutrientDose", [payload]);
            },
            /** @param {import("../logger-fixtures.d.ts").ObservationPayload} payload */
            saveWebObservation(payload) {
                invoke("saveWebObservation", [payload]);
            },
            /** @param {import("../logger-fixtures.d.ts").ObservationPayload[]} payloads */
            saveWebObservationBatch(payloads) {
                invoke("saveWebObservationBatch", [payloads]);
            },
            /** @param {import("../logger-correction-fixtures.d.ts").CorrectionSavePayload} request */
            saveWebObservationCorrection(request) {
                invoke("saveWebObservationCorrection", [request]);
            },
            /** @param {import("../logger-fixtures.d.ts").NutrientPreferences | null} [legacy] */
            syncWebNutrientPreferences(legacy = null) {
                invoke("syncWebNutrientPreferences", [legacy]);
            },
            /** @param {(error: unknown) => void} handler */
            withFailureHandler(handler) {
                failureHandler = handler;
                return chain;
            },
            /** @param {(value: unknown) => void} handler */
            withSuccessHandler(handler) {
                successHandler = handler;
                return chain;
            },
        };
        return chain;
    };
}

/**
 * @param {{
 *     offline?: boolean;
 *     openFails?: boolean;
 *     saved?: Map<string, Response>;
 *     writeFails?: boolean;
 * }} [options]
 */
function portraitCacheFixture({
    offline = false,
    openFails = false,
    saved = new Map(),
    writeFails = false,
} = {}) {
    /** @type {PortraitObserver[]} */
    const observers = [];
    /** @type {typeof globalThis.fetch} */
    const fetchImage = (_input, _options) => {
        if (offline) return Promise.reject(new Error("Offline"));
        return Promise.resolve(
            new Response(
                '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="20"/></svg>',
                { headers: { "Content-Type": "image/svg+xml" } }
            )
        );
    };
    const fetch = vi.fn(fetchImage);
    const cache = {
        match: vi.fn((/** @type {string} */ key) =>
            Promise.resolve(saved.get(key)?.clone())
        ),
        put: vi.fn(
            (/** @type {string} */ key, /** @type {Response} */ response) => {
                if (writeFails)
                    return Promise.reject(new Error("Cache quota exceeded"));
                saved.set(key, response.clone());
                return Promise.resolve();
            }
        ),
    };
    class PortraitObserver extends IntersectionObserver {
        /** @type {Set<import("happy-dom").Element>} */
        targets = new Set();
        /** @param {ConstructorParameters<typeof IntersectionObserver>[0]} callback */
        constructor(callback) {
            super(callback);
            this.callback = callback;
            observers.push(this);
        }
        /** @override @param {import("happy-dom").Element} target */
        observe(target) {
            this.targets.add(target);
        }
        /** @param {import("happy-dom").Element[]} targets */
        show(...targets) {
            this.callback(
                targets.map(
                    (target) =>
                        new IntersectionObserverEntry({
                            isIntersecting: true,
                            target,
                        })
                ),
                this
            );
        }
        /** @override @param {import("happy-dom").Element} target */
        unobserve(target) {
            this.targets.delete(target);
        }
    }
    /** @param {Window} window */
    const configureWindow = (window) => {
        Object.defineProperties(window, {
            caches: {
                value: {
                    open: vi.fn((/** @type {string} */ _name) =>
                        openFails
                            ? Promise.reject(new Error("Storage blocked"))
                            : Promise.resolve(cache)
                    ),
                },
            },
            fetch: { value: fetch },
            IntersectionObserver: { value: PortraitObserver },
            Response: { value: Response },
        });
        let objectUrlCount = 0;
        vi.spyOn(window.URL, "createObjectURL").mockReturnValue(
            `blob:portrait-${objectUrlCount++}`
        );
    };
    return { cache, configureWindow, fetch, observers, saved };
}

/**
 * @param {{
 *     attemptedAt?: string;
 *     plantId?: string;
 *     requestId?: string;
 *     weight?: string;
 * }} [options]
 *
 * @returns {import("../logger-fixtures.d.ts").QueuedObservation}
 */
function queuedWeight({
    attemptedAt,
    plantId = "P01",
    requestId = "garden-queued-weight-12345",
    weight = "430",
} = {}) {
    return {
        addedAt: "2026-08-16T12:00:00.000Z",
        requestId,
        ...(attemptedAt !== undefined && { attemptedAt }),
        payload: {
            condition: "",
            events: ["Weigh"],
            flowerCount: "",
            flowerDetails: "",
            height: "",
            notes: "",
            nutrientAmount: "",
            nutrientProduct: "",
            nutrientsUsed: "",
            observedAt: "2026-08-16T12:00:00.000Z",
            pestIssue: "",
            pestTreatment: "",
            photoUrl: "",
            plantId,
            potSetup: "2",
            potSize: "",
            rotationDegrees: "",
            weight,
            weightState: "Routine",
            width: "",
        },
    };
}

async function restoreLoggerMocks() {
    for (const [timer, clearTimer] of loggerTimers) clearTimer(timer);
    loggerTimers.clear();
    await Promise.all(
        [...loggerWindows].map((window) => window.happyDOM.close())
    );
    loggerWindows.clear();
    vi.useRealTimers();
    vi.restoreAllMocks();
}

describe("garden logger humidity observations", () => {
    afterEach(restoreLoggerMocks);

    it.each(/** @type {const} */ (["", 50]))(
        "marks the terrarium dry-down rate as not applicable with cached rate %s while retaining recorded watering intervals",
        (averageDryDownGramsPerDay) => {
            expect.hasAssertions();

            const data = workflowBootstrap();
            /** @type {import("../logger-fixtures.d.ts").PlantSummary} */
            const plant = {
                ...required(data.plants[0]),
                activitySummary: {
                    averageDryDownGramsPerDay,
                    averageWaterIntervalDays: 10,
                    dryDownDays: averageDryDownGramsPerDay === "" ? "" : 2,
                    dryDownReadingCount: 3,
                    recentDryDownDays: 1,
                    recentDryDownGramsPerDay: 30,
                    totalMeasurements: 1,
                    totalWaterings: 2,
                    totalWeights: 3,
                    waterIntervalCount: 1,
                },
                id: "P38",
            };
            const { window } = createLoggerWindow({
                bootstrapData: { ...data, plants: [plant] },
            });
            const metrics = [
                ...window.document.querySelectorAll("#plantSummary .metric"),
            ];
            const loss = required(
                metrics.find((metric) =>
                    metric.textContent.includes("Cycle avg loss")
                )
            );
            const interval = required(
                metrics.find((metric) =>
                    metric.textContent.includes("Avg water interval")
                )
            );

            expect(loss.querySelector(".metric-value")?.textContent).toBe(
                "N/A"
            );
            expect(loss.textContent).toContain(
                "Closed jar — no dry-down model"
            );
            expect(loss.textContent).not.toMatch(
                /50 g\/day|Needs measured dry-down|Over 2/v
            );
            expect(interval.textContent).toContain("10 days");
        }
    );

    it("keeps terrarium measurements while withholding dry baselines and forecast prompts even from a stale cache", () => {
        expect.hasAssertions();

        const data = workflowBootstrap();
        const plant = {
            ...required(data.plants[0]),
            dryForecastWindow: "Tomorrow",
            id: "P38",
            recommendedWaterDate: "Tomorrow",
        };
        const { window } = createLoggerWindow({
            bootstrapData: { ...data, plants: [plant] },
        });
        const summary = queryElement(
            window.document,
            "#plantSummary",
            HTMLElement
        );
        const chart = queryElement(
            window.document,
            ".weight-chart",
            HTMLElement
        );
        const forecast = queryElement(
            window.document,
            ".plant-forecast",
            HTMLElement
        );

        expect(forecast.textContent).toContain(
            "Manual care · setup details pending"
        );
        expect(forecast.textContent).not.toMatch(
            /Dry-check window|Needs watering-cycle data|Tomorrow/v
        );
        expect(summary.textContent).not.toMatch(
            /No completed cycle yet|vs last dry/v
        );
        expect(summary.textContent).toContain("Last completed dry");
        expect(summary.textContent).toContain("N/A");
        expect(summary.textContent).toContain(
            "Enclosure — no completed-dry reference"
        );
        expect(chart.querySelectorAll(":scope .chart-dry")).toHaveLength(0);
        expect(chart.querySelectorAll(":scope .chart-point")).toHaveLength(4);
        expect(chart.querySelectorAll(":scope .chart-watering")).toHaveLength(
            1
        );
        expect(chart.textContent).toContain("480 g");

        enterWorkflowValue(window, "weight", "415");

        expect(
            queryElement(window.document, "#weightFeedback", HTMLElement)
                .textContent
        ).toContain("-5 g vs latest 420 g");
        expect(
            queryElement(window.document, "#weightFeedback", HTMLElement)
                .textContent
        ).not.toContain("vs last dry");
    });

    it.each([
        "",
        "-1",
        "101",
    ])("rejects invalid corrected humidity %s before review", (value) => {
        expect.hasAssertions();

        const { calls, window } = createCorrectionLogger("Humidity");
        openFirstCorrection(window);
        editCorrection(window, "relativeHumidity", value);
        editCorrection(window, "reason", "Correct hygrometer reading");
        submitCorrectionReview(window);

        expect(
            calls.some(
                (call) => call.method === "previewWebObservationCorrection"
            )
        ).toBe(false);
        expect(
            queryElement(window.document, "#correctionStatus", HTMLElement)
                .textContent
        ).toMatch(/relative humidity/iv);
    });

    it.each([
        "P39",
        "P40",
        "P41",
    ])(
        "keeps %s manual care when a stale cache supplies dry forecasts",
        (id) => {
            expect.hasAssertions();

            const data = workflowBootstrap();
            const plant = {
                ...required(data.plants[0]),
                dryForecastWindow: "Tomorrow",
                id,
                recommendedWaterDate: "Tomorrow",
            };
            const { window } = createLoggerWindow({
                bootstrapData: { ...data, plants: [plant] },
            });
            const summary = queryElement(
                window.document,
                "#plantSummary",
                HTMLElement
            );
            const chart = queryElement(
                window.document,
                ".weight-chart",
                HTMLElement
            );
            const forecast = queryElement(
                window.document,
                ".plant-forecast",
                HTMLElement
            );

            expect(forecast.textContent).toContain("Manual houseplant care");
            expect(forecast.textContent).toContain(
                id === "P39" ? "Keep lightly moist" : "Allow partial drying"
            );
            expect(forecast.textContent).not.toContain("Tomorrow");
            expect(summary.textContent).not.toMatch(
                /No completed cycle yet|vs last dry/v
            );
            expect(chart.querySelectorAll(":scope .chart-dry")).toHaveLength(0);
            expect(chart.querySelectorAll(":scope .chart-point")).toHaveLength(
                4
            );
            expect(chart.textContent).toContain("480 g");

            enterWorkflowValue(window, "weight", "415");

            expect(
                queryElement(window.document, "#weightFeedback", HTMLElement)
                    .textContent
            ).toContain("-5 g vs latest 420 g");
            expect(
                queryElement(window.document, "#weightFeedback", HTMLElement)
                    .textContent
            ).not.toContain("vs last dry");
        }
    );

    it("uses the terrarium portrait when P38 is supplied by the current roster", () => {
        expect.hasAssertions();

        const plant = {
            ...required(bootstrap.plants[0]),
            currentImageUrl: "",
            id: "P38",
            label: "#12",
            name: "Terrarium",
        };
        const { window } = createLoggerWindow({
            bootstrapData: { ...bootstrap, plants: [plant] },
        });

        expect(
            queryElement(window.document, "#plantSelect", HTMLSelectElement)
                .value
        ).toBe("P38");
        expect(
            queryElement(
                window.document,
                'img[src*="/terrarium.svg"]',
                HTMLImageElement
            ).src
        ).toContain(`/terrarium.svg?v=${portraitRevision}`);
    });

    it.each([
        "0",
        "57.5",
        "100",
    ])(
        "queues %s RH without a weight and preserves it after an offline reload",
        (value) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow({ online: false });
            queryElement(
                window.document,
                '#eventChips [data-event="Humidity"]',
                HTMLButtonElement
            ).click();

            expect(
                queryElement(
                    window.document,
                    "#humiditySection",
                    HTMLElement
                ).classList.contains("visible")
            ).toBe(true);

            queryElement(
                window.document,
                "#relativeHumidity",
                HTMLInputElement
            ).value = value;
            queryElement(
                window.document,
                "#queueButton",
                HTMLButtonElement
            ).click();
            const stored = required(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            );

            expect(required(parseStoredQueue(stored)[0]).payload).toMatchObject(
                { events: ["Humidity"], relativeHumidity: value, weight: "" }
            );
            expect(
                queryElement(
                    window.document,
                    "#relativeHumidity",
                    HTMLInputElement
                ).value
            ).toBe("");

            const reloaded = createLoggerWindow({
                online: false,
                storage: { gardenLoggerObservationQueueV1: stored },
            });

            expect(
                queryElement(
                    reloaded.window.document,
                    "#queueList",
                    HTMLElement
                ).textContent
            ).toContain(`${value} % RH`);

            const restoredQueue = parseStoredQueue(
                reloaded.window.localStorage.getItem(
                    "gardenLoggerObservationQueueV1"
                )
            );

            expect(required(restoredQueue[0]).payload.relativeHumidity).toBe(
                value
            );
            expect(
                reloaded.window.document.querySelector(
                    ':scope #bulkEventChips [data-event="Humidity"]'
                )
            ).toBeNull();
        }
    );

    it.each([
        "",
        "-0.1",
        "100.1",
    ])(
        "rejects invalid humidity %s for both queue and immediate save",
        (value) => {
            expect.hasAssertions();

            const { calls, window } = createLoggerWindow();
            queryElement(
                window.document,
                '#eventChips [data-event="Humidity"]',
                HTMLButtonElement
            ).click();
            queryElement(
                window.document,
                "#relativeHumidity",
                HTMLInputElement
            ).value = value;
            queryElement(
                window.document,
                "#queueButton",
                HTMLButtonElement
            ).click();
            queryElement(
                window.document,
                "#entryForm",
                HTMLFormElement
            ).dispatchEvent(
                new window.Event("submit", { bubbles: true, cancelable: true })
            );

            expect(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            ).toBeNull();
            expect(
                calls.some((call) => call.method === "saveWebObservation")
            ).toBe(false);
            expect(
                queryElement(window.document, "#entryValidation", HTMLElement)
                    .textContent
            ).toMatch(/relative humidity/iv);
        }
    );

    it("restores a numeric zero pending humidity reading and retries the unchanged request", () => {
        expect.hasAssertions();

        const first = createLoggerWindow();
        queryElement(
            first.window.document,
            '#eventChips [data-event="Humidity"]',
            HTMLButtonElement
        ).click();
        queryElement(
            first.window.document,
            "#relativeHumidity",
            HTMLInputElement
        ).value = "0";
        queryElement(
            first.window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new first.window.Event("submit", {
                bubbles: true,
                cancelable: true,
            })
        );
        const sent = required(
            first.calls.find((call) => call.method === "saveWebObservation")
        ).args[0];
        const payload = { ...sent, relativeHumidity: 0 };
        const { calls, window } = createLoggerWindow({
            pendingSave: { payload, requestId: "humidity-zero-retry-12345" },
        });

        expect(
            queryElement(window.document, "#relativeHumidity", HTMLInputElement)
                .value
        ).toBe("0");

        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );

        expect(
            required(calls.find((call) => call.method === "saveWebObservation"))
                .args[0]
        ).toMatchObject({
            relativeHumidity: 0,
            requestId: "humidity-zero-retry-12345",
        });
    });

    it("shows zero humidity with explicit units in recent History and its details", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                recent: [
                    {
                        ...recentExample,
                        details: { relativeHumidity: 0 },
                        event: "Humidity",
                        observationId: "humidity-recent-0",
                        observedAtIso: "2026-09-05T16:00:00.000Z",
                        weight: "",
                    },
                ],
            },
        });

        expect(
            queryElement(
                window.document,
                "#recentList .recent-metrics",
                HTMLElement
            ).textContent
        ).toContain("0 % RH");
        expect(
            queryElement(
                window.document,
                '#recentList [data-field="relativeHumidity"]',
                HTMLElement
            ).textContent
        ).toContain("Relative humidity (% RH)0");
    });
});

describe("garden logger watering nutrient streak badges", () => {
    afterEach(restoreLoggerMocks);

    const fertilizedBootstrap = () => ({
        ...workflowBootstrap(),
        plants: workflowBootstrap().plants.map((plant, index) => ({
            ...plant,
            lastWateredDayKey: "2026-09-05",
            lastWateredNutrientStreakCount: index === 0 ? 2 : 1,
            lastWateredNutrientsUsed: /** @type {"No" | "Yes"} */ (
                index === 0 ? "Yes" : "No"
            ),
        })),
        wateringAgesAvailable: true,
    });
    const badgeSelector = ".last-water-fertilizer";
    const badgeLabel = "2 waterings in a row with nutrients";
    const plainLabel = "1 watering in a row without nutrients";
    const badgeCount = (/** @type {Window} */ window) =>
        window.document.querySelectorAll(badgeSelector).length;
    const click = (
        /** @type {Window} */ window,
        /** @type {string} */ selector
    ) => {
        queryElement(window.document, selector, HTMLButtonElement).click();
    };

    it("shows confirmed fertilizer in every picker independently of the age preference", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: fertilizedBootstrap(),
            storage: { gardenPlantId: "P01" },
        });

        expect(window.document.querySelectorAll(".water-age")).toHaveLength(0);

        for (const mode of [
            "#labelPickerMode",
            "#tablePickerMode",
            "#listPickerMode",
        ]) {
            click(window, mode);
            for (const selector of [
                '#labelPicker [data-plant-id="P01"]',
                '#plantChoiceList [data-plant-id="P01"]',
                "#plantChoiceSummary",
            ]) {
                const parent = queryElement(
                    window.document,
                    selector,
                    HTMLElement
                );

                expect(
                    parent
                        .querySelector(badgeSelector)
                        ?.getAttribute("aria-label")
                ).toBe(badgeLabel);
                expect(
                    parent
                        .querySelector(`${badgeSelector} use`)
                        ?.getAttribute("href")
                ).toBe("#app-icon-feeding");
                expect(
                    parent.querySelector(
                        `${badgeSelector} .watering-streak-count`
                    )?.textContent
                ).toBe("2");
                expect(
                    parent.querySelector(badgeSelector)?.getAttribute("role")
                ).toBe("img");
            }

            expect(
                window.document.querySelector(
                    '#labelPicker [data-plant-id="P02"] .last-water-fertilizer'
                )
            ).toBeNull();

            const plain = queryElement(
                window.document,
                '#labelPicker [data-plant-id="P02"] .last-water-plain',
                HTMLElement
            );

            expect(plain.getAttribute("aria-label")).toBe(plainLabel);
            expect(plain.querySelector("use")?.getAttribute("href")).toBe(
                "#app-icon-water"
            );
            expect(plain.querySelector(".watering-streak-count")).toBeNull();
        }
        for (let count = 0; count < 4; count += 1)
            click(window, "#daysSinceWatered");
        const tile = queryElement(
            window.document,
            '#labelPicker [data-plant-id="P01"]',
            HTMLButtonElement
        );

        expect(tile.getAttribute("aria-label")?.split(badgeLabel)).toHaveLength(
            2
        );
        expect(tile.querySelectorAll(badgeSelector)).toHaveLength(1);

        click(window, "#bulkModeTab");
        for (const mode of [
            "#bulkLabelPickerMode",
            "#bulkTablePickerMode",
            "#bulkListPickerMode",
        ]) {
            click(window, mode);

            expect(
                window.document
                    .querySelector(
                        '#bulkPlantList [data-bulk-plant-id="P01"] .last-water-fertilizer'
                    )
                    ?.getAttribute("aria-label")
            ).toBe(badgeLabel);
            expect(
                window.document.querySelector(
                    '#bulkPlantList [data-bulk-plant-id="P02"] .last-water-fertilizer'
                )
            ).toBeNull();
            expect(
                window.document
                    .querySelector(
                        '#bulkPlantList [data-bulk-plant-id="P02"] .last-water-plain'
                    )
                    ?.getAttribute("aria-label")
            ).toBe(plainLabel);
        }
    });

    it.each(["Yes", "No"])(
        "hides a single %s nutrient count after a refreshed streak",
        (nutrients) => {
            expect.hasAssertions();

            const data = fertilizedBootstrap();
            const { behaviors, window } = createLoggerWindow({
                bootstrapData: data,
            });
            const updated = {
                ...data,
                plants: data.plants.map((plant) => ({
                    ...plant,
                    lastWateredNutrientStreakCount: 1,
                    lastWateredNutrientsUsed: nutrients,
                })),
            };
            behaviors.getWebAppBootstrap = (handlers) => {
                handlers.success(updated);
            };
            refreshWorkflow(window);
            click(window, "#bulkModeTab");
            for (const mode of [
                "#bulkLabelPickerMode",
                "#bulkTablePickerMode",
                "#bulkListPickerMode",
            ]) {
                click(window, mode);
                const badges =
                    window.document.querySelectorAll(".watering-streak");

                expect(badges.length).toBeGreaterThan(0);

                for (const badge of badges) {
                    expect(
                        badge.querySelector(".watering-streak-count")
                    ).toBeNull();
                    expect(badge.getAttribute("aria-label")).toBe(
                        `1 watering in a row ${nutrients === "Yes" ? "with" : "without"} nutrients`
                    );
                    expect(
                        badge.querySelector("use")?.getAttribute("href")
                    ).toBe(
                        nutrients === "Yes"
                            ? "#app-icon-feeding"
                            : "#app-icon-water"
                    );
                }
            }
        }
    );

    it("retains confirmed ages and streaks during refresh, withholds failures and reflects the new last Water", () => {
        expect.hasAssertions();

        const data = fertilizedBootstrap();
        const { behaviors, window } = createLoggerWindow({
            bootstrapData: data,
            storage: { gardenLoggerWaterAgesVisibleV1: "shown" },
        });
        click(window, "#labelPickerMode");

        expect(badgeCount(window)).toBeGreaterThan(0);

        const ageSelector = '#labelPicker [data-plant-id="P01"] .water-age';
        const confirmedAge = queryElement(
            window.document,
            ageSelector,
            HTMLElement
        ).textContent;
        const confirmedSummaryAge = queryElement(
            window.document,
            "#plantChoiceSummary .water-age",
            HTMLElement
        ).textContent;

        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">
         *     | undefined}
         */
        let handlers;
        behaviors.getWebAppBootstrap = (next) => {
            handlers = next;
        };
        refreshWorkflow(window);

        expect(badgeCount(window)).toBeGreaterThan(0);
        expect(
            window.document.querySelectorAll(".water-age.is-loading")
        ).toHaveLength(0);
        expect(
            queryElement(
                window.document,
                '#labelPicker [data-plant-id="P01"] .water-age',
                HTMLElement
            ).textContent
        ).toBe(confirmedAge);
        expect(
            queryElement(
                window.document,
                "#plantChoiceSummary .water-age",
                HTMLElement
            ).textContent
        ).toBe(confirmedSummaryAge);

        click(window, "#tablePickerMode");
        click(window, "#bulkModeTab");
        for (const mode of [
            "#bulkLabelPickerMode",
            "#bulkTablePickerMode",
            "#bulkListPickerMode",
        ]) {
            click(window, mode);

            expect(
                queryElement(
                    window.document,
                    '#bulkPlantList [data-bulk-plant-id="P01"] .watering-streak',
                    HTMLElement
                ).getAttribute("aria-label")
            ).toBe(badgeLabel);
            expect(
                window.document.querySelectorAll(".water-age.is-loading")
            ).toHaveLength(0);
        }

        required(handlers).failure({ message: "Fixture unavailable" });

        expect(badgeCount(window)).toBe(0);
        expect(
            window.document.querySelectorAll(".watering-streak")
        ).toHaveLength(0);
        expect(
            queryElement(
                window.document,
                '#labelPicker [data-plant-id="P01"] .water-age',
                HTMLElement
            ).textContent
        ).toBe("No data");

        refreshWorkflow(window);

        expect(badgeCount(window)).toBe(0);
        expect(
            queryElement(window.document, ageSelector, HTMLElement).textContent
        ).toBe("Refreshing watering days…");

        required(handlers).success(data);

        expect(badgeCount(window)).toBeGreaterThan(0);

        refreshWorkflow(window);
        required(handlers).success({
            ...data,
            plants: data.plants.map((plant) => ({
                ...plant,
                lastWateredDayKey: "2026-09-06",
                lastWateredNutrientStreakCount: 1,
                lastWateredNutrientsUsed: "No",
            })),
        });

        expect(badgeCount(window)).toBe(0);
        expect(
            queryElement(window.document, ageSelector, HTMLElement).textContent
        ).toBe("0d");
        expect(
            queryElement(
                window.document,
                "#plantChoiceSummary",
                HTMLElement
            ).getAttribute("aria-label")
        ).not.toContain(badgeLabel);
        expect(
            queryElement(
                window.document,
                "#plantChoiceSummary .last-water-plain",
                HTMLElement
            ).getAttribute("aria-label")
        ).toBe(plainLabel);
    });

    it("withholds cached fertilizer until a fresh bootstrap confirms it", () => {
        expect.hasAssertions();

        const data = fertilizedBootstrap();
        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">
         *     | undefined}
         */
        let handlers;
        const { window } = createLoggerWindow({
            bootstrapBehavior: (next) => {
                handlers = next;
            },
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap: data,
                    savedAt: Date.now(),
                }),
                gardenLoggerWaterAgesVisibleV1: "shown",
            },
        });

        expect(badgeCount(window)).toBe(0);
        expect(
            queryElement(
                window.document,
                "#plantChoiceSummary .water-age",
                HTMLElement
            ).textContent
        ).toBe("Refreshing watering days…");

        required(handlers).success(data);

        expect(badgeCount(window)).toBeGreaterThan(0);
    });

    it("withholds fertilizer from an older roster without nutrient metadata", () => {
        expect.hasAssertions();

        const data = fertilizedBootstrap();
        const first = required(data.plants[0]);
        Reflect.deleteProperty(first, "lastWateredNutrientsUsed");

        expect(
            badgeCount(createLoggerWindow({ bootstrapData: data }).window)
        ).toBe(0);
    });

    it("withholds fertilizer when watering metadata is unavailable", () => {
        expect.hasAssertions();

        const data = { ...fertilizedBootstrap(), wateringAgesAvailable: false };

        expect(
            badgeCount(createLoggerWindow({ bootstrapData: data }).window)
        ).toBe(0);
    });

    it.each([
        undefined,
        0,
        -1,
        1.5,
        "2",
    ])("withholds streaks from missing or invalid counts: %j", (count) => {
        expect.hasAssertions();

        const data = fertilizedBootstrap();
        for (const plant of data.plants)
            Reflect.set(plant, "lastWateredNutrientStreakCount", count);
        const { window } = createLoggerWindow({ bootstrapData: data });

        expect(
            window.document.querySelectorAll(".watering-streak")
        ).toHaveLength(0);
    });

    it("does not describe unknown nutrient history as plain watering", () => {
        expect.hasAssertions();

        const data = fertilizedBootstrap();
        for (const plant of data.plants)
            Reflect.set(plant, "lastWateredNutrientsUsed", "");
        const { window } = createLoggerWindow({ bootstrapData: data });

        expect(
            window.document.querySelectorAll(".watering-streak")
        ).toHaveLength(0);
    });

    it("retains confirmed watering ages while pending then withholds them after refresh timeout", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { behaviors, window } = createLoggerWindow({
            bootstrapData: fertilizedBootstrap(),
            storage: { gardenLoggerWaterAgesVisibleV1: "shown" },
        });
        click(window, "#labelPickerMode");
        const confirmedAge = queryElement(
            window.document,
            '#labelPicker [data-plant-id="P01"] .water-age',
            HTMLElement
        ).textContent;
        behaviors.getWebAppBootstrap = () => undefined;
        refreshWorkflow(window);

        expect(
            queryElement(
                window.document,
                '#labelPicker [data-plant-id="P01"] .water-age',
                HTMLElement
            ).textContent
        ).toBe(confirmedAge);
        expect(
            window.document.querySelectorAll(".watering-streak").length
        ).toBeGreaterThan(0);

        vi.advanceTimersByTime(120_000);

        expect(
            queryElement(
                window.document,
                '#labelPicker [data-plant-id="P01"] .water-age',
                HTMLElement
            ).textContent
        ).toBe("No data");
        expect(
            window.document.querySelectorAll(".watering-streak")
        ).toHaveLength(0);
    });

    it("ends pending watering ages without streaks when the phone goes offline", () => {
        expect.hasAssertions();

        const { behaviors, window } = createLoggerWindow({
            bootstrapData: fertilizedBootstrap(),
            storage: { gardenLoggerWaterAgesVisibleV1: "shown" },
        });
        click(window, "#labelPickerMode");
        behaviors.getWebAppBootstrap = () => undefined;
        refreshWorkflow(window);
        Object.defineProperty(window.navigator, "onLine", {
            configurable: true,
            value: false,
        });
        window.dispatchEvent(new window.Event("offline"));

        expect(
            queryElement(
                window.document,
                '#labelPicker [data-plant-id="P01"] .water-age',
                HTMLElement
            ).textContent
        ).toBe("No data");
        expect(
            window.document.querySelectorAll(".watering-streak")
        ).toHaveLength(0);
    });

    it.each([
        "",
        "2026-02-30",
        "2027-09-05",
    ])(
        "withholds fertilizer without a valid nonfuture Water date: %j",
        (dayKey) => {
            expect.hasAssertions();

            const data = fertilizedBootstrap();
            required(data.plants[0]).lastWateredDayKey = dayKey;

            expect(
                badgeCount(createLoggerWindow({ bootstrapData: data }).window)
            ).toBe(0);
        }
    );
});

describe("garden logger bootstrap cache and connection recovery", () => {
    afterEach(restoreLoggerMocks);

    it.each(["gardenLoggerBootstrapV2", "gardenLoggerBootstrapV4"])(
        "does not expose the stale %s cached roster before a fresh bootstrap",
        (cacheKey) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow({
                bootstrapBehavior: () => undefined,
                storage: {
                    [cacheKey]: JSON.stringify({
                        bootstrap: {
                            ...bootstrap,
                            plants: [
                                { ...required(bootstrap.plants[0]), id: "P33" },
                            ],
                            version: "5.27.0",
                        },
                        savedAt: Date.now(),
                    }),
                },
            });

            expect(
                queryElement(window.document, "#modeTabs", HTMLElement).hidden
            ).toBe(true);
            expect(
                queryElement(window.document, "#plantSelect", HTMLSelectElement)
                    .options
            ).toHaveLength(0);
        }
    );

    it("opens from a recent saved plant list while Google refreshes in the background", () => {
        expect.hasAssertions();

        vi.useFakeTimers();

        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">
         *     | undefined}
         */
        let refreshHandlers;
        const { calls, window } = createLoggerWindow({
            bootstrapBehavior: (handlers) => {
                refreshHandlers = handlers;
            },
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap,
                    savedAt: Date.now(),
                }),
            },
        });

        expect(
            calls.filter((call) => call.method === "getWebAppBootstrap")
        ).toHaveLength(1);
        expect(
            queryElement(window.document, "#loading", HTMLElement).hidden
        ).toBe(true);
        expect(
            queryElement(window.document, "#modeTabs", HTMLElement).hidden
        ).toBe(false);
        expect(
            queryElement(window.document, "#connectionStatus", HTMLElement)
                .textContent
        ).toBe("Using saved plant list · refreshing Google…");
        expect(
            queryElement(window.document, "#observedAt", HTMLInputElement).value
        ).not.toContain("2026-08-15");

        vi.advanceTimersByTime(75_000);
        required(refreshHandlers).success({ ...bootstrap, version: "fresh" });

        expect(
            queryElement(window.document, "#connectionStatus", HTMLElement)
                .textContent
        ).toBe("Connected · Logger fresh");

        const storedBootstrap = parseStoredRecord(
            window.localStorage.getItem("gardenLoggerBootstrapV5")
        );

        expect(jsonRecord(storedBootstrap["bootstrap"])["version"]).toBe(
            "fresh"
        );
    });

    it("keeps the cached logger usable when its background refresh fails", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapBehavior: ({ failure }) => {
                failure({ message: "Storage unavailable" });
            },
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap,
                    savedAt: Date.now(),
                }),
            },
        });

        expect(
            queryElement(window.document, "#loading", HTMLElement).hidden
        ).toBe(true);
        expect(
            queryElement(window.document, "#modeTabs", HTMLElement).hidden
        ).toBe(false);
        expect(
            queryElement(window.document, "#connectionStatus", HTMLElement)
                .textContent
        ).toBe("Using saved plant list · Google refresh unavailable");
    });

    it("ignores an expired saved plant list and requests current data", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow({
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap,
                    savedAt: Date.now() - 6 * 60 * 60 * 1000 - 1,
                }),
            },
        });

        expect(
            calls.filter((call) => call.method === "getWebAppBootstrap")
        ).toHaveLength(1);
        expect(
            queryElement(window.document, "#connectionStatus", HTMLElement)
                .textContent
        ).toBe("Connected · Logger test");

        const storedBootstrap = parseStoredRecord(
            window.localStorage.getItem("gardenLoggerBootstrapV5")
        );

        expect(jsonRecord(storedBootstrap["bootstrap"])["version"]).toBe(
            "test"
        );
    });

    it("accepts an initial bootstrap after 75 seconds without launching a duplicate read", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { calls, window } = createLoggerWindow({
            bootstrapBehavior: ({ success }) => {
                setTimeout(() => {
                    success(bootstrap);
                }, 75_000);
            },
        });
        vi.advanceTimersByTime(75_000);

        expect(
            calls.filter((call) => call.method === "getWebAppBootstrap")
        ).toHaveLength(1);
        expect(
            queryElement(window.document, "#connectionStatus", HTMLElement)
                .textContent
        ).toBe("Connected · Logger test");

        vi.advanceTimersByTime(120_000);

        expect(
            calls.filter((call) => call.method === "getWebAppBootstrap")
        ).toHaveLength(1);
    });

    it("automatically retries a dropped bootstrap callback and clears its watchdog after recovery", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        let attempt = 0;
        const { calls, window } = createLoggerWindow({
            bootstrapBehavior: ({ success }) => {
                attempt += 1;
                if (attempt === 2) success(bootstrap);
            },
        });

        expect(
            calls.filter((call) => call.method === "getWebAppBootstrap")
        ).toHaveLength(1);

        vi.advanceTimersByTime(120_000);

        expect(
            calls.filter((call) => call.method === "getWebAppBootstrap")
        ).toHaveLength(2);
        expect(
            queryElement(window.document, "#loading", HTMLElement).hidden
        ).toBe(true);
        expect(
            queryElement(window.document, "#modeTabs", HTMLElement).hidden
        ).toBe(false);
        expect(
            queryElement(window.document, "#connectionStatus", HTMLElement)
                .textContent
        ).toBe("Connected · Logger test");

        vi.advanceTimersByTime(120_000);

        expect(
            calls.filter((call) => call.method === "getWebAppBootstrap")
        ).toHaveLength(2);
    });

    it("replaces an endless loading state with recovery controls and supports a manual retry", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        let shouldSucceed = false;
        const { calls, window } = createLoggerWindow({
            bootstrapBehavior: ({ success }) => {
                if (shouldSucceed) success(bootstrap);
            },
        });

        vi.advanceTimersByTime(240_000);

        expect(
            calls.filter((call) => call.method === "getWebAppBootstrap")
        ).toHaveLength(2);
        expect(
            queryElement(window.document, "#loadingTitle", HTMLElement)
                .textContent
        ).toBe("Could not finish loading your plants.");
        expect(
            queryElement(window.document, "#loadingDetail", HTMLElement)
                .textContent
        ).toMatch(/did not answer within 120 seconds/v);
        expect(
            queryElement(window.document, "#loadingActions", HTMLElement).hidden
        ).toBe(false);
        expect(
            queryElement(window.document, "#loadingSpinner", HTMLElement).hidden
        ).toBe(true);
        expect(
            queryElement(window.document, "#connectionStatus", HTMLElement)
                .textContent
        ).toBe("Connection failed");

        shouldSucceed = true;
        queryElement(
            window.document,
            "#retryBootstrapButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(
            calls.filter((call) => call.method === "getWebAppBootstrap")
        ).toHaveLength(3);
        expect(
            queryElement(window.document, "#loading", HTMLElement).hidden
        ).toBe(true);
        expect(
            queryElement(window.document, "#modeTabs", HTMLElement).hidden
        ).toBe(false);
    });

    it("ignores a late callback from an expired bootstrap attempt", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">[]} */
        const attempts = [];
        const { window } = createLoggerWindow({
            bootstrapBehavior: (handlers) => {
                attempts.push(handlers);
            },
        });

        vi.advanceTimersByTime(120_000);

        expect(attempts).toHaveLength(2);

        required(attempts[0]).success({ ...bootstrap, version: "stale" });

        expect(
            queryElement(window.document, "#modeTabs", HTMLElement).hidden
        ).toBe(true);
        expect(
            queryElement(window.document, "#connectionStatus", HTMLElement)
                .textContent
        ).toBe("Retrying the spreadsheet connection…");

        required(attempts[1]).success(bootstrap);

        expect(
            queryElement(window.document, "#modeTabs", HTMLElement).hidden
        ).toBe(false);
        expect(
            queryElement(window.document, "#connectionStatus", HTMLElement)
                .textContent
        ).toBe("Connected · Logger test");

        required(attempts[1]).failure({ message: "Late failure" });

        expect(
            queryElement(window.document, "#connectionStatus", HTMLElement)
                .textContent
        ).toBe("Connected · Logger test");
    });

    it("shows a useful recovery state when Google reports a bootstrap failure", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapBehavior: ({ failure }) => {
                failure({});
            },
        });

        expect(
            queryElement(window.document, "#loadingTitle", HTMLElement)
                .textContent
        ).toBe("Could not finish loading garden data.");
        expect(
            queryElement(window.document, "#loadingDetail", HTMLElement)
                .textContent
        ).toMatch(/Google did not return an error message/v);
        expect(
            queryElement(window.document, "#loadingActions", HTMLElement).hidden
        ).toBe(false);
    });

    it("starts safely when browser storage and theme detection are unavailable", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow({
            matchMediaUnavailable: true,
            storageUnavailable: true,
        });

        expect(window.document.documentElement.dataset["theme"]).toBe("light");
        expect(
            queryElement(window.document, "#loading", HTMLElement).hidden
        ).toBe(true);
        expect(
            queryElement(window.document, "#connectionStatus", HTMLElement)
                .textContent
        ).toBe("Connected · Logger test");
        expect(calls.some((call) => call.method === "getWebAppBootstrap")).toBe(
            true
        );

        expect(() =>
            queryElement(
                window.document,
                "#themeToggle",
                HTMLButtonElement
            ).dispatchEvent(new window.Event("click", { bubbles: true }))
        ).not.toThrow();
        expect(window.document.documentElement.dataset["theme"]).toBe("dark");
    });
});

describe("garden logger single-save and watering-round recovery", () => {
    afterEach(restoreLoggerMocks);

    it("automatically clears a recovered draft that already reached History", () => {
        expect.hasAssertions();

        const pendingSave = {
            payload: {
                condition: "",
                events: ["Weigh"],
                flowerCount: "",
                flowerDetails: "",
                height: "",
                notes: "",
                nutrientAmount: "",
                nutrientProduct: "",
                nutrientsUsed: "",
                observedAt: "2026-08-15T14:00:00.000Z",
                pestIssue: "",
                pestTreatment: "",
                photoUrl: "",
                plantId: "P01",
                potSetup: "2",
                potSize: "",
                weight: "420",
                weightState: "Routine",
                width: "",
            },
            requestId: "garden-recovered-12345",
        };
        const { calls, window } = createLoggerWindow({
            pendingSave,
            saveStatus: "saved",
        });

        expect(
            window.localStorage.getItem("gardenLoggerPendingSaveV1")
        ).toBeNull();
        expect(
            queryElement(window.document, "#weight", HTMLInputElement).value
        ).toBe("");
        expect(
            queryElement(window.document, "#toast", HTMLElement).textContent
        ).toMatch(/already in History/v);
        expect(calls.some((call) => call.method === "getWebSaveStatus")).toBe(
            true
        );
    });

    it.each([
        "P31",
        "P32",
        "P33",
        "P34",
    ])(
        "retains a restored pre-reassignment %s draft without adding identity metadata",
        (plantId) => {
            expect.hasAssertions();

            const pendingSave = {
                payload: {
                    events: ["Weigh"],
                    measurementUnit: "in",
                    observedAt: "2026-08-15T14:00:00.000Z",
                    plantId,
                    weight: "210",
                },
                replaceable: true,
                requestId: `old-mobile-${plantId}`,
            };
            const { calls, window } = createLoggerWindow({
                bootstrapData: {
                    ...bootstrap,
                    plants: [{ ...required(bootstrap.plants[0]), id: "P31" }],
                },
                pendingSave,
            });
            const stored = window.localStorage.getItem(
                "gardenLoggerPendingSaveV1"
            );

            queryElement(
                window.document,
                "#entryForm",
                HTMLFormElement
            ).dispatchEvent(
                new window.Event("submit", { bubbles: true, cancelable: true })
            );

            expect(
                window.localStorage.getItem("gardenLoggerPendingSaveV1")
            ).toBe(stored);
            expect(
                calls.filter((call) => call.method === "saveWebObservation")
            ).toHaveLength(0);
            expect(
                queryElement(window.document, "#toast", HTMLElement).textContent
            ).toContain("older or retired plant identity");
            expect(parseStoredRecord(stored)).toMatchObject(pendingSave);
            expect(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            ).toBeNull();

            queryElement(
                window.document,
                "#queueButton",
                HTMLButtonElement
            ).click();

            expect(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            ).toBeNull();
            expect(
                window.localStorage.getItem("gardenLoggerPendingSaveV1")
            ).toBe(stored);
            expect(
                queryElement(window.document, "#toast", HTMLElement).textContent
            ).toContain("older or retired plant identity");
        }
    );

    it.each(["P31", "P32"])(
        "stamps identity metadata when a new %s observation is created",
        (plantId) => {
            expect.hasAssertions();

            const { calls, window } = createLoggerWindow({
                bootstrapData: {
                    ...bootstrap,
                    plants: [{ ...required(bootstrap.plants[0]), id: plantId }],
                },
            });
            enterWorkflowValue(window, "weight", "225");
            queryElement(
                window.document,
                "#entryForm",
                HTMLFormElement
            ).dispatchEvent(
                new window.Event("submit", { bubbles: true, cancelable: true })
            );

            expect(lastObservationSave(calls)).toMatchObject({
                inventoryRevision: "id528",
                plantId,
                weight: "225",
            });
        }
    );

    it.each([
        "P31",
        "P01,P33",
        "P01,P34",
    ])(
        "keeps a stale bulk %s draft unchanged, then stamps only a newly created round",
        (selection) => {
            expect.hasAssertions();

            const old = {
                payload: {
                    events: ["Water"],
                    nutrientsUsed: "No",
                    observedAt: "2026-08-15T14:00:00.000Z",
                    plantIds: selection.split(","),
                },
                replaceable: true,
                requestId: "old-houseplant-bulk",
            };
            const stored = JSON.stringify(old);
            const { calls, window } = createLoggerWindow({
                bootstrapData: {
                    ...bootstrap,
                    plants: [{ ...required(bootstrap.plants[0]), id: "P31" }],
                },
                storage: { gardenLoggerBulkPendingV1: stored },
            });
            submitObservationForm(window, "bulkWaterForm");

            expect(
                calls.filter(
                    (call) => call.method === "saveBulkCareObservation"
                )
            ).toHaveLength(0);
            expect(
                window.localStorage.getItem("gardenLoggerBulkPendingV1")
            ).toBe(stored);
            expect(
                queryElement(window.document, "#toast", HTMLElement).textContent
            ).toContain("older or retired plant identity");

            window.localStorage.removeItem("gardenLoggerBulkPendingV1");
            const freshSelection = queryElement(
                window.document,
                '#bulkPlantList input[value="P31"]',
                HTMLInputElement
            );
            freshSelection.checked = true;
            freshSelection.dispatchEvent(
                new window.Event("change", { bubbles: true })
            );
            submitObservationForm(window, "bulkWaterForm");

            expect(lastObservationSave(calls)).toMatchObject({
                inventoryRevision: "id528",
                plantIds: ["P31"],
            });
        }
    );

    it("keeps an unconfirmed recovered draft available for a safe retry", () => {
        expect.hasAssertions();

        const pendingSave = {
            payload: {
                condition: "",
                events: ["Weigh"],
                flowerCount: "",
                flowerDetails: "",
                height: "",
                notes: "",
                nutrientAmount: "",
                nutrientProduct: "",
                nutrientsUsed: "",
                observedAt: "2026-08-15T14:00:00.000Z",
                pestIssue: "",
                pestTreatment: "",
                photoUrl: "",
                plantId: "P01",
                potSetup: "2",
                potSize: "",
                weight: "421",
                weightState: "Routine",
                width: "",
            },
            requestId: "garden-missing-12345",
        };
        const { window } = createLoggerWindow({ pendingSave });

        expect(
            parseStoredRecord(
                window.localStorage.getItem("gardenLoggerPendingSaveV1")
            )
        ).toStrictEqual(pendingSave);
        expect(
            queryElement(window.document, "#weight", HTMLInputElement).value
        ).toBe("421");
        expect(
            queryElement(window.document, "#measurementUnit", HTMLSelectElement)
                .value
        ).toBe("cm");
        expect(
            queryElement(window.document, "#heightLabel", HTMLElement)
                .textContent
        ).toBe("Height (cm)");
        expect(
            queryElement(window.document, "#saveButton", HTMLButtonElement)
                .disabled
        ).toBe(false);
    });

    it("releases a hanging save after the watchdog and checks History", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { behaviors, calls, window } = createLoggerWindow();
        behaviors.saveWebObservation = () => {};

        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        weight.value = "422";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));
        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", {
                bubbles: true,
                cancelable: true,
            })
        );

        expect(
            queryElement(window.document, "#saveButton", HTMLButtonElement)
                .disabled
        ).toBe(true);

        vi.advanceTimersByTime(20_000);

        expect(
            queryElement(window.document, "#saveButton", HTMLButtonElement)
                .disabled
        ).toBe(false);
        expect(
            parseStoredRecord(
                window.localStorage.getItem("gardenLoggerPendingSaveV1")
            )
        ).toMatchObject({ payload: { plantId: "P01", weight: "422" } });
        expect(calls.some((call) => call.method === "getWebSaveStatus")).toBe(
            true
        );
    });

    it("ignores a late callback from an older retry attempt", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { behaviors, window } = createLoggerWindow();
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"saveWebObservation">[]} */
        const saves = [];
        behaviors.saveWebObservation = (handlers) => {
            saves.push(handlers);
        };

        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        weight.value = "423";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));
        const form = queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        );
        form.dispatchEvent(
            new window.Event("submit", {
                bubbles: true,
                cancelable: true,
            })
        );
        vi.advanceTimersByTime(20_000);
        form.dispatchEvent(
            new window.Event("submit", {
                bubbles: true,
                cancelable: true,
            })
        );

        expect(saves).toHaveLength(2);
        expect(
            queryElement(window.document, "#saveButton", HTMLButtonElement)
                .disabled
        ).toBe(true);

        required(saves[0]).failure({ message: "Late failure" });

        expect(
            queryElement(window.document, "#saveButton", HTMLButtonElement)
                .disabled
        ).toBe(true);

        required(saves[1]).success({ message: "Saved" });

        expect(
            queryElement(window.document, "#saveButton", HTMLButtonElement)
                .disabled
        ).toBe(false);
        expect(
            window.localStorage.getItem("gardenLoggerPendingSaveV1")
        ).toBeNull();
    });

    it("requires a warned discard before replacing an entry after a failure callback", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createLoggerWindow();
        behaviors.saveWebObservation = ({ failure }) => {
            failure({ message: "Server rejected the entry" });
        };

        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        const form = queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        );
        weight.value = "424";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));
        form.dispatchEvent(
            new window.Event("submit", {
                bubbles: true,
                cancelable: true,
            })
        );

        const firstSave = calls.find(
            (call) => call.method === "saveWebObservation"
        );
        const failedPending = parseStoredRecord(
            window.localStorage.getItem("gardenLoggerPendingSaveV1")
        );

        expect(failedPending["replaceable"]).not.toBe(true);

        weight.value = "425";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));
        form.dispatchEvent(
            new window.Event("submit", {
                bubbles: true,
                cancelable: true,
            })
        );

        expect(
            calls.filter((call) => call.method === "saveWebObservation")
        ).toHaveLength(1);

        const confirm = vi.fn(() => true);
        Object.defineProperty(window, "confirm", {
            configurable: true,
            value: confirm,
        });
        queryElement(
            window.document,
            "#clearButton",
            HTMLButtonElement
        ).click();
        enterWorkflowValue(window, "weight", "425");
        form.dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );
        const saveCalls = calls.filter(
            (call) => call.method === "saveWebObservation"
        );

        expect(confirm).toHaveBeenCalledWith(
            expect.stringContaining("A late save could still appear in History")
        );
        expect(saveCalls).toHaveLength(2);
        expect(required(saveCalls[1]).args[0].requestId).not.toBe(
            required(firstSave).args[0].requestId
        );
        expect(required(saveCalls[1]).args[0].weight).toBe("425");
    });

    it("does not replace a timed-out request that may still be running", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { behaviors, calls, window } = createLoggerWindow();
        behaviors.saveWebObservation = () => {};

        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        const form = queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        );
        weight.value = "426";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));
        form.dispatchEvent(
            new window.Event("submit", {
                bubbles: true,
                cancelable: true,
            })
        );
        vi.advanceTimersByTime(20_000);

        weight.value = "427";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));
        form.dispatchEvent(
            new window.Event("submit", {
                bubbles: true,
                cancelable: true,
            })
        );

        expect(
            calls.filter((call) => call.method === "saveWebObservation")
        ).toHaveLength(1);
        expect(
            parseStoredRecord(
                window.localStorage.getItem("gardenLoggerPendingSaveV1")
            )["replaceable"]
        ).not.toBe(true);
    });
});

describe("garden logger single-save and watering-round recovery safeguards", () => {
    afterEach(restoreLoggerMocks);

    it.each([
        ["single", "focus"],
        ["single", "visibilitychange"],
        ["single", "pageshow"],
        ["single", "online"],
        ["bulk", "focus"],
        ["bulk", "visibilitychange"],
        ["bulk", "pageshow"],
        ["bulk", "online"],
    ])(
        "keeps an unanswered %s request protected after %s",
        (mode, eventName) => {
            expect.hasAssertions();

            vi.useFakeTimers();
            const { behaviors, calls, window } = createLoggerWindow();
            const method =
                mode === "bulk"
                    ? "saveBulkCareObservation"
                    : "saveWebObservation";
            behaviors[method] = () => {};
            confirmSummarySave(window, mode);
            const key =
                mode === "bulk"
                    ? "gardenLoggerBulkPendingV1"
                    : "gardenLoggerPendingSaveV1";
            const original = window.localStorage.getItem(key);
            vi.advanceTimersByTime(20_000);
            const checks = calls.filter(
                (call) => call.method === "getWebSaveStatus"
            ).length;
            Object.defineProperty(window.document, "visibilityState", {
                configurable: true,
                value: "visible",
            });
            const eventTarget =
                eventName === "visibilitychange" ? window.document : window;
            eventTarget.dispatchEvent(new window.Event(eventName));
            vi.advanceTimersByTime(350);

            expect(
                calls.filter((call) => call.method === "getWebSaveStatus")
                    .length
            ).toBeGreaterThan(checks);

            const notes = queryElement(
                window.document,
                mode === "bulk" ? "#bulkNotes" : "#notes",
                HTMLTextAreaElement
            );
            notes.value = "Changed while the original is unresolved";
            notes.dispatchEvent(new window.Event("input", { bubbles: true }));
            submitObservationForm(
                window,
                mode === "bulk" ? "bulkWaterForm" : "entryForm"
            );

            expect(calls.filter((call) => call.method === method)).toHaveLength(
                1
            );
            expect(window.localStorage.getItem(key)).toBe(original);
        }
    );

    it.each(["single", "bulk"])(
        "does not trust a legacy replaceable flag on a recovered %s request",
        (mode) => {
            expect.hasAssertions();

            const original = createLoggerWindow();
            const method =
                mode === "bulk"
                    ? "saveBulkCareObservation"
                    : "saveWebObservation";
            original.behaviors[method] = () => {};
            confirmSummarySave(original.window, mode);
            const key =
                mode === "bulk"
                    ? "gardenLoggerBulkPendingV1"
                    : "gardenLoggerPendingSaveV1";
            const pending = parseStoredRecord(
                original.window.localStorage.getItem(key)
            );
            pending["replaceable"] = true;
            const { calls, window } = createLoggerWindow({
                storage: { [key]: JSON.stringify(pending) },
            });
            queryElement(
                window.document,
                mode === "bulk" ? "#bulkNotes" : "#notes",
                HTMLTextAreaElement
            ).value = "Different entry";
            submitObservationForm(
                window,
                mode === "bulk" ? "bulkWaterForm" : "entryForm"
            );

            expect(calls.filter((call) => call.method === method)).toHaveLength(
                0
            );
            expect(
                parseStoredRecord(window.localStorage.getItem(key))["requestId"]
            ).toBe(pending["requestId"]);
        }
    );

    it("does not queue a replacement for a legacy replaceable pending request", () => {
        expect.hasAssertions();

        const original = createLoggerWindow();
        original.behaviors.saveWebObservation = () => {};
        confirmSummarySave(original.window, "single");
        const key = "gardenLoggerPendingSaveV1";
        const pending = parseStoredRecord(
            original.window.localStorage.getItem(key)
        );
        pending["replaceable"] = true;
        const { window } = createLoggerWindow({
            storage: { [key]: JSON.stringify(pending) },
        });
        queryElement(window.document, "#notes", HTMLTextAreaElement).value =
            "Different entry";
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();

        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBeNull();
        expect(
            parseStoredRecord(window.localStorage.getItem(key))["requestId"]
        ).toBe(pending["requestId"]);
    });

    it.each(["single", "bulk"])(
        "retains the exact pending %s request when warned discard is canceled",
        (mode) => {
            expect.hasAssertions();

            vi.useFakeTimers();
            const { behaviors, window } = createLoggerWindow();
            const method =
                mode === "bulk"
                    ? "saveBulkCareObservation"
                    : "saveWebObservation";
            behaviors[method] = () => {};
            confirmSummarySave(window, mode);
            vi.advanceTimersByTime(20_000);
            const key =
                mode === "bulk"
                    ? "gardenLoggerBulkPendingV1"
                    : "gardenLoggerPendingSaveV1";
            const original = window.localStorage.getItem(key);
            const confirm = vi.fn(() => false);
            Object.defineProperty(window, "confirm", {
                configurable: true,
                value: confirm,
            });
            queryElement(
                window.document,
                mode === "bulk" ? "#bulkResetButton" : "#clearButton",
                HTMLButtonElement
            ).click();

            expect(confirm).toHaveBeenCalledExactlyOnceWith(
                mode === "bulk"
                    ? "This bulk-care round may still be finishing in the spreadsheet. Clear it anyway? A late save could still appear in History."
                    : "This entry may still be finishing in the spreadsheet. Clear it anyway? A late save could still appear in History."
            );
            expect(window.localStorage.getItem(key)).toBe(original);
            expect(
                mode === "bulk"
                    ? queryElement(window.document, "#bulkCount", HTMLElement)
                          .textContent
                    : queryElement(window.document, "#weight", HTMLInputElement)
                          .value
            ).toBe(mode === "bulk" ? "1 selected" : "450");
        }
    );

    it.each(["throw", "no-op"])(
        "keeps single-save retry identity after successful-save cleanup %s",
        (fault) => {
            expect.hasAssertions();

            const { behaviors, calls, window } = createLoggerWindow();
            /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"saveWebObservation">[]} */
            const saves = [];
            behaviors.saveWebObservation = (handlers) => {
                saves.push(handlers);
            };
            confirmSummarySave(window, "single");
            const key = "gardenLoggerPendingSaveV1";
            const original = window.localStorage.getItem(key);
            const remove = window.localStorage.removeItem.bind(
                window.localStorage
            );
            const cleanup = vi
                .spyOn(window.localStorage, "removeItem")
                .mockImplementation((name) => {
                    if (name !== key) {
                        remove(name);
                        return;
                    }
                    if (fault === "throw")
                        throw new Error("Storage access failed");
                });
            required(saves[0]).success({ message: "Saved" });

            expect(window.localStorage.getItem(key)).toBe(original);
            expect(
                queryElement(window.document, "#weight", HTMLInputElement).value
            ).toBe("450");
            expect(
                queryElement(window.document, "#toast", HTMLElement).textContent
            ).toContain("reached History");

            cleanup.mockRestore();
            const confirm = vi.fn(() => false);
            Object.defineProperty(window, "confirm", {
                configurable: true,
                value: confirm,
            });
            queryElement(
                window.document,
                "#entryForm",
                HTMLFormElement
            ).dispatchEvent(
                new window.Event("submit", { bubbles: true, cancelable: true })
            );

            expect(saves).toHaveLength(2);
            expect(required(saves[1]).args[0].requestId).toBe(
                required(saves[0]).args[0].requestId
            );

            required(saves[1]).success({ message: "Saved" });

            expect(confirm).not.toHaveBeenCalled();
            expect(window.localStorage.getItem(key)).toBeNull();
            expect(
                queryElement(window.document, "#weight", HTMLInputElement).value
            ).toBe("");
            expect(
                calls.filter((call) => call.method === "saveWebObservation")
            ).toHaveLength(2);
        }
    );

    it.each(["throw", "no-op"])(
        "keeps single pending state when explicit clear cleanup fails: %s",
        (fault) => {
            expect.hasAssertions();

            vi.useFakeTimers();
            const { behaviors, calls, window } = createLoggerWindow();
            behaviors.saveWebObservation = () => {};
            confirmSummarySave(window, "single");
            vi.advanceTimersByTime(20_000);
            const key = "gardenLoggerPendingSaveV1";
            const original = window.localStorage.getItem(key);
            const remove = window.localStorage.removeItem.bind(
                window.localStorage
            );
            const cleanup = vi
                .spyOn(window.localStorage, "removeItem")
                .mockImplementation((name) => {
                    if (name !== key) {
                        remove(name);
                        return;
                    }
                    if (fault === "throw")
                        throw new Error("Storage access failed");
                });
            Object.defineProperty(window, "confirm", {
                configurable: true,
                value: () => true,
            });
            queryElement(
                window.document,
                "#clearButton",
                HTMLButtonElement
            ).click();

            expect(window.localStorage.getItem(key)).toBe(original);
            expect(
                queryElement(window.document, "#weight", HTMLInputElement).value
            ).toBe("450");

            cleanup.mockRestore();
            confirmSummarySave(window, "single");
            const saves = calls.filter(
                (call) => call.method === "saveWebObservation"
            );

            expect(saves).toHaveLength(2);
            expect(required(saves[1]).args[0].requestId).toBe(
                required(saves[0]).args[0].requestId
            );
        }
    );

    it("cleans up a confirmed bulk request once before resetting its form", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createLoggerWindow();
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"saveBulkCareObservation">[]} */
        const saves = [];
        behaviors.saveBulkCareObservation = (handlers) => {
            saves.push(handlers);
        };
        confirmSummarySave(window, "bulk");
        const key = "gardenLoggerBulkPendingV1";
        const remove = window.localStorage.removeItem.bind(window.localStorage);
        let pendingRemovals = 0;
        vi.spyOn(window.localStorage, "removeItem").mockImplementation(
            (name) => {
                if (name === key) {
                    pendingRemovals += 1;
                    if (pendingRemovals > 1)
                        throw new Error("Storage access failed after cleanup");
                }
                remove(name);
            }
        );
        const confirm = vi.fn(() => false);
        Object.defineProperty(window, "confirm", {
            configurable: true,
            value: confirm,
        });

        required(saves[0]).success({ message: "Saved" });

        expect(pendingRemovals).toBe(1);
        expect(confirm).not.toHaveBeenCalled();
        expect(window.localStorage.getItem(key)).toBeNull();
        expect(
            queryElement(window.document, "#bulkCount", HTMLElement).textContent
        ).toBe("0 selected");

        submitObservationForm(window, "bulkWaterForm");

        expect(
            calls.filter((call) => call.method === "saveBulkCareObservation")
        ).toHaveLength(1);
    });
});

describe("garden logger single-save and watering-round recovery for bulk requests", () => {
    afterEach(restoreLoggerMocks);

    it("also releases and reconciles a hanging watering-round save", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { behaviors, calls, window } = createLoggerWindow();
        behaviors.saveBulkCareObservation = () => {};

        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));
        queryElement(
            window.document,
            "#bulkNutrientsUsed",
            HTMLInputElement
        ).checked = false;
        const checkbox = queryElement(
            window.document,
            "#bulkPlantList input[type='checkbox']",
            HTMLInputElement
        );
        checkbox.checked = true;
        checkbox.dispatchEvent(new window.Event("change", { bubbles: true }));
        submitObservationForm(window, "bulkWaterForm");

        expect(
            queryElement(window.document, "#bulkSaveButton", HTMLButtonElement)
                .disabled
        ).toBe(true);

        vi.advanceTimersByTime(20_000);

        expect(
            queryElement(window.document, "#bulkSaveButton", HTMLButtonElement)
                .disabled
        ).toBe(false);
        expect(
            parseStoredRecord(
                window.localStorage.getItem("gardenLoggerBulkPendingV1")
            )
        ).toMatchObject({
            payload: {
                events: ["Water"],
                nutrientsUsed: "No",
                plantIds: ["P01"],
            },
        });
        expect(calls.some((call) => call.method === "getWebSaveStatus")).toBe(
            true
        );

        queryElement(window.document, "#bulkNotes", HTMLTextAreaElement).value =
            "Changed round";
        submitObservationForm(window, "bulkWaterForm");

        expect(
            calls.filter((call) => call.method === "saveBulkCareObservation")
        ).toHaveLength(1);
    });

    it("requires a warned discard before replacing a watering round after a failure callback", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createLoggerWindow();
        behaviors.saveBulkCareObservation = ({ failure }) => {
            failure({ message: "Server rejected the round" });
        };

        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));
        queryElement(
            window.document,
            "#bulkNutrientsUsed",
            HTMLInputElement
        ).checked = false;
        const checkbox = queryElement(
            window.document,
            "#bulkPlantList input[type='checkbox']",
            HTMLInputElement
        );
        checkbox.checked = true;
        checkbox.dispatchEvent(new window.Event("change", { bubbles: true }));
        submitObservationForm(window, "bulkWaterForm");

        const failedPending = parseStoredRecord(
            window.localStorage.getItem("gardenLoggerBulkPendingV1")
        );

        expect(failedPending["replaceable"]).not.toBe(true);

        queryElement(window.document, "#bulkNotes", HTMLTextAreaElement).value =
            "Corrected round";
        submitObservationForm(window, "bulkWaterForm");

        expect(
            calls.filter((call) => call.method === "saveBulkCareObservation")
        ).toHaveLength(1);

        const confirm = vi.fn(() => true);
        Object.defineProperty(window, "confirm", {
            configurable: true,
            value: confirm,
        });
        queryElement(
            window.document,
            "#bulkResetButton",
            HTMLButtonElement
        ).click();
        const nutrients = queryElement(
            window.document,
            "#bulkNutrientsUsed",
            HTMLInputElement
        );

        expect(nutrients.checked).toBe(true);

        nutrients.click();
        checkbox.checked = true;
        checkbox.dispatchEvent(new window.Event("change", { bubbles: true }));
        queryElement(window.document, "#bulkNotes", HTMLTextAreaElement).value =
            "Corrected round";
        submitObservationForm(window, "bulkWaterForm");
        const saveCalls = calls.filter(
            (call) => call.method === "saveBulkCareObservation"
        );

        expect(confirm).toHaveBeenCalledWith(
            expect.stringContaining("A late save could still appear in History")
        );
        expect(saveCalls).toHaveLength(2);
        expect(required(saveCalls[1]).args[0].requestId).not.toBe(
            required(saveCalls[0]).args[0].requestId
        );
    });
});

/** @param {Window} window @param {string} mode @param {boolean} water */
function prepareNutrientRetry(window, mode, water) {
    if (mode === "bulk") {
        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).click();
        queryElement(
            window.document,
            "#bulkPlantList input[type='checkbox']",
            HTMLInputElement
        ).click();
        if (!water) {
            queryElement(
                window.document,
                '#bulkEventChips [data-event="Water"]',
                HTMLButtonElement
            ).click();
            queryElement(
                window.document,
                '#bulkEventChips [data-event="Rotation"]',
                HTMLButtonElement
            ).click();
            changeWorkflowSelect(window, "bulkRotationMode", "degrees");
        }
    } else if (water) {
        queryElement(
            window.document,
            '#eventChips [data-event="Water"]',
            HTMLButtonElement
        ).click();
    } else enterWorkflowValue(window, "weight", "431");
}

describe("garden logger legacy nutrient pending compatibility", () => {
    afterEach(restoreLoggerMocks);

    it.each([
        ["single", "No"],
        ["single", "Yes"],
        ["bulk", "No"],
        ["bulk", "Yes"],
    ])(
        "retries an unchanged legacy %s pending request with inactive nutrient flag %s",
        (mode, nutrientsUsed) => {
            expect.hasAssertions();

            const first = createLoggerWindow();
            first.behaviors.saveWebObservation = () => {};
            first.behaviors.saveBulkCareObservation = () => {};
            const isBulk = mode === "bulk";
            prepareNutrientRetry(first.window, mode, false);
            const formId = isBulk ? "bulkWaterForm" : "entryForm";
            const productId = isBulk
                ? "bulkNutrientProduct"
                : "nutrientProduct";
            const amountId = isBulk ? "bulkNutrientAmount" : "nutrientAmount";
            queryElement(
                first.window.document,
                `#${productId}`,
                HTMLSelectElement
            ).value = "MSU 13-3-15";
            queryElement(
                first.window.document,
                `#${amountId}`,
                HTMLInputElement
            ).value = "0.50 g/gal";
            submitObservationForm(first.window, formId);
            const key = isBulk
                ? "gardenLoggerBulkPendingV1"
                : "gardenLoggerPendingSaveV1";
            const pending = parseStoredRecord(
                first.window.localStorage.getItem(key)
            );
            const payload = jsonRecord(pending["payload"]);
            payload["nutrientsUsed"] = nutrientsUsed;
            pending["replaceable"] = false;
            const recovered = createLoggerWindow({
                storage: { [key]: JSON.stringify(pending) },
            });
            recovered.behaviors.saveWebObservation = () => {};
            recovered.behaviors.saveBulkCareObservation = () => {};
            submitObservationForm(recovered.window, formId);

            expect(lastObservationSave(recovered.calls)).toMatchObject({
                nutrientAmount: "0.50 g/gal",
                nutrientProduct: "MSU 13-3-15",
                nutrientsUsed,
                requestId: pending["requestId"],
            });
            expect(
                parseStoredRecord(recovered.window.localStorage.getItem(key))[
                    "payload"
                ]
            ).toStrictEqual(payload);
        }
    );

    it.each(["single", "bulk"])(
        "does not disguise changed %s Water nutrient opt-in as an unchanged pending retry",
        (mode) => {
            expect.hasAssertions();

            const first = createLoggerWindow();
            first.behaviors.saveWebObservation = () => {};
            first.behaviors.saveBulkCareObservation = () => {};
            const isBulk = mode === "bulk";
            prepareNutrientRetry(first.window, mode, true);
            const formId = isBulk ? "bulkWaterForm" : "entryForm";
            const checkboxId = isBulk ? "bulkNutrientsUsed" : "nutrientsUsed";
            const checkbox = queryElement(
                first.window.document,
                `#${checkboxId}`,
                HTMLInputElement
            );
            checkbox.checked = true;
            checkbox.dispatchEvent(
                new first.window.Event("change", { bubbles: true })
            );
            changeWorkflowSelect(
                first.window,
                isBulk ? "bulkNutrientProduct" : "nutrientProduct",
                "MSU 13-3-15"
            );
            enterWorkflowValue(
                first.window,
                isBulk ? "bulkNutrientDose" : "nutrientDose",
                "0.5"
            );
            changeWorkflowSelect(
                first.window,
                isBulk ? "bulkNutrientUnit" : "nutrientUnit",
                "g per gallon"
            );
            submitObservationForm(first.window, formId);
            const key = isBulk
                ? "gardenLoggerBulkPendingV1"
                : "gardenLoggerPendingSaveV1";
            const stored = required(first.window.localStorage.getItem(key));
            const recovered = createLoggerWindow({
                storage: { [key]: stored },
            });
            queryElement(
                recovered.window.document,
                `#${checkboxId}`,
                HTMLInputElement
            ).click();
            submitObservationForm(recovered.window, formId);

            expect(
                recovered.calls.filter(
                    (call) =>
                        call.method === "saveWebObservation" ||
                        call.method === "saveBulkCareObservation"
                )
            ).toHaveLength(0);
            expect(
                parseStoredRecord(recovered.window.localStorage.getItem(key))[
                    "requestId"
                ]
            ).toBe(parseStoredRecord(stored)["requestId"]);
            expect(
                queryElement(recovered.window.document, "#toast", HTMLElement)
                    .textContent
            ).toContain("may still be saving");
        }
    );
});

describe("garden logger nutrient preferences", () => {
    afterEach(restoreLoggerMocks);

    it("defaults only bulk watering to nutrients and ignores the old session opt-in", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            configureWindow: (candidate) => {
                candidate.sessionStorage.setItem(
                    "gardenLoggerNutrientStateV1",
                    JSON.stringify({
                        nutrientAmount: "0.5 g/gal",
                        nutrientProduct: "MSU 13-3-15",
                        nutrientsUsed: "Yes",
                    })
                );
            },
        });

        expect(
            queryElement(window.document, "#nutrientsUsed", HTMLInputElement)
                .checked
        ).toBe(false);
        expect(
            queryElement(
                window.document,
                "#bulkNutrientsUsed",
                HTMLInputElement
            ).checked
        ).toBe(true);

        queryElement(
            window.document,
            '#eventChips [data-event="Water"]',
            HTMLElement
        ).click();
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();
        const queue = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(required(queue[0]).payload).toMatchObject({
            nutrientsUsed: "No",
        });
    });

    it("saves usual doses by product without reusing the nutrient opt-in or overwriting a dose with one-off edits", () => {
        expect.hasAssertions();

        const service = createNutrientService();
        const { window } = createLoggerWindow({
            nutrientBehaviors: service.behaviors,
        });
        queryElement(window.document, "#keepEvents", HTMLInputElement).checked =
            false;
        queryElement(
            window.document,
            '#eventChips [data-event="Water"]',
            HTMLElement
        ).click();
        queryElement(
            window.document,
            "#nutrientsUsed",
            HTMLInputElement
        ).click();
        changeWorkflowSelect(window, "nutrientProduct", "MSU 13-3-15");
        enterWorkflowValue(window, "nutrientDose", "0.5");
        changeWorkflowSelect(window, "nutrientUnit", "g per gallon");
        queryElement(
            window.document,
            "#saveNutrientDose",
            HTMLButtonElement
        ).click();
        const saved = required(
            window.localStorage.getItem("gardenLoggerNutrientPreferencesV1")
        );

        expect(JSON.parse(saved)).toStrictEqual({
            doses: { "MSU 13-3-15": "0.5 g per gallon" },
            product: "MSU 13-3-15",
            synced: true,
        });

        enterWorkflowValue(window, "nutrientDose", "0.25");
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();
        const queue = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(required(queue[0]).payload).toMatchObject({
            nutrientAmount: "0.25 g per gallon",
            nutrientProduct: "MSU 13-3-15",
            nutrientsUsed: "Yes",
        });
        expect(
            queryElement(window.document, "#nutrientsUsed", HTMLInputElement)
                .checked
        ).toBe(false);
        expect(
            queryElement(
                window.document,
                "#bulkNutrientsUsed",
                HTMLInputElement
            ).checked
        ).toBe(true);
        expect(
            window.localStorage.getItem("gardenLoggerNutrientPreferencesV1")
        ).toBe(saved);

        const reloaded = createLoggerWindow({
            nutrientBehaviors: service.behaviors,
            storage: { gardenLoggerNutrientPreferencesV1: saved },
        }).window;
        for (const prefix of ["", "bulk"]) {
            const id = prefix ? "bulkNutrient" : "nutrient";

            expect(
                queryElement(reloaded.document, `#${id}Dose`, HTMLInputElement)
                    .value
            ).toBe("0.5");
            expect(
                queryElement(
                    reloaded.document,
                    prefix ? "#bulkNutrientsUsed" : "#nutrientsUsed",
                    HTMLInputElement
                ).checked
            ).toBe(prefix === "bulk");
        }
        enterWorkflowValue(reloaded, "nutrientDose", "0.1");
        queryElement(
            reloaded.document,
            "#useNutrientDose",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(reloaded.document, "#nutrientDose", HTMLInputElement)
                .value
        ).toBe("0.5");

        changeWorkflowSelect(
            reloaded,
            "nutrientProduct",
            "SuperThrive Foliage Pro"
        );

        expect(
            queryElement(reloaded.document, "#nutrientDose", HTMLInputElement)
                .value
        ).toBe("");

        changeWorkflowSelect(reloaded, "nutrientProduct", "MSU 13-3-15");

        expect(
            queryElement(reloaded.document, "#nutrientDose", HTMLInputElement)
                .value
        ).toBe("0.5");
    });

    it.each([
        "0",
        "-1",
        "",
    ])("rejects nutrient dose %s while keeping the current entry", (dose) => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        queryElement(
            window.document,
            '#eventChips [data-event="Water"]',
            HTMLElement
        ).click();
        queryElement(
            window.document,
            "#nutrientsUsed",
            HTMLInputElement
        ).click();
        changeWorkflowSelect(window, "nutrientProduct", "MSU 13-3-15");
        enterWorkflowValue(window, "nutrientDose", dose);
        changeWorkflowSelect(window, "nutrientUnit", "g per gallon");
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();

        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBeNull();
        expect(
            queryElement(window.document, "#nutrientsUsed", HTMLInputElement)
                .checked
        ).toBe(true);
        expect(window.document.body.textContent).toContain(
            "Enter a nutrient dose greater than zero"
        );
    });

    it("keeps a recovered custom nutrient description isolated from bulk defaults", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            pendingSave: {
                payload: {
                    events: ["Water"],
                    nutrientAmount: "1/4 tsp in 2 gallons (test batch)",
                    nutrientProduct: "MSU 13-3-15",
                    nutrientsUsed: "Yes",
                    observedAt: "2026-08-15T14:00:00.000Z",
                    plantId: "P01",
                },
                requestId: "nutrient-recovery",
            },
        });

        expect(
            queryElement(window.document, "#nutrientsUsed", HTMLInputElement)
                .checked
        ).toBe(true);
        expect(
            queryElement(
                window.document,
                "#bulkNutrientsUsed",
                HTMLInputElement
            ).checked
        ).toBe(true);
        expect(
            queryElement(
                window.document,
                "#bulkNutrientAmount",
                HTMLInputElement
            ).value
        ).toBe("");
        expect(
            queryElement(window.document, "#nutrientUnit", HTMLSelectElement)
                .value
        ).toBe("custom");
        expect(
            queryElement(window.document, "#nutrientAmount", HTMLInputElement)
                .value
        ).toBe("1/4 tsp in 2 gallons (test batch)");
        expect(
            queryElement(window.document, "#nutrientAmount", HTMLInputElement)
                .hidden
        ).toBe(false);
    });

    it("restores an explicit draft opt-in and legacy dose text only after Resume", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        queryElement(
            window.document,
            '#eventChips [data-event="Water"]',
            HTMLElement
        ).click();
        queryElement(
            window.document,
            "#nutrientsUsed",
            HTMLInputElement
        ).click();
        changeWorkflowSelect(window, "nutrientProduct", "MSU 13-3-15");
        changeWorkflowSelect(window, "nutrientUnit", "custom");
        enterWorkflowValue(window, "nutrientAmount", "0.5 g/gal");
        window.dispatchEvent(new window.Event("pagehide"));
        const key = required(ordinaryDraftKeys(window)[0]);
        const stored = parseStoredRecord(window.localStorage.getItem(key));
        const snapshot = jsonRecord(stored["snapshot"]);
        const values = jsonRecord(snapshot["values"]);
        values["nutrientsUsed"] = "Yes";
        Reflect.deleteProperty(values, "nutrientDose");
        Reflect.deleteProperty(values, "nutrientUnit");
        stored["content"] = JSON.stringify(snapshot);
        const reloaded = createLoggerWindow({
            storage: { [key]: JSON.stringify(stored) },
        }).window;

        expect(
            queryElement(reloaded.document, "#nutrientsUsed", HTMLInputElement)
                .checked
        ).toBe(false);

        queryElement(
            reloaded.document,
            "#entryDraftResume",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(reloaded.document, "#nutrientsUsed", HTMLInputElement)
                .checked
        ).toBe(true);
        expect(
            queryElement(
                reloaded.document,
                "#bulkNutrientsUsed",
                HTMLInputElement
            ).checked
        ).toBe(true);
        expect(
            queryElement(reloaded.document, "#nutrientAmount", HTMLInputElement)
                .value
        ).toBe("0.5 g/gal");
        expect(
            queryElement(reloaded.document, "#nutrientUnit", HTMLSelectElement)
                .value
        ).toBe("custom");
    });

    it("restores an unfinished numeric nutrient dose before units have been chosen", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        queryElement(
            window.document,
            '#eventChips [data-event="Water"]',
            HTMLElement
        ).click();
        queryElement(
            window.document,
            "#nutrientsUsed",
            HTMLInputElement
        ).click();
        changeWorkflowSelect(window, "nutrientProduct", "MSU 13-3-15");
        enterWorkflowValue(window, "nutrientDose", "0.5");
        window.dispatchEvent(new window.Event("pagehide"));
        const reloaded = createLoggerWindow({
            storage: copyLoggerStorage(window),
        }).window;
        queryElement(
            reloaded.document,
            "#entryDraftResume",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(reloaded.document, "#nutrientDose", HTMLInputElement)
                .value
        ).toBe("0.5");
        expect(
            queryElement(reloaded.document, "#nutrientUnit", HTMLSelectElement)
                .value
        ).toBe("");
        expect(
            queryElement(reloaded.document, "#nutrientsUsed", HTMLInputElement)
                .checked
        ).toBe(true);
    });

    it("keeps plain water through refresh and draft recovery, then resets after queueing", () => {
        expect.hasAssertions();

        const service = createNutrientService(initialSharedNutrients);
        const first = createLoggerWindow({
            nutrientBehaviors: service.behaviors,
        });
        prepareNutrientRetry(first.window, "bulk", true);
        const nutrients = queryElement(
            first.window.document,
            "#bulkNutrientsUsed",
            HTMLInputElement
        );
        nutrients.click();
        refreshWorkflow(first.window);

        expect(nutrients.checked).toBe(false);

        first.window.dispatchEvent(new first.window.Event("pagehide"));
        const { window } = createLoggerWindow({
            nutrientBehaviors: service.behaviors,
            storage: copyLoggerStorage(first.window),
        });
        const restored = queryElement(
            window.document,
            "#bulkNutrientsUsed",
            HTMLInputElement
        );

        expect(restored.checked).toBe(true);

        queryElement(
            window.document,
            "#entryDraftResume",
            HTMLButtonElement
        ).click();

        expect(restored.checked).toBe(false);

        queryElement(
            window.document,
            "#bulkQueueButton",
            HTMLButtonElement
        ).click();
        const queue = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(required(queue[0]).payload).toMatchObject({
            events: ["Water"],
            nutrientsUsed: "No",
        });
        expect(restored.checked).toBe(true);
    });

    it("restores the usual dose after a bulk save with a one-off dose", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createLoggerWindow({
            storage: {
                gardenLoggerNutrientPreferencesV1: JSON.stringify({
                    doses: { "MSU 13-3-15": "0.5 g per gallon" },
                    product: "MSU 13-3-15",
                }),
            },
        });
        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).click();
        queryElement(
            window.document,
            "#bulkPlantList input[type='checkbox']",
            HTMLInputElement
        ).click();
        enterWorkflowValue(window, "bulkNutrientDose", "0.25");
        behaviors.saveBulkCareObservation = ({ success }) => {
            success({ message: "Bulk care saved." });
        };
        submitObservationForm(window, "bulkWaterForm");

        expect(lastObservationSave(calls)).toMatchObject({
            nutrientAmount: "0.25 g per gallon",
            nutrientsUsed: "Yes",
        });
        expect(
            queryElement(
                window.document,
                "#bulkNutrientsUsed",
                HTMLInputElement
            ).checked
        ).toBe(true);
        expect(
            queryElement(window.document, "#bulkNutrientDose", HTMLInputElement)
                .value
        ).toBe("0.5");
        expect(
            queryElement(window.document, "#nutrientsUsed", HTMLInputElement)
                .checked
        ).toBe(false);
    });

    it("does not retain untouched saved nutrient preferences as an observation draft", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            storage: {
                gardenLoggerNutrientPreferencesV1: JSON.stringify({
                    doses: { "MSU 13-3-15": "0.5 g per gallon" },
                    product: "MSU 13-3-15",
                }),
            },
        });
        window.dispatchEvent(new window.Event("pagehide"));

        expect(ordinaryDraftKeys(window)).toHaveLength(0);
    });

    it("saves a shared usual dose when browser preference storage is unavailable", () => {
        expect.hasAssertions();

        const service = createNutrientService();
        const { window } = createLoggerWindow({
            nutrientBehaviors: service.behaviors,
            storageUnavailable: true,
        });
        queryElement(
            window.document,
            "#nutrientsUsed",
            HTMLInputElement
        ).click();
        changeWorkflowSelect(window, "nutrientProduct", "MSU 13-3-15");
        enterWorkflowValue(window, "nutrientDose", "0.5");
        changeWorkflowSelect(window, "nutrientUnit", "g per gallon");
        queryElement(
            window.document,
            "#saveNutrientDose",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(window.document, "#nutrientDose", HTMLInputElement)
                .value
        ).toBe("0.5");
        expect(service.snapshot()).toMatchObject({
            doses: { "MSU 13-3-15": "0.5 g per gallon" },
        });

        enterWorkflowValue(window, "nutrientDose", "0.1");
        queryElement(
            window.document,
            "#useNutrientDose",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(window.document, "#nutrientDose", HTMLInputElement)
                .value
        ).toBe("0.5");
    });
});

/** @param {Window} window */
function cachedNutrientPreferences(window) {
    return parseStoredRecord(
        window.localStorage.getItem("gardenLoggerNutrientPreferencesV1")
    );
}

/** @param {Window} window */
function currentNutrientDose(window) {
    return queryElement(window.document, "#nutrientDose", HTMLInputElement)
        .value;
}

/** @param {Window} window @param {string} amount @param {string} [product] */
function enterSharedNutrientDose(window, amount, product = "MSU 13-3-15") {
    const checkbox = queryElement(
        window.document,
        "#nutrientsUsed",
        HTMLInputElement
    );
    checkbox.checked = true;
    checkbox.dispatchEvent(new window.Event("change", { bubbles: true }));
    changeWorkflowSelect(window, "nutrientProduct", product);
    enterWorkflowValue(window, "nutrientDose", amount);
    changeWorkflowSelect(window, "nutrientUnit", "g per gallon");
}

/** @param {Window} window */
function saveSharedNutrientDose(window) {
    queryElement(
        window.document,
        "#saveNutrientDose",
        HTMLButtonElement
    ).click();
}

const initialSharedNutrients = {
    doses: { "MSU 13-3-15": "0.5 g per gallon" },
    product: "MSU 13-3-15",
};

function cardinalBootstrap() {
    return {
        ...workflowBootstrap(),
        actionContextsAvailable: true,
        plants: workflowBootstrap().plants.map((plant, index) => ({
            ...plant,
            rotationFacing: {
                facing: /** @type {"E" | "N"} */ (index === 0 ? "N" : "E"),
                observationId: `fixture-facing-${plant.id}`,
                observedAt: "2026-09-05T12:00:00.000Z",
                potSetup: plant.potSetup,
            },
        })),
    };
}

/** @param {Window} window */
function chooseBulkRotation(window) {
    queryElement(window.document, "#bulkModeTab", HTMLButtonElement).click();
    queryElement(
        window.document,
        '#bulkEventChips [data-event="Water"]',
        HTMLButtonElement
    ).click();
    queryElement(
        window.document,
        '#bulkEventChips [data-event="Rotation"]',
        HTMLButtonElement
    ).click();
    queryElement(
        window.document,
        '#bulkPlantList input[value="P01"]',
        HTMLInputElement
    ).click();
}

/** @param {Window} window @param {string} to */
function chooseRotation(window, to) {
    const event = queryElement(
        window.document,
        '#eventChips [data-event="Rotation"]',
        HTMLButtonElement
    );
    if (event.getAttribute("aria-pressed") !== "true") event.click();
    queryElement(
        window.document,
        `#rotationToFacingCompass-${to || "clear"}`,
        HTMLButtonElement
    ).click();
}

/** @param {Window} window @param {string} action */
function finishNutrientEntry(window, action) {
    if (action === "queue") {
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();
    } else {
        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );
        changeWorkflowSelect(window, "plantSelect", "P02");
    }
}

/** @param {Window} window */
function queueCurrentEntry(window) {
    queryElement(window.document, "#queueButton", HTMLButtonElement).click();
    return required(
        parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).at(-1)
    ).payload;
}

describe("garden logger Repot rotation origins", () => {
    afterEach(restoreLoggerMocks);

    it("clears an automatic origin for same-save Repot and restores it when Repot is deselected", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: cardinalBootstrap(),
        });
        chooseRotation(window, "E");
        const repot = queryElement(
            window.document,
            '#eventChips [data-event="Repot"]',
            HTMLButtonElement
        );
        const from = queryElement(
            window.document,
            "#rotationFromFacing",
            HTMLSelectElement
        );
        repot.click();

        expect(from.value).toBe("");

        repot.click();

        expect(from.value).toBe("N");

        repot.click();
        enterWorkflowValue(window, "potSize", "6 in");

        expect(queueCurrentEntry(window)).toMatchObject({
            events: expect.arrayContaining(["Repot", "Rotation"]),
            rotationDegrees: "",
            rotationFromFacing: "",
            rotationToFacing: "E",
        });
    });

    it("clears a legacy automatic origin when resuming a Repot rotation draft", () => {
        expect.hasAssertions();

        const first = createLoggerWindow({
            bootstrapData: cardinalBootstrap(),
        });
        chooseRotation(first.window, "E");
        queryElement(
            first.window.document,
            '#eventChips [data-event="Repot"]',
            HTMLButtonElement
        ).click();
        enterWorkflowValue(first.window, "potSize", "6 in");
        queryElement(
            first.window.document,
            "#rotationFromFacing",
            HTMLSelectElement
        ).value = "N";
        queryElement(
            first.window.document,
            "#rotationFromObservedAt",
            HTMLInputElement
        ).value = "2026-09-05T12:00:00.000Z";
        first.window.dispatchEvent(new first.window.Event("pagehide"));
        const { window } = createLoggerWindow({
            bootstrapData: cardinalBootstrap(),
            storage: copyLoggerStorage(first.window),
        });
        queryElement(
            window.document,
            "#entryDraftResume",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(
                window.document,
                "#rotationFromFacing",
                HTMLSelectElement
            ).value
        ).toBe("");
        expect(queueCurrentEntry(window)).toMatchObject({
            rotationDegrees: "",
            rotationFromFacing: "",
            rotationToFacing: "E",
        });
    });

    it("preserves a manually confirmed Repot origin and its frozen uncertain retry", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createLoggerWindow({
            bootstrapData: cardinalBootstrap(),
        });
        chooseRotation(window, "E");
        changeWorkflowSelect(window, "rotationFromFacing", "S");
        queryElement(
            window.document,
            '#eventChips [data-event="Repot"]',
            HTMLButtonElement
        ).click();
        enterWorkflowValue(window, "potSize", "6 in");
        behaviors.saveWebObservation = ({ failure }) => {
            failure({ message: "Unconfirmed" });
        };
        const form = queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        );
        form.dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );
        const first = lastObservationSave(calls);
        refreshWorkflow(window);
        form.dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );

        expect(first).toMatchObject({
            rotationDegrees: "270",
            rotationFromFacing: "S",
            rotationToFacing: "E",
        });
        expect(lastObservationSave(calls)).toStrictEqual(first);
    });

    it.each([
        {
            bulk: false,
            expectedFrom: "",
            observedAt: "2026-09-05T13:00:00.000Z",
        },
        {
            bulk: true,
            expectedFrom: "",
            observedAt: "2026-09-05T13:00:00.000Z",
        },
        {
            bulk: false,
            expectedFrom: "N",
            observedAt: "2099-09-05T13:00:00.000Z",
        },
        {
            bulk: false,
            expectedFrom: "N",
            observedAt: "2026-09-04T13:00:00.000Z",
        },
    ])(
        "only withholds an automatic origin for an intervening queued Repot (%j)",
        ({ bulk, expectedFrom, observedAt }) => {
            expect.hasAssertions();

            const queued = queuedWeight();
            Object.assign(queued.payload, {
                events: ["Repot"],
                observedAt,
                potSize: "6 in",
                weight: "",
            });
            const { calls, window } = createLoggerWindow({
                bootstrapData: cardinalBootstrap(),
                storage: {
                    gardenLoggerObservationQueueV1: JSON.stringify([queued]),
                },
            });
            const prepare = bulk ? chooseBulkRotation : chooseRotation;
            prepare(window, "E");
            changeWorkflowSelect(
                window,
                bulk ? "bulkRotationToFacing" : "rotationToFacing",
                "E"
            );

            expect(
                queryElement(
                    window.document,
                    bulk ? "#bulkRotationFrom-P01" : "#rotationFromFacing",
                    HTMLSelectElement
                ).value
            ).toBe(expectedFrom);

            submitObservationForm(window, bulk ? "bulkWaterForm" : "entryForm");
            const expected = {
                rotationDegrees: expectedFrom ? "90" : "",
                rotationFromFacing: expectedFrom,
                rotationToFacing: "E",
            };

            expect(lastObservationSave(calls)).toMatchObject(
                bulk ? { rotationByPlant: { P01: expected } } : expected
            );

            const storedQueue = parseStoredQueue(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            );

            expect(required(storedQueue[0]).payload).toStrictEqual(
                queued.payload
            );
        }
    );
});

describe("garden logger bulk rotation filter", () => {
    afterEach(restoreLoggerMocks);

    /** @param {Window} window */
    function selectBothForRotation(window) {
        chooseBulkRotation(window);
        queryElement(
            window.document,
            '#bulkPlantList input[value="P02"]',
            HTMLInputElement
        ).click();
        return queryElement(
            window.document,
            "#bulkRotationFilter",
            HTMLButtonElement
        );
    }

    /** @param {Window} window */
    function visiblePlants(window) {
        return queryElements(
            window.document,
            "#bulkPlantList [data-bulk-plant-id]:not([hidden])",
            HTMLElement
        ).map((element) => element.dataset["bulkPlantId"]);
    }

    it("requires a target and restores hidden selections and manual origins when switched off", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: cardinalBootstrap(),
        });
        const filter = selectBothForRotation(window);

        expect(filter.textContent).toContain("Hide already facing target");
        expect(filter.getAttribute("aria-pressed")).toBe("false");
        expect(filter.disabled).toBe(true);

        changeWorkflowSelect(window, "bulkRotationFrom-P01", "E");
        changeWorkflowSelect(window, "bulkRotationFrom-P02", "W");
        changeWorkflowSelect(window, "bulkRotationToFacing", "E");

        expect(filter.disabled).toBe(false);
        expect(visiblePlants(window)).toStrictEqual(["P01", "P02"]);

        filter.click();

        expect(filter.getAttribute("aria-pressed")).toBe("true");
        expect(visiblePlants(window)).toStrictEqual(["P02"]);
        expect(
            window.document.querySelector("#bulkRotationFrom-P01")
        ).toBeNull();
        expect(
            queryElement(
                window.document,
                "#bulkRotationFrom-P02",
                HTMLSelectElement
            ).value
        ).toBe("W");
        expect(
            queryElement(window.document, "#bulkCount", HTMLElement).textContent
        ).toBe("1 selected · 1 skipped");

        filter.click();

        expect(visiblePlants(window)).toStrictEqual(["P01", "P02"]);
        expect(
            queryElement(
                window.document,
                "#bulkRotationFrom-P01",
                HTMLSelectElement
            ).value
        ).toBe("E");
        expect(
            queryElement(window.document, "#bulkCount", HTMLElement).textContent
        ).toContain("2 selected");

        changeWorkflowSelect(window, "bulkRotationMode", "degrees");

        expect(filter.hidden).toBe(true);
    });

    it("excludes matching plants from the entire saved round and its rotation endpoints", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-06T12:00:00Z"));
        const data = cardinalBootstrap();
        const plant = required(data.plants[0]);
        plant.actionContexts = {
            Clean: {
                details: { notes: "Removed old leaf" },
                method: "Observed",
                observationId: "fixture-clean",
                observedAt: "2026-09-05T12:00:00Z",
                potSetup: plant.potSetup,
                quality: "Observed",
            },
        };
        const { calls, window } = createLoggerWindow({ bootstrapData: data });
        const filter = selectBothForRotation(window);
        queryElement(
            window.document,
            '#bulkEventChips [data-event="Clean"]',
            HTMLButtonElement
        ).click();
        changeWorkflowSelect(window, "bulkRotationToFacing", "E");
        const panel = queryElement(
            window.document,
            "#bulkRecordedContext",
            HTMLDetailsElement
        );
        panel.open = true;
        panel.dispatchEvent(new window.Event("toggle"));

        expect(panel.hidden).toBe(false);
        expect(panel.textContent).toContain("Yellow tower cactus");

        filter.click();

        expect(panel.textContent).not.toContain("Yellow tower cactus");
        expect(panel.textContent).toContain("Clean · Removed old leaf");
        expect(panel.textContent).toContain("1 d 0 h since last entry");

        submitObservationForm(window, "bulkWaterForm");
        const saved = lastObservationSave(calls);

        expect(saved).toMatchObject({
            events: ["Rotation", "Clean"],
            plantIds: ["P01"],
            rotationByPlant: {
                P01: {
                    rotationDegrees: "90",
                    rotationFromFacing: "N",
                    rotationToFacing: "E",
                },
            },
        });
        expect(saved.rotationByPlant).not.toHaveProperty("P02");
    });

    it("keeps the filter through a draft, blocks empty rounds and selects only visible table pots", () => {
        expect.hasAssertions();

        const data = cardinalBootstrap();
        const first = createLoggerWindow({ bootstrapData: data });
        chooseBulkRotation(first.window);
        changeWorkflowSelect(first.window, "bulkRotationToFacing", "N");
        queryElement(
            first.window.document,
            "#bulkRotationFilter",
            HTMLButtonElement
        ).click();
        first.window.dispatchEvent(new first.window.Event("pagehide"));
        const { window } = createLoggerWindow({
            bootstrapData: data,
            storage: copyLoggerStorage(first.window),
        });
        queryElement(
            window.document,
            "#entryDraftResume",
            HTMLButtonElement
        ).click();
        const button = queryElement(
            window.document,
            "#bulkQueueButton",
            HTMLButtonElement
        );
        const queueKey = "gardenLoggerObservationQueueV1";

        expect(visiblePlants(window)).toStrictEqual(["P02"]);

        button.click();

        expect(window.localStorage.getItem(queueKey)).toBeNull();
        expect(window.document.body.textContent).toContain(
            "All selected pots already face the target"
        );

        queryElement(
            window.document,
            "#bulkTablePickerMode",
            HTMLButtonElement
        ).click();
        queryElement(
            window.document,
            "#bulkSelectVisible",
            HTMLButtonElement
        ).click();

        expect(visiblePlants(window)).toStrictEqual(["P02"]);

        button.click();
        const queued = parseStoredQueue(window.localStorage.getItem(queueKey));

        expect(queued.map((entry) => entry.payload.plantId)).toStrictEqual([
            "P02",
        ]);
        expect(
            queryElement(
                window.document,
                "#bulkRotationFilter",
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("false");
    });

    it("recomputes matches when the target changes before queueing", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: cardinalBootstrap(),
        });
        const filter = selectBothForRotation(window);
        changeWorkflowSelect(window, "bulkRotationToFacing", "E");
        filter.click();

        expect(visiblePlants(window)).toStrictEqual(["P01"]);

        changeWorkflowSelect(window, "bulkRotationToFacing", "N");

        expect(visiblePlants(window)).toStrictEqual(["P02"]);

        queryElement(
            window.document,
            "#bulkQueueButton",
            HTMLButtonElement
        ).click();
        const queued = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(queued).toHaveLength(1);
        expect(required(queued[0]).payload).toMatchObject({
            plantId: "P02",
            rotationDegrees: "270",
            rotationFromFacing: "E",
            rotationToFacing: "N",
        });
    });

    it("keeps unknown and queued facings visible even when the last recorded facing matches", () => {
        expect.hasAssertions();

        const data = cardinalBootstrap();
        Reflect.deleteProperty(required(data.plants[1]), "rotationFacing");
        const { window } = createLoggerWindow({ bootstrapData: data });
        chooseRotation(window, "W");
        queueCurrentEntry(window);
        const filter = selectBothForRotation(window);
        changeWorkflowSelect(window, "bulkRotationToFacing", "N");
        filter.click();

        expect(filter.getAttribute("aria-pressed")).toBe("true");
        expect(visiblePlants(window)).toStrictEqual(["P01", "P02"]);
    });

    it("keeps cached offline facings visible", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            online: false,
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap: cardinalBootstrap(),
                    savedAt: Date.now(),
                }),
            },
        });
        const filter = selectBothForRotation(window);
        changeWorkflowSelect(window, "bulkRotationToFacing", "N");
        filter.click();

        expect(filter.getAttribute("aria-pressed")).toBe("true");
        expect(visiblePlants(window)).toStrictEqual(["P01", "P02"]);
    });

    it("shows a previously hidden plant when the entry moves before its recorded facing", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: cardinalBootstrap(),
        });
        const filter = selectBothForRotation(window);
        changeWorkflowSelect(window, "bulkRotationToFacing", "N");
        filter.click();

        expect(visiblePlants(window)).toStrictEqual(["P02"]);

        enterWorkflowValue(window, "bulkObservedAt", "2026-09-04T12:00");

        expect(visiblePlants(window)).toStrictEqual(["P01", "P02"]);
        expect(
            queryElement(
                window.document,
                "#bulkRotationFrom-P01",
                HTMLSelectElement
            ).value
        ).toBe("");
    });
});

describe("garden logger cardinal rotation and action context", () => {
    afterEach(restoreLoggerMocks);

    it("measures elapsed time from the entry time and labels newer records when backdated", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-06T12:00:00Z"));
        const data = cardinalBootstrap();
        const plant = required(data.plants[0]);
        Object.assign(plant.rotationFacing, { degrees: 90, fromFacing: "W" });
        plant.actionContexts = {
            Inspect: {
                details: { condition: "Firm leaves" },
                method: "Observed",
                observationId: "fixture-inspect",
                observedAt: plant.rotationFacing.observedAt,
                potSetup: plant.potSetup,
                quality: "Observed",
            },
        };
        const { window } = createLoggerWindow({ bootstrapData: data });
        chooseRotation(window, "E");
        queryElement(
            window.document,
            '#eventChips [data-event="Inspect"]',
            HTMLButtonElement
        ).click();
        const rotation = queryElement(
            window.document,
            "#rotationFacingContext",
            HTMLElement
        );
        const inspect = queryElement(
            window.document,
            "#inspectSectionContext",
            HTMLElement
        );

        expect(rotation.textContent).toContain("1 d 0 h since last rotation");
        expect(rotation.textContent).toContain("W → N · 90° clockwise");
        expect(inspect.textContent).toContain("1 d 0 h since last entry");

        enterWorkflowValue(window, "observedAt", "2026-09-04T12:00");

        expect(rotation.textContent).toMatch(
            /Entry is .+ before last rotation/v
        );
        expect(inspect.textContent).toMatch(/Entry is .+ before last entry/v);
        expect(
            queryElement(
                window.document,
                "#rotationFromFacing",
                HTMLSelectElement
            ).value
        ).toBe("");

        queryElement(
            window.document,
            "#observedAtNow",
            HTMLButtonElement
        ).click();

        expect(rotation.textContent).toContain("1 d 0 h since last rotation");
        expect(inspect.textContent).toContain("1 d 0 h since last entry");
    });

    it("distinguishes a same-facing confirmation from the last actual turn", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-07T12:00:00Z"));
        const data = cardinalBootstrap();
        Object.assign(required(data.plants[0]).rotationFacing, {
            degrees: 0,
            fromFacing: "N",
            lastTurn: {
                degrees: 90,
                facing: "N",
                fromFacing: "W",
                observedAt: "2026-09-04T12:00:00Z",
            },
        });
        const { window } = createLoggerWindow({ bootstrapData: data });
        chooseRotation(window, "S");
        const rotation = queryElement(
            window.document,
            "#rotationFacingContext",
            HTMLElement
        );

        expect(rotation.textContent).toContain("2 d 0 h since last entry");
        expect(rotation.textContent).toContain(
            "Last turn: W → N · 90° clockwise"
        );
        expect(rotation.textContent).toContain("3 d 0 h since last rotation");
    });

    it("keeps a long prior condition expandable without filling a new inspection", () => {
        expect.hasAssertions();

        const data = cardinalBootstrap();
        const condition = "Recorded lower-leaf marks. ".repeat(30);
        Object.assign(required(data.plants[0]), {
            actionContexts: {
                Inspect: {
                    details: { condition },
                    observedAt: "2026-09-05T12:00:00Z",
                    potSetup: 1,
                },
            },
        });
        const { window } = createLoggerWindow({ bootstrapData: data });
        queryElement(
            window.document,
            '#eventChips [data-event="Inspect"]',
            HTMLButtonElement
        ).click();
        const context = queryElement(
            window.document,
            "#inspectSectionContext details",
            HTMLDetailsElement
        );

        expect(context.open).toBe(false);
        expect(context.querySelector("p")?.textContent).toContain(condition);
        expect(
            queryElement(window.document, "#condition", HTMLInputElement).value
        ).toBe("");
    });

    it("requires a confirmed starting choice after an unsent rotation while keeping the queued payload", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: cardinalBootstrap(),
        });
        chooseRotation(window, "W");
        const first = queueCurrentEntry(window);

        expect(
            queryElement(
                window.document,
                "#rotationFromFacing",
                HTMLSelectElement
            ).value
        ).toBe("");
        expect(
            queryElement(window.document, "#rotationFacingContext", HTMLElement)
                .textContent
        ).toContain("Last recorded facing: North");
        expect(
            queryElement(window.document, "#rotationFacingContext", HTMLElement)
                .textContent
        ).toContain("queued rotation is not yet in History");

        changeWorkflowSelect(window, "rotationFromFacing", "W");
        chooseRotation(window, "E");

        expect(queueCurrentEntry(window)).toMatchObject({
            rotationDegrees: "180",
            rotationFromFacing: "W",
            rotationToFacing: "E",
        });

        const queued = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(required(queued[0]).payload).toStrictEqual(first);
    });

    it.each([
        [
            "N",
            "N",
            0,
        ],
        [
            "",
            "W",
            "",
        ],
    ])(
        "derives corrected rotation %s to %s without rejecting zero or an unknown amount",
        (from, to, degrees) => {
            expect.hasAssertions();

            const { calls, context, window } =
                createCorrectionLogger("Rotation");
            context.fields.push(
                correctionField("rotationFromFacing", "select", "", [
                    "N",
                    "E",
                    "S",
                    "W",
                ]),
                correctionField("rotationToFacing", "select", "", [
                    "N",
                    "E",
                    "S",
                    "W",
                ])
            );
            Object.assign(context.original.values, {
                rotationDegrees: 90,
                rotationFromFacing: "N",
                rotationToFacing: "E",
            });
            openFirstCorrection(window);
            editCorrection(window, "rotationFromFacing", from);
            editCorrection(window, "rotationToFacing", to);
            editCorrection(window, "reason", "Correct the observed facing");
            submitCorrectionReview(window);

            expect(
                queryElement(
                    window.document,
                    "#correctionField-rotationDegrees",
                    HTMLInputElement
                ).readOnly
            ).toBe(true);
            expect(
                required(
                    calls.find(
                        (call) =>
                            call.method === "previewWebObservationCorrection"
                    )
                ).args[0]
            ).toMatchObject({
                changes: { rotationDegrees: degrees, rotationToFacing: to },
            });
        }
    );

    it("restores an older numeric pending request without adding cardinal endpoints", () => {
        expect.hasAssertions();

        const original = createLoggerWindow();
        changeWorkflowSelect(original.window, "rotationMode", "degrees");
        queryElement(
            original.window.document,
            '#eventChips [data-event="Rotation"]',
            HTMLButtonElement
        ).click();
        enterWorkflowValue(original.window, "rotationDegrees", "45");
        const payload = queueCurrentEntry(original.window);
        const { calls, window } = createLoggerWindow({
            bootstrapData: cardinalBootstrap(),
            pendingSave: { payload, requestId: "legacy-rotation-retry" },
        });
        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );
        const submitted = required(
            calls.find((call) => call.method === "saveWebObservation")
        ).args[0];

        expect(
            queryElement(window.document, "#rotationMode", HTMLSelectElement)
                .value
        ).toBe("degrees");
        expect(submitted).toMatchObject({
            requestId: "legacy-rotation-retry",
            rotationDegrees: "45",
        });
        expect(submitted).not.toHaveProperty("rotationToFacing");
    });

    it("withholds a cached facing suggestion until a fresh bootstrap confirms it", () => {
        expect.hasAssertions();

        const data = cardinalBootstrap();
        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">
         *     | undefined}
         */
        let held;
        const { window } = createLoggerWindow({
            bootstrapBehavior: (handlers) => {
                held = handlers;
            },
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap: data,
                    savedAt: Date.now(),
                }),
            },
        });

        expect(
            queryElement(
                window.document,
                "#rotationFromFacing",
                HTMLSelectElement
            ).value
        ).toBe("");
        expect(
            queryElement(window.document, "#rotationFacingContext", HTMLElement)
                .textContent
        ).toContain("Refreshing");

        required(held).success(data);

        expect(
            queryElement(
                window.document,
                "#rotationFromFacing",
                HTMLSelectElement
            ).value
        ).toBe("N");
    });

    it.each([
        [
            "N",
            0,
            "Same facing",
        ],
        [
            "E",
            90,
            "90° clockwise",
        ],
        [
            "S",
            180,
            "180° clockwise",
        ],
        [
            "W",
            270,
            "90° counterclockwise",
        ],
    ])(
        "records N to %s as %s clockwise-equivalent degrees",
        (to, degrees, label) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow({
                bootstrapData: cardinalBootstrap(),
            });
            chooseRotation(window, to);

            expect(
                queryElement(
                    window.document,
                    "#rotationFromFacing",
                    HTMLSelectElement
                ).value
            ).toBe("N");
            expect(
                queryElement(window.document, "#rotationPreview", HTMLElement)
                    .textContent
            ).toContain(label);
            expect(queueCurrentEntry(window)).toMatchObject({
                rotationDegrees: String(degrees),
                rotationFromFacing: "N",
                rotationToFacing: to,
            });
        }
    );

    it("records an unknown starting facing without inventing a degree amount", () => {
        expect.hasAssertions();

        const data = cardinalBootstrap();
        Reflect.deleteProperty(required(data.plants[0]), "rotationFacing");
        const { window } = createLoggerWindow({ bootstrapData: data });
        chooseRotation(window, "S");

        expect(
            queryElement(window.document, "#rotationPreview", HTMLElement)
                .textContent
        ).toContain("no turn amount is inferred");
        expect(queueCurrentEntry(window)).toMatchObject({
            rotationDegrees: "",
            rotationFromFacing: "",
            rotationToFacing: "S",
        });
    });

    it("requires an explicit destination and clears plant-specific endpoints on selection", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: cardinalBootstrap(),
        });
        chooseRotation(window, "W");
        changeWorkflowSelect(window, "plantSelect", "P02");
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(window.document, "#keepEvents", HTMLInputElement)
                .checked
        ).toBe(true);
        expect(
            queryElement(
                window.document,
                "#rotationFromFacing",
                HTMLSelectElement
            ).value
        ).toBe("E");
        expect(
            queryElement(
                window.document,
                "#rotationToFacing",
                HTMLSelectElement
            ).value
        ).toBe("");
        expect(
            parseStoredQueue(
                window.localStorage.getItem("gardenLoggerObservationQueueV1") ??
                    "[]"
            )
        ).toHaveLength(0);
        expect(
            queryElement(window.document, "#entryValidation", HTMLElement)
                .textContent
        ).toContain("new facing");
    });

    it("does not use a newer recorded facing for a backdated entry", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: cardinalBootstrap(),
        });
        chooseRotation(window, "W");
        enterWorkflowValue(window, "observedAt", "2026-09-04T12:00");

        expect(
            queryElement(
                window.document,
                "#rotationFromFacing",
                HTMLSelectElement
            ).value
        ).toBe("");
        expect(
            queryElement(window.document, "#rotationFacingContext", HTMLElement)
                .textContent
        ).toContain("later than this entry");

        changeWorkflowSelect(window, "rotationFromFacing", "S");

        expect(queueCurrentEntry(window)).toMatchObject({
            rotationDegrees: "90",
            rotationFromFacing: "S",
            rotationToFacing: "W",
        });
    });

    it("keeps exact facing endpoints through an uncertain save, refresh, and retry", () => {
        expect.hasAssertions();

        const data = cardinalBootstrap();
        const { behaviors, calls, window } = createLoggerWindow({
            bootstrapData: data,
        });
        behaviors.saveWebObservation = ({ failure }) => {
            failure({ message: "Unconfirmed" });
        };
        chooseRotation(window, "W");
        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );
        const first = required(
            calls.find((call) => call.method === "saveWebObservation")
        ).args[0];
        required(data.plants[0]).rotationFacing.facing = "E";
        refreshWorkflow(window);
        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );

        expect(
            calls.filter((call) => call.method === "saveWebObservation")
        ).toHaveLength(2);

        const retried = required(
            calls.findLast((call) => call.method === "saveWebObservation")
        ).args[0];

        expect(JSON.stringify(retried)).toBe(JSON.stringify(first));
        expect(first).toMatchObject({
            rotationDegrees: "270",
            rotationFromFacing: "N",
            rotationToFacing: "W",
        });
    });

    it("resumes a facing draft without substituting newer recorded direction", () => {
        expect.hasAssertions();

        const data = cardinalBootstrap();
        const first = createLoggerWindow({ bootstrapData: data });
        chooseRotation(first.window, "W");
        first.window.dispatchEvent(new first.window.Event("pagehide"));
        required(data.plants[0]).rotationFacing.facing = "E";
        const { window } = createLoggerWindow({
            bootstrapData: data,
            storage: copyLoggerStorage(first.window),
        });
        queryElement(
            window.document,
            "#entryDraftResume",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(
                window.document,
                "#rotationFromFacingCompass-N",
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("true");
        expect(
            queryElement(
                window.document,
                "#rotationToFacingCompass-W",
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("true");

        expect(queueCurrentEntry(window)).toMatchObject({
            rotationDegrees: "270",
            rotationFromFacing: "N",
            rotationToFacing: "W",
        });
    });

    it.each([
        { resume: false, target: "" },
        { resume: false, target: "E" },
        { resume: true, target: "" },
        { resume: true, target: "E" },
    ])(
        "clears a bulk automatic origin after setup drift (%j)",
        ({ resume, target }) => {
            expect.hasAssertions();

            const data = cardinalBootstrap();
            const first = createLoggerWindow({ bootstrapData: data });
            chooseBulkRotation(first.window);
            changeWorkflowSelect(first.window, "bulkRotationToFacing", target);

            expect(
                queryElement(
                    first.window.document,
                    "#bulkRotationFrom-P01",
                    HTMLSelectElement
                ).value
            ).toBe("N");

            first.window.dispatchEvent(new first.window.Event("pagehide"));
            Object.assign(required(data.plants[0]), {
                potSetup: 3,
                rotationFacing: null,
            });
            const current = resume
                ? createLoggerWindow({
                      bootstrapData: data,
                      storage: copyLoggerStorage(first.window),
                  })
                : first;
            queryElement(
                current.window.document,
                resume ? "#entryDraftResume" : "#refreshDataButton",
                HTMLButtonElement
            ).click();

            expect(
                queryElement(
                    current.window.document,
                    "#bulkRotationFrom-P01",
                    HTMLSelectElement
                ).value
            ).toBe("");
            expect(
                JSON.parse(
                    queryElement(
                        current.window.document,
                        "#bulkRotationState",
                        HTMLInputElement
                    ).value
                )
            ).toMatchObject({
                P01: {
                    observedAt: "",
                    potSetup: 3,
                    rotationFromFacing: "",
                    source: "auto",
                },
            });

            changeWorkflowSelect(current.window, "bulkRotationToFacing", "E");
            submitObservationForm(current.window, "bulkWaterForm");

            expect(lastObservationSave(current.calls)).toMatchObject({
                rotationByPlant: {
                    P01: {
                        rotationDegrees: "",
                        rotationFromFacing: "",
                        rotationToFacing: "E",
                    },
                },
            });
        }
    );

    it("preserves an explicit bulk starting facing after setup drift", () => {
        expect.hasAssertions();

        const data = cardinalBootstrap();
        const { calls, window } = createLoggerWindow({ bootstrapData: data });
        chooseBulkRotation(window);
        changeWorkflowSelect(window, "bulkRotationFrom-P01", "S");
        Object.assign(required(data.plants[0]), {
            potSetup: 3,
            rotationFacing: null,
        });
        refreshWorkflow(window);
        changeWorkflowSelect(window, "bulkRotationToFacing", "E");
        submitObservationForm(window, "bulkWaterForm");

        expect(lastObservationSave(calls)).toMatchObject({
            rotationByPlant: {
                P01: {
                    rotationDegrees: "270",
                    rotationFromFacing: "S",
                    rotationToFacing: "E",
                },
            },
        });
    });

    it("uses independent bulk starting facings and preserves them on a retry", () => {
        expect.hasAssertions();

        const data = cardinalBootstrap();
        const { behaviors, calls, window } = createLoggerWindow({
            bootstrapData: data,
        });
        behaviors.saveBulkCareObservation = ({ failure }) => {
            failure({ message: "Unconfirmed" });
        };
        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).click();
        queryElement(
            window.document,
            '#bulkEventChips [data-event="Water"]',
            HTMLButtonElement
        ).click();
        queryElement(
            window.document,
            '#bulkEventChips [data-event="Rotation"]',
            HTMLButtonElement
        ).click();
        for (const input of queryElements(
            window.document,
            "#bulkPlantList input[type='checkbox']",
            HTMLInputElement
        ).slice(0, 2))
            input.click();
        changeWorkflowSelect(window, "bulkRotationToFacing", "W");
        submitObservationForm(window, "bulkWaterForm");
        const first = required(
            calls.find((call) => call.method === "saveBulkCareObservation")
        ).args[0];
        Object.assign(required(data.plants[0]), {
            potSetup: 3,
            rotationFacing: null,
        });
        refreshWorkflow(window);
        submitObservationForm(window, "bulkWaterForm");

        expect(first).toMatchObject({
            rotationByPlant: {
                P01: {
                    rotationDegrees: "270",
                    rotationFromFacing: "N",
                    rotationToFacing: "W",
                },
                P02: {
                    rotationDegrees: "180",
                    rotationFromFacing: "E",
                    rotationToFacing: "W",
                },
            },
        });

        const retried = required(
            calls.findLast((call) => call.method === "saveBulkCareObservation")
        ).args[0];

        expect(JSON.stringify(retried)).toBe(JSON.stringify(first));
    });

    it("shows dated sensor context without copying an old reading into the new payload", () => {
        expect.hasAssertions();

        const data = cardinalBootstrap();
        Object.assign(required(data.plants[0]), {
            latestRelativeHumidity: 68,
            latestRelativeHumidityAt: "2026-09-04T12:00:00Z",
        });
        const { window } = createLoggerWindow({ bootstrapData: data });
        queryElement(
            window.document,
            '#eventChips [data-event="Humidity"]',
            HTMLButtonElement
        ).click();

        expect(
            queryElement(
                window.document,
                "#humiditySectionContext",
                HTMLElement
            ).textContent
        ).toContain("68 % RH");
        expect(
            queryElement(
                window.document,
                "#humiditySectionContext",
                HTMLElement
            ).textContent
        ).toContain("2026");
        expect(
            queryElement(window.document, "#relativeHumidity", HTMLInputElement)
                .value
        ).toBe("");

        enterWorkflowValue(window, "relativeHumidity", "70");

        expect(
            queryElement(
                window.document,
                "#humiditySectionContext",
                HTMLElement
            ).textContent
        ).toContain("+2 percentage points vs latest");

        enterWorkflowValue(window, "relativeHumidity", "45");

        expect(queueCurrentEntry(window)).toMatchObject({
            relativeHumidity: "45",
        });
    });
});

describe("garden logger kept nutrient selections", () => {
    afterEach(restoreLoggerMocks);

    it.each([
        ["queue", true],
        ["save", true],
        ["queue", false],
        ["save", false],
    ])(
        "honors Keep selected after %s with keep=%s and the next plant",
        (action, keep) => {
            expect.hasAssertions();

            const { behaviors, window } = createLoggerWindow();
            behaviors.saveWebObservation = ({ success }) => {
                success({ message: "Saved" });
            };
            queryElement(
                window.document,
                "#keepEvents",
                HTMLInputElement
            ).checked = keep;
            queryElement(
                window.document,
                "#advanceAfterQueue",
                HTMLInputElement
            ).checked = true;
            queryElement(
                window.document,
                '#eventChips [data-event="Water"]',
                HTMLButtonElement
            ).click();
            enterSharedNutrientDose(window, "0.25");
            changeWorkflowSelect(window, "nutrientUnit", "custom");
            enterWorkflowValue(
                window,
                "nutrientAmount",
                "1/4 tsp in 2 gallons (one-off)"
            );
            finishNutrientEntry(window, action);

            expect(
                queryElement(window.document, "#plantSelect", HTMLSelectElement)
                    .value
            ).toBe("P02");
            expect(
                queryElement(
                    window.document,
                    "#nutrientsUsed",
                    HTMLInputElement
                ).checked
            ).toBe(keep);
            expect(
                queryElement(
                    window.document,
                    "#nutrientAmount",
                    HTMLInputElement
                ).value
            ).toBe(keep ? "1/4 tsp in 2 gallons (one-off)" : "");
            expect(
                queryElement(
                    window.document,
                    "#nutrientProduct",
                    HTMLSelectElement
                ).value
            ).toBe("MSU 13-3-15");

            changeWorkflowSelect(window, "plantSelect", "P01");

            expect(
                queryElement(
                    window.document,
                    "#nutrientsUsed",
                    HTMLInputElement
                ).checked
            ).toBe(keep);
            expect(
                queryElement(
                    window.document,
                    "#nutrientAmount",
                    HTMLInputElement
                ).value
            ).toBe(keep ? "1/4 tsp in 2 gallons (one-off)" : "");
            expect(
                queryElement(
                    window.document,
                    "#bulkNutrientsUsed",
                    HTMLInputElement
                ).checked
            ).toBe(true);
        }
    );

    it("clears explicit nutrient opt-in and one-off dose even with Keep selected checked", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        enterSharedNutrientDose(window, "0.25");
        queryElement(
            window.document,
            "#clearButton",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(window.document, "#keepEvents", HTMLInputElement)
                .checked
        ).toBe(true);
        expect(
            queryElement(window.document, "#nutrientsUsed", HTMLInputElement)
                .checked
        ).toBe(false);
        expect(currentNutrientDose(window)).toBe("");
    });

    it("preserves kept nutrients when delayed shared preferences arrive after queueing", () => {
        expect.hasAssertions();

        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"syncWebNutrientPreferences">
         *     | undefined}
         */
        let held;
        const { window } = createLoggerWindow({
            nutrientBehaviors: {
                syncWebNutrientPreferences: (handlers) => {
                    held = handlers;
                },
            },
        });
        queryElement(
            window.document,
            '#eventChips [data-event="Water"]',
            HTMLButtonElement
        ).click();
        enterSharedNutrientDose(window, "0.25");
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();
        required(held).success(initialSharedNutrients);

        expect(currentNutrientDose(window)).toBe("0.25");
        expect(
            queryElement(window.document, "#nutrientsUsed", HTMLInputElement)
                .checked
        ).toBe(true);
        expect(cachedNutrientPreferences(window)).toMatchObject({
            doses: initialSharedNutrients.doses,
        });
    });
});

describe("garden logger shared nutrient synchronization", () => {
    afterEach(restoreLoggerMocks);

    it("imports browser-only doses once without replacing a product already saved on another device", () => {
        expect.hasAssertions();

        const service = createNutrientService(initialSharedNutrients);
        const legacy = {
            doses: {
                "MSU 13-3-15": "0.25 g per gallon",
                "SuperThrive Foliage Pro": "1 mL per L",
            },
            product: "MSU 13-3-15",
        };
        const { calls, window } = createLoggerWindow({
            nutrientBehaviors: service.behaviors,
            storage: {
                gardenLoggerNutrientPreferencesV1: JSON.stringify(legacy),
            },
        });

        expect(service.snapshot().doses).toStrictEqual({
            "MSU 13-3-15": "0.5 g per gallon",
            "SuperThrive Foliage Pro": "1 mL per L",
        });

        const migrationCall = required(
            calls.find((call) => call.method === "syncWebNutrientPreferences")
        );

        expect(
            parseStoredJson(JSON.stringify(migrationCall.args))
        ).toStrictEqual([legacy]);
        expect(cachedNutrientPreferences(window)).toMatchObject({
            synced: true,
        });

        refreshWorkflow(window);

        expect(
            required(
                calls.findLast(
                    (call) => call.method === "syncWebNutrientPreferences"
                )
            ).args
        ).toStrictEqual([null]);
        expect(currentNutrientDose(window)).toBe("0.5");
    });

    it("loads a saved dose on a different browser with only bulk nutrients checked", () => {
        expect.hasAssertions();

        const service = createNutrientService();
        const phone = createLoggerWindow({
            nutrientBehaviors: service.behaviors,
        });
        enterSharedNutrientDose(phone.window, "0.5");
        saveSharedNutrientDose(phone.window);
        const computer = createLoggerWindow({
            nutrientBehaviors: service.behaviors,
        });

        expect(currentNutrientDose(computer.window)).toBe("0.5");
        expect(
            queryElement(
                computer.window.document,
                "#nutrientsUsed",
                HTMLInputElement
            ).checked
        ).toBe(false);
        expect(
            queryElement(
                computer.window.document,
                "#bulkNutrientsUsed",
                HTMLInputElement
            ).checked
        ).toBe(true);
        expect(
            queryElement(
                computer.window.document,
                "#bulkNutrientDose",
                HTMLInputElement
            ).value
        ).toBe("0.5");
        expect(cachedNutrientPreferences(computer.window)).toMatchObject({
            ...initialSharedNutrients,
            synced: true,
        });
    });

    it("refreshes on focus without replacing an edited dose or silently advancing its overwrite baseline", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const service = createNutrientService(initialSharedNutrients);
        const phone = createLoggerWindow({
            nutrientBehaviors: service.behaviors,
        });
        const computer = createLoggerWindow({
            nutrientBehaviors: service.behaviors,
        });
        enterSharedNutrientDose(computer.window, "0.25");
        enterSharedNutrientDose(phone.window, "0.75");
        saveSharedNutrientDose(phone.window);
        vi.advanceTimersByTime(5001);
        computer.window.dispatchEvent(new computer.window.Event("focus"));

        expect(cachedNutrientPreferences(computer.window)).toMatchObject({
            doses: { "MSU 13-3-15": "0.75 g per gallon" },
        });
        expect(currentNutrientDose(computer.window)).toBe("0.25");
        expect(
            queryElement(
                computer.window.document,
                "#nutrientsUsed",
                HTMLInputElement
            ).checked
        ).toBe(true);

        saveSharedNutrientDose(computer.window);

        expect(service.snapshot().doses["MSU 13-3-15"]).toBe(
            "0.75 g per gallon"
        );
        expect(
            queryElement(computer.window.document, "#toast", HTMLElement)
                .textContent
        ).toContain("changed on another device");

        saveSharedNutrientDose(computer.window);

        expect(service.snapshot().doses["MSU 13-3-15"]).toBe(
            "0.25 g per gallon"
        );
    });

    it("merges independent product saves from two browsers", () => {
        expect.hasAssertions();

        const service = createNutrientService();
        const phone = createLoggerWindow({
            nutrientBehaviors: service.behaviors,
        });
        const computer = createLoggerWindow({
            nutrientBehaviors: service.behaviors,
        });
        enterSharedNutrientDose(phone.window, "0.5");
        enterSharedNutrientDose(
            computer.window,
            "1",
            "SuperThrive Foliage Pro"
        );
        saveSharedNutrientDose(phone.window);
        saveSharedNutrientDose(computer.window);

        expect(service.snapshot().doses).toStrictEqual({
            "MSU 13-3-15": "0.5 g per gallon",
            "SuperThrive Foliage Pro": "1 g per gallon",
        });

        refreshWorkflow(phone.window);

        expect(cachedNutrientPreferences(phone.window)).toMatchObject({
            doses: service.snapshot().doses,
        });
        expect(currentNutrientDose(phone.window)).toBe("0.5");
    });

    it("preserves an explicitly resumed nutrient draft when a delayed initial sync completes", () => {
        expect.hasAssertions();

        const first = createLoggerWindow();
        enterSharedNutrientDose(first.window, "0.25");
        first.window.dispatchEvent(new first.window.Event("pagehide"));
        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"syncWebNutrientPreferences">
         *     | undefined}
         */
        let held;
        const { window } = createLoggerWindow({
            nutrientBehaviors: {
                syncWebNutrientPreferences: (handlers) => {
                    held = handlers;
                },
            },
            storage: copyLoggerStorage(first.window),
        });
        queryElement(
            window.document,
            "#entryDraftResume",
            HTMLButtonElement
        ).click();
        required(held).success(initialSharedNutrients);

        expect(currentNutrientDose(window)).toBe("0.25");
        expect(
            queryElement(window.document, "#nutrientsUsed", HTMLInputElement)
                .checked
        ).toBe(true);
        expect(cachedNutrientPreferences(window)).toMatchObject({
            doses: initialSharedNutrients.doses,
        });
    });

    it("preserves pending-save dose text and opt-in when initial shared preferences arrive", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            nutrientBehaviors: createNutrientService(initialSharedNutrients)
                .behaviors,
            pendingSave: {
                payload: {
                    events: ["Water"],
                    nutrientAmount: "1/4 tsp in 2 gallons",
                    nutrientProduct: "MSU 13-3-15",
                    nutrientsUsed: "Yes",
                    observedAt: "2026-08-15T14:00:00.000Z",
                    plantId: "P01",
                },
                requestId: "shared-dose-pending",
            },
        });

        expect(
            queryElement(window.document, "#nutrientAmount", HTMLInputElement)
                .value
        ).toBe("1/4 tsp in 2 gallons");
        expect(
            queryElement(window.document, "#nutrientsUsed", HTMLInputElement)
                .checked
        ).toBe(true);
        expect(
            parseStoredRecord(
                window.localStorage.getItem("gardenLoggerPendingSaveV1")
            )["requestId"]
        ).toBe("shared-dose-pending");
    });
});

describe("garden logger nutrient synchronization failures", () => {
    afterEach(restoreLoggerMocks);

    it("uses an offline cached dose but does not claim an offline shared save succeeded", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow({
            online: false,
            storage: {
                gardenLoggerNutrientPreferencesV1: JSON.stringify({
                    ...initialSharedNutrients,
                    synced: true,
                }),
            },
        });

        expect(currentNutrientDose(window)).toBe("0.5");

        enterSharedNutrientDose(window, "0.25");
        saveSharedNutrientDose(window);

        expect(
            calls.filter((call) => call.method === "saveWebNutrientDose")
        ).toHaveLength(0);
        expect(currentNutrientDose(window)).toBe("0.25");
        expect(
            queryElement(window.document, "#toast", HTMLElement).textContent
        ).toContain("Connect and use Refresh");
    });

    it("refreshes saved doses when the browser returns online", () => {
        expect.hasAssertions();

        const service = createNutrientService(initialSharedNutrients);
        const { calls, window } = createLoggerWindow({
            nutrientBehaviors: service.behaviors,
            online: false,
        });

        expect(
            calls.filter((call) => call.method === "syncWebNutrientPreferences")
        ).toHaveLength(0);

        Object.defineProperty(window.navigator, "onLine", {
            configurable: true,
            value: true,
        });
        window.dispatchEvent(new window.Event("online"));

        expect(
            calls.filter((call) => call.method === "syncWebNutrientPreferences")
        ).toHaveLength(1);
        expect(cachedNutrientPreferences(window)).toMatchObject({
            ...initialSharedNutrients,
            synced: true,
        });
    });

    it("isolates missing older preference APIs without breaking observation entry", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({ nutrientApiAvailable: false });

        expect(
            queryElement(window.document, "#entryForm", HTMLFormElement).hidden
        ).toBe(false);

        enterSharedNutrientDose(window, "0.5");
        saveSharedNutrientDose(window);

        expect(currentNutrientDose(window)).toBe("0.5");
        expect(
            queryElement(window.document, "#toast", HTMLElement).textContent
        ).toContain("Connect and use Refresh");
        expect(
            queryElement(window.document, "#nutrientDoseHint", HTMLElement)
                .textContent
        ).toContain("Sync unavailable");
    });

    it("retains an entry after a failed shared save and requires refresh before trying again", () => {
        expect.hasAssertions();

        const service = createNutrientService(initialSharedNutrients);
        const { behaviors, calls, window } = createLoggerWindow({
            nutrientBehaviors: {
                ...service.behaviors,
                saveWebNutrientDose: ({ failure }) => {
                    failure(new Error("Disconnected"));
                },
            },
        });
        enterSharedNutrientDose(window, "0.25");
        saveSharedNutrientDose(window);

        expect(currentNutrientDose(window)).toBe("0.25");
        expect(
            queryElement(window.document, "#toast", HTMLElement).textContent
        ).toContain("Could not confirm the shared dose");

        saveSharedNutrientDose(window);

        expect(
            calls.filter((call) => call.method === "saveWebNutrientDose")
        ).toHaveLength(1);

        behaviors.saveWebNutrientDose = required(
            service.behaviors.saveWebNutrientDose
        );
        refreshWorkflow(window);
        saveSharedNutrientDose(window);

        expect(service.snapshot().doses["MSU 13-3-15"]).toBe(
            "0.25 g per gallon"
        );
    });

    it("times out a save, preserves edits, and ignores its late response after a newer sync", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"saveWebNutrientDose">
         *     | undefined}
         */
        let held;
        const service = createNutrientService(initialSharedNutrients);
        const { behaviors, window } = createLoggerWindow({
            nutrientBehaviors: {
                ...service.behaviors,
                saveWebNutrientDose: (handlers) => {
                    held = handlers;
                },
            },
        });
        enterSharedNutrientDose(window, "0.25");
        saveSharedNutrientDose(window);

        expect(
            queryElement(
                window.document,
                "#saveNutrientDose",
                HTMLButtonElement
            ).disabled
        ).toBe(true);
        expect(
            queryElement(
                window.document,
                "#bulkSaveNutrientDose",
                HTMLButtonElement
            ).disabled
        ).toBe(true);

        vi.advanceTimersByTime(30_001);

        expect(currentNutrientDose(window)).toBe("0.25");
        expect(
            queryElement(window.document, "#toast", HTMLElement).textContent
        ).toContain("Could not confirm the shared dose");

        behaviors.syncWebNutrientPreferences = ({ success }) => {
            success({
                doses: { "MSU 13-3-15": "0.75 g per gallon" },
                product: "MSU 13-3-15",
            });
        };
        refreshWorkflow(window);
        required(held).success({
            preferences: {
                doses: { "MSU 13-3-15": "0.25 g per gallon" },
                product: "MSU 13-3-15",
            },
            saved: true,
        });

        expect(cachedNutrientPreferences(window)).toMatchObject({
            doses: { "MSU 13-3-15": "0.75 g per gallon" },
        });
        expect(currentNutrientDose(window)).toBe("0.25");
    });

    it("times out initial sync and ignores its stale response after a successful retry", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"syncWebNutrientPreferences">
         *     | undefined}
         */
        let held;
        const { behaviors, window } = createLoggerWindow({
            nutrientBehaviors: {
                syncWebNutrientPreferences: (handlers) => {
                    held = handlers;
                },
            },
        });
        enterSharedNutrientDose(window, "0.25");
        vi.advanceTimersByTime(30_001);

        expect(
            queryElement(window.document, "#nutrientDoseHint", HTMLElement)
                .textContent
        ).toContain("Sync unavailable");

        behaviors.syncWebNutrientPreferences = ({ success }) => {
            success(initialSharedNutrients);
        };
        refreshWorkflow(window);
        required(held).success({
            doses: { "MSU 13-3-15": "1 g per gallon" },
            product: "MSU 13-3-15",
        });

        expect(cachedNutrientPreferences(window)).toMatchObject({
            doses: initialSharedNutrients.doses,
        });
        expect(currentNutrientDose(window)).toBe("0.25");
    });
});

describe("garden logger observation entry and preferences", () => {
    afterEach(restoreLoggerMocks);

    it("queues a weight without asking for a manual state or adding Water", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();

        expect(window.document.querySelector("#weightStates")).toBeNull();

        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        weight.value = "889";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        const queue = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(queue).toHaveLength(1);
        expect(required(queue[0]).payload).toMatchObject({
            events: ["Weigh"],
            nutrientsUsed: "",
            weight: "889",
        });
        expect(required(queue[0]).payload).not.toHaveProperty("weightState");
    });

    it("queues a 90 degree rotation and submits bulk rotation generically", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createLoggerWindow();
        changeWorkflowSelect(window, "rotationMode", "degrees");
        changeWorkflowSelect(window, "bulkRotationMode", "degrees");
        queryElement(
            window.document,
            '#eventChips [data-event="Rotation"]',
            HTMLElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(
            queryElement(window.document, "#rotationDegrees", HTMLInputElement)
                .value
        ).toBe("90");

        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));
        const queue = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(required(queue[0]).payload).toMatchObject({
            events: ["Rotation"],
            rotationDegrees: "90",
        });

        behaviors.saveBulkCareObservation = ({ success }) => {
            success({ message: "Rotation saved." });
        };
        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));
        queryElement(
            window.document,
            '#bulkEventChips [data-event="Water"]',
            HTMLElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));
        queryElement(
            window.document,
            '#bulkEventChips [data-event="Rotation"]',
            HTMLElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));
        const checkbox = queryElement(
            window.document,
            "#bulkPlantList input[type='checkbox']",
            HTMLInputElement
        );
        checkbox.checked = true;
        checkbox.dispatchEvent(new window.Event("change", { bubbles: true }));
        submitObservationForm(window, "bulkWaterForm");

        const call = calls.find(
            (candidate) => candidate.method === "saveBulkCareObservation"
        );

        expect(required(call).args[0]).toMatchObject({
            entrySource: "Mobile bulk care",
            events: ["Rotation"],
            rotationDegrees: "90",
        });
    });

    it("queues a reading locally without changing the selected plant", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();
        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        weight.value = "430";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));

        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        const queue = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(queue).toHaveLength(1);
        expect(required(queue[0]).payload).toMatchObject({
            plantId: "P01",
            weight: "430",
        });
        expect(
            queryElement(window.document, "#plantSelect", HTMLSelectElement)
                .value
        ).toBe("P01");
        expect(
            queryElement(window.document, "#weight", HTMLInputElement).value
        ).toBe("");
        expect(calls.some((call) => call.method === "saveWebObservation")).toBe(
            false
        );

        queryElement(
            window.document,
            "#labelPickerMode",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));
        const queuedButton = queryElement(
            window.document,
            '#labelPicker [data-plant-id="P01"]',
            HTMLElement
        );

        expect(queuedButton.classList.contains("queued-weighed")).toBe(true);
        expect(queuedButton.getAttribute("aria-label")).toMatch(
            /Queued on this phone/v
        );
        expect(
            queryElement(window.document, "#queueProgress", HTMLElement)
                .textContent
        ).toBe(
            "1 observation for 1 plant safely queued on this phone. Weights queued for 1 of 2 plants."
        );
    });

    it("defaults measurements to inches, remembers the method, and shows dimensions in the queue", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const unit = queryElement(
            window.document,
            "#measurementUnit",
            HTMLSelectElement
        );
        const quality = queryElement(
            window.document,
            "#measurementQuality",
            HTMLSelectElement
        );
        const method = queryElement(
            window.document,
            "#measurementMethod",
            HTMLSelectElement
        );

        expect(unit.value).toBe("in");
        expect(quality.value).toBe("Measured");
        expect(method.value).toBe("Ruler");
        expect(
            queryElement(window.document, "#heightLabel", HTMLElement)
                .textContent
        ).toBe("Height (in)");

        method.value = "Estimated from photo";
        method.dispatchEvent(new window.Event("change", { bubbles: true }));

        expect(quality.value).toBe("Estimated");

        method.value = "Ruler";
        method.dispatchEvent(new window.Event("change", { bubbles: true }));

        expect(quality.value).toBe("Measured");

        const height = queryElement(
            window.document,
            "#height",
            HTMLInputElement
        );
        const width = queryElement(window.document, "#width", HTMLInputElement);
        height.value = "3.35";
        height.dispatchEvent(new window.Event("input", { bubbles: true }));
        width.value = "2.5";
        width.dispatchEvent(new window.Event("input", { bubbles: true }));
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        const queue = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(required(queue[0]).payload).toMatchObject({
            height: "3.35",
            measurementMethod: "Ruler",
            measurementQuality: "Measured",
            measurementUnit: "in",
            width: "2.5",
        });
        expect(
            queryElement(window.document, "#queueList", HTMLElement).textContent
        ).toMatch(/3\.35 × 2\.5 in/v);
        expect(unit.value).toBe("in");
        expect(method.value).toBe("Ruler");
        expect(quality.value).toBe("Measured");
        expect(
            parseStoredJson(
                window.localStorage.getItem("gardenLoggerRoundStateV1")
            )
        ).toMatchObject({
            measurementMethod: "Ruler",
            measurementQuality: "Measured",
            measurementUnit: "in",
        });
    });

    it("keeps weight controls closed until a weight is being recorded", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const weightSection = queryElement(
            window.document,
            "#weightSection",
            HTMLElement
        );

        expect(weightSection.classList.contains("visible")).toBe(false);

        const weighChip = queryElement(
            window.document,
            '[data-event="Weigh"]',
            HTMLElement
        );
        weighChip.dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(weightSection.classList.contains("visible")).toBe(true);

        weighChip.dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(weightSection.classList.contains("visible")).toBe(false);
    });

    it("queues the current weight when Enter is pressed in the weight box", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();
        const weighChip = queryElement(
            window.document,
            '[data-event="Weigh"]',
            HTMLElement
        );
        weighChip.dispatchEvent(new window.Event("click", { bubbles: true }));
        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        weight.value = "431.2";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));

        weight.dispatchEvent(
            new window.KeyboardEvent("keydown", {
                bubbles: true,
                cancelable: true,
                key: "Enter",
            })
        );

        const queue = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(queue).toHaveLength(1);
        expect(required(queue[0]).payload).toMatchObject({
            plantId: "P01",
            weight: "431.2",
        });
        expect(weight.value).toBe("");
        expect(calls.some((call) => call.method === "saveWebObservation")).toBe(
            false
        );
    });

    it("can optionally advance after queueing and remembers that preference", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const advance = queryElement(
            window.document,
            "#advanceAfterQueue",
            HTMLInputElement
        );
        advance.checked = true;
        advance.dispatchEvent(new window.Event("change", { bubbles: true }));
        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        weight.value = "430";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));

        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(
            queryElement(window.document, "#plantSelect", HTMLSelectElement)
                .value
        ).toBe("P02");
        expect(
            parseStoredRecord(
                window.localStorage.getItem("gardenLoggerRoundStateV1")
            )["advanceAfterQueue"]
        ).toBe(true);
    });
});

describe("garden logger plant selection and label ordering", () => {
    afterEach(restoreLoggerMocks);

    it("restores the label-button picker and remembers a selected plant", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            storage: {
                gardenLoggerPlantPickerModeV1: "labels",
                gardenPlantId: "P02",
            },
        });

        expect(
            queryElement(window.document, "#labelPicker", HTMLElement).hidden
        ).toBe(false);
        expect(
            queryElement(
                window.document,
                '#labelPicker [data-plant-id="P02"]',
                HTMLElement
            ).getAttribute("aria-pressed")
        ).toBe("true");

        queryElement(
            window.document,
            '#labelPicker [data-plant-id="P01"]',
            HTMLElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(
            queryElement(window.document, "#plantSelect", HTMLSelectElement)
                .value
        ).toBe("P01");
        expect(window.localStorage.getItem("gardenPlantId")).toBe("P01");
    });

    it("keeps loaded label portraits and keyboard focus during repeated plant selections", async () => {
        expect.hasAssertions();

        const fixture = portraitCacheFixture();
        const { window } = createLoggerWindow({
            ...fixture,
            storage: { gardenLoggerPlantPickerModeV1: "labels" },
        });
        const picker = queryElement(
            window.document,
            "#labelPicker",
            HTMLElement
        );
        const buttons = queryElements(
            picker,
            ":scope > button",
            HTMLButtonElement
        );
        const portraits = buttons.map((button) =>
            queryElement(button, "img", HTMLImageElement)
        );
        required(fixture.observers[0]).show(...portraits);
        await vi.waitFor(() => {
            expect(
                portraits.every((image) => image.src.startsWith("blob:"))
            ).toBe(true);
        });
        const sources = portraits.map((image) => image.src);

        for (const index of [
            1,
            0,
            1,
            1,
        ]) {
            const button = buttons[index];
            required(button).focus();
            required(button).click();

            expect(window.document.activeElement).toBe(button);

            for (const [position, original] of buttons.entries()) {
                expect(picker.children[position]).toBe(original);
                expect(queryElement(original, "img", HTMLImageElement)).toBe(
                    portraits[position]
                );
                expect(required(portraits[position]).src).toBe(
                    sources[position]
                );
                expect(original.getAttribute("aria-pressed")).toBe(
                    String(position === index)
                );
            }
        }

        expect(fixture.fetch).toHaveBeenCalledTimes(2);
        expect(window.localStorage.getItem("gardenPlantId")).toBe("P02");
    });

    it("reconciles refreshed plant labels without replacing unchanged portraits", () => {
        expect.hasAssertions();

        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">
         *     | undefined}
         */
        let refreshHandlers;
        const fixture = portraitCacheFixture();
        const { window } = createLoggerWindow({
            ...fixture,
            bootstrapBehavior: (handlers) => {
                refreshHandlers = handlers;
            },
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap,
                    savedAt: Date.now(),
                }),
                gardenLoggerPlantPickerModeV1: "labels",
            },
        });
        const picker = queryElement(
            window.document,
            "#labelPicker",
            HTMLElement
        );
        const original = queryElement(
            picker,
            '[data-plant-id="P01"]',
            HTMLElement
        );
        const originalPortrait = queryElement(
            original,
            "img",
            HTMLImageElement
        );
        const removed = queryElement(
            picker,
            '[data-plant-id="P02"] img',
            HTMLImageElement
        );
        required(refreshHandlers).success({
            ...bootstrap,
            plants: [
                {
                    ...required(bootstrap.plants[0]),
                    label: "H3",
                    name: "Updated moon cactus",
                },
                { ...bootstrap.plants[1], id: "P03", label: "A2" },
            ],
        });

        expect(
            structuredClone(
                queryElements(picker, ":scope > button", HTMLButtonElement).map(
                    (button) => button.dataset["plantId"]
                )
            )
        ).toStrictEqual(["P03", "P01"]);
        expect(picker.querySelector(":scope > :nth-child(2)")).toBe(original);
        expect(queryElement(original, "img", HTMLImageElement)).toBe(
            originalPortrait
        );
        expect(queryElement(original, "span", HTMLElement).textContent).toBe(
            "H3"
        );
        expect(original.getAttribute("aria-label")).toContain(
            "Updated moon cactus"
        );
        expect(removed.isConnected).toBe(false);
        expect(required(fixture.observers[0]).targets.has(removed)).toBe(false);
        expect(
            [...required(fixture.observers[0]).targets].every(
                (image) => image.isConnected
            )
        ).toBe(true);
    });

    it("replaces a label portrait only when the plant's artwork mapping changes", () => {
        expect.hasAssertions();

        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">
         *     | undefined}
         */
        let refreshHandlers;
        const fixture = portraitCacheFixture();
        const { window } = createLoggerWindow({
            ...fixture,
            bootstrapBehavior: (handlers) => {
                refreshHandlers = handlers;
            },
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap,
                    savedAt: Date.now(),
                }),
                gardenLoggerPlantPickerModeV1: "labels",
            },
        });
        const picker = queryElement(
            window.document,
            "#labelPicker",
            HTMLElement
        );
        const replaced = queryElement(
            required(picker.firstElementChild),
            "img",
            HTMLImageElement
        );
        const retained = queryElement(
            queryElement(picker, ":scope > :nth-child(2)", HTMLButtonElement),
            "img",
            HTMLImageElement
        );
        required(refreshHandlers).success({
            ...bootstrap,
            plants: [
                {
                    ...required(bootstrap.plants[0]),
                    fieldGuideUrl:
                        "https://example.test/guide#mammillaria-plumosa",
                },
                bootstrap.plants[1],
            ],
        });

        expect(replaced.isConnected).toBe(false);
        expect(required(fixture.observers[0]).targets.has(replaced)).toBe(
            false
        );
        expect(
            queryElement(
                required(picker.firstElementChild),
                "img",
                HTMLImageElement
            ).dataset["portraitUrl"]
        ).toContain("mammillaria-plumosa.svg");
        expect(
            queryElement(
                queryElement(
                    picker,
                    ":scope > :nth-child(2)",
                    HTMLButtonElement
                ),
                "img",
                HTMLImageElement
            )
        ).toBe(retained);
    });

    it("sorts lettered labels before numbered planters while keeping requests in P order", () => {
        expect.hasAssertions();

        const bootstrapData = canonicalBootstrap();
        const canonicalIds = bootstrapData.plants.map(({ id }) => id);
        const { behaviors, calls, window } = createLoggerWindow({
            bootstrapData,
        });

        expect(
            structuredClone(
                [
                    ...queryElements(
                        window.document,
                        "#plantSelect option",
                        HTMLOptionElement
                    ),
                ].map(({ value }) => value)
            )
        ).toStrictEqual(canonicalIds);

        queryElement(
            window.document,
            "#labelPickerMode",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(
            structuredClone(
                [
                    ...queryElements(
                        window.document,
                        "#labelPicker button",
                        HTMLButtonElement
                    ),
                ].map(({ dataset }) => dataset["plantId"])
            )
        ).toStrictEqual([
            ...canonicalIds.slice(0, 18),
            "P27",
            "P23",
            "P28",
            "P24",
            "P25",
            "P26",
            "P19",
            "P20",
            "P21",
            "P22",
            "P29",
            "P30",
        ]);

        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(
            structuredClone(
                [
                    ...queryElements(
                        window.document,
                        "#bulkPlantList input[type='checkbox']",
                        HTMLInputElement
                    ),
                ].map(({ value }) => value)
            )
        ).toStrictEqual(canonicalIds);

        queryElement(
            window.document,
            "#bulkLabelPickerMode",
            HTMLButtonElement
        ).click();

        expect(
            structuredClone(
                [
                    ...queryElements(
                        window.document,
                        "#bulkPlantList [data-bulk-plant-id]",
                        HTMLElement
                    ),
                ].map(({ dataset }) => dataset["bulkPlantId"])
            )
        ).toStrictEqual(
            [
                ...queryElements(
                    window.document,
                    "#labelPicker button",
                    HTMLButtonElement
                ),
            ].map(({ dataset }) => dataset["plantId"])
        );

        queryElement(
            window.document,
            "#bulkListPickerMode",
            HTMLButtonElement
        ).click();

        for (const plantId of [
            "P28",
            "P01",
            "P27",
        ]) {
            const checkbox = queryElement(
                window.document,
                `#bulkPlantList input[value="${window.CSS.escape(plantId)}"]`,
                HTMLInputElement
            );
            checkbox.checked = true;
            checkbox.dispatchEvent(
                new window.Event("change", { bubbles: true })
            );
        }
        queryElement(
            window.document,
            "#bulkNutrientsUsed",
            HTMLInputElement
        ).checked = false;
        behaviors.saveBulkCareObservation = ({ success }) => {
            success({ message: "Bulk care saved." });
        };
        submitObservationForm(window, "bulkWaterForm");

        const submittedPlantIds = structuredClone(
            required(
                calls.find((call) => call.method === "saveBulkCareObservation")
            ).args[0].plantIds
        );

        expect(submittedPlantIds).toStrictEqual([
            "P01",
            "P27",
            "P28",
        ]);
    });

    it("uses the same natural order for the public tracker and history pager", () => {
        expect.hasAssertions();

        const orderedLabels = canonicalPlantLabels
            .map((label, index) => ({
                "Current pot label": label,
                "Plant ID": `P${String(index + 1).padStart(2, "0")}`,
            }))
            .toSorted(comparePlantsByNaturalLabel)
            .map((plant) => plant["Current pot label"]);

        expect(structuredClone(orderedLabels)).toStrictEqual([
            ...canonicalPlantLabels.slice(0, 18),
            "G1",
            "G2",
            "G3",
            "H1",
            "H2",
            "H3",
            "#1",
            "#2",
            "#3",
            "#4",
            "#5",
            "#6",
        ]);
    });
});

describe("garden logger table picker", () => {
    afterEach(restoreLoggerMocks);

    /**
     * Build synthetic logger records from the maintained current placement
     * roster.
     */
    async function tableFixture() {
        const placements = await getWateringPlacements();
        const bootstrapData = {
            ...bootstrap,
            dayKey: "2026-09-06",
            dayStartHour: 4,
            plants: placements.map(({ id, label, name }) => ({
                ...required(bootstrap.plants[0]),
                id,
                label,
                name,
            })),
            serverTime: "2026-09-06T16:05:00Z",
            timeZone: "America/New_York",
            weighedTodayPlantIds: ["P01", "P02"],
        };
        return { bootstrapData, placements };
    }

    /** @param {Window} window @param {string} selector */
    function click(window, selector) {
        queryElement(window.document, selector, HTMLButtonElement).click();
    }

    /** @param {HTMLElement} element */
    function coordinates(element) {
        return {
            column: element.dataset["tableColumn"],
            gridColumn: element.style.gridColumn,
            gridRow: element.style.gridRow,
            row: element.dataset["tableRow"],
        };
    }

    it.each([
        {
            attribute: "plantId",
            item: "[data-plant-id]",
            mode: "#tablePickerMode",
            picker: "#labelPicker",
            tab: "#singleModeTab",
        },
        {
            attribute: "bulkPlantId",
            item: "[data-bulk-plant-id]",
            mode: "#bulkTablePickerMode",
            picker: "#bulkPlantList",
            tab: "#bulkModeTab",
        },
    ])(
        "aligns every maintained front pot in $picker and retains numbered and unknown pots",
        async ({ attribute, item, mode, picker, tab }) => {
            expect.hasAssertions();

            const { bootstrapData, placements } = await tableFixture();
            bootstrapData.plants.push({
                ...required(bootstrapData.plants[0]),
                id: "P99",
                label: "New pot",
                name: "Unrecorded fixture plant",
            });
            const { window } = createLoggerWindow({ bootstrapData });
            click(window, tab);
            click(window, mode);
            const container = queryElement(
                window.document,
                picker,
                HTMLElement
            );
            const buttons = queryElements(container, item, HTMLButtonElement);
            const front = placements.filter(({ zone }) => zone === "front");
            const uniqueIds = new Set(
                buttons.map((button) => button.dataset[attribute])
            );

            expect(front).toHaveLength(24);
            expect(container.classList.contains("table-picker")).toBe(true);
            expect(buttons).toHaveLength(bootstrapData.plants.length);
            expect(uniqueIds.size).toBe(bootstrapData.plants.length);

            for (const placement of front) {
                const position = required(
                    /^R(?<row>\d)C(?<column>\d)$/v.exec(placement.position)
                        ?.groups
                );
                const button = required(
                    buttons.find(
                        (candidate) =>
                            candidate.dataset[attribute] === placement.id
                    )
                );

                expect(coordinates(button)).toStrictEqual({
                    column: position["column"],
                    gridColumn: position["column"],
                    gridRow: String(5 - Number(position["row"])),
                    row: position["row"],
                });
            }

            const numbered = placements
                .filter(({ label }) => label.startsWith("#"))
                .toSorted(
                    (left, right) =>
                        Number(left.label.slice(1)) -
                        Number(right.label.slice(1))
                );
            const numberedIds = new Set(numbered.map(({ id }) => id));

            expect(
                buttons
                    .filter((button) =>
                        numberedIds.has(button.dataset[attribute] ?? "")
                    )
                    .map((button) => button.dataset[attribute])
            ).toStrictEqual(numbered.map(({ id }) => id));
            expect(container.textContent).toContain("Numbered pots");
            expect(container.textContent).toContain(
                "Other pots · position unrecorded"
            );
            expect(
                required(
                    buttons.find(
                        (button) => button.dataset[attribute] === "P99"
                    )
                ).textContent
            ).toContain("New pot");
            expect(
                required(
                    buttons.find(
                        (button) => button.dataset[attribute] === "P99"
                    )
                ).dataset
            ).not.toHaveProperty("tableRow");
        }
    );

    it("keeps physical slots when search and not-weighed filters hide neighbors", async () => {
        expect.hasAssertions();

        const { bootstrapData } = await tableFixture();
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-09-06T16:05:00Z"));
        const { window } = createLoggerWindow({
            bootstrapData,
            storage: {
                gardenLoggerBulkPickerModeV1: "table",
                gardenLoggerPlantPickerModeV1: "table",
                gardenPlantId: "P01",
            },
        });
        const first = queryElement(
            window.document,
            '#labelPicker [data-plant-id="P01"]',
            HTMLButtonElement
        );
        const second = queryElement(
            window.document,
            '#labelPicker [data-plant-id="P02"]',
            HTMLButtonElement
        );
        const initial = coordinates(first);
        click(window, "#notWeighedToday");

        expect(second.hidden).toBe(true);
        expect(first.hidden).toBe(false);
        expect(coordinates(first)).toStrictEqual(initial);

        click(window, "#notWeighedToday");
        enterWorkflowValue(window, "plantSearch", "P01");

        expect(
            queryElement(
                window.document,
                "#plantSearch",
                HTMLInputElement
            ).closest("[hidden]")
        ).toBeNull();
        expect(second.hidden).toBe(true);
        expect(
            coordinates(
                queryElement(
                    window.document,
                    '#labelPicker [data-plant-id="P01"]',
                    HTMLButtonElement
                )
            )
        ).toStrictEqual(initial);

        expect(
            queryElements(
                window.document,
                "#labelPicker .table-picker-heading",
                HTMLElement
            )
                .filter((heading) => !heading.hidden)
                .map((heading) => heading.textContent)
        ).not.toContain("Numbered pots");

        enterWorkflowValue(window, "plantSearch", "no such fixture plant");

        expect(
            queryElements(
                window.document,
                "#labelPicker button",
                HTMLButtonElement
            ).filter((button) => !button.hidden)
        ).toHaveLength(0);
        expect(
            queryElements(
                window.document,
                "#labelPicker .table-picker-heading",
                HTMLElement
            ).filter((heading) => !heading.hidden)
        ).toHaveLength(0);

        enterWorkflowValue(window, "plantSearch", "");

        expect(
            queryElements(
                window.document,
                "#labelPicker [data-table-row]",
                HTMLButtonElement
            ).filter((button) => !button.hidden)
        ).toHaveLength(24);

        click(window, "#bulkModeTab");
        const bulk = queryElement(
            window.document,
            '#bulkPlantList [data-bulk-plant-id="P01"]',
            HTMLButtonElement
        );
        const bulkInitial = coordinates(bulk);
        bulk.click();
        enterWorkflowValue(window, "bulkSearch", "P02");

        expect(
            queryElement(window.document, "#bulkCount", HTMLElement).textContent
        ).toBe("1 selected");
        expect(
            queryElement(
                window.document,
                '#bulkPlantList [data-bulk-plant-id="P02"]',
                HTMLButtonElement
            ).style.gridColumn
        ).toBe(second.style.gridColumn);

        expect(
            queryElements(
                window.document,
                "#bulkPlantList .table-picker-heading",
                HTMLElement
            )
                .filter((heading) => !heading.hidden)
                .map((heading) => heading.textContent)
        ).not.toContain("Numbered pots");

        enterWorkflowValue(window, "bulkSearch", "no such fixture plant");

        expect(
            queryElements(
                window.document,
                "#bulkPlantList [data-bulk-plant-id]",
                HTMLButtonElement
            ).filter((button) => !button.hidden)
        ).toHaveLength(0);
        expect(
            queryElements(
                window.document,
                "#bulkPlantList .table-picker-heading",
                HTMLElement
            ).filter((heading) => !heading.hidden)
        ).toHaveLength(0);
        expect(
            queryElement(
                window.document,
                "#bulkPlantList .bulk-empty",
                HTMLElement
            ).style.gridColumn
        ).toBe("1 / -1");

        enterWorkflowValue(window, "bulkSearch", "");

        expect(
            coordinates(
                queryElement(
                    window.document,
                    '#bulkPlantList [data-bulk-plant-id="P01"]',
                    HTMLButtonElement
                )
            )
        ).toStrictEqual(bulkInitial);
        expect(
            queryElement(
                window.document,
                '#bulkPlantList [data-bulk-plant-id="P01"]',
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("true");
    });

    it("preserves single and bulk drafts and selections through modes and refresh, then restores both table preferences", async () => {
        expect.hasAssertions();

        const { bootstrapData } = await tableFixture();
        const { behaviors, window } = createLoggerWindow({
            bootstrapData,
            storage: { gardenPlantId: "P01" },
        });
        enterWorkflowValue(window, "weight", "432.5");
        for (const mode of [
            "#tablePickerMode",
            "#labelPickerMode",
            "#listPickerMode",
            "#tablePickerMode",
        ])
            click(window, mode);
        click(window, "#bulkModeTab");
        click(window, "#bulkTablePickerMode");
        click(window, '#bulkPlantList [data-bulk-plant-id="P02"]');
        const notes = queryElement(
            window.document,
            "#bulkNotes",
            HTMLTextAreaElement
        );
        notes.value = "Unfinished synthetic care note";
        notes.dispatchEvent(new window.Event("input", { bubbles: true }));
        for (const mode of [
            "#bulkLabelPickerMode",
            "#bulkListPickerMode",
            "#bulkTablePickerMode",
        ])
            click(window, mode);
        behaviors.getWebAppBootstrap = ({ success }) => {
            success({
                ...bootstrapData,
                plants: bootstrapData.plants.map((plant) => ({
                    ...plant,
                    name: `${plant.name} refreshed`,
                })),
            });
        };
        refreshWorkflow(window);

        expect(
            queryElement(window.document, "#weight", HTMLInputElement).value
        ).toBe("432.5");
        expect(
            queryElement(window.document, "#plantSelect", HTMLSelectElement)
                .value
        ).toBe("P01");
        expect(
            queryElement(window.document, "#bulkNotes", HTMLTextAreaElement)
                .value
        ).toBe("Unfinished synthetic care note");
        expect(
            queryElement(
                window.document,
                '#bulkPlantList [data-bulk-plant-id="P02"]',
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("true");
        expect(
            queryElement(
                window.document,
                '#bulkPlantList [data-bulk-plant-id="P02"]',
                HTMLButtonElement
            ).getAttribute("aria-label")
        ).toContain("refreshed");
        expect(
            window.localStorage.getItem("gardenLoggerPlantPickerModeV1")
        ).toBe("table");
        expect(
            window.localStorage.getItem("gardenLoggerBulkPickerModeV1")
        ).toBe("table");

        const reloaded = createLoggerWindow({
            bootstrapData,
            storage: copyLoggerStorage(window),
        }).window;

        expect(
            queryElement(
                reloaded.document,
                "#tablePickerMode",
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("true");
        expect(
            queryElement(
                reloaded.document,
                "#bulkTablePickerMode",
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("true");
    });
});

describe("garden logger bulk selection and form layout", () => {
    afterEach(restoreLoggerMocks);

    it("keeps bulk selections, filters, and SVG portraits across list and label views", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const elementById = (/** @type {string} */ selector) =>
            queryElement(window.document, selector, HTMLElement);
        const click = (/** @type {string} */ selector) => {
            elementById(selector).click();
        };
        click("#bulkModeTab");

        expect(
            queryElement(
                window.document,
                "#bulkPlantList .bulk-plant img",
                HTMLImageElement
            ).getAttribute("src")
        ).toContain("gymnocalycium-mihanovichii-variegated.svg");

        const checkbox = queryElement(
            window.document,
            '#bulkPlantList input[value="P01"]',
            HTMLInputElement
        );
        checkbox.checked = true;
        checkbox.dispatchEvent(new window.Event("change", { bubbles: true }));
        click("#bulkLabelPickerMode");

        expect(
            queryElement(
                window.document,
                '#bulkPlantList [data-bulk-plant-id="P01"]',
                HTMLElement
            ).getAttribute("aria-pressed")
        ).toBe("true");
        expect(
            queryElement(
                window.document,
                '#bulkPlantList [data-bulk-plant-id="P02"] img',
                HTMLImageElement
            ).getAttribute("src")
        ).toContain("parodia-leninghausii.svg");

        click('#bulkPlantList [data-bulk-plant-id="P02"]');

        expect(
            queryElement(window.document, "#bulkCount", HTMLElement).textContent
        ).toBe("2 selected");

        queryElement(window.document, "#bulkSearch", HTMLInputElement).value =
            "Yellow";
        queryElement(
            window.document,
            "#bulkSearch",
            HTMLInputElement
        ).dispatchEvent(new window.Event("input", { bubbles: true }));
        click("#bulkListPickerMode");

        expect(
            queryElements(
                elementById("#bulkPlantList"),
                "input",
                HTMLInputElement
            )
        ).toHaveLength(1);
        expect(
            queryElement(
                window.document,
                '#bulkPlantList input[value="P02"]',
                HTMLInputElement
            ).checked
        ).toBe(true);

        click("#singleModeTab");
        click("#bulkModeTab");

        expect(
            queryElements(
                elementById("#bulkPlantList"),
                "input",
                HTMLInputElement
            )
        ).toHaveLength(1);
        expect(
            queryElement(window.document, "#bulkCount", HTMLElement).textContent
        ).toBe("2 selected");

        queryElement(window.document, "#bulkSearch", HTMLInputElement).value =
            "";
        queryElement(
            window.document,
            "#bulkSearch",
            HTMLInputElement
        ).dispatchEvent(new window.Event("input", { bubbles: true }));

        expect(
            queryElement(
                window.document,
                '#bulkPlantList input[value="P01"]',
                HTMLInputElement
            ).checked
        ).toBe(true);
        expect(
            queryElement(window.document, "#plantSelect", HTMLSelectElement)
                .value
        ).toBe("P01");

        click("#bulkLabelPickerMode");
        click('#bulkPlantList [data-bulk-plant-id="P01"]');

        expect(
            queryElement(
                window.document,
                '#bulkPlantList [data-bulk-plant-id="P01"]',
                HTMLElement
            ).getAttribute("aria-pressed")
        ).toBe("false");
        expect(
            queryElement(window.document, "#bulkCount", HTMLElement).textContent
        ).toBe("1 selected");
        expect(
            window.localStorage.getItem("gardenLoggerBulkPickerModeV1")
        ).toBe("labels");
        expect(
            queryElement(
                window.document,
                "#listPickerMode",
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("true");
    });

    it("restores the bulk label preference and selects only visible matches without losing hidden selections", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            storage: { gardenLoggerBulkPickerModeV1: "labels" },
        });

        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(
                window.document,
                "#bulkLabelPickerMode",
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("true");

        queryElement(
            window.document,
            '#bulkPlantList [data-bulk-plant-id="P01"]',
            HTMLElement
        ).click();
        queryElement(window.document, "#bulkSearch", HTMLInputElement).value =
            "Yellow";
        queryElement(
            window.document,
            "#bulkSearch",
            HTMLInputElement
        ).dispatchEvent(new window.Event("input", { bubbles: true }));
        queryElement(
            window.document,
            "#bulkSelectVisible",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(window.document, "#bulkCount", HTMLElement).textContent
        ).toBe("2 selected");

        queryElement(window.document, "#bulkSearch", HTMLInputElement).value =
            "no matching plant";
        queryElement(
            window.document,
            "#bulkSearch",
            HTMLInputElement
        ).dispatchEvent(new window.Event("input", { bubbles: true }));

        expect(
            queryElement(window.document, "#bulkPlantList", HTMLElement)
                .textContent
        ).toContain("Your other selections are kept");

        queryElement(
            window.document,
            "#bulkSelectVisible",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(window.document, "#bulkCount", HTMLElement).textContent
        ).toBe("2 selected");

        queryElement(window.document, "#bulkClear", HTMLButtonElement).click();

        expect(
            queryElement(window.document, "#bulkCount", HTMLElement).textContent
        ).toBe("0 selected");
    });

    it("places the device queue and History after both forms and keeps a nonempty queue visible in bulk mode", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                recent: [
                    {
                        event: "Weigh",
                        name: "Moon cactus",
                        observedAt: "Sep 5, 2026",
                        weight: 430,
                    },
                ],
            },
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify([
                    queuedWeight(),
                ]),
            },
        });

        const ids = [
            ...queryElement(window.document, ".workbench", HTMLElement)
                .children,
        ].map(({ id }) => id);

        expect(structuredClone(ids.slice(-4))).toStrictEqual([
            "entryForm",
            "bulkWaterForm",
            "queueCard",
            "recentCard",
        ]);
        expect(
            window.document.querySelector(".sidebar #recentCard")
        ).toBeNull();
        expect(
            queryElement(window.document, "#queueCard", HTMLElement).hidden
        ).toBe(false);

        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(window.document, "#queueCard", HTMLElement).hidden
        ).toBe(false);
        expect(
            queryElement(window.document, "#queueList", HTMLElement).textContent
        ).toContain("430");
        expect(
            queryElement(window.document, "#recentCard", HTMLElement).hidden
        ).toBe(false);
    });
});

describe("garden logger plant photos and portrait rendering", () => {
    afterEach(restoreLoggerMocks);

    it("shows honest accessible plant photos and hides absent image slots", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: canonicalBootstrap(),
            storage: { gardenPlantId: "P23" },
        });
        const entry = queryElement(window.document, "#entryForm", HTMLElement);
        const images = [
            ...queryElements(entry, ".plant-photo-card img", HTMLImageElement),
        ];

        expect(structuredClone(images.map(({ src }) => src))).toStrictEqual([
            p23ImageUrls.currentImageUrl,
            p23ImageUrls.nurseryLabelImageUrl,
        ]);
        expect(structuredClone(images.map(({ alt }) => alt))).toStrictEqual([
            "Current collection photograph of Plant P23 (P23).",
            "Nursery label evidence for Plant P23 (P23).",
        ]);
        expect(
            structuredClone(
                [
                    ...queryElements(
                        entry,
                        ".plant-photo-card figcaption",
                        HTMLElement
                    ),
                ].map(({ textContent }) => textContent)
            )
        ).toStrictEqual([
            "Current collection photograph",
            "Nursery label evidence",
        ]);

        const select = queryElement(
            window.document,
            "#plantSelect",
            HTMLSelectElement
        );
        select.value = "P22";
        select.dispatchEvent(new window.Event("change", { bubbles: true }));

        expect(
            queryElements(entry, ".plant-photo-card", HTMLElement)
        ).toHaveLength(0);
    });

    it("keeps chart visibility independent of photos across plant changes and reloads", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow({
            bootstrapData: workflowBootstrap(),
        });
        const toggle = queryElement(
            window.document,
            "#chartVisibilityToggle",
            HTMLButtonElement
        );
        const chart = queryElement(
            window.document,
            "#currentCycleChart",
            HTMLElement
        );
        const photoToggle = queryElement(
            window.document,
            "#photoVisibilityToggle",
            HTMLButtonElement
        );
        const photoState = photoToggle.getAttribute("aria-pressed");
        const callCount = calls.length;
        toggle.focus();
        toggle.click();

        expect(chart.hidden).toBe(true);
        expect(toggle.textContent).toContain("Show charts");
        expect(toggle.getAttribute("aria-pressed")).toBe("false");
        expect(photoToggle.getAttribute("aria-pressed")).toBe(photoState);
        expect(window.document.activeElement).toBe(toggle);
        expect(calls).toHaveLength(callCount);
        expect(window.localStorage.getItem("gardenLoggerChartsVisibleV1")).toBe(
            "hidden"
        );

        changeWorkflowSelect(window, "plantSelect", "P02");

        expect(
            queryElement(window.document, "#currentCycleChart", HTMLElement)
                .hidden
        ).toBe(true);

        toggle.click();

        expect(
            queryElement(window.document, "#currentCycleChart", HTMLElement)
                .hidden
        ).toBe(false);
        expect(toggle.textContent).toContain("Hide charts");
        expect(window.localStorage.getItem("gardenLoggerChartsVisibleV1")).toBe(
            "shown"
        );

        const restored = createLoggerWindow({
            bootstrapData: workflowBootstrap(),
            storage: { gardenLoggerChartsVisibleV1: "hidden" },
        }).window;

        expect(
            queryElement(restored.document, "#currentCycleChart", HTMLElement)
                .hidden
        ).toBe(true);
        expect(
            queryElement(
                restored.document,
                "#photoVisibilityToggle",
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("true");
    });

    it("hides the ordinary remaining-count helper when the weighing filter is active", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: workflowBootstrap(),
        });
        queryElement(
            window.document,
            "#notWeighedToday",
            HTMLButtonElement
        ).click();
        const status = queryElement(
            window.document,
            "#plantFilterStatus",
            HTMLElement
        );

        expect(status.hidden).toBe(true);
        expect(status.textContent).toBe("");
    });

    it("persists the photo preference and does not create hidden image requests", () => {
        expect.hasAssertions();

        const sourceWrites = vi.spyOn(HTMLImageElement.prototype, "src", "set");
        const bootstrapData = canonicalBootstrap();
        const hidden = createLoggerWindow({
            bootstrapData,
            storage: {
                gardenLoggerPhotosVisibleV1: "hidden",
                gardenPlantId: "P23",
            },
        }).window;
        const toggle = queryElement(
            hidden.document,
            "#entryForm #plantDisplayTools #photoVisibilityToggle",
            HTMLButtonElement
        );
        const entry = queryElement(hidden.document, "#entryForm", HTMLElement);
        const tools = queryElement(entry, "#plantDisplayTools", HTMLElement);
        const portrait = queryElement(
            entry,
            ".summary-portrait",
            HTMLImageElement
        );

        expect(tools.parentElement).toBe(
            queryElement(entry, ".plant-links", HTMLElement)
        );

        for (const url of Object.values(p23ImageUrls)) {
            expect(sourceWrites.mock.calls.flat()).not.toContain(url);
        }

        expect(
            queryElements(
                hidden.document,
                "#entryForm .plant-photo-card img",
                HTMLImageElement
            )
        ).toHaveLength(0);
        expect(toggle.textContent).toContain("Show photos");
        expect(toggle.getAttribute("aria-pressed")).toBe("false");

        toggle.focus();
        toggle.click();

        expect(
            queryElement(entry, "#photoVisibilityToggle", HTMLButtonElement)
        ).toBe(toggle);
        expect(hidden.document.activeElement).toBe(toggle);
        expect(queryElement(entry, ".summary-portrait", HTMLImageElement)).toBe(
            portrait
        );
        expect(
            queryElements(
                hidden.document,
                "#entryForm .plant-photo-card img",
                HTMLImageElement
            )
        ).toHaveLength(2);
        expect(sourceWrites.mock.calls.flat()).toStrictEqual(
            expect.arrayContaining(Object.values(p23ImageUrls))
        );
        expect(hidden.localStorage.getItem("gardenLoggerPhotosVisibleV1")).toBe(
            "shown"
        );

        sourceWrites.mockClear();
        toggle.click();

        expect(
            queryElement(entry, "#photoVisibilityToggle", HTMLButtonElement)
        ).toBe(toggle);
        expect(hidden.document.activeElement).toBe(toggle);
        expect(queryElement(entry, ".summary-portrait", HTMLImageElement)).toBe(
            portrait
        );
        expect(tools.parentElement).toBe(
            queryElement(entry, ".plant-links", HTMLElement)
        );

        for (const url of Object.values(p23ImageUrls)) {
            expect(sourceWrites.mock.calls.flat()).not.toContain(url);
        }

        expect(
            queryElements(
                hidden.document,
                "#entryForm .plant-photo-card img",
                HTMLImageElement
            )
        ).toHaveLength(0);
        expect(hidden.localStorage.getItem("gardenLoggerPhotosVisibleV1")).toBe(
            "hidden"
        );

        const restored = createLoggerWindow({
            bootstrapData,
            storage: {
                gardenLoggerPhotosVisibleV1: "hidden",
                gardenPlantId: "P23",
            },
        }).window;

        expect(
            queryElements(
                restored.document,
                "#entryForm .plant-photo-card img",
                HTMLImageElement
            )
        ).toHaveLength(0);
        expect(
            queryElement(
                restored.document,
                "#photoVisibilityToggle",
                HTMLButtonElement
            ).textContent
        ).toContain("Show photos");
    });

    it("keeps the photo control usable after a search has no matches", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: canonicalBootstrap(),
            storage: { gardenPlantId: "P23" },
        });
        const entry = queryElement(window.document, "#entryForm", HTMLElement);
        const tools = queryElement(entry, "#plantDisplayTools", HTMLElement);
        const toggle = queryElement(
            tools,
            "#photoVisibilityToggle",
            HTMLButtonElement
        );
        const search = queryElement(
            window.document,
            "#plantSearch",
            HTMLInputElement
        );
        search.value = "no such plant";
        search.dispatchEvent(new window.Event("input", { bubbles: true }));

        expect(entry.textContent).toContain("No plants match that search.");
        expect(tools.hidden).toBe(true);
        expect(toggle.isConnected).toBe(true);

        search.value = "P23";
        search.dispatchEvent(new window.Event("input", { bubbles: true }));

        expect(
            queryElement(entry, "#photoVisibilityToggle", HTMLButtonElement)
        ).toBe(toggle);
        expect(tools.parentElement).toBe(
            queryElement(entry, ".plant-links", HTMLElement)
        );
        expect(tools.hidden).toBe(false);
        expect(
            queryElements(entry, ".plant-photo-card img", HTMLImageElement)
        ).toHaveLength(2);

        toggle.focus();
        toggle.click();

        expect(window.document.activeElement).toBe(toggle);
        expect(
            queryElements(entry, ".plant-photo-card img", HTMLImageElement)
        ).toHaveLength(0);
        expect(
            queryElement(entry, ".summary-portrait", HTMLImageElement)
                .isConnected
        ).toBe(true);
    });

    it("reuses the header portrait for the same plant and preserves label portraits when selection changes", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            storage: { gardenLoggerPlantPickerModeV1: "labels" },
        });
        const entry = queryElement(window.document, "#entryForm", HTMLElement);
        const portrait = queryElement(
            entry,
            ".plant-summary-heading .summary-portrait",
            HTMLImageElement
        );
        const picker = queryElement(
            window.document,
            "#labelPicker",
            HTMLElement
        );
        const labelPortraits = queryElements(picker, "img", HTMLImageElement);
        const expectedSrc = `https://nick2bad4u.github.io/Gardening/assets/plant-icons/gymnocalycium-mihanovichii-variegated.svg?v=${portraitRevision}`;

        expect(portrait.src).toBe(expectedSrc);

        queryElement(
            picker,
            '[data-plant-id="P01"]',
            HTMLButtonElement
        ).click();

        expect(queryElement(entry, ".summary-portrait", HTMLImageElement)).toBe(
            portrait
        );
        expect(portrait.isConnected).toBe(true);

        queryElement(
            entry,
            "#photoVisibilityToggle",
            HTMLButtonElement
        ).click();

        expect(queryElement(entry, ".summary-portrait", HTMLImageElement)).toBe(
            portrait
        );

        queryElement(
            picker,
            '[data-plant-id="P02"]',
            HTMLButtonElement
        ).click();

        expect(
            queryElement(entry, ".summary-portrait", HTMLImageElement).src
        ).toBe(
            `https://nick2bad4u.github.io/Gardening/assets/plant-icons/parodia-leninghausii.svg?v=${portraitRevision}`
        );

        const refreshedPortraits = queryElements(
            picker,
            "img",
            HTMLImageElement
        );

        expect(refreshedPortraits).toHaveLength(labelPortraits.length);

        for (const [index, image] of refreshedPortraits.entries()) {
            expect(image).toBe(labelPortraits[index]);
            expect(image.isConnected).toBe(true);
        }
    });

    it("uses the selected plant's lightweight SVG portrait in list and label pickers", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const expectedSrc = `https://nick2bad4u.github.io/Gardening/assets/plant-icons/gymnocalycium-mihanovichii-variegated.svg?v=${portraitRevision}`;

        expect(
            queryElement(
                window.document,
                "#plantChoiceSummary img",
                HTMLImageElement
            ).getAttribute("src")
        ).toBe(expectedSrc);
        expect(
            queryElement(
                window.document,
                '#plantChoiceList [data-plant-id="P01"] img',
                HTMLImageElement
            ).getAttribute("src")
        ).toBe(expectedSrc);

        queryElement(
            window.document,
            "#labelPickerMode",
            HTMLButtonElement
        ).click();
        const labelPortrait = queryElement(
            window.document,
            '#labelPicker [data-plant-id="P01"] img',
            HTMLImageElement
        );

        expect(labelPortrait.getAttribute("src")).toBe(expectedSrc);
        expect(labelPortrait.getAttribute("alt")).toBe("");
        expect(labelPortrait.getAttribute("aria-hidden")).toBe("true");
        expect(labelPortrait.getAttribute("loading")).toBe("lazy");
        expect(labelPortrait.getAttribute("decoding")).toBe("async");
        expect(labelPortrait.getAttribute("referrerpolicy")).toBe(
            "no-referrer"
        );
    });

    it("uses the built-in portrait for an unknown contents-only mapping", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                plants: [
                    {
                        ...required(bootstrap.plants[0]),
                        fieldGuideUrl: "https://example.test/#contents",
                    },
                ],
            },
        });

        expect(
            window.document.querySelector("#plantChoiceSummary img")
        ).toBeNull();
        expect(
            queryElement(
                window.document,
                "#plantChoiceSummary use",
                Element
            ).getAttribute("href")
        ).toBe("#app-icon-plant");
        expect(
            queryElement(window.document, "#plantChoiceSummary", HTMLElement)
                .textContent
        ).toContain("Moon cactus");
    });

    it.each([
        ["P19", "shared-rehab-cactus-planter"],
        ["P20", "shared-succulent-planter"],
        ["P31", "peperomia-obtipan-bicolor"],
        ["P32", "tradescantia-spathacea-tricolor"],
        ["P35", "lithops-shared-planter"],
        ["P36", "pleiospilos-nelii"],
        ["P37", "echeveria-arctic-ice"],
        ["P39", "fittonia-albivenis-nightly"],
        ["P40", "peperomia-obtusifolia-spice-is-nice"],
        ["P41", "aglaonema-commutatum-alpine-spires"],
    ])("uses the maintained explicit portrait for %s", (id, slug) => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                plants: [
                    {
                        ...required(bootstrap.plants[0]),
                        fieldGuideUrl: "https://example.test/#contents",
                        id,
                    },
                ],
            },
        });
        const portrait = queryElement(
            window.document,
            "#plantChoiceSummary img",
            HTMLImageElement
        );

        expect(portrait.getAttribute("src")).toContain(`${slug}.svg`);
        expect(portrait.getAttribute("src")).not.toContain("contents.svg");
    });

    it.each([
        "https://gyazo.com/0123456789abcdef0123456789abcdef",
        "https://photos.app.goo.gl/example",
        "https://photos.google.com/share/example?key=abc",
    ])("accepts Photo URL %s before sending a save", (photoUrl) => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();
        queryElement(
            window.document,
            '#eventChips [data-event="Photo"]',
            HTMLElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));
        queryElement(window.document, "#photoUrl", HTMLInputElement).value =
            photoUrl;
        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );
        const saves = calls.filter(
            (call) => call.method === "saveWebObservation"
        );

        expect(saves).toHaveLength(1);
        expect(required(saves[0]).args[0].photoUrl).toBe(photoUrl);
    });

    it.each([
        // eslint-disable-next-line sdl/no-insecure-url, sonarjs/no-clear-text-protocols, unicorn/prefer-https -- Deliberate insecure-scheme rejection fixture.
        "http://gyazo.com/0123456789abcdef0123456789abcdef",
        "https://gyazo.com.evil.test/0123456789abcdef0123456789abcdef",
        "https://user@gyazo.com/0123456789abcdef0123456789abcdef",
        "https://gyazo.com:443/0123456789abcdef0123456789abcdef",
        "https://gyazo.com/0123456789ABCDEF0123456789ABCDEF",
        "https://gyazo.com/0123456789abcdef0123456789abcde",
        "https://gyazo.com/0123456789abcdef0123456789abcdef?redirect=evil",
        "https://i.gyazo.com/0123456789abcdef0123456789abcdef.jpg",
        "https://photos.app.goo.gl.evil.test/share",
        "https://photos.app.goo.gl:443/share",
        "https://photos.app.goo.gl/share with spaces",
        // eslint-disable-next-line no-script-url -- Deliberate unsafe-scheme rejection fixture.
        "javascript:alert(1)",
    ])("rejects Photo URL %s before sending a save", (photoUrl) => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();
        queryElement(
            window.document,
            '#eventChips [data-event="Photo"]',
            HTMLElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));
        queryElement(window.document, "#photoUrl", HTMLInputElement).value =
            photoUrl;
        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );
        const saves = calls.filter(
            (call) => call.method === "saveWebObservation"
        );

        expect(saves).toHaveLength(0);
        expect(window.document.body.textContent).toContain(
            "Google Photos share link or Gyazo capture link"
        );
    });

    it("offers an honest Google Photos handoff for photo links", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const link = queryElement(
            window.document,
            "#openGooglePhotos",
            HTMLAnchorElement
        );

        expect(link.href).toBe("https://photos.google.com/");
        expect(link.target).toBe("_blank");
        expect(link.rel).toContain("noopener");
    });
});

describe("garden logger portrait caching and offline reuse", () => {
    afterEach(restoreLoggerMocks);

    it("loads only visible portraits and shares one download between duplicate images", async () => {
        expect.hasAssertions();

        const fixture = portraitCacheFixture();
        const { window } = createLoggerWindow(fixture);
        const selected = queryElement(
            window.document,
            "#plantChoiceSummary img",
            HTMLImageElement
        );
        const duplicate = queryElement(
            window.document,
            '#plantChoiceList [data-plant-id="P01"] img',
            HTMLImageElement
        );
        const observer = fixture.observers[0];

        expect(fixture.fetch).not.toHaveBeenCalled();

        required(observer).show(selected, duplicate);
        await vi.waitFor(() => {
            expect(selected.src).toMatch(/^blob:/v);
        });

        expect(duplicate.src).toBe(selected.src);
        expect(fixture.fetch).toHaveBeenCalledTimes(1);
        expect(fixture.fetch).toHaveBeenCalledWith(
            expect.stringContaining(`?v=${portraitRevision}`),
            {
                cache: "force-cache",
                credentials: "omit",
                referrerPolicy: "no-referrer",
            }
        );
        expect(fixture.saved.size).toBe(1);
        expect(
            required(fixture.saved.values().toArray()[0]).headers.get(
                "X-Garden-Icon-Revision"
            )
        ).toBe(portraitRevision);

        queryElement(window.document, "#plantSearch", HTMLInputElement).value =
            "Yellow";
        queryElement(
            window.document,
            "#plantSearch",
            HTMLInputElement
        ).dispatchEvent(new window.Event("input"));

        expect(
            [...required(observer).targets].every(
                (target) => target.isConnected
            )
        ).toBe(true);
    });

    it("reuses a downloaded portrait after a reload without any network request, including offline", async () => {
        expect.hasAssertions();

        const first = portraitCacheFixture();
        const firstWindow = createLoggerWindow(first).window;
        const firstImage = queryElement(
            firstWindow.document,
            "#plantChoiceSummary img",
            HTMLImageElement
        );
        required(first.observers[0]).show(firstImage);
        await vi.waitFor(() => {
            expect(firstImage.src).toMatch(/^blob:/v);
        });

        const next = portraitCacheFixture({
            offline: true,
            saved: first.saved,
        });
        const nextWindow = createLoggerWindow(next).window;
        const nextImage = queryElement(
            nextWindow.document,
            "#plantChoiceSummary img",
            HTMLImageElement
        );
        required(next.observers[0]).show(nextImage);
        await vi.waitUntil(() => nextImage.src.startsWith("blob:"));

        expect(nextImage.src).toMatch(/^blob:/v);
        expect(next.fetch).not.toHaveBeenCalled();
    });

    it("replaces old artwork in the same cache entry when the generated revision changes", async () => {
        expect.hasAssertions();

        const key =
            "https://nick2bad4u.github.io/Gardening/assets/plant-icons/gymnocalycium-mihanovichii-variegated.svg";
        const saved = new Map([
            [
                key,
                new Response("<svg/>", {
                    headers: {
                        "Content-Type": "image/svg+xml",
                        "X-Garden-Icon-Revision": "old",
                    },
                }),
            ],
        ]);
        const fixture = portraitCacheFixture({ saved });
        const { window } = createLoggerWindow(fixture);
        const image = queryElement(
            window.document,
            "#plantChoiceSummary img",
            HTMLImageElement
        );
        required(fixture.observers[0]).show(image);
        await vi.waitFor(() => {
            expect(image.src).toMatch(/^blob:/v);
        });

        expect(fixture.fetch).toHaveBeenCalledTimes(1);
        expect(saved.size).toBe(1);
        expect(
            required(saved.get(key)).headers.get("X-Garden-Icon-Revision")
        ).toBe(portraitRevision);
    });

    it.each([
        {
            expectedSource: expect.stringMatching(/^blob:/v),
            failure: { writeFails: true },
            name: "write fails",
        },
        {
            expectedSource: expect.stringContaining(
                `.svg?v=${portraitRevision}`
            ),
            failure: { openFails: true },
            name: "open fails",
        },
        {
            expectedSource: expect.stringContaining(
                `.svg?v=${portraitRevision}`
            ),
            failure: { offline: true },
            name: "offline",
        },
    ])(
        "keeps unsent observations intact when the image cache or download fails: $name",
        async ({ expectedSource, failure }) => {
            expect.hasAssertions();

            const fixture = portraitCacheFixture(failure);
            const queue = JSON.stringify([queuedWeight()]);
            const { window } = createLoggerWindow({
                ...fixture,
                storage: { gardenLoggerObservationQueueV1: queue },
            });
            const storedQueue = window.localStorage.getItem(
                "gardenLoggerObservationQueueV1"
            );
            const image = queryElement(
                window.document,
                "#plantChoiceSummary img",
                HTMLImageElement
            );
            required(fixture.observers[0]).show(image);
            await vi.waitFor(() => {
                expect(image.getAttribute("src")).toMatch(/^(?:blob:|https:)/v);
            });

            expect(image.src).toStrictEqual(expectedSource);

            expect(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            ).toBe(storedQueue);

            image.dispatchEvent(new window.Event("error"));

            expect(
                queryElement(
                    window.document,
                    "#plantChoiceSummary svg use",
                    Element
                ).getAttribute("href")
            ).toBe("#app-icon-plant");
        }
    );
});

describe("garden logger latest weight comparison", () => {
    afterEach(restoreLoggerMocks);

    it.each([
        [
            420,
            398,
            "+22 g vs last dry",
        ],
        [
            390,
            398,
            "-8 g vs last dry",
        ],
        [
            398,
            398,
            "0 g vs last dry",
        ],
        [
            420.26,
            398.1,
            "+22.2 g vs last dry",
        ],
        [
            397.84,
            398.1,
            "-0.3 g vs last dry",
        ],
        [
            397.98,
            398,
            "0 g vs last dry",
        ],
    ])(
        "compares %s g with a last dry reading of %s g",
        (latestWeight, dryOrLowestWeight, expected) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow({
                bootstrapData: {
                    ...bootstrap,
                    plants: [
                        {
                            ...required(bootstrap.plants[0]),
                            dryOrLowestWeight,
                            latestWeight,
                        },
                    ],
                },
            });

            expect(
                queryElement(
                    window.document,
                    "#plantSummary .weight-comparison",
                    HTMLElement
                ).textContent
            ).toBe(expected);
        }
    );

    describe.each(["latestWeight", "dryOrLowestWeight"])(
        "invalid %s readings",
        (field) => {
            it.each([
                { label: "undefined" },
                { label: "null", value: null },
                { label: "empty string", value: "" },
                { label: "zero", value: 0 },
                { label: "negative number", value: -1 },
                { label: "NaN", value: NaN },
                { label: "positive Infinity", value: Infinity },
                { label: "negative Infinity", value: -Infinity },
                { label: "numeric string", value: "420" },
                { label: "nonnumeric string", value: "unknown" },
                { label: "boolean", value: true },
            ])("omits the comparison for invalid $label", ({ value }) => {
                expect.hasAssertions();

                const plant = { ...required(bootstrap.plants[0]) };
                // Exercise malformed RPC data without claiming it satisfies the fixture type.
                Reflect.set(plant, field, value);
                const { window } = createLoggerWindow({
                    bootstrapData: { ...bootstrap, plants: [plant] },
                });
                const summary = queryElement(
                    window.document,
                    "#plantSummary",
                    HTMLElement
                );

                expect(
                    queryElements(summary, ".weight-comparison", HTMLElement),
                    `${field}: ${String(value)}`
                ).toHaveLength(0);
                expect(summary.textContent).not.toContain("vs last dry");
            });
        }
    );
});

describe("garden logger watering forecasts and recent History", () => {
    afterEach(restoreLoggerMocks);

    it("separates large metric values from supporting dates and groups the watering plan", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                plants: [
                    {
                        ...required(bootstrap.plants[0]),
                        dryForecastBasis:
                            "Historical estimate · 2 learned cycles",
                        dryForecastWindow: "Sep 10–Sep 16",
                        recommendedWaterDate: "Sep 12",
                        wateringGuidance: "Confirm dry roots first.",
                    },
                ],
            },
        });
        const entry = queryElement(window.document, "#entryForm", HTMLElement);

        expect(queryElements(entry, ".metric", HTMLElement)).toHaveLength(6);
        expect(
            required(queryElements(entry, ".metric-value", HTMLElement)[2])
                .textContent
        ).toBe("398 g");
        expect(
            required(queryElements(entry, ".metric-detail", HTMLElement)[2])
                .textContent
        ).toBe("Aug 10, 2026");
        expect(
            queryElement(entry, ".forecast-date", HTMLElement).textContent
        ).toBe("Sep 12");
        expect(
            queryElement(
                entry,
                ".forecast-guidance .help-paragraph",
                HTMLElement
            ).textContent
        ).toBe("Confirm dry roots first.");
        expect(
            queryElement(entry, ".forecast-window", HTMLElement).textContent
        ).toContain("Sep 10–Sep 16");
        expect(
            queryElement(entry, ".forecast-method", HTMLElement).textContent
        ).toContain("2 learned cycles");
        expect(
            queryElement(
                entry,
                ":scope .plant-summary-heading .plant-id",
                HTMLElement
            ).textContent
        ).toBe("P01");
    });

    it("shows the selected plant's last completed dry-cycle weight", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const entry = queryElement(window.document, "#entryForm", HTMLElement);
        const dryMetric = () =>
            required(queryElements(entry, ".metric", HTMLElement)[2]);

        expect(
            queryElement(dryMetric(), ".metric-value", HTMLElement).textContent
        ).toBe("398 g");
        expect(
            queryElement(dryMetric(), ".metric-detail", HTMLElement).textContent
        ).toBe("Aug 10, 2026");

        const select = queryElement(
            window.document,
            "#plantSelect",
            HTMLSelectElement
        );
        select.value = "P02";
        select.dispatchEvent(new window.Event("change", { bubbles: true }));

        expect(
            queryElement(dryMetric(), ".metric-value", HTMLElement).textContent
        ).toBe("475 g");
        expect(
            queryElement(dryMetric(), ".metric-detail", HTMLElement).textContent
        ).toBe("Aug 2, 2026");
    });

    it("shows the learned reweigh window and forecast basis, including old-cache fallbacks", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                plants: bootstrap.plants.map((plant, index) =>
                    index === 0
                        ? {
                              ...plant,
                              dryForecastBasis:
                                  "Historical estimate · 1 learned cycle(s)",
                              dryForecastWindow: "Sep 10–Sep 25",
                          }
                        : plant
                ),
            },
        });
        const entry = queryElement(window.document, "#entryForm", HTMLElement);

        expect(
            queryElement(entry, ".forecast-window", HTMLElement).textContent
        ).toBe("Sep 10–Sep 25");
        expect(entry.textContent).toContain(
            "Historical estimate · 1 learned cycle(s)"
        );

        const select = queryElement(
            window.document,
            "#plantSelect",
            HTMLSelectElement
        );
        select.value = "P02";
        select.dispatchEvent(new window.Event("change", { bubbles: true }));

        expect(
            queryElement(entry, ".forecast-window", HTMLElement).textContent
        ).toBe("Not enough evidence yet");
        expect(entry.textContent).toContain("Needs watering-cycle data");
        expect(
            queryElements(
                entry,
                ".metric > .metric-icon svg, .metric > .help-disclosure > summary > svg",
                Element
            )
        ).toHaveLength(6);
    });

    it("restores and updates the recent-history length", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow({
            storage: { gardenLoggerRecentLimitV1: "50" },
        });

        expect(
            queryElement(window.document, "#recentLimit", HTMLSelectElement)
                .value
        ).toBe("50");
        expect(
            calls.some(
                (call) =>
                    call.method === "getRecentWebObservations" &&
                    call.args[0] === 50
            )
        ).toBe(true);

        const select = queryElement(
            window.document,
            "#recentLimit",
            HTMLSelectElement
        );
        select.value = "25";
        select.dispatchEvent(new window.Event("change", { bubbles: true }));

        expect(window.localStorage.getItem("gardenLoggerRecentLimitV1")).toBe(
            "25"
        );
    });

    it("marks recent History rows with the spreadsheet event palette key", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                recent: [
                    {
                        event: "Water",
                        name: "Moon cactus",
                        observedAt: "Sep 4, 2026",
                        plantId: "P01",
                        weight: "",
                        weightState: "",
                    },
                    {
                        event: "Pest",
                        name: "Yellow tower cactus",
                        observedAt: "Sep 3, 2026",
                        plantId: "P02",
                        weight: "",
                        weightState: "",
                    },
                ],
            },
        });
        const rows = [
            ...queryElements(
                window.document,
                "#recentList .recent-item",
                HTMLElement
            ),
        ];

        expect(
            structuredClone(rows.map(({ dataset }) => dataset["event"]))
        ).toStrictEqual(["Water", "Pest"]);
        expect(
            structuredClone(
                rows.map(
                    (row) =>
                        queryElement(row, ".event-badge", HTMLElement)
                            .textContent
                )
            )
        ).toStrictEqual(["Water", "Pest"]);
        expect(html).toContain("--event-bg: #d9eefc;");
        expect(html).toContain("--event-ink: #7a1d1d;");
        expect(html).toContain("--event-accent: #2f8fca;");
        expect(html).toContain("var(--event-accent) 10%");
        expect(html).not.toContain("var(--event-bg) 74%");
    });
});

describe("garden logger local History loading and portraits", () => {
    afterEach(restoreLoggerMocks);

    it("keeps entries and the form usable while loading, and ignores older successes and failures", () => {
        expect.hasAssertions();

        const { behaviors, window } = createLoggerWindow({
            bootstrapData: { ...bootstrap, recent: [recentExample] },
        });
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getRecentWebObservations">[]} */
        const pending = [];
        behaviors.getRecentWebObservations = (handlers) => {
            pending.push(handlers);
        };
        const list = queryElement(window.document, "#recentList", HTMLElement);
        const original = required(list.firstElementChild);
        const status = queryElement(
            window.document,
            "#recentStatus",
            HTMLElement
        );
        changeRecentLimit(window, "25");

        expect(status.textContent).toContain("Loading 25");
        expect(status.getAttribute("role")).toBe("status");
        expect(status.dataset["loading"]).toBe("true");
        expect(list.getAttribute("aria-busy")).toBe("true");
        expect(list.firstElementChild).toBe(original);
        expect(
            queryElement(window.document, "#weight", HTMLInputElement).disabled
        ).toBe(false);
        expect(
            queryElement(window.document, "#saveButton", HTMLButtonElement)
                .disabled
        ).toBe(false);

        changeRecentLimit(window, "50");
        required(pending[0]).success([{ ...recentExample, weight: 999 }]);

        expect(list.firstElementChild).toBe(original);
        expect(status.textContent).toContain("Loading 50");

        required(pending[1]).success([{ ...recentExample, weight: 410 }]);

        expect(list.textContent).toContain("410 g");
        expect(list.getAttribute("aria-busy")).toBe("false");
        expect(status.dataset["loading"]).toBe("false");

        required(pending[0]).failure(new Error("Old failure"));
        required(pending[0]).success([{ ...recentExample, weight: 999 }]);

        expect(status.textContent).toBe("Showing 1 recent entry.");
        expect(list.textContent).not.toContain("999");
    });

    it("accepts History after 75 seconds and lets newer filters supersede a pending read", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { behaviors, window } = createLoggerWindow({
            bootstrapData: { ...bootstrap, recent: [recentExample] },
        });
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getRecentWebObservations">[]} */
        const pending = [];
        behaviors.getRecentWebObservations = (handlers) => {
            pending.push(handlers);
        };
        changeRecentLimit(window, "25");
        vi.advanceTimersByTime(75_000);
        required(pending[0]).success([{ ...recentExample, weight: 418 }]);
        const list = queryElement(window.document, "#recentList", HTMLElement);

        expect(list.textContent).toContain("418 g");
        expect(list.getAttribute("aria-busy")).toBe("false");

        changeRecentLimit(window, "50");
        changeRecentLimit(window, "100");
        required(pending[2]).success([{ ...recentExample, weight: 417 }]);
        required(pending[1]).success([{ ...recentExample, weight: 999 }]);

        expect(list.textContent).toContain("417 g");
        expect(list.textContent).not.toContain("999 g");
    });

    it("announces failure, invalid response, timeout and offline locally without losing entries", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { behaviors, calls, window } = createLoggerWindow({
            bootstrapData: { ...bootstrap, recent: [recentExample] },
        });
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getRecentWebObservations">[]} */
        const pending = [];
        behaviors.getRecentWebObservations = (handlers) => {
            pending.push(handlers);
        };
        const list = queryElement(window.document, "#recentList", HTMLElement);
        const original = required(list.firstElementChild);
        const status = queryElement(
            window.document,
            "#recentStatus",
            HTMLElement
        );
        changeRecentLimit(window, "25");
        required(pending[0]).failure(new Error("Unavailable"));

        expect(status.textContent).toContain("Could not refresh History");
        expect(status.dataset["loading"]).toBe("false");
        expect(list.firstElementChild).toBe(original);

        changeRecentLimit(window, "50");
        required(pending[1]).success(null);

        expect(status.textContent).toContain("response was unavailable");
        expect(list.firstElementChild).toBe(original);

        changeRecentLimit(window, "100");
        vi.advanceTimersByTime(120_000);

        expect(status.textContent).toContain("timed out");

        required(pending[2]).success([]);

        expect(list.firstElementChild).toBe(original);

        changeRecentLimit(window, "10");
        Object.defineProperty(window.navigator, "onLine", {
            configurable: true,
            value: false,
        });
        window.dispatchEvent(new window.Event("offline"));

        expect(status.textContent).toContain("Offline");
        expect(list.getAttribute("aria-busy")).toBe("false");

        required(pending[3]).success([]);

        expect(list.firstElementChild).toBe(original);

        const count = calls.length;
        changeRecentLimit(window, "25");

        expect(calls).toHaveLength(count);
        expect(status.textContent).toContain(
            "keeping previous History entries"
        );
    });

    it("keeps the History controls visible after an empty response", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        changeRecentLimit(window, "25");

        expect(
            queryElement(window.document, "#recentStatus", HTMLElement)
                .textContent
        ).toBe("No recent entries.");
        expect(
            queryElement(window.document, "#recentCard", HTMLElement).hidden
        ).toBe(false);
        expect(
            queryElement(window.document, "#recentLimit", HTMLSelectElement)
                .disabled
        ).toBe(false);
    });

    it("does not let a delayed bootstrap replace a more recent History selection", () => {
        expect.hasAssertions();

        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">[]} */
        const pendingBootstrap = [];
        const { behaviors, window } = createLoggerWindow({
            bootstrapBehavior: (handlers) => {
                pendingBootstrap.push(handlers);
            },
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap: { ...bootstrap, recent: [recentExample] },
                    savedAt: Date.now(),
                }),
            },
        });
        behaviors.getRecentWebObservations = ({ success }) => {
            success([{ ...recentExample, weight: 409 }]);
        };
        changeRecentLimit(window, "25");
        changeRecentLimit(window, "10");
        required(pendingBootstrap[0]).success({
            ...bootstrap,
            recent: [recentExample],
        });

        expect(
            queryElement(window.document, "#recentList", HTMLElement)
                .textContent
        ).toContain("409 g");
    });

    it("reuses one portrait download in History and both pickers, and falls back for unknown or failed artwork", async () => {
        expect.hasAssertions();

        const fixture = portraitCacheFixture();
        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                recent: [
                    recentExample,
                    { ...recentExample, name: "Unknown", plantId: "P99" },
                ],
            },
            configureWindow: fixture.configureWindow,
            storage: { gardenLoggerPlantPickerModeV1: "labels" },
        });
        const images = queryElements(
            window.document,
            '#recentList img, #labelPicker [data-plant-id="P01"] img, #plantChoiceSummary img',
            HTMLImageElement
        );

        expect(images).toHaveLength(4);

        required(fixture.observers[0]).show(...images);
        await vi.waitFor(() => {
            expect(images.every((image) => image.src.startsWith("blob:"))).toBe(
                true
            );
        });

        expect(fixture.fetch).toHaveBeenCalledTimes(1);

        const sources = new Set(images.map((image) => image.src));

        expect(sources.size).toBe(1);

        const rows = queryElements(
            window.document,
            ".recent-item",
            HTMLElement
        );

        expect(
            queryElement(required(rows[0]), ".recent-plant", HTMLElement)
                .firstElementChild
        ).toBe(images[3]);
        expect(
            queryElement(
                required(rows[1]),
                ".recent-portrait use",
                Element
            ).getAttribute("href")
        ).toBe("#app-icon-plant");

        queryElement(
            required(rows[0]),
            ".recent-portrait",
            HTMLImageElement
        ).dispatchEvent(new window.Event("error"));

        expect(
            queryElement(
                required(rows[0]),
                ".recent-portrait use",
                Element
            ).getAttribute("href")
        ).toBe("#app-icon-plant");
    });
});

describe("garden logger selection and portrait stability", () => {
    afterEach(restoreLoggerMocks);

    it("keeps six summary metrics above the picker and updates details below the save controls", () => {
        expect.hasAssertions();

        const data = workflowBootstrap();
        const second = required(data.plants[1]);
        second.weightSeries = {
            ...required(second.weightSeries),
            points: [
                {
                    breakBefore: false,
                    observationId: "second-plant-reading",
                    observedAt: "2026-09-05T17:00:00.000Z",
                    weight: 510,
                },
            ],
        };
        const { window } = createLoggerWindow({
            bootstrapData: data,
            storage: { gardenLoggerPlantPickerModeV1: "labels" },
        });
        const summary = queryElement(
            window.document,
            "#plantSummary",
            HTMLElement
        );
        const details = queryElement(
            window.document,
            "#plantDetails",
            HTMLElement
        );
        const metrics = queryElements(summary, ".metric", HTMLElement);

        expect(metrics).toHaveLength(6);
        expect(required(metrics[0]).textContent).toContain("Last water");
        expect(required(metrics[5]).textContent).toContain("Cycle avg loss");
        expect(
            summary.querySelector(
                ".activity-counts, .plant-forecast, .weight-chart, .plant-links, .plant-photos"
            )
        ).toBeNull();
        expect(details.previousElementSibling?.previousElementSibling).toBe(
            queryElement(window.document, "#entryForm > .actions", HTMLElement)
        );
        expect(
            details.compareDocumentPosition(
                queryElement(window.document, "#recentCard", HTMLElement)
            )
        ).toBe(4);
        expect(details.querySelectorAll(".chart-point")).toHaveLength(4);
        expect(
            details.querySelectorAll(
                ".activity-counts, .plant-forecast, .plant-links"
            )
        ).toHaveLength(3);

        queryElement(
            window.document,
            '#labelPicker [data-plant-id="P02"]',
            HTMLButtonElement
        ).click();

        expect(summary.textContent).toContain("Yellow tower cactus");
        expect(summary.textContent).toContain("510 g");
        expect(details.textContent).toContain("Yellow tower cactus · F3");
        expect(details.textContent).not.toContain("Moon cactus");
        expect(details.querySelectorAll(".chart-point")).toHaveLength(1);
        expect(details.querySelectorAll(".plant-display-tools")).toHaveLength(
            1
        );

        const search = queryElement(
            window.document,
            "#plantSearch",
            HTMLInputElement
        );
        search.value = "no matching plant";
        search.dispatchEvent(new window.Event("input", { bubbles: true }));

        expect(details.hidden).toBe(true);
        expect(details.childElementCount).toBe(0);
        expect(summary.textContent).toContain("No plants match that search.");

        search.value = "P01";
        search.dispatchEvent(new window.Event("input", { bubbles: true }));

        expect(details.hidden).toBe(false);
        expect(details.querySelectorAll(".chart-point")).toHaveLength(4);
    });

    it.each([
        {
            expectedScroll: [[{ behavior: "instant", top: 29 }]],
            mode: "visible",
            pickerMode: "labels",
            top: 120,
        },
        {
            expectedScroll: [],
            mode: "outside",
            pickerMode: "labels",
            top: -500,
        },
        { expectedScroll: [], mode: "list", pickerMode: "list", top: 120 },
    ])(
        "preserves the label grid position only when the picker is visible ($mode)",
        ({ expectedScroll, pickerMode, top }) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow({
                storage: {
                    gardenLoggerPlantPickerModeV1: pickerMode,
                },
            });
            const picker = queryElement(
                window.document,
                "#labelPicker",
                HTMLElement
            );
            vi.spyOn(picker, "getBoundingClientRect")
                .mockReturnValueOnce(new DOMRect(20, top, 300, 400))
                .mockReturnValue(new DOMRect(20, top + 29, 300, 400));
            const scroll = vi
                .spyOn(window, "scrollBy")
                .mockImplementation(() => {});
            const target =
                pickerMode === "list" ? "#plantChoiceList" : "#labelPicker";

            queryElement(
                window.document,
                `${target} [data-plant-id="P02"]`,
                HTMLButtonElement
            ).click();

            expect(
                queryElement(window.document, "#plantSelect", HTMLSelectElement)
                    .value
            ).toBe("P02");
            expect(structuredClone(scroll.mock.calls)).toStrictEqual(
                expectedScroll
            );
        }
    );

    it("puts the summary above both pickers and immediately names tapped labels without replacing portraits", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            storage: { gardenLoggerPlantPickerModeV1: "labels" },
        });
        const summary = queryElement(
            window.document,
            "#plantSummary",
            HTMLElement
        );
        const picker = queryElement(
            window.document,
            "#labelPicker",
            HTMLElement
        );
        const name = queryElement(
            window.document,
            "#plantPickerName",
            HTMLElement
        );
        const button = queryElement(
            picker,
            '[data-plant-id="P02"]',
            HTMLButtonElement
        );
        const portrait = queryElement(button, "img", HTMLImageElement);
        for (const id of [
            "listPicker",
            "labelPicker",
            "listPickerMode",
            "labelPickerMode",
        ]) {
            expect(
                summary.compareDocumentPosition(
                    queryElement(window.document, `#${id}`, HTMLElement)
                )
            ).toBe(4);
        }
        button.dispatchEvent(
            new window.PointerEvent("pointerover", {
                bubbles: true,
                pointerType: "mouse",
            })
        );

        expect(name.textContent).toBe("Plant: Yellow tower cactus F3");
        expect(
            queryElement(window.document, "#plantSelect", HTMLSelectElement)
                .value
        ).toBe("P01");

        button.focus();

        expect(name.textContent).toContain("Yellow tower cactus");

        button.click();

        expect(name.textContent).toBe("Selected: Yellow tower cactus F3");

        button.dispatchEvent(new window.Event("focusin", { bubbles: true }));

        expect(name.textContent).toBe("Selected: Yellow tower cactus F3");
        expect(queryElement(button, "img", HTMLImageElement)).toBe(portrait);
        expect(button.getAttribute("aria-label")).toContain(
            "Yellow tower cactus"
        );
        expect(window.document.activeElement).toBe(button);
    });

    it("names bulk label taps and focus without toggling twice or leaving stale selection text", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            storage: { gardenLoggerBulkPickerModeV1: "labels" },
        });
        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).click();
        const button = queryElement(
            window.document,
            '#bulkPlantList [data-bulk-plant-id="P02"]',
            HTMLButtonElement
        );
        const name = queryElement(
            window.document,
            "#bulkPickerName",
            HTMLElement
        );
        const portrait = queryElement(button, "img", HTMLImageElement);
        button.focus();

        expect(name.textContent).toBe("Not selected: Yellow tower cactus · F3");

        button.click();

        expect(name.textContent).toBe("Selected: Yellow tower cactus · F3");
        expect(button.getAttribute("aria-pressed")).toBe("true");
        expect(queryElement(button, "img", HTMLImageElement)).toBe(portrait);

        queryElement(window.document, "#bulkClear", HTMLButtonElement).click();

        expect(name.textContent).toBe("Not selected: Yellow tower cactus · F3");
    });

    it("keeps list portrait nodes connected across repeated selections", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const buttons = queryElements(
            window.document,
            "#plantChoiceList button",
            HTMLButtonElement
        );
        const portraits = buttons.map((button) =>
            queryElement(button, "img", HTMLImageElement)
        );
        for (const button of [
            required(buttons[1]),
            required(buttons[0]),
            required(buttons[1]),
        ]) {
            button.click();

            expect(
                queryElements(
                    window.document,
                    "#plantChoiceList button",
                    HTMLButtonElement
                )
            ).toStrictEqual(buttons);
            expect(
                buttons.map((item) =>
                    queryElement(item, "img", HTMLImageElement)
                )
            ).toStrictEqual(portraits);
        }
    });
});

describe("garden logger help disclosures", () => {
    afterEach(restoreLoggerMocks);

    it("opens only one help panel across clicks, focus and hover, clearing old pins", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const first = queryElement(
            window.document,
            ".forecast-heading .help-disclosure",
            HTMLDetailsElement
        );
        const second = queryElement(
            window.document,
            ".forecast-reweigh",
            HTMLDetailsElement
        );
        const firstTrigger = queryElement(first, "summary", HTMLElement);
        const secondTrigger = queryElement(second, "summary", HTMLElement);
        firstTrigger.click();
        secondTrigger.click();

        expect(
            queryElements(
                window.document,
                ".help-disclosure[open]",
                HTMLDetailsElement
            )
        ).toStrictEqual([second]);
        expect(first.dataset["pinned"]).toBe("false");

        firstTrigger.focus();

        expect(
            queryElements(
                window.document,
                ".help-disclosure[open]",
                HTMLDetailsElement
            )
        ).toStrictEqual([first]);
        expect(second.dataset["pinned"]).toBe("false");

        firstTrigger.click();
        second.dispatchEvent(
            new window.PointerEvent("pointerenter", { pointerType: "mouse" })
        );

        expect(
            queryElements(
                window.document,
                ".help-disclosure[open]",
                HTMLDetailsElement
            )
        ).toStrictEqual([second]);
        expect(first.dataset["pinned"]).toBe("false");

        firstTrigger.click();

        expect(
            queryElements(
                window.document,
                ".help-disclosure[open]",
                HTMLDetailsElement
            )
        ).toStrictEqual([first]);
        expect(first.dataset["pinned"]).toBe("true");
    });

    it.each(["pointerdown", "click"])(
        "dismisses pinned help on outside %s without consuming the other control's input",
        (eventType) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow();
            const help = queryElement(
                window.document,
                ".forecast-heading .help-disclosure",
                HTMLDetailsElement
            );
            queryElement(help, "summary", HTMLElement).click();
            const control = queryElement(
                window.document,
                '#eventChips [data-event="Check"]',
                HTMLButtonElement
            );
            control.getBoundingClientRect = () => new DOMRect(10, 100, 180, 48);
            const event = new window.PointerEvent(eventType, {
                bubbles: true,
                cancelable: true,
                clientX: 90,
                clientY: 120,
                detail: 1,
                pointerType: "touch",
            });
            control.dispatchEvent(event);

            expect(event.defaultPrevented).toBe(false);
            expect(help.open).toBe(false);
            expect(help.dataset["pinned"]).toBe("false");
            expect(control.disabled).toBe(false);
            expect(window.document.documentElement.className).not.toContain(
                "mobile-hit-recovery"
            );

            const pressed = control.getAttribute("aria-pressed");
            control.click();

            expect(control.getAttribute("aria-pressed")).not.toBe(pressed);
        }
    );

    it.each([
        {
            action: "close button",
            dismiss: (
                /** @type {Window} */ _window,
                /** @type {HTMLButtonElement} */ close
            ) => {
                close.click();
            },
        },
        {
            action: "Escape",
            dismiss: (
                /** @type {Window} */ window,
                /** @type {HTMLButtonElement} */ close
            ) => {
                close.dispatchEvent(
                    new window.KeyboardEvent("keydown", {
                        bubbles: true,
                        key: "Escape",
                    })
                );
            },
        },
    ])(
        "restores trigger focus after $action inside help without reopening",
        ({ dismiss }) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow();
            const help = queryElement(
                window.document,
                ".forecast-heading .help-disclosure",
                HTMLDetailsElement
            );
            const trigger = queryElement(help, "summary", HTMLElement);
            const close = queryElement(help, ".help-close", HTMLButtonElement);
            trigger.click();
            close.focus();

            expect(window.document.activeElement).toBe(close);
            expect(help.open).toBe(true);

            dismiss(window, close);

            expect(help.open).toBe(false);
            expect(help.dataset["pinned"]).toBe("false");
            expect(window.document.activeElement).toBe(trigger);

            trigger.click();

            expect(help.open).toBe(true);
        }
    );

    it("closes pinned help when keyboard focus moves to another control", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const help = queryElement(
            window.document,
            ".forecast-heading .help-disclosure",
            HTMLDetailsElement
        );
        queryElement(help, "summary", HTMLElement).click();
        queryElement(help, ".help-close", HTMLButtonElement).focus();
        const outside = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        outside.focus();

        expect(window.document.activeElement).toBe(outside);
        expect(help.open).toBe(false);
        expect(help.dataset["pinned"]).toBe("false");
    });

    it.each(["page", "ancestor"])(
        "closes help on %s scroll but permits scrolling inside its text",
        (target) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow();
            const help = queryElement(
                window.document,
                ".forecast-heading .help-disclosure",
                HTMLDetailsElement
            );
            queryElement(help, "summary", HTMLElement).click();
            const panel = queryElement(help, ".help-text", HTMLElement);
            for (const inside of [
                panel,
                queryElement(panel, ".help-paragraph", HTMLElement),
            ]) {
                const scroll = new window.Event("scroll", { cancelable: true });
                inside.dispatchEvent(scroll);

                expect(help.open).toBe(true);
                expect(scroll.defaultPrevented).toBe(false);
            }
            const outside =
                target === "page"
                    ? window.document
                    : queryElement(
                          window.document,
                          "#plantSummary",
                          HTMLElement
                      );
            const scroll = new window.Event("scroll", { cancelable: true });
            outside.dispatchEvent(scroll);

            expect(help.open).toBe(false);
            expect(help.dataset["pinned"]).toBe("false");
            expect(scroll.defaultPrevented).toBe(false);
        }
    );

    it.each(["resize", "orientationchange"])(
        "closes help when the window receives %s",
        (eventType) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow();
            const help = queryElement(
                window.document,
                ".forecast-heading .help-disclosure",
                HTMLDetailsElement
            );
            queryElement(help, "summary", HTMLElement).click();
            window.dispatchEvent(new window.Event(eventType));

            expect(help.open).toBe(false);
            expect(help.dataset["pinned"]).toBe("false");
        }
    );

    it.each(["resize", "scroll"])(
        "closes help on supported visual viewport %s events",
        (eventType) => {
            expect.hasAssertions();

            const viewport = Object.assign(new EventTarget(), {
                height: 844,
                offsetLeft: 0,
                offsetTop: 0,
                width: 390,
            });
            const { window } = createLoggerWindow({
                configureWindow: (target) => {
                    // Happy DOM has no visual viewport; provide its event surface before startup.
                    Object.defineProperty(target, "visualViewport", {
                        value: viewport,
                    });
                },
            });
            const help = queryElement(
                window.document,
                ".forecast-heading .help-disclosure",
                HTMLDetailsElement
            );
            queryElement(help, "summary", HTMLElement).click();
            viewport.dispatchEvent(new window.Event(eventType));

            expect(help.open).toBe(false);
            expect(help.dataset["pinned"]).toBe("false");
        }
    );

    it("gives transient help a leave grace period and cancels dismissal on pointer re-entry", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { window } = createLoggerWindow();
        const help = queryElement(
            window.document,
            ".forecast-heading .help-disclosure",
            HTMLDetailsElement
        );
        help.dispatchEvent(
            new window.PointerEvent("pointerenter", { pointerType: "mouse" })
        );
        help.dispatchEvent(
            new window.PointerEvent("pointerleave", { pointerType: "mouse" })
        );
        vi.advanceTimersByTime(100);

        expect(help.open).toBe(true);

        help.dispatchEvent(
            new window.PointerEvent("pointerenter", { pointerType: "mouse" })
        );
        vi.advanceTimersByTime(200);

        expect(help.open).toBe(true);

        help.dispatchEvent(
            new window.PointerEvent("pointerleave", { pointerType: "mouse" })
        );
        vi.advanceTimersByTime(200);

        expect(help.open).toBe(false);

        queryElement(help, "summary", HTMLElement).click();
        help.dispatchEvent(
            new window.PointerEvent("pointerleave", { pointerType: "mouse" })
        );
        vi.advanceTimersByTime(200);

        expect(help.open).toBe(true);
        expect(help.dataset["pinned"]).toBe("true");
    });

    it.each(["touch", "pen"])("ignores %s hover for help", (pointerType) => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const help = queryElement(
            window.document,
            ".forecast-heading .help-disclosure",
            HTMLDetailsElement
        );
        help.dispatchEvent(
            new window.PointerEvent("pointerenter", { pointerType })
        );

        expect(help.open).toBe(false);
    });

    it("opens care help by tap, hover or keyboard focus and closes with Escape without capturing touch scroll", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const help = queryElement(
            window.document,
            ".forecast-heading .help-disclosure",
            HTMLDetailsElement
        );
        const trigger = queryElement(help, "summary", HTMLElement);

        expect(trigger.textContent).toBe("Water date*");
        expect(help.open).toBe(false);

        help.dispatchEvent(
            new window.PointerEvent("pointerenter", { pointerType: "touch" })
        );

        expect(help.open).toBe(false);

        const scroll = new window.Event("touchmove", {
            bubbles: true,
            cancelable: true,
        });
        trigger.dispatchEvent(scroll);

        expect(scroll.defaultPrevented).toBe(false);

        trigger.click();

        expect(help.open).toBe(true);
        expect(help.textContent).toContain("Confirm actual dryness");

        trigger.click();

        expect(help.open).toBe(false);

        help.dispatchEvent(
            new window.PointerEvent("pointerenter", { pointerType: "mouse" })
        );

        expect(help.open).toBe(true);

        window.document.dispatchEvent(
            new window.KeyboardEvent("keydown", {
                bubbles: true,
                key: "Escape",
            })
        );

        expect(help.open).toBe(false);

        trigger.focus();

        expect(help.open).toBe(true);

        trigger.dispatchEvent(
            new window.KeyboardEvent("keydown", {
                bubbles: true,
                key: "Escape",
            })
        );

        expect(help.open).toBe(false);
        expect(window.document.activeElement).toBe(trigger);

        trigger.blur();
        trigger.focus();

        expect(help.open).toBe(true);

        trigger.blur();

        expect(help.open).toBe(false);
    });
});

describe("garden logger activity metrics and guidance", () => {
    afterEach(restoreLoggerMocks);

    it.each([
        [
            "Reference reached + observed plateau — inspect moisture",
            "care",
            "independent",
        ],
        [
            "Observed plateau — inspect moisture",
            "care",
            "sustained slowdown",
        ],
        [
            "Previous weight reference reached — inspect moisture",
            "weight",
            "previous pre-watering weight",
        ],
        [
            "Undated watering / repot — check records",
            "caution",
            "no usable date",
        ],
        [
            "Need a completed dry cycle",
            "info",
            "do not water just to create a reference",
        ],
        [
            "Current-cycle curve · 4 readings",
            "growth",
            "current watering cycle",
        ],
        [
            "Current curve + history · 2 cycles",
            "tracker",
            "blends current-cycle",
        ],
        [
            "Historical estimate · 3 cycles",
            "history",
            "relies mainly",
        ],
        [
            "Insufficient data",
            "info",
            "not enough reliable",
        ],
        [
            "Conflicting upward readings",
            "caution",
            "Readings conflict",
        ],
        [
            "Current cycle differs — reweigh",
            "caution",
            "Readings conflict",
        ],
        [
            "Recheck wet / dry anchors",
            "caution",
            "before or after watering",
        ],
        [
            "Blended historical estimate",
            "tracker",
            "blends current-cycle",
        ],
        [
            "Partial / spot watering — reweigh",
            "care",
            "whole-pot wet anchor",
        ],
    ])("explains %s with its existing icon", (basis, icon, explanation) => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                plants: [
                    {
                        ...required(bootstrap.plants[0]),
                        dryForecastBasis: basis,
                    },
                ],
            },
        });
        const help = queryElement(
            window.document,
            ".forecast-basis",
            HTMLDetailsElement
        );

        expect(queryElement(help, "summary", HTMLElement).textContent).toBe(
            "Forecast basis"
        );
        expect(
            queryElement(window.document, ".forecast-method", HTMLElement)
                .textContent
        ).toBe(basis);
        expect(queryElement(help, "use", Element).getAttribute("href")).toBe(
            `#app-icon-${icon}`
        );
        expect(
            queryElement(help, ".help-text", HTMLElement).textContent
        ).toContain(explanation);
    });

    it.each([
        "single",
        "bulk",
        "queue",
    ])(
        "refreshes plant totals and clears the previous cycle after a %s save",
        (mode) => {
            expect.hasAssertions();

            const activitySummary = {
                averageDryDownGramsPerDay: 50,
                averageWaterIntervalDays: 10,
                dryDownDays: 2,
                dryDownReadingCount: 3,
                recentDryDownDays: 1,
                recentDryDownGramsPerDay: 30,
                totalMeasurements: 1,
                totalWaterings: 2,
                totalWeights: 3,
                waterIntervalCount: 1,
            };
            const plant = { ...required(bootstrap.plants[0]), activitySummary };
            const { behaviors, calls, window } = createLoggerWindow({
                bootstrapData: { ...bootstrap, plants: [plant] },
                storage:
                    mode === "queue"
                        ? {
                              gardenLoggerObservationQueueV1: JSON.stringify([
                                  queuedWeight(),
                              ]),
                          }
                        : {},
            });
            /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">[]} */
            const pending = [];
            behaviors.getWebAppBootstrap = (handlers) => {
                pending.push(handlers);
            };
            behaviors.saveWebObservation = ({ success }) => {
                success({ message: "Saved" });
            };
            behaviors.saveBulkCareObservation = ({ success }) => {
                success({ message: "Saved" });
            };
            behaviors.saveWebObservationBatch = ({ args, success }) => {
                success({
                    failedCount: 0,
                    ok: true,
                    results: args[0].map(({ requestId }) => ({
                        ok: true,
                        requestId,
                    })),
                    savedCount: args[0].length,
                });
            };
            confirmSummarySave(window, mode);

            expect(pending).toHaveLength(1);
            expect(
                queryElement(window.document, "#saveButton", HTMLButtonElement)
                    .disabled
            ).toBe(false);

            required(pending[0]).success({
                ...bootstrap,
                plants: [
                    {
                        ...plant,
                        activitySummary: {
                            ...activitySummary,
                            averageDryDownGramsPerDay: "",
                            dryDownDays: "",
                            dryDownReadingCount: 1,
                            totalMeasurements: 2,
                            totalWaterings: 3,
                            totalWeights: 4,
                        },
                    },
                ],
                recent: [recentExample],
            });

            expect(
                queryElements(
                    window.document,
                    ".activity-count .metric-value",
                    HTMLElement
                ).map((element) => element.textContent)
            ).toStrictEqual([
                "3",
                "2",
                "4",
            ]);
            expect(
                required(
                    queryElements(
                        window.document,
                        ".metrics .metric-value",
                        HTMLElement
                    )[5]
                ).textContent
            ).toBe("—");
            expect(
                queryElement(window.document, "#recentList", HTMLElement)
                    .textContent
            ).toContain("430 g");
            expect(
                calls.filter(
                    ({ method }) => method === "getRecentWebObservations"
                )
            ).toHaveLength(0);
        }
    );

    it("keeps the newest saved plant summary and an in-progress weight when refreshes arrive out of order", () => {
        expect.hasAssertions();

        /** @type {import("../logger-fixtures.d.ts").Bootstrap} */
        const wateringBootstrap = {
            ...bootstrap,
            plants: bootstrap.plants.map((plant) => ({
                ...plant,
                lastWateredDayKey: "2026-08-14",
                lastWateredNutrientStreakCount: 2,
                lastWateredNutrientsUsed: "Yes",
            })),
            timeZone: "America/New_York",
            wateringAgesAvailable: true,
        };
        const { behaviors, window } = createLoggerWindow({
            bootstrapData: wateringBootstrap,
            storage: { gardenLoggerWaterAgesVisibleV1: "shown" },
        });
        const ageSelector = "#plantChoiceSummary .water-age";
        const streakSelector = "#plantChoiceSummary .watering-streak";
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">[]} */
        const pending = [];
        behaviors.getWebAppBootstrap = (handlers) => {
            pending.push(handlers);
        };
        behaviors.saveWebObservation = ({ success }) => {
            success({ message: "Saved" });
        };
        confirmSummarySave(window, "single");
        confirmSummarySave(window, "single");

        expect(
            queryElement(window.document, ageSelector, HTMLElement).textContent
        ).toBe("1 day since watered");
        expect(
            queryElement(
                window.document,
                streakSelector,
                HTMLElement
            ).getAttribute("aria-label")
        ).toBe("2 waterings in a row with nutrients");

        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        weight.value = "333";

        expect(pending).toHaveLength(2);

        required(pending[1]).success({
            ...wateringBootstrap,
            plants: [
                {
                    ...required(wateringBootstrap.plants[0]),
                    activitySummary: {
                        averageDryDownGramsPerDay: "",
                        averageWaterIntervalDays: 10,
                        dryDownDays: "",
                        dryDownReadingCount: 1,
                        recentDryDownDays: "",
                        recentDryDownGramsPerDay: "",
                        totalMeasurements: 2,
                        totalWaterings: 3,
                        totalWeights: 5,
                        waterIntervalCount: 2,
                    },
                    lastWateredDayKey: "2026-08-15",
                    lastWateredNutrientStreakCount: 1,
                    lastWateredNutrientsUsed: "No",
                },
            ],
        });
        required(pending[0]).success(wateringBootstrap);

        expect(
            queryElement(window.document, ageSelector, HTMLElement).textContent
        ).toBe("0 days since watered");
        expect(
            queryElement(
                window.document,
                streakSelector,
                HTMLElement
            ).getAttribute("aria-label")
        ).toBe("1 watering in a row without nutrients");

        expect(
            queryElements(
                window.document,
                ".activity-count .metric-value",
                HTMLElement
            ).map((element) => element.textContent)
        ).toStrictEqual([
            "3",
            "2",
            "5",
        ]);
        expect(weight.value).toBe("333");
        expect(
            queryElement(window.document, "#saveButton", HTMLButtonElement)
                .disabled
        ).toBe(false);
    });

    it("shows rounded interval and whole-cycle loss with aligned event totals and evidence explanations", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                plants: [
                    {
                        ...required(bootstrap.plants[0]),
                        activitySummary: {
                            averageDryDownGramsPerDay: 3.678,
                            averageWaterIntervalDays: 12.345,
                            dryDownDays: 5.678,
                            dryDownReadingCount: 4,
                            recentDryDownDays: 2.345,
                            recentDryDownGramsPerDay: 1.678,
                            totalMeasurements: 7,
                            totalWaterings: 5,
                            totalWeights: 19,
                            waterIntervalCount: 4,
                        },
                    },
                ],
            },
        });
        const metrics = queryElements(
            window.document,
            ".metrics .metric",
            HTMLElement
        );

        expect(metrics).toHaveLength(6);
        expect(
            queryElement(required(metrics[4]), ".metric-value", HTMLElement)
                .textContent
        ).toBe("12.3 days");
        expect(
            queryElement(required(metrics[5]), ".metric-value", HTMLElement)
                .textContent
        ).toBe("3.7 g/day");
        expect(required(metrics[4]).textContent).toContain("4 intervals");
        expect(required(metrics[5]).textContent).toContain("over 5.7 days");
        expect(required(metrics[5]).textContent).toContain(
            "whole-pot mass loss"
        );
        expect(required(metrics[5]).textContent).toContain("Drying can slow");
        expect(required(metrics[5]).textContent).toContain(
            "Last interval: 1.7 g/day over 2.3 days"
        );

        const counts = queryElements(
            window.document,
            ".activity-counts .activity-count",
            HTMLElement
        );

        expect(counts).toHaveLength(3);
        expect(
            counts.map(
                (count) =>
                    queryElement(count, ".metric-value", HTMLElement)
                        .textContent
            )
        ).toStrictEqual([
            "5",
            "7",
            "19",
        ]);
        expect(required(counts[1]).textContent).toContain(
            "both height and width counts once"
        );
        expect(required(counts[2]).textContent).toContain(
            "Estimates and removed records are excluded"
        );
    });

    it("keeps blank or invalid rates unknown, preserves real zero totals, and rounds tiny positive loss honestly", () => {
        expect.hasAssertions();

        /** @type {(number | "")[]} */
        const unavailable = [
            "",
            0,
            -1,
            NaN,
            Infinity,
        ];
        for (const rate of [...unavailable, 0.03]) {
            const { window } = createLoggerWindow({
                bootstrapData: {
                    ...bootstrap,
                    plants: [
                        {
                            ...required(bootstrap.plants[0]),
                            activitySummary: {
                                averageDryDownGramsPerDay: rate,
                                averageWaterIntervalDays: "",
                                dryDownDays: "",
                                dryDownReadingCount: 0,
                                recentDryDownDays: "",
                                recentDryDownGramsPerDay: "",
                                totalMeasurements: 0,
                                totalWaterings: 0,
                                totalWeights: 0,
                                waterIntervalCount: 0,
                            },
                        },
                    ],
                },
            });
            const values = queryElements(
                window.document,
                ".metrics .metric-value",
                HTMLElement
            );

            expect(required(values[4]).textContent).toBe("—");
            expect(required(values[5]).textContent).toBe(
                rate === 0.03 ? "<0.1 g/day" : "—"
            );
            expect(
                queryElements(
                    window.document,
                    ".activity-counts .metric-value",
                    HTMLElement
                ).map((value) => value.textContent)
            ).toStrictEqual([
                "0",
                "0",
                "0",
            ]);
        }
    });

    it("shows unknown metrics for an older cached bootstrap and does not turn insufficient data into zero", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            online: false,
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap,
                    savedAt: Date.now(),
                }),
            },
        });
        const values = queryElements(
            window.document,
            ".metrics .metric-value, .activity-counts .metric-value",
            HTMLElement
        );

        expect(values.slice(4).map((value) => value.textContent)).toStrictEqual(
            [
                "—",
                "—",
                "—",
                "—",
                "—",
            ]
        );
        expect(
            queryElement(window.document, "#plantSummary", HTMLElement)
                .textContent
        ).not.toMatch(/0 g\/day|NaN|undefined/v);
    });
});

describe("garden logger durable queue storage", () => {
    afterEach(restoreLoggerMocks);

    it("marks the queue complete after every plant has a queued weight", () => {
        expect.hasAssertions();

        const queued = [
            queuedWeight(),
            queuedWeight({
                plantId: "P02",
                requestId: "garden-queued-weight-67890",
                weight: "510",
            }),
        ];
        const { window } = createLoggerWindow({
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });
        queryElement(
            window.document,
            "#labelPickerMode",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(
            [
                ...queryElements(window.document, ".label-choice", HTMLElement),
            ].every((button) => button.classList.contains("queued-weighed"))
        ).toBe(true);
        expect(
            queryElement(window.document, "#queueCard", HTMLElement).classList
        ).toContain("queue-complete");
        expect(
            queryElement(window.document, "#queueProgress", HTMLElement)
                .textContent
        ).toBe(
            "2 observations for 2 plants safely queued on this phone. All 2 plants have a weight safely queued on this device."
        );
        expect(
            structuredClone(
                [
                    ...queryElements(
                        window.document,
                        "#plantSelect option",
                        HTMLOptionElement
                    ),
                ].map((option) => option.textContent)
            )
        ).toStrictEqual([
            expect.stringMatching(/^Queued on this phone · Moon cactus/v),
            expect.stringMatching(
                /^Queued on this phone · Yellow tower cactus/v
            ),
        ]);
    });

    it("keeps the form intact when durable queue storage fails", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const originalSetItem = window.localStorage.setItem.bind(
            window.localStorage
        );
        const setItem = vi
            .spyOn(window.localStorage, "setItem")
            .mockImplementation((key, value) => {
                if (key === "gardenLoggerObservationQueueV1") {
                    throw new window.DOMException(
                        "Storage full",
                        "QuotaExceededError"
                    );
                }
                originalSetItem(key, value);
            });
        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        weight.value = "433";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));

        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(weight.value).toBe("433");
        expect(
            queryElement(window.document, "#plantSelect", HTMLSelectElement)
                .value
        ).toBe("P01");
        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBeNull();
        expect(
            queryElement(window.document, "#toast", HTMLElement).textContent
        ).toMatch(/could not durably store/iv);

        setItem.mockRestore();
    });

    it("recovers a damaged primary queue from its verified backup", () => {
        expect.hasAssertions();

        const backup = [queuedWeight({ weight: "434" })];
        const { window } = createLoggerWindow({
            storage: {
                gardenLoggerObservationQueueBackupV1: JSON.stringify(backup),
                gardenLoggerObservationQueueV1: "{broken-json",
            },
        });

        expect(
            parseStoredQueue(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            )
        ).toStrictEqual(backup);
        expect(
            window.localStorage.getItem(
                "gardenLoggerObservationQueueRecoveryV1"
            )
        ).toContain("broken-json");
        expect(
            queryElement(window.document, "#queueStorageWarning", HTMLElement)
                .textContent
        ).toMatch(/restored its verified backup/iv);

        queryElement(
            window.document,
            "#labelPickerMode",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(
            queryElement(
                window.document,
                '#labelPicker [data-plant-id="P01"]',
                HTMLElement
            ).classList.contains("queued-weighed")
        ).toBe(true);
    });

    it("restores the backup when the primary queue key is missing", () => {
        expect.hasAssertions();

        const backup = [queuedWeight({ weight: "435" })];
        const { window } = createLoggerWindow({
            storage: {
                gardenLoggerObservationQueueBackupV1: JSON.stringify(backup),
            },
        });

        expect(
            parseStoredQueue(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            )
        ).toStrictEqual(backup);
        expect(
            queryElement(window.document, "#queueStorageWarning", HTMLElement)
                .textContent
        ).toMatch(/main phone queue was missing/iv);
    });

    it("retains the full queue if confirmed removal cannot be stored", () => {
        expect.hasAssertions();

        const queued = [queuedWeight()];
        const { behaviors, window } = createLoggerWindow({
            batchSaveStatus: "saved",
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });
        const originalSetItem = window.localStorage.setItem.bind(
            window.localStorage
        );
        const setItem = vi
            .spyOn(window.localStorage, "setItem")
            .mockImplementation((key, value) => {
                if (
                    key === "gardenLoggerObservationQueueV1" &&
                    value === "[]"
                ) {
                    throw new window.DOMException(
                        "Storage full",
                        "QuotaExceededError"
                    );
                }
                originalSetItem(key, value);
            });
        behaviors.saveWebObservationBatch = ({ args, success }) => {
            success({
                failedCount: 0,
                ok: true,
                results: [
                    { ok: true, requestId: required(args[0][0]).requestId },
                ],
                savedCount: 1,
            });
        };

        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        const primary = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );
        const backup = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueBackupV1")
        );

        expect(
            structuredClone(primary.map((entry) => entry.requestId))
        ).toStrictEqual([required(queued[0]).requestId]);
        expect(
            structuredClone(backup.map((entry) => entry.requestId))
        ).toStrictEqual([required(queued[0]).requestId]);
        expect(
            queryElement(window.document, "#toast", HTMLElement).textContent
        ).toMatch(/full pre-confirmation queue/iv);

        setItem.mockRestore();
    });

    it("does not send a batch unless attempted state is durably stored", () => {
        expect.hasAssertions();

        const queued = [queuedWeight()];
        const { calls, window } = createLoggerWindow({
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });
        const originalSetItem = window.localStorage.setItem.bind(
            window.localStorage
        );
        const setItem = vi
            .spyOn(window.localStorage, "setItem")
            .mockImplementation((key, value) => {
                if (key === "gardenLoggerObservationQueueV1") {
                    throw new window.DOMException(
                        "Storage full",
                        "QuotaExceededError"
                    );
                }
                originalSetItem(key, value);
            });

        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(
            calls.some((call) => call.method === "saveWebObservationBatch")
        ).toBe(false);
        expect(
            parseStoredQueue(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            )
        ).toStrictEqual(queued);
        expect(
            queryElement(window.document, "#toast", HTMLElement).textContent
        ).toMatch(/retry safety could not be guaranteed/iv);

        setItem.mockRestore();
    });

    it("keeps a queued round on the phone while offline", () => {
        expect.hasAssertions();

        const queued = [queuedWeight()];
        const { calls, window } = createLoggerWindow({
            online: false,
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });

        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(
            parseStoredQueue(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            )
        ).toHaveLength(1);
        expect(
            calls.some((call) => call.method === "saveWebObservationBatch")
        ).toBe(false);
        expect(
            queryElement(window.document, "#toast", HTMLElement).textContent
        ).toMatch(/offline/iv);
    });
});

/** @param {Window} window */
function prepareQueuedBulkWaterAndInspect(window) {
    const doc = window.document;
    queryElement(doc, "#bulkModeTab", HTMLButtonElement).click();
    for (const plantId of ["P01", "P02"])
        queryElement(
            doc,
            `#bulkPlantList input[value="${plantId}"]`,
            HTMLInputElement
        ).click();
    queryElement(
        doc,
        '#bulkEventChips [data-event="Inspect"]',
        HTMLButtonElement
    ).click();
    changeWorkflowSelect(window, "bulkNutrientProduct", "MSU 13-3-15");
    enterWorkflowValue(window, "bulkNutrientDose", "0.50");
    changeWorkflowSelect(window, "bulkNutrientUnit", "g per gallon");
    enterWorkflowValue(window, "bulkWaterAmount", "125");
    enterWorkflowValue(window, "bulkCondition", "Both plants firm");
    enterWorkflowValue(window, "bulkObservedAt", "2026-09-04T11:42");
    queryElement(doc, "#bulkNotes", HTMLTextAreaElement).value =
        "Matched water round";
}

/** @param {Window} window @param {string} previous */
function rejectChangedQueueBackup(window, previous) {
    const store = window.localStorage.setItem.bind(window.localStorage);
    vi.spyOn(window.localStorage, "setItem").mockImplementation(
        (key, value) => {
            if (
                key === "gardenLoggerObservationQueueBackupV1" &&
                value !== previous
            )
                throw new window.DOMException(
                    "Storage full",
                    "QuotaExceededError"
                );
            store(key, value);
        }
    );
}

describe("garden logger queued bulk care", () => {
    afterEach(restoreLoggerMocks);

    it("queues the complete round offline on the default form submit", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow({
            online: false,
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap,
                    savedAt: Date.now(),
                }),
            },
        });
        prepareQueuedBulkWaterAndInspect(window);
        queryElement(
            window.document,
            "#bulkWaterForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.SubmitEvent("submit", {
                bubbles: true,
                cancelable: true,
            })
        );

        const primary = window.localStorage.getItem(
            "gardenLoggerObservationQueueV1"
        );

        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueBackupV1")
        ).toBe(primary);

        const entries = parseStoredQueue(primary);

        expect(entries.map(({ payload }) => payload.plantId)).toStrictEqual([
            "P01",
            "P02",
        ]);

        const requestIds = new Set(entries.map(({ requestId }) => requestId));
        const observationTime = new Date("2026-09-04T11:42");

        expect(requestIds.size).toBe(2);

        for (const { payload, requestId } of entries) {
            expect(requestId).toMatch(/^[\w\-]{12,100}$/v);
            expect(payload).toMatchObject({
                condition: "Both plants firm",
                entrySource: "Mobile bulk care",
                events: ["Water", "Inspect"],
                notes: "Matched water round",
                nutrientAmount: "0.50 g per gallon",
                nutrientProduct: "MSU 13-3-15",
                nutrientsUsed: "Yes",
                observedAt: observationTime.toISOString(),
                waterAmount: "125",
            });
            expect(payload).not.toHaveProperty("plantIds");
        }

        expect(
            calls.filter(({ method }) => method.startsWith("save"))
        ).toHaveLength(0);
        expect(
            queryElement(window.document, "#bulkCount", HTMLElement).textContent
        ).toBe("0 selected");
    });

    it("sends single and bulk entries in one batch and retains an incomplete child's request", () => {
        expect.hasAssertions();

        const single = queuedWeight();
        const { behaviors, calls, window } = createLoggerWindow({
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify([single]),
            },
        });
        prepareQueuedBulkWaterAndInspect(window);
        queryElement(
            window.document,
            "#bulkQueueButton",
            HTMLButtonElement
        ).click();
        const initial = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );
        const firstBulk = required(initial[1]);
        const incomplete = required(initial[2]);
        behaviors.saveWebObservationBatch = ({ success }) => {
            success({
                failedCount: 0,
                ok: true,
                results: [
                    { ok: true, requestId: single.requestId },
                    { ok: true, requestId: firstBulk.requestId },
                ],
                savedCount: 2,
            });
        };
        behaviors.getWebBatchSaveStatus = ({ args, success }) => {
            success(
                args[0].map((request) => ({
                    expectedCount: request.expectedCount,
                    requestId: request.requestId,
                    savedCount:
                        request.requestId === incomplete.requestId
                            ? 1
                            : request.expectedCount,
                    state:
                        request.requestId === incomplete.requestId
                            ? "incomplete"
                            : "saved",
                }))
            );
        };
        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).click();

        const batches = calls.filter(
            ({ method }) => method === "saveWebObservationBatch"
        );

        expect(batches).toHaveLength(1);
        expect(structuredClone(required(batches[0]).args[0])).toStrictEqual(
            initial.map(({ payload, requestId }) => ({ ...payload, requestId }))
        );

        const status = required(
            calls.find(({ method }) => method === "getWebBatchSaveStatus")
        );

        expect(status.args[0]).toContainEqual({
            expectedCount: 2,
            plantId: "P02",
            requestId: incomplete.requestId,
        });

        const remaining = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(remaining).toHaveLength(1);
        expect(required(remaining[0])).toMatchObject({
            error: expect.stringMatching(/incomplete/iv),
            payload: incomplete.payload,
            requestId: incomplete.requestId,
        });
        expect(
            calls.some(({ method }) => method === "saveBulkCareObservation")
        ).toBe(false);
    });

    it.each([
        {
            failBackup: false,
            name: "only one queue slot remains",
            queuedCount: 49,
            reason: /2 queue places and 1 remain/v,
        },
        {
            failBackup: true,
            name: "the backup write fails",
            queuedCount: 1,
            reason: /could not durably store/v,
        },
    ])(
        "leaves the whole round on the form when $name",
        ({ failBackup, queuedCount, reason }) => {
            expect.hasAssertions();

            const existing = JSON.stringify(
                Array.from({ length: queuedCount }, (_, index) =>
                    queuedWeight({ requestId: `batch-capacity-${index}` })
                )
            );
            const { calls, window } = createLoggerWindow({
                ...(failBackup && {
                    configureWindow: (browser) => {
                        rejectChangedQueueBackup(browser, existing);
                    },
                }),
                storage: {
                    gardenLoggerObservationQueueBackupV1: existing,
                    gardenLoggerObservationQueueV1: existing,
                },
            });
            prepareQueuedBulkWaterAndInspect(window);
            queryElement(
                window.document,
                "#bulkQueueButton",
                HTMLButtonElement
            ).click();

            expect(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            ).toBe(existing);
            expect(
                window.localStorage.getItem(
                    "gardenLoggerObservationQueueBackupV1"
                )
            ).toBe(existing);
            expect(
                queryElement(window.document, "#bulkCount", HTMLElement)
                    .textContent
            ).toBe("2 selected");
            expect(
                queryElement(
                    window.document,
                    "#bulkWaterAmount",
                    HTMLInputElement
                ).value
            ).toBe("125");
            expect(
                queryElement(window.document, "#toast", HTMLElement).textContent
            ).toMatch(reason);
            expect(
                calls.filter(({ method }) => method.startsWith("save"))
            ).toHaveLength(0);
        }
    );

    it("queues the clicked plants but keeps a selection edit made before the lock is granted", async () => {
        expect.hasAssertions();

        const { first, values } = createCrossTabLoggerPair();
        await settleQueueLocks();
        prepareQueuedBulkWaterAndInspect(first.window);
        await settleQueueLocks();
        const doc = first.window.document;
        queryElement(doc, "#bulkQueueButton", HTMLButtonElement).click();

        expect(values.has("gardenLoggerObservationQueueV1")).toBe(false);

        queryElement(
            doc,
            '#bulkPlantList input[value="P02"]',
            HTMLInputElement
        ).click();
        await settleQueueLocks();

        const queue = parseStoredQueue(
            values.get("gardenLoggerObservationQueueV1") ?? null
        );

        expect(queue.map(({ payload }) => payload.plantId)).toStrictEqual([
            "P01",
            "P02",
        ]);
        expect(queryElement(doc, "#bulkCount", HTMLElement).textContent).toBe(
            "1 selected"
        );
        expect(
            queryElement(
                doc,
                '#bulkPlantList input[value="P01"]',
                HTMLInputElement
            ).checked
        ).toBe(true);
        expect(
            queryElement(
                doc,
                '#bulkPlantList input[value="P02"]',
                HTMLInputElement
            ).checked
        ).toBe(false);
        expect(
            queryElement(doc, "#bulkWaterAmount", HTMLInputElement).value
        ).toBe("125");
    });

    it("preserves individual cardinal endpoints despite later bootstrap changes", () => {
        expect.hasAssertions();

        const data = cardinalBootstrap();
        const { calls, window } = createLoggerWindow({ bootstrapData: data });
        chooseBulkRotation(window);
        queryElement(
            window.document,
            '#bulkPlantList input[value="P02"]',
            HTMLInputElement
        ).click();
        changeWorkflowSelect(window, "bulkRotationToFacing", "W");
        queryElement(
            window.document,
            "#bulkQueueButton",
            HTMLButtonElement
        ).click();
        const queued = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(queued.map(({ payload }) => payload)).toMatchObject([
            {
                plantId: "P01",
                rotationDegrees: "270",
                rotationFromFacing: "N",
                rotationToFacing: "W",
            },
            {
                plantId: "P02",
                rotationDegrees: "180",
                rotationFromFacing: "E",
                rotationToFacing: "W",
            },
        ]);
        expect(
            queued.every(({ payload }) => !("rotationByPlant" in payload))
        ).toBe(true);

        Object.assign(required(data.plants[0]), {
            potSetup: 3,
            rotationFacing: null,
        });
        refreshWorkflow(window);
        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).click();

        const batch = required(
            calls.find(({ method }) => method === "saveWebObservationBatch")
        );

        expect(structuredClone(batch.args[0])).toStrictEqual(
            queued.map(({ payload, requestId }) => ({ ...payload, requestId }))
        );
    });

    it("retains a direct request rather than queueing it again under new IDs", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createLoggerWindow();
        behaviors.saveBulkCareObservation = ({ failure }) => {
            failure({ message: "Google did not confirm this round" });
        };
        prepareQueuedBulkWaterAndInspect(window);
        submitObservationForm(window, "bulkWaterForm");
        const pending = required(
            window.localStorage.getItem("gardenLoggerBulkPendingV1")
        );

        queryElement(
            window.document,
            "#bulkQueueButton",
            HTMLButtonElement
        ).click();

        expect(window.localStorage.getItem("gardenLoggerBulkPendingV1")).toBe(
            pending
        );
        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBeNull();
        expect(
            calls.filter(({ method }) => method === "saveBulkCareObservation")
        ).toHaveLength(1);
        expect(
            calls.some(({ method }) => method === "saveWebObservationBatch")
        ).toBe(false);
        expect(
            queryElement(window.document, "#bulkCount", HTMLElement).textContent
        ).toBe("2 selected");
    });
});

describe("garden logger batch delivery and bounded retries", () => {
    afterEach(restoreLoggerMocks);

    it("accepts a complete successful batch without a History status call", () => {
        expect.hasAssertions();

        const queued = [queuedWeight({ requestId: "garden-queued-one-12345" })];
        const { behaviors, calls, window } = createLoggerWindow({
            batchSaveStatus: "saved",
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });
        behaviors.saveWebObservationBatch = ({ args, success }) => {
            success({
                failedCount: 0,
                message: "1 queued observation saved.",
                ok: true,
                results: [
                    {
                        ok: true,
                        plantId: "P01",
                        requestId: required(args[0][0]).requestId,
                    },
                ],
                savedCount: 1,
            });
        };

        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        const batchCalls = calls.filter(
            (call) => call.method === "saveWebObservationBatch"
        );

        expect(batchCalls).toHaveLength(1);
        expect(required(batchCalls[0]).args[0]).toHaveLength(1);
        expect(
            calls.filter((call) => call.method === "getWebBatchSaveStatus")
        ).toHaveLength(0);
        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBe("[]");
        expect(
            queryElement(window.document, "#queueCard", HTMLElement).hidden
        ).toBe(true);
    });

    it("sends all 30 queued observations in one durable server call", () => {
        expect.hasAssertions();

        const queued = Array.from({ length: 30 }, (_, index) =>
            queuedWeight({
                plantId: index % 2 ? "P02" : "P01",
                requestId: `garden-round-${String(index + 1).padStart(2, "0")}-12345`,
                weight: String(430 + index),
            })
        );
        const { behaviors, calls, window } = createLoggerWindow({
            batchSaveStatus: "saved",
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });
        /** @type {import("../logger-fixtures.d.ts").ScriptHandlers<"saveWebObservationBatch">[]} */
        const pending = [];
        behaviors.saveWebObservationBatch = (handlers) => {
            pending.push(handlers);
        };

        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(pending).toHaveLength(1);
        expect(required(pending[0]).args[0]).toHaveLength(30);
        expect(
            queryElement(window.document, "#queueSendButton", HTMLButtonElement)
                .textContent
        ).toBe("Sending all 30…");

        const attemptedPrimary = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );
        const attemptedBackup = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueBackupV1")
        );

        expect(attemptedPrimary).toHaveLength(30);
        expect(
            attemptedPrimary.every((entry) => (entry.attemptedAt ?? "") !== "")
        ).toBe(true);
        expect(structuredClone(attemptedBackup)).toStrictEqual(
            attemptedPrimary
        );

        const [current] = pending;
        required(current).success({
            failedCount: 0,
            ok: true,
            results: required(current).args[0].map((payload) => ({
                ok: true,
                requestId: payload.requestId,
            })),
            savedCount: 30,
        });

        const batchCalls = calls.filter(
            (call) => call.method === "saveWebObservationBatch"
        );

        expect(
            structuredClone(batchCalls.map((call) => call.args[0].length))
        ).toStrictEqual([30]);
        expect(
            calls.filter((call) => call.method === "getWebBatchSaveStatus")
        ).toHaveLength(0);
        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBe("[]");
        expect(
            queryElement(window.document, "#queueSendButton", HTMLButtonElement)
                .disabled
        ).toBe(true);
    });

    it("keeps Send disabled and accepts a successful callback after 112 seconds", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const queued = [queuedWeight()];
        const { behaviors, calls, window } = createLoggerWindow({
            batchSaveStatus: "saved",
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });
        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"saveWebObservationBatch">
         *     | undefined}
         */
        let pending;
        behaviors.saveWebObservationBatch = (handlers) => {
            pending = handlers;
        };

        const send = queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        );
        send.dispatchEvent(new window.Event("click", { bubbles: true }));
        vi.advanceTimersByTime(45_000);

        expect(send.disabled).toBe(true);
        expect(
            queryElement(window.document, "#plantSelect", HTMLSelectElement)
                .disabled
        ).toBe(true);
        expect(
            queryElement(window.document, "#toast", HTMLElement).textContent
        ).toMatch(/still processing/iv);
        expect(
            calls.filter((call) => call.method === "getWebBatchSaveStatus")
        ).toHaveLength(0);

        send.dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(
            calls.filter((call) => call.method === "saveWebObservationBatch")
        ).toHaveLength(1);
        expect(
            calls.filter((call) => call.method === "getWebBatchSaveStatus")
        ).toHaveLength(0);

        vi.advanceTimersByTime(67_000);
        required(pending).success({
            failedCount: 0,
            ok: true,
            results: [{ ok: true, requestId: required(queued[0]).requestId }],
            savedCount: 1,
        });

        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBe("[]");
        expect(
            calls.filter((call) => call.method === "getWebBatchSaveStatus")
        ).toHaveLength(0);
    });

    it("reconciles transient failures and retries after 2 and 5 seconds", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const queued = [queuedWeight()];
        const { behaviors, calls, window } = createLoggerWindow({
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });
        let attempts = 0;
        behaviors.saveWebObservationBatch = ({ args, failure, success }) => {
            attempts += 1;
            if (attempts < 3) {
                failure({ message: "Transient Google error" });
                return;
            }
            success({
                failedCount: 0,
                ok: true,
                results: [
                    { ok: true, requestId: required(args[0][0]).requestId },
                ],
                savedCount: 1,
            });
        };
        behaviors.getWebBatchSaveStatus = ({ args, success }) => {
            success(
                args[0].map((request) => ({
                    expectedCount: request.expectedCount,
                    requestId: request.requestId,
                    savedCount: attempts >= 3 ? request.expectedCount : 0,
                    state: attempts >= 3 ? "saved" : "missing",
                }))
            );
        };

        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(attempts).toBe(1);

        vi.advanceTimersByTime(1999);

        expect(attempts).toBe(1);

        vi.advanceTimersByTime(1);

        expect(attempts).toBe(2);

        vi.advanceTimersByTime(4999);

        expect(attempts).toBe(2);

        vi.advanceTimersByTime(1);

        expect(attempts).toBe(3);
        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBe("[]");
        expect(
            calls.filter((call) => call.method === "getWebBatchSaveStatus")
        ).toHaveLength(2);
    });

    it("reconciles a nominal response that omits an expected request ID", () => {
        expect.hasAssertions();

        const queued = [
            queuedWeight({ requestId: "garden-omitted-one-12345" }),
            queuedWeight({
                plantId: "P02",
                requestId: "garden-omitted-two-12345",
            }),
        ];
        const { behaviors, calls, window } = createLoggerWindow({
            batchSaveStatus: "saved",
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });
        behaviors.saveWebObservationBatch = ({ success }) => {
            success({
                failedCount: 0,
                ok: true,
                results: [
                    {
                        ok: true,
                        requestId: "garden-omitted-one-12345",
                    },
                ],
                savedCount: 2,
            });
        };

        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        expect(
            calls.filter((call) => call.method === "getWebBatchSaveStatus")
        ).toHaveLength(1);
        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBe("[]");
    });

    it("retries every confirmed-missing ID together after a failed whole-queue call", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const queued = [
            queuedWeight({ requestId: "garden-grouped-saved-12345" }),
            queuedWeight({
                plantId: "P02",
                requestId: "garden-grouped-missing-one-12345",
            }),
            queuedWeight({ requestId: "garden-grouped-missing-two-12345" }),
        ];
        const { behaviors, calls, window } = createLoggerWindow({
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });
        let attempts = 0;
        behaviors.saveWebObservationBatch = ({ args, failure, success }) => {
            attempts += 1;
            if (attempts === 1) {
                failure({ message: "Transient Google error" });
                return;
            }
            success({
                failedCount: 0,
                ok: true,
                results: args[0].map((payload) => ({
                    ok: true,
                    requestId: payload.requestId,
                })),
                savedCount: args[0].length,
            });
        };
        behaviors.getWebBatchSaveStatus = ({ args, success }) => {
            success(
                args[0].map((request) => ({
                    expectedCount: request.expectedCount,
                    requestId: request.requestId,
                    savedCount: request.requestId.includes("saved") ? 1 : 0,
                    state: request.requestId.includes("saved")
                        ? "saved"
                        : "missing",
                }))
            );
        };

        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));
        vi.advanceTimersByTime(2000);

        const batchCalls = calls.filter(
            (call) => call.method === "saveWebObservationBatch"
        );

        expect(
            structuredClone(batchCalls.map((call) => call.args[0].length))
        ).toStrictEqual([3, 2]);
        expect(
            structuredClone(
                required(batchCalls[1]).args[0].map(
                    (payload) => payload.requestId
                )
            )
        ).toStrictEqual([
            "garden-grouped-missing-one-12345",
            "garden-grouped-missing-two-12345",
        ]);
        expect(
            calls.filter((call) => call.method === "getWebBatchSaveStatus")
        ).toHaveLength(1);
        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBe("[]");
    });

    it("stops after three bounded retries and preserves unresolved entries", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const queued = [queuedWeight()];
        const { behaviors, calls, window } = createLoggerWindow({
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });
        behaviors.saveWebObservationBatch = ({ failure }) => {
            failure({ message: "Transient Google error" });
        };

        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));
        vi.advanceTimersByTime(2000);
        vi.advanceTimersByTime(5000);
        vi.advanceTimersByTime(10_000);

        expect(
            calls.filter((call) => call.method === "saveWebObservationBatch")
        ).toHaveLength(4);

        const remaining = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(remaining).toHaveLength(1);
        expect(required(remaining[0]).error).toMatch(
            /three automatic retries/iv
        );
        expect(
            queryElement(window.document, "#queueSendButton", HTMLButtonElement)
                .disabled
        ).toBe(false);
        expect(
            queryElement(window.document, "#queueProgress", HTMLElement)
                .textContent
        ).toBe("0 confirmed · 1 still safely queued");
    });

    it("does not retry a deterministic per-entry validation failure", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const queued = [queuedWeight()];
        const { behaviors, calls, window } = createLoggerWindow({
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });
        behaviors.saveWebObservationBatch = ({ args, success }) => {
            success({
                failedCount: 1,
                ok: false,
                results: [
                    {
                        message: "Fix this measurement.",
                        ok: false,
                        requestId: required(args[0][0]).requestId,
                        retryable: false,
                    },
                ],
                savedCount: 0,
            });
        };

        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));
        // Advance beyond the complete queue execution/retry window. The UI's
        // clock continues to tick for freshness and workbook-day rollover.
        vi.advanceTimersByTime(600_000);

        expect(
            calls.filter((call) => call.method === "saveWebObservationBatch")
        ).toHaveLength(1);
        expect(
            calls.filter((call) => call.method === "getWebBatchSaveStatus")
        ).toHaveLength(0);

        const remaining = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(remaining[0]).toMatchObject({
            attemptedAt: "",
            error: "Fix this measurement.",
        });
    });
});

describe("garden logger queue reconciliation and reload recovery", () => {
    afterEach(restoreLoggerMocks);

    it("reconciles once after six minutes thirty seconds and ignores a later callback", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const queued = [queuedWeight()];
        const { behaviors, calls, window } = createLoggerWindow({
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });
        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"saveWebObservationBatch">
         *     | undefined}
         */
        let pending;
        behaviors.saveWebObservationBatch = (handlers) => {
            pending = handlers;
        };

        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));
        vi.advanceTimersByTime(390_000);

        expect(
            calls.filter((call) => call.method === "getWebBatchSaveStatus")
        ).toHaveLength(1);

        const remainingBeforeLateCallback = window.localStorage.getItem(
            "gardenLoggerObservationQueueV1"
        );

        expect(parseStoredQueue(remainingBeforeLateCallback)).toHaveLength(1);
        expect(
            queryElement(window.document, "#queueSendButton", HTMLButtonElement)
                .disabled
        ).toBe(false);

        required(pending).success({
            failedCount: 0,
            ok: true,
            results: [{ ok: true, requestId: required(queued[0]).requestId }],
            savedCount: 1,
        });

        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBe(remainingBeforeLateCallback);
    });

    it("removes confirmed items but retains failed batch entries", () => {
        expect.hasAssertions();

        const queued = [
            queuedWeight({ requestId: "garden-queued-saved-12345" }),
            queuedWeight({
                plantId: "P02",
                requestId: "garden-queued-failed-12345",
                weight: "510",
            }),
        ];
        const { behaviors, calls, window } = createLoggerWindow({
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });
        behaviors.saveWebObservationBatch = ({ success }) => {
            success({
                failedCount: 1,
                message: "1 saved; 1 needs attention.",
                ok: false,
                results: [
                    {
                        ok: true,
                        requestId: "garden-queued-saved-12345",
                    },
                    {
                        message: "Weight needs review.",
                        ok: false,
                        requestId: "garden-queued-failed-12345",
                        retryable: false,
                    },
                ],
                savedCount: 1,
            });
        };
        behaviors.getWebBatchSaveStatus = ({ args, success }) => {
            success(
                args[0].map((request) => ({
                    expectedCount: request.expectedCount,
                    requestId: request.requestId,
                    savedCount:
                        request.requestId === "garden-queued-saved-12345"
                            ? request.expectedCount
                            : 0,
                    state:
                        request.requestId === "garden-queued-saved-12345"
                            ? "saved"
                            : "missing",
                }))
            );
        };

        queryElement(
            window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).dispatchEvent(new window.Event("click", { bubbles: true }));

        const remaining = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(remaining).toHaveLength(1);
        expect(remaining[0]).toMatchObject({
            attemptedAt: "",
            error: "Weight needs review.",
            requestId: "garden-queued-failed-12345",
        });
        expect(
            queryElement(window.document, "#queueList", HTMLElement).textContent
        ).toMatch(/Weight needs review/v);
        expect(
            calls.filter((call) => call.method === "getWebBatchSaveStatus")
        ).toHaveLength(0);
    });

    it("reconciles an attempted queue after reload", () => {
        expect.hasAssertions();

        const queued = [
            {
                attemptedAt: "2026-08-16T12:01:00.000Z",
                payload: {
                    events: ["Weigh"],
                    observedAt: "2026-08-16T12:00:00.000Z",
                    plantId: "P01",
                    weight: "431",
                    weightState: "Routine",
                },
                requestId: "garden-queued-saved-12345",
            },
        ];
        const { window } = createLoggerWindow({
            batchSaveStatus: "saved",
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });

        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBe("[]");
    });

    it("reload recovery clears saved entries, resets missing ones, and preserves incomplete ones", () => {
        expect.hasAssertions();

        const queued = [
            queuedWeight({
                attemptedAt: "2026-08-16T12:01:00.000Z",
                requestId: "garden-reload-saved-12345",
            }),
            queuedWeight({
                attemptedAt: "2026-08-16T12:01:00.000Z",
                requestId: "garden-reload-missing-12345",
            }),
            queuedWeight({
                attemptedAt: "2026-08-16T12:01:00.000Z",
                requestId: "garden-reload-incomplete-12345",
            }),
        ];
        const { window } = createLoggerWindow({
            batchSaveStatus: (
                /** @type {{ requestId: string | string[] }} */ request
            ) =>
                request.requestId.includes("saved")
                    ? "saved"
                    : request.requestId.includes("incomplete")
                      ? "incomplete"
                      : "missing",
            storage: {
                gardenLoggerObservationQueueV1: JSON.stringify(queued),
            },
        });

        const remaining = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(remaining).toHaveLength(2);
        expect(remaining[0]).toMatchObject({
            attemptedAt: "",
            requestId: "garden-reload-missing-12345",
        });
        expect(remaining[1]).toMatchObject({
            attemptedAt: "2026-08-16T12:01:00.000Z",
            requestId: "garden-reload-incomplete-12345",
        });
        expect(required(remaining[1]).error).toMatch(/kept for review/iv);
    });
});

describe("garden logger mobile orientation and hit targets", () => {
    afterEach(restoreLoggerMocks);

    it("does not cancel an active save when the phone orientation changes", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { behaviors, calls, window } = createLoggerWindow();
        behaviors.saveWebObservation = () => {};
        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        weight.value = "432";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));
        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", {
                bubbles: true,
                cancelable: true,
            })
        );

        window.dispatchEvent(new window.Event("orientationchange"));
        vi.advanceTimersByTime(350);

        expect(
            queryElement(window.document, "#saveButton", HTMLButtonElement)
                .disabled
        ).toBe(true);
        expect(calls.some((call) => call.method === "getWebSaveStatus")).toBe(
            false
        );

        vi.advanceTimersByTime(20_000);

        expect(
            queryElement(window.document, "#saveButton", HTMLButtonElement)
                .disabled
        ).toBe(false);
        expect(calls.some((call) => call.method === "getWebSaveStatus")).toBe(
            true
        );
    });

    it("blocks a stale mobile hit target from submitting outside the visible Save button", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();
        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        const saveButton = queryElement(
            window.document,
            "#saveButton",
            HTMLButtonElement
        );
        weight.value = "433";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));
        saveButton.getBoundingClientRect = () => new DOMRect(10, 700, 180, 52);

        saveButton.dispatchEvent(
            new window.MouseEvent("click", {
                bubbles: true,
                cancelable: true,
                clientX: 40,
                clientY: 120,
                detail: 1,
            })
        );

        expect(calls.some((call) => call.method === "saveWebObservation")).toBe(
            false
        );
        expect(window.document.documentElement.className).toContain(
            "mobile-hit-recovery"
        );
        expect(
            queryElement(window.document, "#toast", HTMLElement).textContent
        ).toMatch(/misplaced tap/iv);
        expect(weight.value).toBe("433");
    });

    it("still accepts a physical tap inside the visible Save button", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();
        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        const saveButton = queryElement(
            window.document,
            "#saveButton",
            HTMLButtonElement
        );
        weight.value = "434";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));
        saveButton.getBoundingClientRect = () => new DOMRect(10, 700, 180, 52);

        saveButton.dispatchEvent(
            new window.MouseEvent("click", {
                bubbles: true,
                cancelable: true,
                clientX: 80,
                clientY: 726,
                detail: 1,
            })
        );

        expect(calls.some((call) => call.method === "saveWebObservation")).toBe(
            true
        );
        expect(window.document.documentElement.className).not.toContain(
            "mobile-hit-recovery"
        );
    });

    it("blocks a stale label-grid target after a phone layout change", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            storage: { gardenLoggerPlantPickerModeV1: "labels" },
        });
        const staleTarget = queryElement(
            window.document,
            '#labelPicker [data-plant-id="P02"]',
            HTMLElement
        );
        staleTarget.getBoundingClientRect = () => new DOMRect(10, 112, 60, 48);

        staleTarget.dispatchEvent(
            new window.MouseEvent("click", {
                bubbles: true,
                cancelable: true,
                clientX: 40,
                clientY: 260,
                detail: 1,
            })
        );

        expect(
            queryElement(window.document, "#plantSelect", HTMLSelectElement)
                .value
        ).toBe("P01");
        expect(window.document.documentElement.className).toContain(
            "mobile-hit-recovery"
        );
        expect(
            queryElement(window.document, "#toast", HTMLElement).textContent
        ).toMatch(/misplaced tap/iv);
        expect(
            queryElement(
                window.document,
                '#labelPicker [data-plant-id="P02"]',
                HTMLElement
            )
        ).not.toBe(staleTarget);
    });

    it("rebuilds label hit targets after orientation changes while retaining portraits", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { window } = createLoggerWindow({
            storage: { gardenLoggerPlantPickerModeV1: "labels" },
        });
        const original = queryElement(
            window.document,
            '#labelPicker [data-plant-id="P01"]',
            HTMLElement
        );
        const portrait = queryElement(original, "img", HTMLImageElement);

        window.dispatchEvent(new window.Event("orientationchange"));
        vi.advanceTimersByTime(250);

        expect(
            queryElement(
                window.document,
                '#labelPicker [data-plant-id="P01"]',
                HTMLElement
            )
        ).not.toBe(original);
        expect(
            queryElement(
                window.document,
                '#labelPicker [data-plant-id="P01"] img',
                HTMLImageElement
            )
        ).toBe(portrait);
        expect(window.document.documentElement.className).toContain(
            "mobile-hit-recovery"
        );
    });
});

describe("garden logger Inspect and Light entries", () => {
    afterEach(restoreLoggerMocks);

    /** @param {Window} window @param {string} selector */
    function click(window, selector) {
        queryElement(window.document, selector, HTMLButtonElement).click();
    }

    /** @param {Window} window @param {string} id @param {string} value */
    function input(window, id, value) {
        queryElement(window.document, `#${id}`, HTMLInputElement).value = value;
    }

    /** @param {Window} window */
    function submit(window) {
        submitObservationForm(window, "entryForm");
    }

    it("requires an observed condition for Inspect and excludes stale soil moisture", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();
        click(window, '#eventChips [data-event="Inspect"]');

        expect(
            queryElement(
                window.document,
                "#inspectSection",
                HTMLElement
            ).classList.contains("visible")
        ).toBe(true);
        expect(
            queryElement(window.document, "#soilMoistureField", HTMLElement)
                .hidden
        ).toBe(true);
        expect(
            queryElement(window.document, "#condition", HTMLInputElement).value
        ).toBe("");

        click(window, "#queueButton");
        submit(window);

        expect(calls.some((call) => call.method === "saveWebObservation")).toBe(
            false
        );
        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBeNull();
        expect(
            queryElement(window.document, "#entryValidation", HTMLElement)
                .textContent
        ).toContain("observed plant condition");

        queryElement(
            window.document,
            "#soilMoisture",
            HTMLSelectElement
        ).value = "Dry";
        input(window, "condition", "Leaves firm; one older leaf yellowing");
        click(window, "#queueButton");
        const queued = required(
            parseStoredQueue(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            )[0]
        );

        expect(queued.payload).toMatchObject({
            condition: "Leaves firm; one older leaf yellowing",
            events: ["Inspect"],
            soilMoisture: "",
        });
        expect(
            queryElement(window.document, "#queueList", HTMLElement).textContent
        ).not.toContain("Soil check");
    });

    it("preserves explicit legacy Check condition and soil details in recovered drafts", () => {
        expect.hasAssertions();

        const first = createLoggerWindow();
        click(first.window, '#eventChips [data-event="Check"]');
        input(first.window, "condition", "Historical condition");
        queryElement(
            first.window.document,
            "#soilMoisture",
            HTMLSelectElement
        ).value = "Moist";
        submit(first.window);
        const sent = required(
            first.calls.find((call) => call.method === "saveWebObservation")
        ).args[0];
        const { calls, window } = createLoggerWindow({
            pendingSave: {
                payload: { ...sent, condition: "Historical condition" },
                requestId: "legacy-check-request-12345",
            },
        });

        expect(
            queryElement(window.document, "#soilMoistureField", HTMLElement)
                .hidden
        ).toBe(false);

        submit(window);

        expect(
            required(calls.find((call) => call.method === "saveWebObservation"))
                .args[0]
        ).toMatchObject({
            condition: "Historical condition",
            events: ["Check"],
            requestId: "legacy-check-request-12345",
            soilMoisture: "Moist",
        });
    });

    it("preserves the legacy inferred Check preview when a queued weight carries condition", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        click(window, '#eventChips [data-event="Weigh"]');
        input(window, "weight", "300");
        input(window, "condition", "Leaves firm");
        click(window, "#queueButton");
        const legacyQueue = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );
        required(legacyQueue[0]).payload.condition = "Leaves firm";
        const stored = JSON.stringify(legacyQueue);

        expect(
            required(parseStoredQueue(stored)[0]).payload.events
        ).toStrictEqual(["Weigh"]);

        const reloaded = createLoggerWindow({
            online: false,
            storage: { gardenLoggerObservationQueueV1: stored },
        });

        expect(
            queryElement(reloaded.window.document, "#queueList", HTMLElement)
                .textContent
        ).toContain("Weigh + Soil check");
        expect(
            queryElement(reloaded.window.document, "#queueList", HTMLElement)
                .textContent
        ).not.toContain("Inspect");
    });

    it("requires separate soil evidence when Inspect and Check are selected together", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();
        click(window, '#eventChips [data-event="Inspect"]');
        click(window, '#eventChips [data-event="Check"]');
        input(window, "condition", "Leaves firm");
        click(window, "#queueButton");
        submit(window);

        expect(calls.some((call) => call.method === "saveWebObservation")).toBe(
            false
        );
        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBeNull();
        expect(
            queryElement(window.document, "#soilMoistureField", HTMLElement)
                .hidden
        ).toBe(false);

        queryElement(
            window.document,
            "#soilMoisture",
            HTMLSelectElement
        ).value = "Dry";
        click(window, "#queueButton");

        const queued = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(required(queued[0]).payload).toMatchObject({
            condition: "Leaves firm",
            events: ["Inspect", "Check"],
            soilMoisture: "Dry",
        });
    });

    it.each([
        [
            "0",
            "",
            "0 µmol/m²/s (app estimate)",
        ],
        [
            "",
            "0",
            "0 lux",
        ],
        [
            "123.45",
            "6789.5",
            "123.45 µmol/m²/s (app estimate) · 6789.5 lux",
        ],
    ])(
        "preserves PPFD %s and lux %s through an offline queue reload",
        (ppfd, lux, expected) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow({ online: false });
            click(window, '#eventChips [data-event="Light"]');

            expect(
                queryElement(
                    window.document,
                    "#lightSection",
                    HTMLElement
                ).classList.contains("visible")
            ).toBe(true);

            input(window, "ppfd", ppfd);
            input(window, "lux", lux);
            click(window, "#queueButton");
            const stored = required(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            );

            expect(required(parseStoredQueue(stored)[0]).payload).toMatchObject(
                { events: ["Light"], lux, ppfd, weight: "" }
            );
            expect(
                queryElement(window.document, "#ppfd", HTMLInputElement).value
            ).toBe("");
            expect(
                queryElement(window.document, "#lux", HTMLInputElement).value
            ).toBe("");

            const reloaded = createLoggerWindow({
                online: false,
                storage: { gardenLoggerObservationQueueV1: stored },
            });
            const text = queryElement(
                reloaded.window.document,
                "#queueList",
                HTMLElement
            ).textContent;

            expect(text).toContain(expected);

            expect(
                reloaded.window.document.querySelector(
                    ':scope #bulkEventChips [data-event="Light"]'
                )
            ).toBeNull();
        }
    );

    it.each([
        ["", ""],
        ["-1", ""],
        ["", "-0.1"],
    ])(
        "rejects invalid PPFD %s and lux %s before queue or save",
        (ppfd, lux) => {
            expect.hasAssertions();

            const { calls, window } = createLoggerWindow();
            click(window, '#eventChips [data-event="Light"]');
            input(window, "ppfd", ppfd);
            input(window, "lux", lux);
            click(window, "#queueButton");
            submit(window);

            expect(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            ).toBeNull();
            expect(
                calls.some((call) => call.method === "saveWebObservation")
            ).toBe(false);
            expect(
                queryElement(window.document, "#entryValidation", HTMLElement)
                    .textContent
            ).toMatch(/PPFD/v);
        }
    );

    it("restores numeric-zero light values and retries the same pending request", () => {
        expect.hasAssertions();

        const first = createLoggerWindow();
        click(first.window, '#eventChips [data-event="Light"]');
        input(first.window, "ppfd", "0");
        input(first.window, "lux", "0");
        queryElement(
            first.window.document,
            "#notes",
            HTMLTextAreaElement
        ).value = "LED preset; at leaf level";
        submit(first.window);
        const sent = required(
            first.calls.find((call) => call.method === "saveWebObservation")
        ).args[0];
        const { calls, window } = createLoggerWindow({
            pendingSave: {
                payload: { ...sent, lux: 0, ppfd: 0 },
                requestId: "light-zero-retry-12345",
            },
        });

        expect(
            queryElement(window.document, "#ppfd", HTMLInputElement).value
        ).toBe("0");
        expect(
            queryElement(window.document, "#lux", HTMLInputElement).value
        ).toBe("0");

        submit(window);

        expect(
            required(calls.find((call) => call.method === "saveWebObservation"))
                .args[0]
        ).toMatchObject({
            lux: 0,
            notes: "LED preset; at leaf level",
            ppfd: 0,
            requestId: "light-zero-retry-12345",
        });
    });

    it("does not submit light values after Light is deselected", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();
        click(window, '#eventChips [data-event="Light"]');
        input(window, "ppfd", "90");
        input(window, "lux", "4200");
        click(window, '#eventChips [data-event="Light"]');
        queryElement(window.document, "#notes", HTMLTextAreaElement).value =
            "Observation only";
        submit(window);

        expect(
            required(calls.find((call) => call.method === "saveWebObservation"))
                .args[0]
        ).toMatchObject({ events: [], lux: "", ppfd: "" });
    });

    it("shows zero light readings and explicit units in recent history and details", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                recent: [
                    {
                        ...recentExample,
                        details: { lux: 0, ppfd: 0 },
                        event: "Light",
                        observationId: "light-recent-zero",
                        observedAtIso: "2026-09-05T16:00:00.000Z",
                        weight: "",
                    },
                ],
            },
        });

        expect(
            queryElement(
                window.document,
                "#recentList .recent-metrics",
                HTMLElement
            ).textContent
        ).toContain("0 µmol/m²/s (app estimate) · 0 lux");
        expect(
            queryElement(
                window.document,
                '#recentList [data-field="ppfd"]',
                HTMLElement
            ).textContent
        ).toContain("PPFD app estimate (µmol/m²/s)0");
        expect(
            queryElement(
                window.document,
                '#recentList [data-field="lux"]',
                HTMLElement
            ).textContent
        ).toContain("Illuminance (lux)0");
    });

    it.each(["Inspect", "Light"])(
        "supports notes-only %s corrections without changing measurements or condition",
        (event) => {
            expect.hasAssertions();

            const { calls, window } = createCorrectionLogger(event);
            openFirstCorrection(window);
            editCorrection(window, "notes", "Correct the observation note");
            editCorrection(window, "reason", "Fix wording");
            submitCorrectionReview(window);

            expect(
                required(
                    calls.find(
                        (call) =>
                            call.method === "previewWebObservationCorrection"
                    )
                ).args[0].changes
            ).toMatchObject({ notes: "Correct the observation note" });

            const reviewed = required(
                calls.find(
                    (call) => call.method === "previewWebObservationCorrection"
                )
            ).args[0].changes;

            expect(Object.keys(reviewed)).toStrictEqual(["notes"]);
        }
    );

    it.each(["ppfd", "lux"])("rejects a negative corrected %s", (field) => {
        expect.hasAssertions();

        const { calls, window } = createCorrectionLogger("Light");
        openFirstCorrection(window);
        editCorrection(window, field, "-1");
        editCorrection(window, "reason", "Correct reading");
        submitCorrectionReview(window);

        expect(
            calls.some(
                (call) => call.method === "previewWebObservationCorrection"
            )
        ).toBe(false);
        expect(
            queryElement(window.document, "#correctionStatus", HTMLElement)
                .textContent
        ).toContain("zero or greater");
    });

    it("allows clearing one corrected light value while retaining a zero reading, but rejects clearing both", () => {
        expect.hasAssertions();

        const { calls, window } = createCorrectionLogger("Light");
        openFirstCorrection(window);
        editCorrection(window, "ppfd", "");
        editCorrection(window, "lux", "");
        editCorrection(window, "reason", "Correct light reading");
        submitCorrectionReview(window);

        expect(
            calls.some(
                (call) => call.method === "previewWebObservationCorrection"
            )
        ).toBe(false);

        editCorrection(window, "lux", "0");
        submitCorrectionReview(window);

        expect(
            required(
                calls.find(
                    (call) => call.method === "previewWebObservationCorrection"
                )
            ).args[0].changes
        ).toMatchObject({ lux: 0, ppfd: "" });
    });

    it("rejects clearing the condition from an Inspect correction", () => {
        expect.hasAssertions();

        const { calls, window } = createCorrectionLogger("Inspect");
        openFirstCorrection(window);
        editCorrection(window, "condition", "");
        editCorrection(window, "reason", "Correct observation");
        submitCorrectionReview(window);

        expect(
            calls.some(
                (call) => call.method === "previewWebObservationCorrection"
            )
        ).toBe(false);
        expect(
            queryElement(window.document, "#correctionStatus", HTMLElement)
                .textContent
        ).toContain("observed plant condition");
    });

    it("saves bulk Inspect only with a condition and without soil moisture or environmental broadcast", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();
        click(window, "#bulkModeTab");
        click(window, '#bulkEventChips [data-event="Water"]');
        click(window, '#bulkEventChips [data-event="Inspect"]');
        const checkbox = queryElement(
            window.document,
            "#bulkPlantList input[type='checkbox']",
            HTMLInputElement
        );
        checkbox.checked = true;
        checkbox.dispatchEvent(new window.Event("change", { bubbles: true }));
        submitObservationForm(window, "bulkWaterForm");

        expect(
            calls.some((call) => call.method === "saveBulkCareObservation")
        ).toBe(false);
        expect(
            queryElement(window.document, "#bulkSoilMoistureField", HTMLElement)
                .hidden
        ).toBe(true);

        input(window, "bulkCondition", "Firm leaves on each selected plant");
        queryElement(
            window.document,
            "#bulkSoilMoisture",
            HTMLSelectElement
        ).value = "Dry";
        submitObservationForm(window, "bulkWaterForm");

        expect(
            required(
                calls.find((call) => call.method === "saveBulkCareObservation")
            ).args[0]
        ).toMatchObject({
            condition: "Firm leaves on each selected plant",
            events: ["Inspect"],
            plantIds: ["P01"],
            soilMoisture: "",
        });
        expect(
            window.document.querySelector(
                ':scope #bulkEventChips [data-event="Humidity"]'
            )
        ).toBeNull();
        expect(
            window.document.querySelector(
                ':scope #bulkEventChips [data-event="Light"]'
            )
        ).toBeNull();
    });
});

describe("garden logger refreshed controls", () => {
    afterEach(restoreLoggerMocks);

    it.each(["observedAt", "bulkObservedAt"])(
        "keeps %s date and time edits fixed and restores automatic current-time mode",
        (id) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow();
            const canonical = queryElement(
                window.document,
                `#${id}`,
                HTMLInputElement
            );
            enterWorkflowValue(window, `${id}Date`, "2026-09-08");
            enterWorkflowValue(window, `${id}Time`, "09:42");

            expect(canonical.value).toBe("2026-09-08T09:42");
            expect(canonical.dataset["timeMode"]).toBe("fixed");
            expect(
                queryElement(window.document, `#${id}Hint`, HTMLElement)
                    .textContent
            ).toContain("stays fixed");

            enterWorkflowValue(window, `${id}Time`, "");

            expect(canonical.value).toBe("");
            expect(
                queryElement(window.document, `#${id}Date`, HTMLInputElement)
                    .value
            ).toBe("2026-09-08");

            queryElement(
                window.document,
                `#${id}Now`,
                HTMLButtonElement
            ).click();

            expect(canonical.dataset["timeMode"]).toBe("now");
            expect(
                queryElement(window.document, `#${id}Date`, HTMLInputElement)
                    .value
            ).toBe(canonical.value.split("T", 1)[0]);
            expect(
                queryElement(window.document, `#${id}Time`, HTMLInputElement)
                    .value
            ).toBe(canonical.value.split("T", 2)[1]);
        }
    );

    it("never leaks a deselected inspection into a new soil check", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        queryElement(
            window.document,
            '#eventChips [data-event="Inspect"]',
            HTMLButtonElement
        ).click();
        enterWorkflowValue(window, "condition", "Leaves firm");
        queryElement(
            window.document,
            '#eventChips [data-event="Inspect"]',
            HTMLButtonElement
        ).click();
        queryElement(
            window.document,
            '#eventChips [data-event="Check"]',
            HTMLButtonElement
        ).click();
        changeWorkflowSelect(window, "soilMoisture", "Dry");

        expect(
            queryElement(
                window.document,
                "#inspectSection",
                HTMLElement
            ).classList.contains("visible")
        ).toBe(false);
        expect(
            queryElement(
                window.document,
                "#checkSection",
                HTMLElement
            ).classList.contains("visible")
        ).toBe(true);

        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();

        const queued = parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        );

        expect(required(queued[0]).payload).toMatchObject({
            condition: "",
            events: ["Check"],
            soilMoisture: "Dry",
        });
    });

    it("persists compact history and retains accessible event disclosures and correction actions", () => {
        expect.hasAssertions();

        const data = {
            ...bootstrap,
            recent: [
                { ...recentExample, observationId: "fixture-observation" },
            ],
        };
        const { window } = createLoggerWindow({ bootstrapData: data });
        const disclosure = queryElement(
            window.document,
            ".recent-disclosure",
            HTMLDetailsElement
        );

        expect(disclosure.open).toBe(true);

        queryElement(
            window.document,
            "#compactHistoryToggle",
            HTMLButtonElement
        ).click();

        expect(disclosure.open).toBe(false);
        expect(
            queryElement(
                window.document,
                ".recent-disclosure-summary",
                HTMLElement
            ).getAttribute("aria-label")
        ).toContain("Moon cactus");
        expect(
            queryElement(
                window.document,
                ".history-details summary",
                HTMLElement
            ).textContent
        ).toBe("Weigh details");
        expect(
            queryElement(
                window.document,
                ".history-details summary use",
                Element
            ).getAttribute("href")
        ).toBe("#app-icon-weight");

        const preference = required(
            window.localStorage.getItem("gardenLoggerCompactHistoryV1")
        );
        const restored = createLoggerWindow({
            bootstrapData: data,
            storage: { gardenLoggerCompactHistoryV1: preference },
        });

        expect(
            queryElement(
                restored.window.document,
                ".recent-disclosure",
                HTMLDetailsElement
            ).open
        ).toBe(false);
        expect(
            queryElement(
                restored.window.document,
                ".correct-entry",
                HTMLButtonElement
            ).getAttribute("aria-label")
        ).toContain("Correct Weigh");

        queryElement(
            restored.window.document,
            "#compactHistoryToggle",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(
                restored.window.document,
                ".recent-disclosure",
                HTMLDetailsElement
            ).open
        ).toBe(true);
    });

    it("opens a named portrait dialog from the selected plant and plant details", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const buttons = queryElements(
            window.document,
            ".portrait-button",
            HTMLButtonElement
        );

        expect(buttons).toHaveLength(2);

        for (const button of buttons) {
            expect(button.getAttribute("aria-haspopup")).toBe("dialog");
            expect(button.getAttribute("aria-label")).toContain("Moon cactus");

            button.click();
            const dialog = queryElement(
                window.document,
                "#portraitDialog",
                HTMLDialogElement
            );

            expect(dialog.open).toBe(true);
            expect(
                queryElement(
                    window.document,
                    "#portraitDialogTitle",
                    HTMLElement
                ).textContent
            ).toContain("Moon cactus");

            dialog.close();
        }
    });

    it("provides structured help for every event and keeps zero environment measurements with their own dates", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                plants: [
                    {
                        ...required(bootstrap.plants[0]),
                        latestLux: 420,
                        latestLuxAt: "2026-09-03T12:00:00Z",
                        latestPpfd: 0,
                        latestPpfdAt: "2026-09-02T12:00:00Z",
                        latestRelativeHumidity: 0,
                        latestRelativeHumidityAt: "2026-09-01T12:00:00Z",
                    },
                ],
            },
        });
        for (const event of bootstrap.events) {
            queryElement(
                window.document,
                `#eventChips [data-event="${event}"]`,
                HTMLButtonElement
            ).click();
        }

        expect(
            queryElements(
                window.document,
                ".event-guidance-item",
                HTMLDetailsElement
            )
        ).toHaveLength(12);

        for (const guide of queryElements(
            window.document,
            ".event-guidance-item",
            HTMLDetailsElement
        )) {
            expect(
                queryElements(guide, "li", HTMLElement).length
            ).toBeGreaterThan(0);
            expect(queryElements(guide, "summary svg", Element)).toHaveLength(
                1
            );
        }
        const summary = queryElement(
            window.document,
            "#plantSummary",
            HTMLElement
        ).textContent;

        expect(summary).toContain("0 % RH");
        expect(summary).toContain("0 µmol/m²/s");
        expect(summary).toContain("420 lux");
        expect(summary).toContain("app estimate");
        expect(summary).toContain("Sep 1, 2026");
        expect(summary).toContain("Sep 2, 2026");
        expect(summary).toContain("Sep 3, 2026");
    });
});

describe("garden logger expanded care events", () => {
    afterEach(restoreLoggerMocks);

    it.each([
        { air: "0 °C", soil: "-5 °C", unit: "C" },
        { air: "32 °F", soil: "23 °F", unit: "F" },
    ])(
        "shows independent latest air and soil temperature readings in remembered $unit",
        ({ air, soil, unit }) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow({
                bootstrapData: {
                    ...bootstrap,
                    plants: [
                        {
                            ...required(bootstrap.plants[0]),
                            latestAirTemperature: 0,
                            latestAirTemperatureAt: "2026-09-04T12:00:00Z",
                            latestSoilTemperature: -5,
                            latestSoilTemperatureAt: "2026-09-05T12:00:00Z",
                        },
                    ],
                },
                storage: { gardenLoggerTemperatureUnitV1: unit },
            });
            const metrics = queryElements(
                window.document,
                "#plantSummary .metric",
                HTMLElement
            );
            const airMetric = required(
                metrics.find((metric) =>
                    metric.textContent.includes("Latest air temperature")
                )
            );
            const soilMetric = required(
                metrics.find((metric) =>
                    metric.textContent.includes("Latest soil temperature")
                )
            );

            expect(airMetric.textContent).toContain(air);
            expect(airMetric.textContent).toContain("Sep 4, 2026");
            expect(soilMetric.textContent).toContain(soil);
            expect(soilMetric.textContent).toContain("Sep 5, 2026");

            changeWorkflowSelect(
                window,
                "temperatureUnit",
                unit === "C" ? "F" : "C"
            );

            expect(
                queryElement(window.document, "#plantSummary", HTMLElement)
                    .textContent
            ).toContain(unit === "C" ? "32 °F" : "0 °C");
        }
    );

    /** @param {Window} window @param {string} event @param {string} [prefix] */
    function selectEvent(window, event, prefix = "") {
        queryElement(
            window.document,
            `#${prefix ? "bulkEventChips" : "eventChips"} [data-event="${event}"]`,
            HTMLButtonElement
        ).click();
    }

    /** @param {Window} window */
    function queue(window) {
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();
        return parseStoredQueue(
            window.localStorage.getItem("gardenLoggerObservationQueueV1") ??
                "[]"
        );
    }

    /** @param {Window} window */
    function submit(window) {
        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );
    }

    it("places save controls above details and orders all 21 actions by task", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const doc = window.document;

        expect(
            queryElements(doc, "#eventChips .chip", HTMLButtonElement).map(
                (button) => button.dataset["event"]
            )
        ).toStrictEqual([
            "Water",
            "Weigh",
            "Mist",
            "Humidity",
            "Temperature",
            "Light",
            "Check",
            "Inspect",
            "Measure",
            "Rotation",
            "Move",
            "Environment",
            "Clean",
            "Prune",
            "Leaf VPD",
            "Repot",
            "Propagate",
            "Flower",
            "Photo",
            "Pest",
            "Other",
        ]);

        for (const [button, field] of /** @type {const} */ ([
            ["saveButton", "observedAtDate"],
            ["queueButton", "observedAtDate"],
            ["bulkSaveButton", "bulkObservedAtDate"],
        ])) {
            const control = queryElement(doc, `#${button}`, HTMLButtonElement);
            const detail = queryElement(doc, `#${field}`, HTMLInputElement);

            expect(control.compareDocumentPosition(detail)).toBe(
                window.Node.DOCUMENT_POSITION_FOLLOWING
            );
        }

        expect(
            doc.querySelector(
                ':scope #bulkEventChips [data-event="Temperature"]'
            )
        ).toBeNull();
    });

    it("queues multiple mist targets separately from Water and preserves details after reload", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({ online: false });
        selectEvent(window, "Mist");
        for (const value of [
            "Leaves",
            "Soil surface",
            "Other",
        ])
            queryElement(
                window.document,
                `#mistTargets input[value="${value}"]`,
                HTMLInputElement
            ).checked = true;
        enterWorkflowValue(window, "mistDetails", "Outer pot rim");
        enterWorkflowValue(window, "mistAmountMl", "5");

        expect(required(queue(window)[0]).payload).toMatchObject({
            events: ["Mist"],
            mistAmountMl: "5",
            mistDetails: "Outer pot rim",
            mistTargets: "Leaves; Soil surface; Other",
            weight: "",
        });
        expect(
            queryElements(
                window.document,
                "#mistTargets input:checked",
                HTMLInputElement
            )
        ).toHaveLength(0);

        const restored = createLoggerWindow({
            online: false,
            storage: {
                gardenLoggerObservationQueueV1: required(
                    window.localStorage.getItem(
                        "gardenLoggerObservationQueueV1"
                    )
                ),
            },
        });

        expect(
            queryElement(restored.window.document, "#queueList", HTMLElement)
                .textContent
        ).toContain("Leaves; Soil surface; Other · 5 mL · Outer pot rim");
    });

    it("requires mist targets and an explanation of Other before a save or queue", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();
        selectEvent(window, "Mist");

        expect(queue(window)).toStrictEqual([]);
        expect(
            queryElement(window.document, "#entryValidation", HTMLElement)
                .textContent
        ).toContain("Choose where");

        queryElement(
            window.document,
            '#mistTargets input[value="Other"]',
            HTMLInputElement
        ).checked = true;
        submit(window);

        expect(calls.some((call) => call.method === "saveWebObservation")).toBe(
            false
        );
        expect(
            queryElement(window.document, "#entryValidation", HTMLElement)
                .textContent
        ).toContain("other area");
    });

    it.each(["Air", "Soil"])(
        "queues zero Celsius %s temperature and remembers the unit without remembering a reading",
        (target) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow();
            selectEvent(window, "Temperature");
            enterWorkflowValue(window, "temperature", "0");
            changeWorkflowSelect(window, "temperatureTarget", target);
            changeWorkflowSelect(window, "temperatureUnit", "C");

            expect(required(queue(window)[0]).payload).toMatchObject({
                events: ["Temperature"],
                temperature: "0",
                temperatureTarget: target,
                temperatureUnit: "C",
            });
            expect(
                queryElement(window.document, "#temperature", HTMLInputElement)
                    .value
            ).toBe("");

            const restored = createLoggerWindow({
                storage: {
                    gardenLoggerTemperatureUnitV1: required(
                        window.localStorage.getItem(
                            "gardenLoggerTemperatureUnitV1"
                        )
                    ),
                },
            });

            expect(
                queryElement(
                    restored.window.document,
                    "#temperatureUnit",
                    HTMLSelectElement
                ).value
            ).toBe("C");
            expect(
                queryElement(
                    restored.window.document,
                    "#temperature",
                    HTMLInputElement
                ).value
            ).toBe("");
        }
    );

    it("requires a temperature reading and measurement target", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();
        selectEvent(window, "Temperature");
        changeWorkflowSelect(window, "temperatureTarget", "Air");

        expect(queue(window)).toStrictEqual([]);

        enterWorkflowValue(window, "temperature", "72");
        changeWorkflowSelect(window, "temperatureTarget", "");
        submit(window);

        expect(calls.some((call) => call.method === "saveWebObservation")).toBe(
            false
        );
        expect(
            queryElement(window.document, "#entryValidation", HTMLElement)
                .textContent
        ).toContain("air or soil");
    });

    it.each([
        {
            event: "Move",
            values: { moveFrom: "Lower shelf", moveTo: "Upper shelf" },
        },
        {
            event: "Environment",
            values: {
                environmentAspect: "Airflow",
                environmentFrom: "Low",
                environmentTo: "Medium",
            },
        },
        {
            event: "Propagate",
            values: {
                propagationDetails: "Separated one rooted offset",
                propagationMethod: "Offset",
            },
        },
        {
            event: "Leaf VPD",
            values: {
                leafTemperature: "22",
                leafTemperatureUnit: "C",
                leafVpdSource: "Calculated",
            },
        },
    ])(
        "queues and recovers $event details and keeps hidden fields out of later entries",
        ({ event, values }) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow();
            selectEvent(window, event);
            for (const [key, value] of Object.entries(values)) {
                const element = queryElement(
                    window.document,
                    `#${key}`,
                    HTMLElement
                );
                if (element instanceof HTMLSelectElement)
                    changeWorkflowSelect(window, key, value);
                else enterWorkflowValue(window, key, value);
            }
            const queued = queue(window);
            const payload = required(queued[0]).payload;

            expect(payload).toMatchObject({ ...values, events: [event] });

            const restored = createLoggerWindow({
                pendingSave: {
                    payload,
                    requestId: "expanded-care-retry-12345",
                },
            });
            submit(restored.window);

            expect(
                required(
                    restored.calls.find(
                        (call) => call.method === "saveWebObservation"
                    )
                ).args[0]
            ).toMatchObject({
                ...values,
                events: [event],
                requestId: "expanded-care-retry-12345",
            });

            selectEvent(window, event);
            selectEvent(window, "Other");
            queryElement(window.document, "#notes", HTMLTextAreaElement).value =
                "Unrelated observation";
            const next = required(queue(window)[1]).payload;
            for (const key of Object.keys(values))
                expect(next).not.toHaveProperty(key);
        }
    );

    it("saves the four shared care actions together and recovers their exact pending fields", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow();
        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).click();
        selectEvent(window, "Water", "bulk");
        for (const event of [
            "Mist",
            "Move",
            "Environment",
            "Propagate",
        ])
            selectEvent(window, event, "bulk");
        queryElement(
            window.document,
            '#bulkMistTargets input[value="Leaves"]',
            HTMLInputElement
        ).checked = true;
        const shared = {
            environmentAspect: "Light",
            environmentTo: "10 hours",
            mistTargets: "Leaves",
            moveTo: "Upper shelf",
            propagationDetails: "One leaf per plant",
            propagationMethod: "Leaf cutting",
        };
        for (const [key, value] of Object.entries(shared)) {
            if (key === "mistTargets") continue;
            const id = `bulk${key.charAt(0).toUpperCase()}${key.slice(1)}`;
            if (
                queryElement(window.document, `#${id}`, HTMLElement) instanceof
                HTMLSelectElement
            )
                changeWorkflowSelect(window, id, value);
            else enterWorkflowValue(window, id, value);
        }
        const checkbox = queryElement(
            window.document,
            "#bulkPlantList input[type='checkbox']",
            HTMLInputElement
        );
        checkbox.checked = true;
        checkbox.dispatchEvent(new window.Event("change", { bubbles: true }));
        submitObservationForm(window, "bulkWaterForm");

        expect(
            required(
                calls.find((call) => call.method === "saveBulkCareObservation")
            ).args[0]
        ).toMatchObject({
            ...shared,
            events: [
                "Mist",
                "Move",
                "Environment",
                "Propagate",
            ],
            plantIds: ["P01"],
        });

        const restored = createLoggerWindow({
            storage: {
                gardenLoggerBulkPendingV1: required(
                    window.localStorage.getItem("gardenLoggerBulkPendingV1")
                ),
            },
        });

        expect(
            queryElement(
                restored.window.document,
                '#bulkMistTargets input[value="Leaves"]',
                HTMLInputElement
            ).checked
        ).toBe(true);
        expect(
            queryElement(
                restored.window.document,
                "#bulkMoveTo",
                HTMLInputElement
            ).value
        ).toBe("Upper shelf");
        expect(
            queryElement(
                restored.window.document,
                "#bulkEnvironmentTo",
                HTMLInputElement
            ).value
        ).toBe("10 hours");
    });

    it("shows a plant portrait beside the event icon in compact history", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: { ...bootstrap, recent: [recentExample] },
            storage: { gardenLoggerCompactHistoryV1: "compact" },
        });

        expect(
            queryElement(
                window.document,
                ".recent-disclosure-summary .recent-compact-portrait",
                HTMLImageElement
            ).src
        ).toContain(".svg");
        expect(
            queryElement(
                window.document,
                ".recent-disclosure-summary use",
                Element
            ).getAttribute("href")
        ).toBe("#app-icon-weight");
    });

    it("keeps the chooser description short while retaining the full identification on demand", () => {
        expect.hasAssertions();

        const scientificName =
            "Probable Lithops lesliei; variety and cultivar unconfirmed; Probable Lithops salicola; cultivar unconfirmed";
        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                plants: [
                    {
                        ...required(bootstrap.plants[0]),
                        name: "Lithops shared planter",
                        scientificName,
                    },
                ],
            },
        });
        const meta = queryElement(
            window.document,
            "#plantSummary .plant-meta",
            HTMLElement
        );

        expect(meta.textContent).toBe("Shared planter");
        expect(meta.title).toBe(scientificName);
    });
});

/** A shared storage area plus promise-held exclusive locks for two tabs. */
function createCrossTabLoggerPair() {
    /** @type {Map<string, string>} */
    const values = new Map();
    /** @type {Map<string, Promise<void>>} */
    const held = new Map();
    const storage = {
        /** @param {string} key */
        getItem: (key) => values.get(key) ?? null,
        /** @param {number} index */
        key: (index) => values.keys().toArray()[index] ?? null,
        get length() {
            return values.size;
        },
        /** @param {string} key */
        removeItem: (key) => values.delete(key),
        /** @param {string} key @param {string} value */
        setItem: (key, value) => values.set(key, value),
    };
    const locks = {
        /**
         * @param {string} name
         * @param {{ mode: string; ifAvailable: boolean }} options
         * @param {(lock: { name: string; mode: string } | null) => unknown} callback
         */
        async request(name, options, callback) {
            await Promise.resolve();
            if (held.has(name) && options.ifAvailable) return callback(null);
            while (held.has(name)) await held.get(name);

            const pending = /** @type {PromiseWithResolvers<void>} */ (
                // eslint-disable-next-line canonical/no-use-extend-native -- Standard ES2024 API supported by the required Node 26 runtime.
                Promise.withResolvers()
            );
            held.set(name, pending.promise);
            try {
                const grantedLock = { mode: options.mode, name };
                return await callback(grantedLock);
            } finally {
                held.delete(name);
                pending.resolve();
            }
        },
    };
    const create = () =>
        createLoggerWindow({
            configureWindow(window) {
                Object.defineProperty(window, "localStorage", {
                    value: storage,
                });
                Object.defineProperty(window.navigator, "locks", {
                    value: locks,
                });
            },
        });
    return { first: create(), second: create(), values };
}

/** @param {Window} window @param {string} grams */
function enterQueuedWeight(window, grams) {
    const input = queryElement(window.document, "#weight", HTMLInputElement);
    input.value = grams;
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
    queryElement(window.document, "#queueButton", HTMLButtonElement).click();
}

/** Drain only promise jobs used by the browser-lock bridge. */
async function settleQueueLocks() {
    for (let index = 0; index < 12; index += 1) await Promise.resolve();
}

describe("exclusive cross-tab queue coordination", () => {
    it("preserves both stale tabs' additions and never resurrects a removed observation", async () => {
        expect.hasAssertions();

        const { first, second, values } = createCrossTabLoggerPair();
        await settleQueueLocks();
        enterQueuedWeight(first.window, "431");
        await settleQueueLocks();
        enterQueuedWeight(second.window, "432");
        await settleQueueLocks();

        expect(
            parseStoredQueue(
                values.get("gardenLoggerObservationQueueV1") ?? null
            ).map((entry) => entry.payload.weight)
        ).toStrictEqual(["431", "432"]);

        queryElement(
            first.window.document,
            "[data-remove-queue]",
            HTMLButtonElement
        ).click();
        await settleQueueLocks();
        enterQueuedWeight(second.window, "433");
        await settleQueueLocks();
        const stored = required(values.get("gardenLoggerObservationQueueV1"));

        expect(
            parseStoredQueue(stored).map((entry) => entry.payload.weight)
        ).toStrictEqual(["432", "433"]);
        expect(values.get("gardenLoggerObservationQueueBackupV1")).toBe(stored);
    });

    it("clears only observations shown when a stale tab confirmed Clear queue", async () => {
        expect.hasAssertions();

        const { first, second, values } = createCrossTabLoggerPair();
        await settleQueueLocks();
        enterQueuedWeight(first.window, "431");
        await settleQueueLocks();
        enterQueuedWeight(second.window, "432");
        await settleQueueLocks();
        Object.defineProperty(first.window, "confirm", { value: () => true });
        queryElement(
            first.window.document,
            "#queueClearButton",
            HTMLButtonElement
        ).click();
        await settleQueueLocks();

        expect(
            parseStoredQueue(
                values.get("gardenLoggerObservationQueueV1") ?? null
            ).map((entry) => entry.payload.weight)
        ).toStrictEqual(["432"]);
    });

    it("holds ownership through a delayed send and ignores its late duplicate callback", async () => {
        expect.hasAssertions();

        const { first, second, values } = createCrossTabLoggerPair();
        await settleQueueLocks();
        enterQueuedWeight(first.window, "431");
        await settleQueueLocks();
        /**
         * @type {Parameters<
         *           NonNullable<
         *               import("../logger-fixtures.d.ts").ScriptBehaviors["saveWebObservationBatch"]
         *           >
         *       >[0]
         *     | undefined}
         */
        let send;
        first.behaviors.saveWebObservationBatch = (request) => {
            send = request;
        };
        queryElement(
            first.window.document,
            "#queueSendButton",
            HTMLButtonElement
        ).click();
        await settleQueueLocks();
        const attempted = required(
            values.get("gardenLoggerObservationQueueV1")
        );
        enterQueuedWeight(second.window, "432");
        await settleQueueLocks();

        expect(values.get("gardenLoggerObservationQueueV1")).toBe(attempted);
        expect(
            queryElement(second.window.document, "#weight", HTMLInputElement)
                .value
        ).toBe("432");
        expect(
            queryElement(
                second.window.document,
                "#queueStorageWarning",
                HTMLElement
            ).textContent
        ).toMatch(/another logger tab/v);

        const result = {
            results: required(send).args[0].map((entry) => ({
                ok: true,
                requestId: entry.requestId,
            })),
        };
        required(send).success(result);
        await settleQueueLocks();

        expect(
            parseStoredQueue(
                values.get("gardenLoggerObservationQueueV1") ?? null
            )
        ).toHaveLength(0);

        enterQueuedWeight(second.window, "432");
        await settleQueueLocks();
        required(send).success(result);

        expect(
            parseStoredQueue(
                values.get("gardenLoggerObservationQueueV1") ?? null
            ).map((entry) => entry.payload.weight)
        ).toStrictEqual(["432"]);
    });

    it("keeps ordinary Save available when Web Locks are unavailable", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow({
            configureWindow(browser) {
                Object.defineProperty(browser.navigator, "locks", {
                    value: null,
                });
            },
        });

        expect(
            queryElement(window.document, "#queueButton", HTMLButtonElement)
                .disabled
        ).toBe(true);
        expect(
            queryElement(window.document, "#saveButton", HTMLButtonElement)
                .disabled
        ).toBe(false);

        const weight = queryElement(
            window.document,
            "#weight",
            HTMLInputElement
        );
        weight.value = "431";
        weight.dispatchEvent(new window.Event("input", { bubbles: true }));
        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );

        expect(calls.some((call) => call.method === "saveWebObservation")).toBe(
            true
        );
        expect(
            window.localStorage.getItem("gardenLoggerObservationQueueV1")
        ).toBeNull();
    });
});

/** @param {Window} window */
function copyLoggerStorage(window) {
    /** @type {Record<string, string>} */
    const values = {};
    for (let index = 0; index < window.localStorage.length; index += 1) {
        const key = required(window.localStorage.key(index));
        values[key] = required(window.localStorage.getItem(key));
    }
    return values;
}

/** @param {Window} window */
function ordinaryDraftKeys(window) {
    return Object.keys(copyLoggerStorage(window)).filter((key) =>
        key.startsWith("gardenLoggerEntryDraftV1:")
    );
}

/** @param {Window} window @param {string} mode */
function selectEmptyDraftPlants(window, mode) {
    if (mode === "bulk") {
        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).click();
        queryElement(
            window.document,
            "#bulkSelectVisible",
            HTMLButtonElement
        ).click();
    } else changeWorkflowSelect(window, "plantSelect", "P02");
}

describe("ordinary unsent entry recovery", () => {
    it.each(["single", "bulk"])(
        "does not retain a %s selection-only entry after reload",
        (mode) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow();
            selectEmptyDraftPlants(window, mode);
            window.dispatchEvent(new window.Event("pagehide"));
            const reloaded = createLoggerWindow({
                storage: copyLoggerStorage(window),
            });

            expect(
                queryElement(
                    reloaded.window.document,
                    "#entryDraftBanner",
                    HTMLElement
                ).hidden
            ).toBe(true);
            expect(ordinaryDraftKeys(reloaded.window)).toHaveLength(0);
        }
    );

    it("does not retain an empty entry after a successful save and automatic advance", () => {
        expect.hasAssertions();

        const { behaviors, window } = createLoggerWindow();
        behaviors.saveWebObservation = ({ success }) => {
            success({ message: "Saved" });
        };
        const advance = queryElement(
            window.document,
            "#advanceAfterQueue",
            HTMLInputElement
        );
        advance.checked = true;
        advance.dispatchEvent(new window.Event("change", { bubbles: true }));
        queryElement(window.document, "#keepEvents", HTMLInputElement).checked =
            true;
        queryElement(
            window.document,
            '#eventChips [data-event="Water"]',
            HTMLButtonElement
        ).click();
        enterWorkflowValue(window, "weight", "431");
        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );
        const notes = queryElement(
            window.document,
            "#notes",
            HTMLTextAreaElement
        );
        notes.value = "A next observation to discard";
        notes.dispatchEvent(new window.Event("input", { bubbles: true }));

        expect(ordinaryDraftKeys(window)).toHaveLength(1);

        notes.value = "";
        notes.dispatchEvent(new window.Event("input", { bubbles: true }));
        changeWorkflowSelect(window, "plantSelect", "P01");
        window.dispatchEvent(new window.Event("pagehide"));

        expect(
            queryElement(window.document, "#weight", HTMLInputElement).value
        ).toBe("");

        const reloaded = createLoggerWindow({
            storage: copyLoggerStorage(window),
        });

        expect(
            queryElement(
                reloaded.window.document,
                "#entryDraftBanner",
                HTMLElement
            ).hidden
        ).toBe(true);
        expect(ordinaryDraftKeys(reloaded.window)).toHaveLength(0);
    });

    it("removes its unfinished draft after erasing the last note and changing plants", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const notes = queryElement(
            window.document,
            "#notes",
            HTMLTextAreaElement
        );
        notes.value = "An observation I decided not to keep";
        notes.dispatchEvent(new window.Event("input", { bubbles: true }));

        expect(ordinaryDraftKeys(window)).toHaveLength(1);

        notes.value = "";
        notes.dispatchEvent(new window.Event("input", { bubbles: true }));
        changeWorkflowSelect(window, "plantSelect", "P02");
        window.dispatchEvent(new window.Event("pagehide"));
        const reloaded = createLoggerWindow({
            storage: copyLoggerStorage(window),
        });

        expect(
            queryElement(
                reloaded.window.document,
                "#entryDraftBanner",
                HTMLElement
            ).hidden
        ).toBe(true);
        expect(ordinaryDraftKeys(reloaded.window)).toHaveLength(0);
    });

    it("does not retain an untouched current-time entry when leaving the page", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        queryElement(
            window.document,
            "#observedAtNow",
            HTMLButtonElement
        ).click();
        window.dispatchEvent(new window.Event("pagehide"));
        const reloaded = createLoggerWindow({
            storage: copyLoggerStorage(window),
        });

        expect(
            queryElement(
                reloaded.window.document,
                "#entryDraftBanner",
                HTMLElement
            ).hidden
        ).toBe(true);
    });

    it.each(["single", "bulk"])(
        "does not offer a legacy %s selection-only record as an unfinished observation",
        (mode) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow();
            selectEmptyDraftPlants(window, mode);
            const notes = queryElement(
                window.document,
                mode === "bulk" ? "#bulkNotes" : "#notes",
                HTMLTextAreaElement
            );
            notes.value = "Temporary fixture content";
            notes.dispatchEvent(new window.Event("input", { bubbles: true }));
            const key = required(ordinaryDraftKeys(window)[0]);
            const legacy = parseStoredRecord(window.localStorage.getItem(key));
            const snapshot = jsonRecord(legacy["snapshot"]);
            snapshot["events"] = [];
            jsonRecord(snapshot["values"])[
                mode === "bulk" ? "bulkNotes" : "notes"
            ] = "";
            legacy["content"] = JSON.stringify(snapshot);
            const reloaded = createLoggerWindow({
                storage: { [key]: JSON.stringify(legacy) },
            });

            expect(
                queryElement(
                    reloaded.window.document,
                    "#entryDraftBanner",
                    HTMLElement
                ).hidden
            ).toBe(true);

            const values = jsonRecord(snapshot["values"]);
            values["futureReading"] = "Keep this value from a newer logger";
            legacy["content"] = JSON.stringify(snapshot);
            const future = createLoggerWindow({
                storage: { [key]: JSON.stringify(legacy) },
            });

            expect(
                queryElement(
                    future.window.document,
                    "#entryDraftBanner",
                    HTMLElement
                ).hidden
            ).toBe(false);

            delete values["futureReading"];
            snapshot["time"] = {
                instant: "",
                mode: "fixed",
                value: "2026-10-22T19:15",
            };
            legacy["content"] = JSON.stringify(snapshot);
            const fixed = createLoggerWindow({
                storage: { [key]: JSON.stringify(legacy) },
            });

            expect(
                queryElement(
                    fixed.window.document,
                    "#entryDraftBanner",
                    HTMLElement
                ).hidden
            ).toBe(false);

            queryElement(
                fixed.window.document,
                "#entryDraftResume",
                HTMLButtonElement
            ).click();

            expect(
                queryElement(
                    fixed.window.document,
                    mode === "bulk" ? "#bulkObservedAtDate" : "#observedAtDate",
                    HTMLInputElement
                ).value
            ).toBe("2026-10-22");
            expect(
                queryElement(
                    fixed.window.document,
                    mode === "bulk" ? "#bulkObservedAtTime" : "#observedAtTime",
                    HTMLInputElement
                ).value
            ).toBe("19:15");
        }
    );

    it.each(["Water", "Rotation"])(
        "retains an intentional %s action without a typed measurement",
        (event) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow();
            queryElement(
                window.document,
                `#eventChips [data-event="${event}"]`,
                HTMLButtonElement
            ).click();
            const reloaded = createLoggerWindow({
                storage: copyLoggerStorage(window),
            });

            expect(
                queryElement(
                    reloaded.window.document,
                    "#entryDraftBanner",
                    HTMLElement
                ).hidden
            ).toBe(false);

            queryElement(
                reloaded.window.document,
                "#entryDraftResume",
                HTMLButtonElement
            ).click();

            expect(
                queryElement(
                    reloaded.window.document,
                    `#eventChips [data-event="${event}"]`,
                    HTMLButtonElement
                ).getAttribute("aria-pressed")
            ).toBe("true");

            queryElement(
                reloaded.window.document,
                "#notes",
                HTMLTextAreaElement
            ).click();
            reloaded.window.dispatchEvent(
                new reloaded.window.Event("pagehide")
            );
            const reopened = createLoggerWindow({
                storage: copyLoggerStorage(reloaded.window),
            });

            expect(
                queryElement(
                    reopened.window.document,
                    "#entryDraftBanner",
                    HTMLElement
                ).hidden
            ).toBe(false);
        }
    );

    it("does not remove another tab's unfinished notes when a selection-only tab leaves", async () => {
        expect.hasAssertions();

        const { first, second, values } = createCrossTabLoggerPair();
        await settleQueueLocks();
        const notes = queryElement(
            first.window.document,
            "#notes",
            HTMLTextAreaElement
        );
        notes.value = "Keep the other tab's note";
        notes.dispatchEvent(new first.window.Event("input", { bubbles: true }));
        await settleQueueLocks();
        changeWorkflowSelect(second.window, "plantSelect", "P02");
        second.window.dispatchEvent(new second.window.Event("pagehide"));
        await settleQueueLocks();
        const reloaded = createLoggerWindow({
            storage: Object.fromEntries(values),
        });

        expect(ordinaryDraftKeys(reloaded.window)).toHaveLength(1);

        queryElement(
            reloaded.window.document,
            "#entryDraftResume",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(
                reloaded.window.document,
                "#notes",
                HTMLTextAreaElement
            ).value
        ).toBe(notes.value);
    });

    it("retains raw partial values and a fixed time, then resumes only on request", () => {
        expect.hasAssertions();

        const first = createLoggerWindow();
        const weight = queryElement(
            first.window.document,
            "#weight",
            HTMLInputElement
        );
        const notes = queryElement(
            first.window.document,
            "#notes",
            HTMLTextAreaElement
        );
        weight.value = "499";
        weight.dispatchEvent(
            new first.window.Event("input", { bubbles: true })
        );
        notes.value = "  unfinished note\nkeep spacing  ";
        notes.dispatchEvent(new first.window.Event("input", { bubbles: true }));
        const observed = queryElement(
            first.window.document,
            "#observedAt",
            HTMLInputElement
        );
        observed.value = "2026-10-15T18:45";
        observed.dispatchEvent(
            new first.window.Event("input", { bubbles: true })
        );
        const stored = copyLoggerStorage(first.window);

        expect(ordinaryDraftKeys(first.window)).toHaveLength(1);

        const reloaded = createLoggerWindow({ storage: stored });

        expect(
            queryElement(
                reloaded.window.document,
                "#entryDraftBanner",
                HTMLElement
            ).hidden
        ).toBe(false);
        expect(
            queryElement(reloaded.window.document, "#weight", HTMLInputElement)
                .value
        ).toBe("");

        queryElement(
            reloaded.window.document,
            "#entryDraftResume",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(reloaded.window.document, "#weight", HTMLInputElement)
                .value
        ).toBe("499");
        expect(
            queryElement(
                reloaded.window.document,
                "#notes",
                HTMLTextAreaElement
            ).value
        ).toBe(notes.value);

        const restoredTime = queryElement(
            reloaded.window.document,
            "#observedAt",
            HTMLInputElement
        );

        expect(restoredTime.value).toBe("2026-10-15T18:45");
        expect(restoredTime.dataset["timeMode"]).toBe("fixed");
        expect(
            queryElement(
                reloaded.window.document,
                '[data-event="Weigh"]',
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("true");
        expect(
            reloaded.calls.some((call) => call.method.startsWith("save"))
        ).toBe(false);
        expect(ordinaryDraftKeys(reloaded.window)).toHaveLength(1);
    });

    it.each([
        [
            "single",
            "observedAt",
            "2026-11-09",
            "",
        ],
        [
            "single",
            "observedAt",
            "",
            "18:45",
        ],
        [
            "bulk",
            "bulkObservedAt",
            "2026-11-09",
            "",
        ],
        [
            "bulk",
            "bulkObservedAt",
            "",
            "18:45",
        ],
    ])(
        "restores an unfinished %s split date %s (%s / %s)",
        (mode, id, date, time) => {
            expect.hasAssertions();

            const first = createLoggerWindow();
            queryElement(
                first.window.document,
                mode === "bulk" ? "#bulkModeTab" : "#singleModeTab",
                HTMLButtonElement
            ).click();
            const dateInput = queryElement(
                first.window.document,
                `#${id}Date`,
                HTMLInputElement
            );
            const timeInput = queryElement(
                first.window.document,
                `#${id}Time`,
                HTMLInputElement
            );
            dateInput.value = date;
            timeInput.value = time;
            timeInput.dispatchEvent(
                new first.window.Event("input", { bubbles: true })
            );
            const reloaded = createLoggerWindow({
                storage: copyLoggerStorage(first.window),
            });
            queryElement(
                reloaded.window.document,
                "#entryDraftResume",
                HTMLButtonElement
            ).click();

            expect(
                queryElement(
                    reloaded.window.document,
                    `#${id}Date`,
                    HTMLInputElement
                ).value
            ).toBe(date);
            expect(
                queryElement(
                    reloaded.window.document,
                    `#${id}Time`,
                    HTMLInputElement
                ).value
            ).toBe(time);
            expect(
                queryElement(
                    reloaded.window.document,
                    `#${id}`,
                    HTMLInputElement
                ).value
            ).toBe("");
            expect(
                reloaded.calls.some((call) => call.method.startsWith("save"))
            ).toBe(false);
        }
    );

    it("retains edits to the surviving part of an incomplete observation time", () => {
        expect.hasAssertions();

        const first = createLoggerWindow();
        const date = queryElement(
            first.window.document,
            "#observedAtDate",
            HTMLInputElement
        );
        const time = queryElement(
            first.window.document,
            "#observedAtTime",
            HTMLInputElement
        );
        date.value = "2026-11-09";
        time.value = "";
        time.dispatchEvent(new first.window.Event("input", { bubbles: true }));
        date.value = "2026-11-08";
        date.dispatchEvent(new first.window.Event("input", { bubbles: true }));
        const reloaded = createLoggerWindow({
            storage: copyLoggerStorage(first.window),
        });
        queryElement(
            reloaded.window.document,
            "#entryDraftResume",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(
                reloaded.window.document,
                "#observedAtDate",
                HTMLInputElement
            ).value
        ).toBe("2026-11-08");
        expect(
            queryElement(
                reloaded.window.document,
                "#observedAtTime",
                HTMLInputElement
            ).value
        ).toBe("");
    });

    it("preserves automatic observation time instead of fixing it to the old draft time", () => {
        expect.hasAssertions();

        const first = createLoggerWindow();
        const notes = queryElement(
            first.window.document,
            "#notes",
            HTMLTextAreaElement
        );
        notes.value = "Return to this later";
        notes.dispatchEvent(new first.window.Event("input", { bubbles: true }));
        const reloaded = createLoggerWindow({
            storage: copyLoggerStorage(first.window),
        });
        queryElement(
            reloaded.window.document,
            "#entryDraftResume",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(
                reloaded.window.document,
                "#observedAt",
                HTMLInputElement
            ).dataset["timeMode"]
        ).toBe("now");
        expect(
            queryElement(
                reloaded.window.document,
                "#observedAt",
                HTMLInputElement
            ).dataset["timeInstant"]
        ).toBe("");
    });

    it("restores an unsent bulk selection and its exact condition without submitting it", () => {
        expect.hasAssertions();

        const first = createLoggerWindow();
        queryElement(
            first.window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).click();
        queryElement(
            first.window.document,
            "#bulkSelectVisible",
            HTMLButtonElement
        ).click();
        const condition = queryElement(
            first.window.document,
            "#bulkCondition",
            HTMLInputElement
        );
        condition.value = "All firm; check one lower leaf later";
        condition.dispatchEvent(
            new first.window.Event("input", { bubbles: true })
        );
        const reloaded = createLoggerWindow({
            storage: copyLoggerStorage(first.window),
        });
        queryElement(
            reloaded.window.document,
            "#entryDraftResume",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(
                reloaded.window.document,
                "#bulkWaterForm",
                HTMLFormElement
            ).hidden
        ).toBe(false);
        expect(
            queryElement(
                reloaded.window.document,
                "#bulkCondition",
                HTMLInputElement
            ).value
        ).toBe(condition.value);
        expect(
            queryElements(
                reloaded.window.document,
                "#bulkPlantList input:checked",
                HTMLInputElement
            )
        ).toHaveLength(2);
        expect(
            reloaded.calls.some((call) => call.method.startsWith("save"))
        ).toBe(false);
    });

    it("keeps tabs' drafts separate and discards only the selected retained draft", async () => {
        expect.hasAssertions();

        const { first, second, values } = createCrossTabLoggerPair();
        await settleQueueLocks();
        for (const [logger, text] of /** @type {const} */ ([
            [first, "First tab draft"],
            [second, "Second tab draft"],
        ])) {
            const notes = queryElement(
                logger.window.document,
                "#notes",
                HTMLTextAreaElement
            );
            notes.value = text;
            notes.dispatchEvent(
                new logger.window.Event("input", { bubbles: true })
            );
        }
        await settleQueueLocks();

        expect(
            values
                .keys()
                .filter((key) => key.startsWith("gardenLoggerEntryDraftV1:"))
                .toArray()
        ).toHaveLength(2);

        const reloaded = createLoggerWindow({
            storage: Object.fromEntries(values),
        });
        const selected = queryElement(
            reloaded.window.document,
            "#entryDraftChoice",
            HTMLSelectElement
        ).value;
        const notes = queryElement(
            reloaded.window.document,
            "#notes",
            HTMLTextAreaElement
        );
        notes.value = "Current entry stays here";
        notes.dispatchEvent(
            new reloaded.window.Event("input", { bubbles: true })
        );
        queryElement(
            reloaded.window.document,
            "#entryDraftDiscard",
            HTMLButtonElement
        ).click();

        expect(reloaded.window.localStorage.getItem(selected)).toBeNull();
        expect(ordinaryDraftKeys(reloaded.window)).toHaveLength(2);
        expect(notes.value).toBe("Current entry stays here");
    });

    it("clears its draft after durable queueing but preserves it when queue persistence fails", () => {
        expect.hasAssertions();

        const first = createLoggerWindow();
        const notes = queryElement(
            first.window.document,
            "#notes",
            HTMLTextAreaElement
        );
        notes.value = "Retain until queued";
        notes.dispatchEvent(new first.window.Event("input", { bubbles: true }));

        expect(ordinaryDraftKeys(first.window)).toHaveLength(1);

        enterQueuedWeight(first.window, "431");

        expect(ordinaryDraftKeys(first.window)).toHaveLength(0);

        notes.value = "Keep after failure";
        notes.dispatchEvent(new first.window.Event("input", { bubbles: true }));
        const setItem = first.window.localStorage.setItem.bind(
            first.window.localStorage
        );
        vi.spyOn(first.window.localStorage, "setItem").mockImplementation(
            (key, value) => {
                if (key === "gardenLoggerObservationQueueV1")
                    throw new Error("Storage full");
                setItem(key, value);
            }
        );
        enterQueuedWeight(first.window, "432");

        expect(ordinaryDraftKeys(first.window)).toHaveLength(1);
        expect(notes.value).toBe("Keep after failure");
        expect(
            queryElement(first.window.document, "#weight", HTMLInputElement)
                .value
        ).toBe("432");
    });
});

describe("garden logger cached event roster upgrades", () => {
    afterEach(restoreLoggerMocks);

    const legacyEvents = bootstrap.events.filter(
        (event) =>
            ![
                "Environment",
                "Leaf VPD",
                "Mist",
                "Move",
                "Propagate",
                "Temperature",
            ].includes(event)
    );
    const orderedEvents = [
        "Water",
        "Weigh",
        "Mist",
        "Humidity",
        "Temperature",
        "Light",
        "Check",
        "Inspect",
        "Measure",
        "Rotation",
        "Move",
        "Environment",
        "Clean",
        "Prune",
        "Leaf VPD",
        "Repot",
        "Propagate",
        "Flower",
        "Photo",
        "Pest",
        "Other",
    ];

    it("upgrades fifteen cached event controls to twenty-one without losing the draft, filter or focused event", () => {
        expect.hasAssertions();

        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">
         *     | undefined}
         */
        let refresh;
        const { window } = createLoggerWindow({
            bootstrapBehavior: (handlers) => {
                refresh = handlers;
            },
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap: {
                        ...bootstrap,
                        events: legacyEvents,
                        version: "5.34.1",
                    },
                    savedAt: Date.now(),
                }),
            },
        });

        expect(
            queryElements(
                window.document,
                "#eventChips .chip",
                HTMLButtonElement
            )
        ).toHaveLength(15);

        const selected = queryElement(
            window.document,
            '#eventChips [data-event="Inspect"]',
            HTMLButtonElement
        );
        selected.click();
        enterWorkflowValue(window, "condition", "Firm leaves");
        enterWorkflowValue(window, "weight", "430");
        queryElement(window.document, "#notes", HTMLTextAreaElement).value =
            "Keep this unfinished note";
        changeWorkflowSelect(window, "recentEvent", "Water");
        selected.focus();
        required(refresh).success({ ...bootstrap, version: "5.35.1" });

        expect(
            queryElements(
                window.document,
                "#eventChips .chip",
                HTMLButtonElement
            ).map((button) => button.dataset["event"])
        ).toStrictEqual(orderedEvents);
        expect(
            queryElements(
                window.document,
                "#recentEvent option",
                HTMLOptionElement
            ).map((option) => option.value)
        ).toStrictEqual([
            "",
            ...orderedEvents,
            "Support",
        ]);
        expect(
            queryElement(window.document, "#recentEvent", HTMLSelectElement)
                .value
        ).toBe("Water");
        expect(
            queryElement(
                window.document,
                '#eventChips [data-event="Inspect"]',
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("true");
        expect(
            queryElement(
                window.document,
                '#eventChips [data-event="Weigh"]',
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("true");
        expect(window.document.activeElement).toBe(
            queryElement(
                window.document,
                '#eventChips [data-event="Inspect"]',
                HTMLButtonElement
            )
        );
        expect(
            queryElement(window.document, "#condition", HTMLInputElement).value
        ).toBe("Firm leaves");
        expect(
            queryElement(window.document, "#weight", HTMLInputElement).value
        ).toBe("430");
        expect(
            queryElement(window.document, "#notes", HTMLTextAreaElement).value
        ).toBe("Keep this unfinished note");
        expect(
            queryElement(window.document, "#connectionStatus", HTMLElement)
                .textContent
        ).toBe("Connected · Logger 5.35.1");
    });

    it("keeps bulk care selections, details and field focus through a cached roster upgrade", () => {
        expect.hasAssertions();

        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">
         *     | undefined}
         */
        let refresh;
        const { window } = createLoggerWindow({
            bootstrapBehavior: (handlers) => {
                refresh = handlers;
            },
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap: { ...bootstrap, events: legacyEvents },
                    savedAt: Date.now(),
                }),
            },
        });
        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).click();
        queryElement(
            window.document,
            '#bulkEventChips [data-event="Move"]',
            HTMLButtonElement
        ).click();
        const plant = queryElement(
            window.document,
            '#bulkPlantList input[value="P01"]',
            HTMLInputElement
        );
        plant.checked = true;
        plant.dispatchEvent(new window.Event("change", { bubbles: true }));
        const destination = queryElement(
            window.document,
            "#bulkMoveTo",
            HTMLInputElement
        );
        destination.value = "Window shelf";
        destination.focus();
        required(refresh).success(bootstrap);

        expect(
            queryElements(
                window.document,
                "#eventChips .chip",
                HTMLButtonElement
            )
        ).toHaveLength(21);
        expect(
            queryElement(
                window.document,
                "#bulkModeTab",
                HTMLButtonElement
            ).getAttribute("aria-selected")
        ).toBe("true");
        expect(
            queryElement(
                window.document,
                '#bulkEventChips [data-event="Move"]',
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("true");
        expect(
            queryElement(
                window.document,
                '#bulkPlantList input[value="P01"]',
                HTMLInputElement
            ).checked
        ).toBe(true);
        expect(destination.value).toBe("Window shelf");
        expect(window.document.activeElement).toBe(destination);
    });

    it("keeps newly discovered event controls locked until an in-flight save finishes", () => {
        expect.hasAssertions();

        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">
         *     | undefined}
         */
        let refresh;
        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"saveWebObservation">
         *     | undefined}
         */
        let save;
        const { behaviors, window } = createLoggerWindow({
            bootstrapBehavior: (handlers) => {
                refresh = handlers;
            },
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap: { ...bootstrap, events: legacyEvents },
                    savedAt: Date.now(),
                }),
            },
        });
        behaviors.saveWebObservation = (handlers) => {
            save = handlers;
        };
        enterWorkflowValue(window, "weight", "430");
        queryElement(window.document, "#notes", HTMLTextAreaElement).value =
            "In-flight draft";
        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );
        const pending = window.localStorage.getItem(
            "gardenLoggerPendingSaveV1"
        );

        expect(save?.args[0]).toMatchObject({
            events: ["Weigh"],
            notes: "In-flight draft",
            weight: "430",
        });

        required(refresh).success(bootstrap);
        const chips = queryElements(
            window.document,
            "#eventChips .chip",
            HTMLButtonElement
        );

        expect(chips).toHaveLength(21);
        expect(chips.every((chip) => chip.disabled)).toBe(true);

        queryElement(
            window.document,
            '#eventChips [data-event="Mist"]',
            HTMLButtonElement
        ).click();

        expect(
            queryElement(
                window.document,
                '#eventChips [data-event="Mist"]',
                HTMLButtonElement
            ).getAttribute("aria-pressed")
        ).toBe("false");
        expect(
            queryElement(window.document, "#weight", HTMLInputElement).value
        ).toBe("430");
        expect(
            queryElement(window.document, "#notes", HTMLTextAreaElement).value
        ).toBe("In-flight draft");
        expect(window.localStorage.getItem("gardenLoggerPendingSaveV1")).toBe(
            pending
        );

        required(save).success({ message: "Saved" });

        expect(
            queryElements(
                window.document,
                "#eventChips .chip",
                HTMLButtonElement
            ).every((chip) => !chip.disabled)
        ).toBe(true);
        expect(
            window.localStorage.getItem("gardenLoggerPendingSaveV1")
        ).toBeNull();
    });

    it("retains event control and filter nodes when the refreshed roster is unchanged", () => {
        expect.hasAssertions();

        /**
         * @type {import("../logger-fixtures.d.ts").ScriptHandlers<"getWebAppBootstrap">
         *     | undefined}
         */
        let refresh;
        const { window } = createLoggerWindow({
            bootstrapBehavior: (handlers) => {
                refresh = handlers;
            },
            storage: {
                gardenLoggerBootstrapV5: JSON.stringify({
                    bootstrap,
                    savedAt: Date.now(),
                }),
            },
        });
        const chips = queryElements(
            window.document,
            "#eventChips .chip",
            HTMLButtonElement
        );
        const options = queryElements(
            window.document,
            "#recentEvent option",
            HTMLOptionElement
        );
        const focused = required(chips[0]);
        focused.focus();
        required(refresh).success({
            ...bootstrap,
            events: bootstrap.events.toReversed(),
        });

        expect(
            queryElements(
                window.document,
                "#eventChips .chip",
                HTMLButtonElement
            )
        ).toStrictEqual(chips);
        expect(
            queryElements(
                window.document,
                "#recentEvent option",
                HTMLOptionElement
            )
        ).toStrictEqual(options);
        expect(window.document.activeElement).toBe(focused);
    });
});

describe("leaf VPD entry and history capacity", () => {
    afterEach(restoreLoggerMocks);

    it.each([
        { air: "25", humidity: "50", leaf: "22", result: "1.06", unit: "C" },
        { air: "77", humidity: "50", leaf: "71.6", result: "1.06", unit: "F" },
        { air: "25", humidity: "100", leaf: "0", result: "-2.56", unit: "C" },
    ])(
        "queues raw paired readings in $unit and previews a signed estimate",
        ({ air, humidity, leaf, result, unit }) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow();
            queryElement(
                window.document,
                '[data-event="Leaf VPD"]',
                HTMLButtonElement
            ).click();
            changeWorkflowSelect(window, "leafTemperatureUnit", unit);
            changeWorkflowSelect(window, "leafAirTemperatureUnit", unit);
            enterWorkflowValue(window, "leafTemperature", leaf);
            enterWorkflowValue(window, "leafAirTemperature", air);
            enterWorkflowValue(window, "leafHumidity", humidity);
            enterWorkflowValue(window, "leafVpd", "9.99");

            expect(
                queryElement(window.document, "#leafVpdPreview", HTMLElement)
                    .textContent
            ).toContain(`${result} kPa`);

            queryElement(
                window.document,
                "#queueButton",
                HTMLButtonElement
            ).click();
            const payload = required(
                parseStoredQueue(
                    window.localStorage.getItem(
                        "gardenLoggerObservationQueueV1"
                    )
                )[0]
            ).payload;

            expect(payload).toMatchObject({
                events: ["Leaf VPD"],
                leafAirTemperature: air,
                leafHumidity: humidity,
                leafTemperature: leaf,
                leafTemperatureUnit: unit,
                leafVpdSource: "Calculated",
            });
            expect(payload).not.toHaveProperty("leafVpd");
        }
    );

    it("accepts a device-reported zero without requiring temperature context", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        queryElement(
            window.document,
            '[data-event="Leaf VPD"]',
            HTMLButtonElement
        ).click();
        changeWorkflowSelect(window, "leafVpdSource", "Device");
        enterWorkflowValue(window, "leafVpd", "0");
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();

        const queueValue = window.localStorage.getItem(
            "gardenLoggerObservationQueueV1"
        );

        expect(required(parseStoredQueue(queueValue)[0]).payload).toMatchObject(
            { leafVpd: "0", leafVpdSource: "Device" }
        );
    });

    it("allows leaf temperature alone and refuses incomplete paired context", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        queryElement(
            window.document,
            '[data-event="Leaf VPD"]',
            HTMLButtonElement
        ).click();
        changeWorkflowSelect(window, "leafTemperatureUnit", "C");
        enterWorkflowValue(window, "leafTemperature", "0");
        enterWorkflowValue(window, "leafHumidity", "0");
        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();

        expect(
            parseStoredQueue(
                window.localStorage.getItem("gardenLoggerObservationQueueV1") ??
                    "[]"
            )
        ).toHaveLength(0);
        expect(
            queryElement(window.document, "#entryValidation", HTMLElement)
                .textContent
        ).toContain("paired air temperature");

        enterWorkflowValue(window, "leafHumidity", "");

        expect(
            queryElement(window.document, "#leafVpdPreview", HTMLElement)
                .textContent
        ).toContain("VPD not calculated");

        queryElement(
            window.document,
            "#queueButton",
            HTMLButtonElement
        ).click();

        expect(
            parseStoredQueue(
                window.localStorage.getItem("gardenLoggerObservationQueueV1")
            )
        ).toHaveLength(1);
    });

    it.each([
        { expected: "0%", remainingRows: 50_000 },
        { expected: "<1%", remainingRows: 49_999 },
        { expected: "<1%", remainingRows: 49_501 },
        { expected: "1%", remainingRows: 49_500 },
        { expected: "4%", remainingRows: 48_120 },
        { expected: "99%", remainingRows: 501 },
        { expected: "99% · Nearly full", remainingRows: 500 },
        { expected: ">99% · Nearly full", remainingRows: 499 },
        { expected: ">99% · Nearly full", remainingRows: 1 },
        { expected: "100% · Full", remainingRows: 0 },
    ])(
        "shows compact refreshed capacity with $remainingRows rows remaining while keeping entry controls available",
        ({ expected, remainingRows }) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow({
                bootstrapData: {
                    ...bootstrap,
                    historyCapacity: {
                        remainingRows,
                        supportedLastRow: 50_001,
                        supportedObservationRows: 50_000,
                        usedRows: 50_000 - remainingRows,
                    },
                },
            });
            const status = queryElement(
                window.document,
                "#historyCapacityStatus",
                HTMLElement
            );

            expect(status.hidden).toBe(false);
            expect(
                queryElement(status, "#historyCapacityLabel", HTMLElement)
                    .textContent
            ).toBe(expected);
            expect(status.title).toContain(
                `History space at last refresh: ${(50_000 - remainingRows).toLocaleString()} of 50,000 rows used · ${remainingRows.toLocaleString()} remaining.`
            );
            expect(status.getAttribute("aria-label")).toBe(status.title);

            expect(
                status.title.includes(
                    "completed requests can still be retried safely"
                )
            ).toBe(remainingRows === 0);

            expect(status.classList.contains("queue-storage-warning")).toBe(
                remainingRows <= 500
            );
            expect(
                queryElement(window.document, "#saveButton", HTMLButtonElement)
                    .disabled
            ).toBe(false);
        }
    );

    it.each([
        undefined,
        {
            remainingRows: 0,
            supportedLastRow: 1,
            supportedObservationRows: 0,
            usedRows: 0,
        },
        {
            remainingRows: -1,
            supportedLastRow: 50_001,
            supportedObservationRows: 50_000,
            usedRows: 50_001,
        },
        {
            remainingRows: 100,
            supportedLastRow: 50_001,
            supportedObservationRows: 50_000,
            usedRows: NaN,
        },
    ])(
        "shows an explicit unavailable state for invalid capacity metadata: %j",
        (historyCapacity) => {
            expect.hasAssertions();

            const { window } = createLoggerWindow({
                bootstrapData: {
                    ...bootstrap,
                    ...(historyCapacity && { historyCapacity }),
                },
            });
            const status = queryElement(
                window.document,
                "#historyCapacityStatus",
                HTMLElement
            );

            expect(status.hidden).toBe(false);
            expect(
                queryElement(status, "#historyCapacityLabel", HTMLElement)
                    .textContent
            ).toBe("Unavailable");
            expect(status.getAttribute("aria-label")).toBe(status.title);
            expect(status.title).toContain("Refresh to try again");
            expect(status.classList.contains("queue-storage-warning")).toBe(
                false
            );
        }
    );

    it("decorates both Mist target groups without changing their labels or submitted values", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        const targets = [
            "Leaves",
            "Exposed roots",
            "Soil surface",
            "Stem / plant body",
            "Moss / support",
            "Other",
        ];
        for (const group of ["mistTargets", "bulkMistTargets"]) {
            const labels = queryElements(
                window.document,
                `#${group} label`,
                HTMLElement
            );

            expect(labels).toHaveLength(targets.length);

            for (const [index, label] of labels.entries()) {
                expect(label.textContent.trim()).toBe(targets[index]);
                expect(
                    queryElement(label, "input", HTMLInputElement).value
                ).toBe(targets[index]);

                const icon = label.querySelector("svg");

                expect(icon?.getAttribute("aria-hidden")).toBe("true");

                const reference = icon
                    ?.querySelector("use")
                    ?.getAttribute("href");

                expect(
                    window.document.querySelector(reference ?? "missing-icon")
                        ?.localName
                ).toBe("symbol");
            }
        }
    });

    it("preserves legacy Support pending entries while hiding Support from new entry choices", () => {
        expect.hasAssertions();

        const original = createLoggerWindow();
        enterQueuedWeight(original.window, "430");
        const originalPayload = required(
            parseStoredQueue(
                original.window.localStorage.getItem(
                    "gardenLoggerObservationQueueV1"
                )
            )[0]
        ).payload;
        const { calls, window } = createLoggerWindow({
            pendingSave: {
                payload: {
                    ...originalPayload,
                    events: ["Support"],
                    observedAt: "2026-10-15T18:45:00.000Z",
                    plantId: "P01",
                    potSetup: "1",
                    supportAction: "Adjust",
                    supportDetails: "Loosened existing tie",
                    weight: "",
                },
                requestId: "legacy-support-request-12345",
            },
        });

        expect(
            window.document.querySelector('#eventChips [data-event="Support"]')
        ).toBeNull();
        expect(
            queryElement(window.document, "#supportDetails", HTMLInputElement)
                .value
        ).toBe("Loosened existing tie");

        queryElement(
            window.document,
            "#entryForm",
            HTMLFormElement
        ).dispatchEvent(
            new window.Event("submit", { bubbles: true, cancelable: true })
        );

        expect(
            required(calls.find((call) => call.method === "saveWebObservation"))
                .args[0]
        ).toMatchObject({
            events: ["Support"],
            requestId: "legacy-support-request-12345",
            supportDetails: "Loosened existing tie",
        });
    });

    it("keeps bulk data after a transient pending cleanup failure and continues retaining later input", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        queryElement(
            window.document,
            "#bulkModeTab",
            HTMLButtonElement
        ).click();
        const notes = queryElement(
            window.document,
            "#bulkNotes",
            HTMLTextAreaElement
        );
        notes.value = "Preserve bulk draft";
        notes.dispatchEvent(new window.Event("input", { bubbles: true }));
        const remove = window.localStorage.removeItem.bind(window.localStorage);
        vi.spyOn(window.localStorage, "removeItem")
            .mockImplementationOnce(() => {
                throw new Error("Temporary storage failure");
            })
            .mockImplementation(remove);
        queryElement(
            window.document,
            "#bulkResetButton",
            HTMLButtonElement
        ).click();

        expect(notes.value).toBe("Preserve bulk draft");

        notes.value = "Retain later bulk input";
        notes.dispatchEvent(new window.Event("input", { bubbles: true }));
        const retained = ordinaryDraftKeys(window).map((key) =>
            window.localStorage.getItem(key)
        );

        expect(retained.join(" ")).toContain("Retain later bulk input");

        queryElement(
            window.document,
            "#singleModeTab",
            HTMLButtonElement
        ).click();
        const singleNotes = queryElement(
            window.document,
            "#notes",
            HTMLTextAreaElement
        );
        singleNotes.value = "Retain later single input";
        singleNotes.dispatchEvent(new window.Event("input", { bubbles: true }));

        expect(
            ordinaryDraftKeys(window)
                .map((key) => window.localStorage.getItem(key))
                .join(" ")
        ).toContain("Retain later single input");
    });

    it("resumes raw mist target checkboxes with an ordinary unsent draft", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow();
        queryElement(
            window.document,
            '[data-event="Mist"]',
            HTMLButtonElement
        ).click();
        const target = queryElement(
            window.document,
            '#mistTargets input[value="Exposed roots"]',
            HTMLInputElement
        );
        target.checked = true;
        target.dispatchEvent(new window.Event("change", { bubbles: true }));
        const reloaded = createLoggerWindow({
            storage: copyLoggerStorage(window),
        });
        queryElement(
            reloaded.window.document,
            "#entryDraftResume",
            HTMLButtonElement
        ).click();

        expect(
            queryElement(
                reloaded.window.document,
                '#mistTargets input[value="Exposed roots"]',
                HTMLInputElement
            ).checked
        ).toBe(true);
    });
});

describe("manual workbook recalculation", () => {
    it("keeps ready details collapsed, preserves a user-open disclosure, and retains the history icon across invalid and full refreshes", () => {
        expect.hasAssertions();

        const calculatedAt = "2026-10-20T05:00:00Z";
        const ready = {
            ...bootstrap,
            historyCapacity: {
                remainingRows: 49_500,
                supportedLastRow: 50_001,
                supportedObservationRows: 50_000,
                usedRows: 500,
            },
            workbookCalculation: { calculatedAt, status: "Ready" },
        };
        const { behaviors, window } = createLoggerWindow({
            bootstrapData: ready,
        });
        const disclosure = queryElement(
            window.document,
            "#workbookCalculationDetails",
            HTMLDetailsElement
        );
        const capacity = queryElement(
            window.document,
            "#historyCapacityStatus",
            HTMLButtonElement
        );
        const icon = required(capacity.querySelector("svg"));
        const calculationDate = new Date(calculatedAt);

        expect(disclosure.open).toBe(false);
        expect(disclosure.dataset["state"]).toBe("ready");
        expect(
            queryElement(disclosure, "summary svg", Element).getAttribute(
                "aria-hidden"
            )
        ).toBe("true");
        expect(icon.querySelector("use")?.getAttribute("href")).toBe(
            "#app-icon-history"
        );

        capacity.click();

        expect(capacity.getAttribute("aria-expanded")).toBe("true");
        expect(
            queryElement(window.document, "#historyCapacityDetail", HTMLElement)
                .textContent
        ).toContain("500 of 50,000 rows used · 49,500 remaining");
        expect(
            queryElement(
                window.document,
                "#workbookCalculationStatus",
                HTMLElement
            ).textContent
        ).toContain(calculationDate.toLocaleString());

        refreshWorkflow(window);

        expect(disclosure.open).toBe(true);

        behaviors.getWebAppBootstrap = ({ success }) => {
            success({ ...ready, historyCapacity: null });
        };
        refreshWorkflow(window);

        expect(capacity.querySelector("svg")).toBe(icon);
        expect(
            queryElement(capacity, "#historyCapacityLabel", HTMLElement)
                .textContent
        ).toBe("Unavailable");

        behaviors.getWebAppBootstrap = ({ success }) => {
            success({
                ...ready,
                historyCapacity: {
                    remainingRows: 0,
                    supportedLastRow: 50_001,
                    supportedObservationRows: 50_000,
                    usedRows: 50_000,
                },
            });
        };
        refreshWorkflow(window);

        expect(icon.isConnected).toBe(true);
        expect(
            queryElement(capacity, "#historyCapacityLabel", HTMLElement)
                .textContent
        ).toBe("100% · Full");
        expect(
            queryElement(window.document, "#historyCapacityDetail", HTMLElement)
                .textContent
        ).toContain("50,000 of 50,000 rows used · 0 remaining");
        expect(
            queryElement(window.document, "#saveButton", HTMLButtonElement)
                .disabled
        ).toBe(false);
    });

    it("shows the saved successful timestamp while retaining a failed snapshot status", () => {
        expect.hasAssertions();

        const { window } = createLoggerWindow({
            bootstrapData: {
                ...bootstrap,
                workbookCalculation: {
                    calculatedAt: "2026-10-20T05:00:00Z",
                    status: "Refresh failed",
                },
            },
        });
        const status = queryElement(
            window.document,
            "#workbookCalculationStatus",
            HTMLElement
        );

        expect(status.textContent).toContain(
            "latest workbook calculation failed"
        );
        expect(status.textContent).toContain("Last confirmed calculation:");
        expect(
            queryElement(
                window.document,
                "#workbookCalculationDetails",
                HTMLDetailsElement
            ).open
        ).toBe(true);
    });

    it("preserves the draft and focus while preventing duplicate requests, then displays confirmed freshness", () => {
        expect.hasAssertions();

        const { behaviors, calls, window } = createLoggerWindow();
        const button = queryElement(
            window.document,
            "#recalculateWorkbookButton",
            HTMLButtonElement
        );
        const status = queryElement(
            window.document,
            "#workbookCalculationStatus",
            HTMLElement
        );
        const notes = queryElement(
            window.document,
            "#notes",
            HTMLTextAreaElement
        );
        notes.value = "Keep my unfinished observation";
        notes.focus();
        /** @type {((response: unknown) => void) | undefined} */
        let confirm;
        behaviors.recalculateGardenWorkbook = ({ success }) => {
            confirm = success;
        };
        button.click();
        button.click();

        expect(button.disabled).toBe(true);
        expect(button.getAttribute("aria-busy")).toBe("true");
        expect(status.textContent).toContain("Recalculating workbook");
        expect(
            queryElement(
                window.document,
                "#workbookCalculationDetails",
                HTMLDetailsElement
            ).dataset["state"]
        ).toBe("pending");
        expect(
            queryElement(
                window.document,
                "#workbookCalculationDetails",
                HTMLDetailsElement
            ).open
        ).toBe(true);
        expect(
            calls.filter(({ method }) => method === "recalculateGardenWorkbook")
        ).toHaveLength(1);

        required(confirm)({
            calculatedAt: "2026-10-20T05:00:00Z",
            status: "Ready",
        });

        expect(button.disabled).toBe(false);
        expect(status.textContent).toContain("Workbook calculations refreshed");
        expect(
            queryElement(
                window.document,
                "#workbookCalculationDetails",
                HTMLDetailsElement
            ).dataset["state"]
        ).toBe("ready");
        expect(status.textContent).toContain("Last confirmed calculation:");
        expect(notes.value).toBe("Keep my unfinished observation");
        expect(window.document.activeElement).toBe(notes);
        expect(
            calls.filter(({ method }) => method === "saveWebObservation")
        ).toHaveLength(0);

        const successText = status.textContent.split(
            "Last confirmed calculation:",
            2
        )[1];
        behaviors.recalculateGardenWorkbook = ({ success }) => {
            success({ status: "Refresh failed" });
        };
        button.click();

        expect(status.textContent).toContain("Recalculation failed");
        expect(
            queryElement(
                window.document,
                "#workbookCalculationDetails",
                HTMLDetailsElement
            ).dataset["state"]
        ).toBe("failed");
        expect(
            status.textContent.split("Last confirmed calculation:", 2)[1]
        ).toBe(successText);
    });

    it.each([
        "Busy",
        "Refresh failed",
        "invalid",
        "network",
    ])("reports %s without claiming success or losing the draft", (outcome) => {
        expect.hasAssertions();

        const { behaviors, window } = createLoggerWindow();
        behaviors.recalculateGardenWorkbook = ({ failure, success }) => {
            if (outcome === "network") failure(new Error("Connection lost"));
            else success({ status: outcome });
        };
        const notes = queryElement(
            window.document,
            "#notes",
            HTMLTextAreaElement
        );
        notes.value = "Still here";
        const button = queryElement(
            window.document,
            "#recalculateWorkbookButton",
            HTMLButtonElement
        );
        button.click();

        expect(button.disabled).toBe(false);

        const status = queryElement(
            window.document,
            "#workbookCalculationStatus",
            HTMLElement
        ).textContent;

        expect(status).not.toContain("calculations refreshed");
        expect(status).not.toContain("Last confirmed calculation:");
        expect(status).toContain(
            outcome === "Busy"
                ? "workbook is busy"
                : outcome === "Refresh failed"
                  ? "Recalculation failed"
                  : "did not confirm"
        );
        expect(notes.value).toBe("Still here");
        expect(
            queryElement(
                window.document,
                "#workbookCalculationDetails",
                HTMLDetailsElement
            ).open
        ).toBe(true);
    });

    it("keeps offline and active-save requests local without unlocking a save", () => {
        expect.hasAssertions();

        const { calls, window } = createLoggerWindow({ online: false });
        const button = queryElement(
            window.document,
            "#recalculateWorkbookButton",
            HTMLButtonElement
        );
        button.click();

        expect(
            queryElement(
                window.document,
                "#workbookCalculationStatus",
                HTMLElement
            ).textContent
        ).toContain("Offline");

        Object.defineProperty(window.navigator, "onLine", {
            configurable: true,
            value: true,
        });
        window.eval("setSaving(true)");
        button.click();

        expect(
            queryElement(
                window.document,
                "#workbookCalculationStatus",
                HTMLElement
            ).textContent
        ).toContain("entry is being saved");
        expect(
            queryElement(window.document, "#saveButton", HTMLButtonElement)
                .disabled
        ).toBe(true);
        expect(
            calls.filter(({ method }) => method === "recalculateGardenWorkbook")
        ).toHaveLength(0);
    });

    it("reports an uncertain timeout and ignores a late reply after a retry", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        const { behaviors, window } = createLoggerWindow();
        /** @type {((response: unknown) => void) | undefined} */
        let lateReply;
        behaviors.recalculateGardenWorkbook = ({ success }) => {
            lateReply = success;
        };
        const button = queryElement(
            window.document,
            "#recalculateWorkbookButton",
            HTMLButtonElement
        );
        button.click();
        vi.advanceTimersByTime(90_000);
        const status = queryElement(
            window.document,
            "#workbookCalculationStatus",
            HTMLElement
        );

        expect(status.textContent).toContain("may still be running");
        expect(button.disabled).toBe(false);

        behaviors.recalculateGardenWorkbook = ({ success }) => {
            success({ status: "Busy" });
        };
        button.click();
        required(lateReply)({
            calculatedAt: "2026-10-20T05:00:00Z",
            status: "Ready",
        });

        expect(status.textContent).toContain("workbook is busy");
        expect(status.textContent).not.toContain("Last confirmed calculation");
    });
});
