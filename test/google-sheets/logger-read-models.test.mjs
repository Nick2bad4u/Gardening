import * as fs from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { describe, expect, it, vi } from "vitest";

import { appsScriptApi } from "../helpers/apps-script-api.mjs";
import { required } from "../helpers/required.mjs";
import {
    selectSheetValues,
    sheetDisplayValues,
} from "../helpers/sheet-values.mjs";

const sourceUrl = new URL(
    "../../scripts/google-sheets/plant-tracker.gs",
    import.meta.url
);
const source = fs.readFileSync(sourceUrl, "utf8");
const now = new Date("2026-09-06T18:00:00Z");
const zone = "America/New_York";

describe("logger action selection context", () => {
    it("withholds incomplete action hints and retains independent valid dimensions", () => {
        expect.hasAssertions();

        const observations = [
            row("2026-09-01T12:00:00Z", "Inspect", { 7: "Healthy" }),
            row("2026-09-02T12:00:00Z", "Inspect", { 7: "" }),
            row("2026-09-01T12:00:00Z", "Move", { 49: "Window" }),
            row("2026-09-02T12:00:00Z", "Move", { 49: "" }),
            row("2026-09-01T12:00:00Z", "Measure", { 5: 10 }),
            row("2026-09-02T12:00:00Z", "Measure", { 5: NaN, 6: -1 }),
            row("2026-09-03T12:00:00Z", "Measure", { 5: 0, 6: 5 }),
            row("2026-09-04T12:00:00Z", "Measure", {
                5: Infinity,
                6: "invalid",
            }),
            row("2026-09-05T12:00:00Z", "Repot", { 10: 2, 20: "Other setup" }),
            row("2026-09-05T12:00:00Z", "Inspect", {
                1: "P99",
                7: "Unknown plant",
            }),
        ];
        const contexts = runtime().api.webActionContextsFromRows_(
            observations,
            new Map([["P01", 1]]),
            now
        );
        const context = required(contexts.get("P01"));

        expect(context["Inspect"]?.details["condition"]).toBe("Healthy");
        expect(context["Move"]?.details["moveTo"]).toBe("Window");
        expect(context["Measure"]?.height).toMatchObject({
            entryUnit: "cm",
            observedAt: "2026-09-01T12:00:00.000Z",
            valueCm: 10,
        });
        expect(context["Measure"]?.width).toMatchObject({
            observedAt: "2026-09-03T12:00:00.000Z",
            valueCm: 5,
        });
        expect(context["Repot"]).toBeUndefined();
        expect(contexts.has("P99")).toBe(false);
    });

    it("keeps independent dimension dates and provenance within the current setup", () => {
        expect.hasAssertions();

        const observations = [
            row("2026-09-01T12:00:00Z", "Measure", { 5: 50, 6: 40 }),
            row("2026-09-02T12:00:00Z", "Measure", {
                5: 10,
                6: 5,
                10: 2,
                28: "Measured",
                34: "Ruler",
                36: "cm",
            }),
            row("2026-09-03T12:00:00Z", "Measure", {
                5: 11,
                10: 2,
                28: "Estimated",
                34: "Photo estimate",
                36: "in",
            }),
            row("2026-09-04T12:00:00Z", "Measure", {
                6: 6,
                10: 2,
                28: "Measured",
                34: "Ruler",
                36: "cm",
            }),
            row("2026-09-05T12:00:00Z", "Measure", {
                5: 99,
                10: 2,
                35: "Removed",
            }),
            row("2026-09-07T12:00:00Z", "Measure", { 5: 88, 10: 2 }),
            row("invalid", "Measure", { 5: 77, 10: 2 }),
        ];
        const original = structuredClone(observations);
        const context = runtime()
            .api.webActionContextsFromRows_(
                observations,
                new Map([["P01", 2]]),
                now
            )
            .get("P01")?.["Measure"];

        expect(structuredClone(context?.height)).toStrictEqual({
            entryUnit: "in",
            method: "Photo estimate",
            observedAt: "2026-09-03T12:00:00.000Z",
            quality: "Estimated",
            valueCm: 11,
        });
        expect(structuredClone(context?.width)).toStrictEqual({
            entryUnit: "cm",
            method: "Ruler",
            observedAt: "2026-09-04T12:00:00.000Z",
            quality: "Measured",
            valueCm: 6,
        });
        expect(context?.potSetup).toBe(2);
        expect(observations).toStrictEqual(original);
    });

    it("separates soil checks from legacy condition-only Checks and inspections", () => {
        expect.hasAssertions();

        const observations = [
            row("2026-09-02T12:00:00Z", "Check", { 32: "Dry" }),
            row("2026-09-03T12:00:00Z", "Inspect", {
                7: "New growth",
                28: "Observed",
                34: "Observed",
            }),
            row("2026-09-04T12:00:00Z", "Check", {
                7: "Legacy condition only",
            }),
            row("2026-09-05T12:00:00Z", "Inspect", {
                7: "Removed condition",
                35: "Removed",
            }),
        ];
        const context = required(
            runtime()
                .api.webActionContextsFromRows_(
                    observations,
                    new Map([["P01", 1]]),
                    now
                )
                .get("P01")
        );

        expect(context["Check"]?.details["soilMoisture"]).toBe("Dry");
        expect(context["Check"]?.observedAt).toBe("2026-09-02T12:00:00.000Z");
        expect(context["Inspect"]?.details["condition"]).toBe("New growth");
        expect(context["Inspect"]?.quality).toBe("Observed");
    });

    it("keeps Leaf VPD paired readings on their own observation", () => {
        expect.hasAssertions();

        const observations = [
            row("2026-09-02T12:00:00Z", "Leaf VPD", {
                60: 23,
                61: "C",
                62: 24,
                63: "C",
                64: 0,
                65: 1.1,
                66: "Calculated",
            }),
            row("2026-09-03T12:00:00Z", "Humidity", { 42: 88 }),
            row("2026-09-04T12:00:00Z", "Temperature", { 50: 35, 51: "Air" }),
        ];
        const context = required(
            runtime()
                .api.webActionContextsFromRows_(
                    observations,
                    new Map([["P01", 1]]),
                    now
                )
                .get("P01")
        );

        expect(context["Leaf VPD"]?.details).toMatchObject({
            leafAirTemperatureC: 24,
            leafHumidity: 0,
            leafTemperatureC: 23,
            leafVpd: 1.1,
            leafVpdSource: "Calculated",
        });
        expect(context["Leaf VPD"]?.observedAt).toBe(
            "2026-09-02T12:00:00.000Z"
        );
    });

    it("retains dated Water, Move, Repot and optional activity details without copying old blanks", () => {
        expect.hasAssertions();

        const observations = [
            row("2026-09-01T12:00:00Z", "Water", {
                16: "Yes",
                17: "Old product",
                18: "Old dose",
            }),
            row("2026-09-02T12:00:00Z", "Water", {
                16: "No",
                40: "Partial",
                41: 50,
            }),
            row("2026-09-03T12:00:00Z", "Move", {
                48: "Old shelf",
                49: "Window",
            }),
            row("2026-09-04T12:00:00Z", "Repot", {
                10: 2,
                20: "4 inches",
                33: "Recorded mix",
            }),
            row("2026-09-05T12:00:00Z", "Prune", {
                8: "Removed one damaged leaf",
            }),
            row("2026-09-05T13:00:00Z", "Other", { 8: "Unrelated" }),
        ];
        const context = required(
            runtime()
                .api.webActionContextsFromRows_(
                    observations,
                    new Map([["P01", 2]]),
                    now
                )
                .get("P01")
        );

        expect(context["Water"]?.details).toMatchObject({
            nutrientsUsed: "No",
            waterAmount: 50,
            wateringApplication: "Partial",
        });
        expect(context["Water"]?.details).not.toHaveProperty("nutrientProduct");
        expect(context["Move"]?.observedAt).toBe("2026-09-03T12:00:00.000Z");
        expect(context["Move"]?.details["moveTo"]).toBe("Window");
        expect(context["Repot"]?.details).toMatchObject({
            medium: "Recorded mix",
            potSize: "4 inches",
        });
        expect(context["Prune"]?.details["notes"]).toBe(
            "Removed one damaged leaf"
        );
        expect(context["Other"]).toBeUndefined();
    });

    it("uses correction-root ordering for tied latest action details", () => {
        expect.hasAssertions();

        const observations = [
            row("2026-09-04T12:00:00Z", "Water", {
                16: "Yes",
                26: "original",
                35: "Removed",
            }),
            row("2026-09-04T12:00:00Z", "Water", { 16: "No", 26: "later" }),
            row("2026-09-04T12:00:00Z", "Water", {
                16: "Yes",
                26: "replacement",
                30: "original",
            }),
        ];
        const context = runtime()
            .api.webActionContextsFromRows_(
                observations,
                new Map([["P01", 1]]),
                now
            )
            .get("P01")?.["Water"];

        expect(context?.observationId).toBe("later");
        expect(context?.details["nutrientsUsed"]).toBe("No");
    });

    it("publishes facing and action context from the bootstrap's existing History read", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        try {
            vi.setSystemTime(now);
            const observations = [
                row("2026-09-04T12:00:00Z", "Rotation", {
                    26: "recorded-facing",
                    39: 90,
                    67: "N",
                    68: "E",
                }),
                row("2026-09-05T12:00:00Z", "Measure", { 5: 15, 34: "Ruler" }),
            ];
            const { api, historyReads } = runtime(observations);
            const bootstrap = api.getWebAppBootstrap();
            const firstPlant = required(bootstrap.plants[0]);
            const measurement = required(
                required(firstPlant.actionContexts)["Measure"]
            );

            expect(bootstrap.actionContextsAvailable).toBe(true);
            expect(firstPlant.rotationFacing).toMatchObject({
                degrees: 90,
                facing: "E",
                fromFacing: "N",
                observationId: "recorded-facing",
                observedAt: "2026-09-04T12:00:00.000Z",
                potSetup: 1,
            });
            expect(required(measurement.height).valueCm).toBe(15);
            expect(
                structuredClone(required(bootstrap.plants[2]).actionContexts)
            ).toStrictEqual({});
            expect(historyReads).toHaveBeenCalledExactlyOnceWith(2, 1, 2, 69);
        } finally {
            vi.useRealTimers();
        }
    });
});

/** @param {Date} date @param {string} timeZone @param {string} pattern */
function formatDate(date, timeZone, pattern) {
    if (pattern !== "yyyy-MM-dd" && pattern !== "yyyy-MM-dd HH")
        return date.toISOString();
    const formatter = new Intl.DateTimeFormat("en-US", {
        day: "2-digit",
        hour: "2-digit",
        hourCycle: "h23",
        month: "2-digit",
        timeZone,
        year: "numeric",
    });
    const parts = formatter.formatToParts(date);
    const part = (/** @type {string} */ type) =>
        required(parts.find((entry) => entry.type === type)).value;
    const calendarDay = `${part("year")}-${part("month")}-${part("day")}`;
    return pattern === "yyyy-MM-dd HH"
        ? `${calendarDay} ${part("hour")}`
        : calendarDay;
}

/**
 * @param {import("../logger-fixtures.d.ts").CellValue[][]} rows @param {number}
 *   [setup]
 */
function readPlant(rows, setup = 1) {
    const models = runtime().api.webWeightReadModelsFromRows_(
        rows,
        new Map([["P01", setup]]),
        now,
        zone
    );
    const plant = required(models.byPlant.get("P01"));
    return structuredClone(plant);
}

/**
 * @param {string} at @param {string} event @param {Record<number,
 *   import("../logger-fixtures.d.ts").CellValue>} [cells]
 */
function row(at, event = "Weigh", cells = {}) {
    /** @type {import("../logger-fixtures.d.ts").CellValue[]} */
    const values = Array.from({ length: 69 }, () => "");
    values[0] = new Date(at);
    values[1] = "P01";
    values[2] = event;
    values[4] = event === "Weigh" ? 450 : "";
    values[9] = new Date(at);
    values[10] = 1;
    values[26] = `${event}-${at}`;
    values[28] = "Measured";
    values[35] = "Active";
    for (const [index, value] of Object.entries(cells))
        values[Number(index)] = value;
    return values;
}

/** @param {import("../logger-fixtures.d.ts").CellValue[][]} [historyRows] */
function runtime(historyRows = []) {
    const historyReads = vi.fn();
    const baselineReads = vi.fn();
    const readObservers = new Map([
        ["Baselines", baselineReads],
        ["History", historyReads],
    ]);
    const logInfo = vi.fn();
    const logError = vi.fn();
    const uuid = vi.fn(() => "fixture-bootstrap-run");
    /**
     * @param {string} name @param
     *   {import("../logger-fixtures.d.ts").CellValue[][]} values
     */
    const sheet = (name, values) => ({
        getLastColumn: () => required(values[0]).length,
        getLastRow: () => values.length,
        getMaxColumns: () => 69,
        getName: () => name,
        /**
         * @param {number} rowNumber @param {number} column @param {number}
         *   rowCount @param {number} columnCount
         */
        getRange(rowNumber, column, rowCount, columnCount) {
            readObservers.get(name)?.(rowNumber, column, rowCount, columnCount);
            const selected = selectSheetValues(values, {
                column,
                columnCount,
                row: rowNumber,
                rowCount,
            });
            return {
                getDisplayValues: () => sheetDisplayValues(selected),
                getFormulas: () =>
                    selectSheetValues([], {
                        column,
                        columnCount,
                        row: rowNumber,
                        rowCount,
                    }),
                getValues: () => selected,
            };
        },
    });
    const ids = [
        "P01",
        "P02",
        "P03",
    ];
    const sheets = new Map([
        [
            "Baselines",
            sheet("Baselines", [
                ["Plant ID", "Pot setup"],
                ...ids.map((id) => [id, 1]),
            ]),
        ],
        [
            "History",
            sheet("History", [
                Array.from({ length: 69 }, () => ""),
                ...historyRows,
            ]),
        ],
        [
            "Plant tracker",
            sheet("Plant tracker", [
                ["Plant ID", "Name"],
                ...ids.map((id) => [
                    id,
                    `Plant ${id}`,
                    "",
                    "",
                    "",
                    "",
                    9999,
                ]),
            ]),
        ],
    ]);
    const spreadsheet = {
        getSheetByName: (/** @type {string} */ name) => sheets.get(name),
        getSpreadsheetTimeZone: () => zone,
    };
    const context = vm.createContext({
        console: { error: logError, info: logInfo },
        Date,
        encodeURIComponent,
        Map,
        Object,
        Set,
        SpreadsheetApp: { openById: () => spreadsheet },
        Utilities: { formatDate, getUuid: uuid },
    });
    vm.runInContext(source, context, { filename: fileURLToPath(sourceUrl) });
    return {
        api: appsScriptApi(context),
        baselineReads,
        historyReads,
        logError,
        logInfo,
        uuid,
    };
}

describe("logger refresh performance and watering age", () => {
    it("groups activity calculations while preserving full-ledger correction ordering", () => {
        expect.hasAssertions();

        const rows = [
            row("2026-09-01T12:00:00Z", "Water", {
                26: "water-original",
                35: "Removed",
            }),
            row("2026-09-01T12:00:00Z", "Weigh", { 4: 500 }),
            row("2026-09-02T12:00:00Z", "Weigh", { 4: 490 }),
            row("2026-09-03T12:00:00Z", "Weigh", { 4: 480 }),
            row("2026-09-01T12:00:00Z", "Water", {
                26: "water-correction",
                30: "water-original",
            }),
            row("2026-09-01T12:00:00Z", "Water", {
                1: "P02",
                26: "other-plant-water",
            }),
            row("2026-09-02T12:00:00Z", "Weigh", { 1: "P02", 4: 700 }),
            row("2026-09-03T12:00:00Z", "Weigh", { 1: "P02", 4: 690 }),
        ];
        const original = structuredClone(rows);
        const { api } = runtime();
        const ids = [
            "P01",
            "P02",
            "P03",
        ];
        const setups = new Map([
            ["P01", 1],
            ["P02", 1],
        ]);
        const expected = ids.map((id) =>
            api.plantActivitySummary_(rows, id, 1)
        );
        const calls = vi.spyOn(api, "plantActivitySummary_");
        const actual = api.plantActivitySummariesFromRows_(rows, setups, ids);

        expect(ids.map((id) => actual.get(id))).toStrictEqual(expected);
        expect(
            calls.mock.calls.map(([plantRows]) => plantRows.length)
        ).toStrictEqual([
            5,
            3,
            0,
        ]);
        expect(calls.mock.calls[0]?.[3]).toBe(calls.mock.calls[1]?.[3]);
        expect(rows).toStrictEqual(original);
    });

    it("returns available empty watering history and reads Baselines headers once", () => {
        expect.hasAssertions();

        const { api, baselineReads } = runtime();
        const result = api.getWebAppBootstrap();

        expect(result.wateringAgesAvailable).toBe(true);
        expect(
            result.plants.map((plant) => plant.lastWateredDayKey)
        ).toStrictEqual([
            "",
            "",
            "",
        ]);
        expect(
            result.plants.map((plant) => plant.lastWateredNutrientsUsed)
        ).toStrictEqual([
            "",
            "",
            "",
        ]);
        expect(
            result.plants.map((plant) => plant.lastWateredNutrientStreakCount)
        ).toStrictEqual([
            0,
            0,
            0,
        ]);
        expect(
            baselineReads.mock.calls.filter(([rowNumber]) => rowNumber === 1)
        ).toHaveLength(1);
    });

    it("follows the latest active Water across repots without using stale tracker values", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        try {
            vi.setSystemTime(now);
            const observations = [
                row("2026-09-04T12:00:00Z", "Water", {
                    26: "old-water",
                    35: "Removed",
                }),
                row("2026-09-05T12:00:00Z", "Water", {
                    16: "Yes",
                    26: "corrected-water",
                    30: "old-water",
                }),
                row("2026-09-06T12:00:00Z", "Repot", { 10: 2 }),
                row("2026-09-06T13:00:00Z", "Water", { 35: " removed " }),
                row("2026-09-07T12:00:00Z", "Water"),
                row("invalid", "Water"),
                row("2026-09-06T04:00:00Z", " Water ", { 1: "P02" }),
                row("2026-09-06T13:00:00Z", "Mist", { 1: "P02" }),
            ];
            const { api, historyReads } = runtime(observations);
            const result = api.getWebAppBootstrap();

            expect(
                result.plants.map((plant) => plant.lastWateredDayKey)
            ).toStrictEqual([
                "2026-09-05",
                "2026-09-06",
                "",
            ]);
            expect(historyReads).toHaveBeenCalledExactlyOnceWith(
                2,
                1,
                observations.length,
                69
            );
            expect(required(result.plants[0])).toMatchObject({
                daysSinceWater: "",
                lastWatered: "",
                lastWateredNutrientStreakCount: 1,
                lastWateredNutrientsUsed: "Yes",
            });
        } finally {
            vi.useRealTimers();
        }
    });

    it.each([
        [
            "2026-03-08T04:30:00Z",
            "2026-03-08T07:30:00Z",
            "2026-03-07",
        ],
        [
            "2026-11-01T04:30:00Z",
            "2026-11-01T06:30:00Z",
            "2026-11-01",
        ],
    ])(
        "uses garden calendar dates across DST for %s",
        (waterAt, asOf, dayKey) => {
            expect.hasAssertions();

            const { api } = runtime();
            const result = api.webWateringReadModelsFromRows_(
                [row(waterAt, "Water")],
                new Date(asOf),
                zone
            );

            expect(structuredClone(result.get("P01"))).toStrictEqual({
                dayKey,
                nutrientStreakCount: 0,
                nutrientsUsed: "",
            });
        }
    );

    it.each([
        ["Yes", "Yes"],
        [" yes ", "Yes"],
        ["No", "No"],
        [" no ", "No"],
        ["", ""],
        ["Unknown", ""],
    ])(
        "takes nutrient use %j from the latest Water only",
        (value, expected) => {
            expect.hasAssertions();

            const observations = [
                row("2026-09-03T12:00:00Z", "Water", { 16: "Yes" }),
                row("2026-09-04T12:00:00Z", "Water", {
                    16: value,
                    17: "Product name is not evidence",
                }),
                row("2026-09-05T12:00:00Z", "Water", {
                    16: "Yes",
                    35: "Removed",
                }),
                row("2026-09-05T12:00:00Z", "Mist", { 16: "Yes" }),
                row("2026-09-07T12:00:00Z", "Water", { 16: "Yes" }),
                row("invalid", "Water", { 16: "Yes" }),
            ];
            const original = structuredClone(observations);
            const result = runtime().api.webWateringReadModelsFromRows_(
                observations,
                now,
                zone
            );

            expect(structuredClone(result.get("P01"))).toStrictEqual({
                dayKey: "2026-09-04",
                nutrientStreakCount:
                    expected === "Yes" ? 2 : expected === "No" ? 1 : 0,
                nutrientsUsed: expected,
            });
            expect(observations).toStrictEqual(original);
        }
    );

    it.each(["Yes", "No"])(
        "counts consecutive %s Water records across same-day saves and setups",
        (nutrientsUsed) => {
            expect.hasAssertions();

            const opposite = nutrientsUsed === "Yes" ? "No" : "Yes";
            const observations = [
                row("2026-09-05T14:00:00Z", "Water", {
                    10: 2,
                    16: nutrientsUsed,
                }),
                row("2026-09-01T12:00:00Z", "Water", { 16: nutrientsUsed }),
                row("2026-09-02T12:00:00Z", "Water", { 16: opposite }),
                row("2026-09-03T12:00:00Z", "Water", { 16: nutrientsUsed }),
                row("2026-09-04T12:00:00Z", "Repot", { 10: 2 }),
                row("2026-09-05T12:00:00Z", "Water", {
                    10: 2,
                    16: nutrientsUsed,
                }),
                row("2026-09-05T13:00:00Z", "Water", {
                    1: "P02",
                    16: opposite,
                }),
                row("2026-09-05T15:00:00Z", "Mist", { 16: opposite }),
                row("2026-09-05T16:00:00Z", "Water", {
                    16: opposite,
                    35: " removed ",
                }),
                row("2026-09-07T12:00:00Z", "Water", { 16: opposite }),
                row("invalid", "Water", { 16: opposite }),
                row("2026-09-06T12:00:00Z", "Water", { 1: "", 16: opposite }),
            ];
            const original = structuredClone(observations);
            const models = runtime().api.webWateringReadModelsFromRows_(
                observations,
                now,
                zone
            );

            expect(structuredClone(models.get("P01"))).toStrictEqual({
                dayKey: "2026-09-05",
                nutrientStreakCount: 3,
                nutrientsUsed,
            });
            expect(models.get("P02")?.nutrientStreakCount).toBe(1);
            expect(models.has("")).toBe(false);
            expect(observations).toStrictEqual(original);
        }
    );

    it.each(["", "Unknown"])(
        "ends the known nutrient run at historical %j",
        (unknown) => {
            expect.hasAssertions();

            const observations = [
                row("2026-09-01T12:00:00Z", "Water", { 16: "No" }),
                row("2026-09-02T12:00:00Z", "Water", {
                    16: unknown,
                    17: "Product is not evidence",
                }),
                row("2026-09-03T12:00:00Z", "Water", { 16: "No" }),
                row("2026-09-04T12:00:00Z", "Water", { 16: "No" }),
            ];
            const model = runtime()
                .api.webWateringReadModelsFromRows_(observations, now, zone)
                .get("P01");

            expect(model?.nutrientStreakCount).toBe(2);
            expect(model?.nutrientsUsed).toBe("No");
        }
    );

    it("uses correction-root order for tied Water events with writer-generated identities", () => {
        expect.hasAssertions();

        const { api } = runtime();
        const observedAt = new Date("2026-09-05T12:00:00Z");
        const water = (
            /** @type {string} */ requestId,
            /** @type {number} */ targetRow,
            /** @type {string} */ nutrientsUsed,
            correctedObservationId = ""
        ) =>
            required(
                api.storedObservationRows_(
                    {
                        condition: "",
                        correctedObservationId,
                        currentLabel: "A1",
                        details: { nutrientsUsed },
                        eventNames: ["Water"],
                        height: "",
                        notes: "",
                        observationDate: observedAt,
                        plantId: "P01",
                        potSetup: 1,
                        requestId,
                        weight: "",
                        weightState: "Routine",
                        width: "",
                    },
                    requestId,
                    targetRow,
                    now
                )[0]
            );
        const original = water("water-original-001", 2, "Yes");
        const later = water("water-later-002", 3, "No");
        const correction = water(
            "water-correction-003",
            4,
            "Yes",
            String(original[26])
        );
        original[35] = "Removed";

        expect(
            structuredClone(
                api
                    .webWateringReadModelsFromRows_(
                        [
                            original,
                            later,
                            correction,
                        ],
                        now,
                        zone
                    )
                    .get("P01")
            )
        ).toStrictEqual({
            dayKey: "2026-09-05",
            nutrientStreakCount: 1,
            nutrientsUsed: "No",
        });
        expect(
            structuredClone(
                api
                    .webWateringReadModelsFromRows_(
                        [original, correction],
                        now,
                        zone
                    )
                    .get("P01")
            )
        ).toStrictEqual({
            dayKey: "2026-09-05",
            nutrientStreakCount: 1,
            nutrientsUsed: "Yes",
        });

        const plainCorrection = water(
            "water-correction-plain-005",
            4,
            "No",
            String(original[26])
        );

        expect(
            api
                .webWateringReadModelsFromRows_(
                    [
                        original,
                        later,
                        plainCorrection,
                    ],
                    now,
                    zone
                )
                .get("P01")?.nutrientStreakCount
        ).toBe(2);

        const ordinaryLater = water("water-later-004", 5, "Yes");

        expect(
            api
                .webWateringReadModelsFromRows_(
                    [later, ordinaryLater],
                    now,
                    zone
                )
                .get("P01")?.nutrientsUsed
        ).toBe("Yes");

        ordinaryLater[16] = "";

        expect(
            api
                .webWateringReadModelsFromRows_(
                    [later, ordinaryLater],
                    now,
                    zone
                )
                .get("P01")?.nutrientsUsed
        ).toBe("");
    });

    it("keeps bootstrap results unchanged when UUID and diagnostic output fail", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        try {
            vi.setSystemTime(now);
            const test = runtime([row("2026-09-05T12:00:00Z", "Water")]);
            const expected = test.api.getWebAppBootstrap();
            const diagnostics = test.logInfo.mock.calls.map(
                ([message]) =>
                    /** @type {unknown} */ (JSON.parse(String(message)))
            );

            expect(diagnostics).toContainEqual(
                expect.objectContaining({ stage: "history.read" })
            );
            expect(diagnostics).toContainEqual(
                expect.objectContaining({ stage: "models.compute" })
            );
            expect(
                diagnostics.every(
                    (entry) =>
                        typeof entry === "object" &&
                        entry !== null &&
                        "operation" in entry &&
                        entry.operation === "getWebAppBootstrap"
                )
            ).toBe(true);
            expect(
                test.logInfo.mock.calls
                    .map(([message]) => String(message))
                    .join("\n")
            ).not.toContain("P01");

            const fail = () => {
                throw new Error("private diagnostic failure");
            };

            test.uuid.mockImplementation(fail);

            test.logInfo.mockImplementation(fail);

            test.logError.mockImplementation(fail);

            expect(test.api.getWebAppBootstrap()).toStrictEqual(expected);
        } finally {
            vi.useRealTimers();
        }
    });

    it("preserves a failed native read without logging its private error message", () => {
        expect.hasAssertions();

        const test = runtime([row("2026-09-05T12:00:00Z", "Water")]);
        const original = new Error("private workbook failure");

        test.historyReads.mockImplementation(() => {
            throw original;
        });

        expect(() => test.api.getWebAppBootstrap()).toThrow(original);
        expect(test.logError).toHaveBeenCalledWith(
            expect.stringContaining('"stage":"history.read"')
        );
        expect(
            test.logError.mock.calls
                .map(([message]) => String(message))
                .join("\n")
        ).toContain('"history.read"');
        expect(JSON.stringify(test.logError.mock.calls)).not.toContain(
            original.message
        );
    });
});

describe("logger History-backed read models", () => {
    it.each([
        "P38",
        "P39",
        "P40",
        "P41",
    ])(
        "withholds %s dry references while retaining measured weights and watering history",
        (plantId) => {
            expect.hasAssertions();

            const observations = [
                row("2026-09-01T12:00:00Z", "Water"),
                row("2026-09-01T13:00:00Z", "Weigh", { 4: 500 }),
                row("2026-09-03T12:00:00Z", "Weigh", { 4: 450 }),
                row("2026-09-04T12:00:00Z", "Water"),
                row("2026-09-04T13:00:00Z", "Weigh", { 4: 500 }),
                row("2026-09-05T13:00:00Z", "Weigh", { 4: 495 }),
            ];
            const terrariumRows = observations.map((record) => {
                const copy = [...record];
                copy[1] = plantId;
                return copy;
            });
            const before = structuredClone(terrariumRows);
            const result = runtime().api.webWeightReadModelsFromRows_(
                [...observations, ...terrariumRows],
                new Map([
                    ["P01", 1],
                    [plantId, 1],
                ]),
                now,
                zone
            );
            const terrarium = structuredClone(
                required(result.byPlant.get(plantId))
            );

            expect(terrarium.latestWeight).toBe(495);
            expect(terrarium.weightSeries.previousDry).toBeNull();
            expect(
                terrarium.weightSeries.points.map((point) => point.weight)
            ).toStrictEqual([500, 495]);
            expect(terrarium.weightSeries.waterings).toMatchObject([
                { observedAt: "2026-09-04T12:00:00.000Z" },
            ]);
            expect(
                result.byPlant.get("P01")?.weightSeries.previousDry?.weight
            ).toBe(450);
            expect(terrariumRows).toStrictEqual(before);
        }
    );

    it("ignores anonymous History rows and defaults a blank baseline setup to the first pot", () => {
        expect.hasAssertions();

        const models = runtime().api.webWeightReadModelsFromRows_(
            [
                row("2026-09-06T12:00:00Z", "Weigh", { 1: "", 4: 9999 }),
                row("2026-09-06T13:00:00Z", "Weigh", { 4: 350, 10: "" }),
            ],
            new Map([["P01", 0]]),
            now,
            zone
        );

        expect(models.byPlant.keys().toArray()).toStrictEqual(["P01"]);
        expect([...models.weighedTodayPlantIds]).toStrictEqual(["P01"]);
        expect(models.byPlant.get("P01")).toMatchObject({
            latestWeight: 350,
            weightSeries: { points: [{ weight: 350 }], potSetup: 1 },
        });
    });

    it("keeps the completed dry reference after a Repot only when it belongs to the new setup", () => {
        expect.hasAssertions();

        const plant = readPlant(
            [
                row("2026-09-01T12:00:00Z", "Repot", { 10: 2 }),
                row("2026-09-02T12:00:00Z", "Water", { 10: 2 }),
                row("2026-09-02T13:00:00Z", "Weigh", { 4: 600, 10: 2 }),
                row("2026-09-04T12:00:00Z", "Weigh", { 4: 400, 10: 2 }),
                row("2026-09-05T12:00:00Z", "Water", { 10: 2 }),
                row("2026-09-05T13:00:00Z", "Weigh", { 4: 610, 10: 2 }),
            ],
            2
        );

        expect(plant.weightSeries).toMatchObject({
            points: [{ weight: 610 }],
            previousDry: {
                observedAt: "2026-09-04T12:00:00.000Z",
                weight: 400,
            },
            setupStartedAt: "2026-09-01T12:00:00.000Z",
            startedAt: "2026-09-05T12:00:00.000Z",
        });
    });

    it("uses a workbook day ahead of UTC and accepts legacy blank measured provenance", () => {
        expect.hasAssertions();

        const result = runtime().api.webWeightReadModelsFromRows_(
            [
                row("2026-09-06T19:00:00Z", "Weigh", { 28: "", 34: "" }),
                row("2026-09-06T18:59:59Z", "Weigh", { 1: "P02" }),
            ],
            new Map(),
            new Date("2026-09-06T19:01:00Z"),
            "Asia/Tokyo"
        );

        expect(result.dayKey).toBe("2026-09-07");
        expect(Array.from(result.weighedTodayPlantIds)).toStrictEqual(["P01"]);
    });

    it("keeps a pre-water latest measurement paired while the new cycle has no points", () => {
        expect.hasAssertions();

        const result = readPlant([
            row("2026-09-05T12:00:00Z", "Weigh", { 4: 410 }),
            row("2026-09-06T12:00:00Z", "Water", { 40: "Partial" }),
            row("2026-09-06T13:00:00Z", "Water", { 35: "Removed" }),
        ]);

        expect(result).toMatchObject({
            latestWeight: 410,
            latestWeightAt: "2026-09-05T12:00:00.000Z",
            weightSeries: {
                points: [],
                previousDry: { weight: 410 },
                startedAt: "2026-09-06T12:00:00.000Z",
                waterings: [{ application: "Partial" }],
            },
        });
    });

    it("withholds an old dry reference when a newer setup contains only an estimate", () => {
        expect.hasAssertions();

        const result = readPlant([
            row("2026-09-01T12:00:00Z", "Weigh", { 4: 410 }),
            row("2026-09-02T12:00:00Z", "Water"),
            row("2026-09-05T12:00:00Z", "Weigh", { 10: 2, 28: "Estimated" }),
        ]);

        expect(result).toMatchObject({
            latestWeight: "",
            latestWeightAt: "",
            weightSeries: {
                excludedCount: 1,
                points: [],
                potSetup: 2,
                previousDry: null,
            },
        });
    });

    it("uses same-save identity at the repot boundary without retaining earlier same-time weights", () => {
        expect.hasAssertions();

        const result = readPlant([
            row("2026-09-05T12:00:00Z", "Weigh", {
                4: 400,
                10: 2,
                29: "before",
            }),
            row("2026-09-05T12:00:00Z", "Weigh", {
                4: 550,
                10: 2,
                29: "repot",
            }),
            row("2026-09-05T12:00:00Z", "Repot", { 10: 2, 29: "repot" }),
            row("2026-09-06T12:00:00Z", "Repot", { 10: 3, 35: "Removed" }),
        ]);

        expect(result.weightSeries).toMatchObject({
            potSetup: 2,
            startKind: "Repot",
        });
        expect(
            result.weightSeries.points.map((point) => point.weight)
        ).toStrictEqual([550]);
    });

    it("pairs the latest measured weight with its timestamp using one bootstrap History read", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        try {
            vi.setSystemTime(now);
            const rows = [
                row("2026-09-06T12:00:00Z", "Weigh", { 4: 410 }),
                row("2026-09-06T13:00:00Z", "Weigh", {
                    4: 999,
                    28: "Estimated",
                }),
            ];
            const before = structuredClone(rows);
            const { api, historyReads } = runtime(rows);
            const bootstrap = api.getWebAppBootstrap();

            expect(bootstrap).toMatchObject({
                dayKey: "2026-09-06",
                dayStartHour: 4,
                serverTime: now.toISOString(),
                timeZone: zone,
                weighedTodayPlantIds: ["P01"],
            });
            expect(bootstrap.plants[0]).toMatchObject({
                latestWeight: 410,
                latestWeightAt: "2026-09-06T12:00:00.000Z",
                weightSeries: { potSetup: 1 },
            });
            expect(bootstrap.plants[1]).toMatchObject({
                latestWeight: "",
                latestWeightAt: "",
                weightSeries: { points: [] },
            });
            expect(historyReads).toHaveBeenCalledExactlyOnceWith(2, 1, 2, 69);
            expect(rows).toStrictEqual(before);
        } finally {
            vi.useRealTimers();
        }
    });

    it("keeps independent environment values, zero and timestamps in the one-read bootstrap", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        try {
            vi.setSystemTime(now);
            const rows = [
                row("2026-09-06T10:00:00Z", "Humidity", { 42: 0 }),
                row("2026-09-06T11:00:00Z", "Light", { 43: 125, 44: 7000 }),
                row("2026-09-06T12:00:00Z", "Light", { 10: 2, 44: 0 }),
                row("2026-09-06T13:00:00Z", "Light", { 43: -1, 44: Infinity }),
                row("2026-09-06T14:00:00Z", "Humidity", { 42: 101 }),
                row("2026-09-06T15:00:00Z", "Humidity", {
                    35: "Removed",
                    42: 80,
                }),
                row("2026-09-07T15:00:00Z", "Humidity", { 42: 90 }),
                row("invalid", "Light", { 43: 500 }),
                row("2026-09-06T16:00:00Z", "Check", {
                    42: 99,
                    43: 900,
                    44: 9000,
                }),
            ];
            const { api, historyReads } = runtime(rows);
            const bootstrap = api.getWebAppBootstrap();

            expect(bootstrap.plants[0]).toMatchObject({
                latestLightAt: "2026-09-06T12:00:00.000Z",
                latestLux: 0,
                latestLuxAt: "2026-09-06T12:00:00.000Z",
                latestPpfd: 125,
                latestPpfdAt: "2026-09-06T11:00:00.000Z",
                latestRelativeHumidity: 0,
                latestRelativeHumidityAt: "2026-09-06T10:00:00.000Z",
            });
            expect(bootstrap.plants[1]).not.toHaveProperty("latestPpfd");
            expect(
                structuredClone(api.GARDEN_ENVIRONMENT_READINGS(rows))
                    .slice(1)
                    .map((reading) => reading.slice(1, 6))
            ).toStrictEqual([
                [
                    "P01",
                    "Humidity",
                    "",
                    "",
                    0,
                ],
                [
                    "P01",
                    "Light",
                    125,
                    7000,
                    "",
                ],
                [
                    "P01",
                    "Light",
                    "",
                    0,
                    "",
                ],
            ]);
            expect(historyReads).toHaveBeenCalledExactlyOnceWith(
                2,
                1,
                rows.length,
                69
            );
        } finally {
            vi.useRealTimers();
        }
    });

    it("preserves original order for same-time environment corrections", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        try {
            vi.setSystemTime(now);
            const at = "2026-09-06T10:00:00Z";
            const rows = [
                row(at, "Humidity", { 26: "rh-first", 35: "Removed", 42: 80 }),
                row(at, "Humidity", { 26: "rh-later", 42: 60 }),
                row(at, "Humidity", {
                    26: "rh-corrected",
                    30: "rh-first",
                    42: 85,
                }),
                row("2026-09-06T11:00:00Z", "Light", {
                    26: "light-old",
                    35: "Removed",
                    43: 100,
                    44: 6000,
                }),
                row("2026-09-06T11:00:00Z", "Light", {
                    26: "light-new",
                    30: "light-old",
                    43: 0,
                    44: "",
                }),
            ];
            const before = structuredClone(rows);

            expect(
                runtime(rows).api.getWebAppBootstrap().plants[0]
            ).toMatchObject({
                latestLux: "",
                latestLuxAt: "",
                latestPpfd: 0,
                latestRelativeHumidity: 60,
            });
            expect(rows).toStrictEqual(before);
        } finally {
            vi.useRealTimers();
        }
    });

    it.each([
        [
            "2026-09-06T07:59:59Z",
            "2026-09-05",
            "2026-09-05T08:00:00Z",
            "2026-09-06T08:00:00Z",
        ],
        [
            "2026-09-06T08:00:00Z",
            "2026-09-06",
            "2026-09-06T08:00:00Z",
            "2026-09-06T08:00:01Z",
        ],
        [
            "2026-09-07T04:30:00Z",
            "2026-09-06",
            "2026-09-06T23:50:00Z",
            "2026-09-07T05:00:00Z",
        ],
        [
            "2026-03-08T07:59:59Z",
            "2026-03-07",
            "2026-03-07T09:00:00Z",
            "2026-03-08T08:00:00Z",
        ],
        [
            "2026-03-08T08:00:00Z",
            "2026-03-08",
            "2026-03-08T08:00:00Z",
            "2026-03-08T08:00:01Z",
        ],
        [
            "2026-11-01T08:59:59Z",
            "2026-10-31",
            "2026-10-31T08:00:00Z",
            "2026-11-01T09:00:00Z",
        ],
        [
            "2026-11-01T09:00:00Z",
            "2026-11-01",
            "2026-11-01T09:00:00Z",
            "2026-11-01T09:00:01Z",
        ],
        [
            "2026-01-01T08:59:59Z",
            "2025-12-31",
            "2025-12-31T09:00:00Z",
            "2026-01-01T09:00:00Z",
        ],
        [
            "2024-03-01T08:59:59Z",
            "2024-02-29",
            "2024-02-29T09:00:00Z",
            "2024-03-01T09:00:00Z",
        ],
    ])(
        "uses the 4 a.m. workbook cutoff across DST and calendar boundaries at %s",
        (at, dayKey, savedAt, futureAt) => {
            expect.hasAssertions();

            const result = runtime().api.webWeightReadModelsFromRows_(
                [
                    row(savedAt),
                    row(savedAt),
                    row(futureAt, "Weigh", { 1: "P02" }),
                    row("2023-01-01T12:00:00Z", "Weigh", { 1: "P03" }),
                ],
                new Map(),
                new Date(at),
                zone
            );

            expect(result.dayKey).toBe(dayKey);
            expect(Array.from(result.weighedTodayPlantIds)).toStrictEqual([
                "P01",
            ]);
        }
    );

    it("counts both repeated fall-back hours on the same workbook day", () => {
        expect.hasAssertions();

        const result = runtime().api.webWeightReadModelsFromRows_(
            [
                row("2026-11-01T05:30:00Z"),
                row("2026-11-01T06:30:00Z", "Weigh", { 1: "P02" }),
            ],
            new Map(),
            new Date("2026-11-01T06:45:00Z"),
            zone
        );

        expect(Array.from(result.weighedTodayPlantIds)).toStrictEqual([
            "P01",
            "P02",
        ]);
        expect(result.dayKey).toBe("2026-10-31");
    });

    it.each([
        { 35: "Removed" },
        { 28: "Estimated" },
        { 34: "Visual estimate" },
        { 4: 0 },
        { 4: -1 },
        { 4: "450" },
        { 4: "bad" },
        { 4: NaN },
        { 4: Infinity },
        { 4: true },
        { 4: null },
        { 4: "" },
        { 0: new Date("invalid") },
        { 0: "" },
        { 0: null },
        { 0: 46_271 },
        { 0: "0" },
        { 0: "2026" },
        { 0: new Date("2026-09-07T12:00:00Z") },
    ])(
        "withholds unusable readings from latest weight, points, and saved today: %j",
        (cells) => {
            expect.hasAssertions();

            const result = runtime().api.webWeightReadModelsFromRows_(
                [
                    row("2026-09-06T12:00:00Z", "Weigh", cells),
                    row("2026-09-06T12:00:00Z", "Water", { 4: 700 }),
                ],
                new Map([["P01", 1]]),
                now,
                zone
            );

            expect(Array.from(result.weighedTodayPlantIds)).toStrictEqual([]);
            expect(result.byPlant.get("P01")).toMatchObject({
                latestWeight: "",
                latestWeightAt: "",
                weightSeries: { points: [] },
            });
        }
    );

    it("keeps latest measured time order independent of row order and breaks only gaps over 48 actual hours", () => {
        expect.hasAssertions();

        const result = readPlant([
            row("2026-09-06T12:00:01Z", "Weigh", { 4: 410 }),
            row("2026-09-02T12:00:00Z", "Weigh", { 4: 450 }),
            row("2026-09-04T12:00:00Z", "Weigh", { 4: 430 }),
        ]);

        expect(result.latestWeightAt).toBe("2026-09-06T12:00:01.000Z");
        expect(
            result.weightSeries.points.map((point) => [
                point.weight,
                point.breakBefore,
            ])
        ).toStrictEqual([
            [450, false],
            [430, false],
            [410, true],
        ]);
    });

    it("uses actual elapsed time across DST when deciding chart gaps", () => {
        expect.hasAssertions();

        const result = runtime().api.webWeightReadModelsFromRows_(
            [
                row("2026-03-07T12:00:00-05:00"),
                row("2026-03-09T12:30:00-04:00"),
                row("2026-03-11T12:30:01-04:00"),
            ],
            new Map(),
            new Date("2026-03-12T00:00:00Z"),
            zone
        );

        const points = required(result.byPlant.get("P01")).weightSeries.points;

        expect(Array.from(points, (point) => point.breakBefore)).toStrictEqual([
            false,
            false,
            true,
        ]);
    });

    it("breaks at removed, estimated and invalid weights and conservatively around undated exclusions", () => {
        expect.hasAssertions();

        const dated = readPlant([
            row("2026-09-05T00:00:00Z"),
            row("2026-09-05T01:00:00Z", "Weigh", { 35: "Removed" }),
            row("2026-09-05T02:00:00Z"),
            row("2026-09-05T03:00:00Z", "Weigh", { 28: "Estimated" }),
            row("2026-09-05T04:00:00Z"),
            row("2026-09-05T05:00:00Z", "Weigh", { 4: "bad" }),
            row("2026-09-05T06:00:00Z"),
            row("2026-09-05T07:00:00Z"),
        ]);

        expect(dated.weightSeries.excludedCount).toBe(3);
        expect(
            dated.weightSeries.points.map((point) => point.breakBefore)
        ).toStrictEqual([
            false,
            true,
            true,
            true,
            false,
        ]);

        const undated = readPlant([
            row("invalid"),
            row("2026-09-05T00:00:00Z"),
            row("2026-09-05T01:00:00Z"),
            row("2026-09-05T02:00:00Z"),
        ]);

        expect(undated.weightSeries.excludedCount).toBe(1);
        expect(
            undated.weightSeries.points.map((point) => point.breakBefore)
        ).toStrictEqual([
            false,
            true,
            true,
        ]);
    });

    it.each([
        "Partial",
        "Spot",
        "Thorough",
        "Flood / soak-through",
        "",
    ])(
        "starts at the latest %s watering with same-save Weigh ordered first",
        (application) => {
            expect.hasAssertions();

            const result = readPlant([
                row("2026-09-03T12:00:00Z", "Water"),
                row("2026-09-03T13:00:00Z", "Weigh", { 4: 500 }),
                row("2026-09-04T12:00:00Z", "Weigh", { 4: 400 }),
                row("2026-09-05T12:00:00Z", "Weigh", {
                    4: 390,
                    29: "before-water",
                }),
                row("2026-09-05T12:00:00Z", "Weigh", {
                    4: 550,
                    29: "same-save",
                }),
                row("2026-09-05T12:00:00Z", "Water", {
                    29: "same-save",
                    40: application,
                }),
                row("2026-09-05T12:00:00Z", "Weigh", {
                    4: 549,
                    29: "after-water",
                }),
                row("2026-09-05T18:00:00Z", "Weigh", { 4: 530 }),
            ]);

            expect(result.weightSeries).toMatchObject({
                previousDry: { weight: 390 },
                startedAt: "2026-09-05T12:00:00.000Z",
                startKind: "Water",
                waterings: [
                    { application, observedAt: "2026-09-05T12:00:00.000Z" },
                ],
            });
            expect(
                result.weightSeries.points.map((point) => point.weight)
            ).toStrictEqual([
                550,
                549,
                530,
            ]);
        }
    );

    it("uses legacy Request ID for same-save identity and preserves equal-time row order", () => {
        expect.hasAssertions();

        const result = readPlant([
            row("2026-09-05T12:00:00Z", "Weigh", { 4: 400, 15: "earlier" }),
            row("2026-09-05T12:00:00Z", "Weigh", { 4: 520, 15: "save" }),
            row("2026-09-05T12:00:00Z", "Water", { 15: "save" }),
            row("2026-09-05T12:00:00Z", "Weigh", { 4: 515, 15: "later" }),
        ]);

        expect(result.latestWeight).toBe(515);
        expect(
            result.weightSeries.points.map((point) => point.weight)
        ).toStrictEqual([520, 515]);
        expect(result.weightSeries.previousDry?.weight).toBe(400);
    });

    it("never joins older setups and respects repots and Baselines ahead of History", () => {
        expect.hasAssertions();

        const rows = [
            row("2026-09-02T12:00:00Z", "Weigh", { 4: 900 }),
            row("2026-09-03T12:00:00Z", "Water"),
            row("2026-09-04T12:00:00Z", "Repot", { 10: 2 }),
            row("2026-09-05T12:00:00Z", "Weigh", { 4: 550, 10: 2 }),
            row("2026-09-06T12:00:00Z", "Weigh", { 4: 800 }),
            row("2026-09-07T12:00:00Z", "Repot", { 10: 3 }),
        ];
        const current = readPlant(rows);

        expect(current).toMatchObject({
            latestWeight: 550,
            weightSeries: {
                potSetup: 2,
                previousDry: null,
                setupStartedAt: "2026-09-04T12:00:00.000Z",
                startKind: "Repot",
            },
        });
        expect(
            current.weightSeries.points.map((point) => point.weight)
        ).toStrictEqual([550]);
        expect(readPlant(rows, 3)).toMatchObject({
            latestWeight: "",
            latestWeightAt: "",
            weightSeries: { points: [], potSetup: 3, previousDry: null },
        });
    });

    it("ignores unmeasured dry candidates and future Water when choosing a completed reference", () => {
        expect.hasAssertions();

        const result = readPlant([
            row("2026-09-01T12:00:00Z", "Water"),
            row("2026-09-01T13:00:00Z", "Weigh", { 4: 500 }),
            row("2026-09-02T12:00:00Z", "Weigh", { 4: 410 }),
            row("2026-09-02T13:00:00Z", "Weigh", { 4: 200, 28: "Estimated" }),
            row("2026-09-03T12:00:00Z", "Water"),
            row("2026-09-03T13:00:00Z", "Weigh", { 4: 550 }),
            row("2026-09-04T12:00:00Z", "Weigh", { 4: 430 }),
            row("2026-09-07T12:00:00Z", "Water"),
        ]);

        expect(result.weightSeries.previousDry).toStrictEqual({
            observedAt: "2026-09-02T12:00:00.000Z",
            weight: 410,
        });
        expect(result.weightSeries.startedAt).toBe("2026-09-03T12:00:00.000Z");
    });

    it("provides honest no-water, no-data, and water-without-weight charts", () => {
        expect.hasAssertions();
        expect(readPlant([]).weightSeries).toStrictEqual({
            excludedCount: 0,
            points: [],
            potSetup: 1,
            previousDry: null,
            setupStartedAt: "",
            startedAt: "",
            startKind: "",
            waterings: [],
        });

        const first = readPlant([row("2026-09-05T12:00:00Z")]);

        expect(first.weightSeries).toMatchObject({
            points: [
                {
                    breakBefore: false,
                    observationId: "Weigh-2026-09-05T12:00:00Z",
                },
            ],
            previousDry: null,
            startKind: "First reading",
        });

        const water = readPlant([row("2026-09-05T12:00:00Z", "Water")]);

        expect(water).toMatchObject({
            latestWeight: "",
            latestWeightAt: "",
            weightSeries: {
                points: [],
                startKind: "Water",
                waterings: [{ application: "" }],
            },
        });
    });
});

describe("corrected weight read models", () => {
    it("retains equal-time order through a correction chain", () => {
        expect.hasAssertions();

        const at = "2026-09-05T16:00:00Z";
        const rows = [
            row(at, "Weigh", { 4: 400, 26: "original", 35: "Removed" }),
            row(at, "Weigh", { 4: 390, 26: "later" }),
            row(at, "Weigh", {
                4: 395,
                26: "first",
                30: "original",
                35: "Removed",
            }),
            row(at, "Weigh", { 4: 392, 26: "replacement", 30: "first" }),
        ];
        const plant = readPlant(rows);

        expect(plant.latestWeight).toBe(390);
        expect(
            plant.weightSeries.points.map((point) => point.weight)
        ).toStrictEqual([392, 390]);
        expect(plant.weightSeries.excludedCount).toBe(0);
        expect(
            plant.weightSeries.points.every((point) => !point.breakBefore)
        ).toBe(true);
    });

    it("does not turn a replaced reading into a missing measurement", () => {
        expect.hasAssertions();

        const plant = readPlant([
            row("2026-09-03T16:00:00Z", "Weigh", { 4: 450, 26: "start" }),
            row("2026-09-04T16:00:00Z", "Weigh", {
                4: 440,
                26: "original",
                35: "Removed",
            }),
            row("2026-09-05T16:00:00Z", "Weigh", { 4: 430, 26: "last" }),
            row("2026-09-04T16:00:00Z", "Weigh", {
                4: 445,
                26: "replacement",
                30: "original",
            }),
        ]);

        expect(
            plant.weightSeries.points.map((point) => point.weight)
        ).toStrictEqual([
            450,
            445,
            430,
        ]);
        expect(plant.weightSeries.excludedCount).toBe(0);
        expect(
            plant.weightSeries.points.every((point) => !point.breakBefore)
        ).toBe(true);
    });

    it("preserves a real exclusion beside a corrected reading", () => {
        expect.hasAssertions();

        const plant = readPlant([
            row("2026-09-03T16:00:00Z", "Weigh", { 4: 450, 26: "start" }),
            row("2026-09-04T15:00:00Z", "Weigh", {
                4: 4,
                26: "excluded",
                35: "Removed",
            }),
            row("2026-09-04T16:00:00Z", "Weigh", {
                4: 440,
                26: "original",
                35: "Removed",
            }),
            row("2026-09-04T16:00:00Z", "Weigh", {
                4: 445,
                26: "replacement",
                30: "original",
            }),
        ]);

        expect(plant.weightSeries.excludedCount).toBe(1);
        expect(
            plant.weightSeries.points.map((point) => point.breakBefore)
        ).toStrictEqual([false, true]);
    });

    it.each([
        { cells: { 30: "missing" }, name: "missing parent" },
        { cells: { 30: "replacement" }, name: "self cycle" },
        { cells: { 10: 2 }, name: "different setup" },
        { cells: { 1: "P02" }, name: "different plant" },
        { cells: { 2: "Water" }, name: "different event" },
        { cells: { 35: "Active" }, name: "active parent" },
    ])("withholds inherited order for $name", ({ cells }) => {
        expect.hasAssertions();

        const at = "2026-09-05T16:00:00Z";
        const original = row(at, "Weigh", {
            4: 400,
            26: "original",
            35: "Removed",
            ...cells,
        });
        const rows = [
            original,
            row(at, "Weigh", { 4: 390, 26: "later" }),
            row(at, "Weigh", { 4: 392, 26: "replacement", 30: "original" }),
        ];
        const models = runtime().api.webWeightReadModelsFromRows_(
            rows,
            new Map([["P01", 1]]),
            now,
            zone
        );

        expect(required(models.byPlant.get("P01")).latestWeight).toBe(392);
    });
});

describe("logger filtered recent History and event details", () => {
    it("serializes accidental date-valued notes safely and omits invalid dates", () => {
        expect.hasAssertions();

        const { api } = runtime([
            row("2026-09-05T12:00:00Z", "Other", {
                8: new Date("2026-09-01T12:00:00Z"),
            }),
            row("2026-09-06T12:00:00Z", "Other", { 8: new Date("invalid") }),
        ]);
        const entries = api.getRecentWebObservations(2);

        expect(required(entries[0]).details).not.toHaveProperty("notes");
        expect(required(entries[1]).details.notes).toBe(
            "2026-09-01T12:00:00.000Z"
        );

        const serialized = JSON.stringify(entries);

        expect(JSON.parse(serialized)).toStrictEqual(structuredClone(entries));
    });

    it("keeps canonical centimetres and derived inches without guessing an unknown display unit", () => {
        expect.hasAssertions();

        const { api } = runtime([
            row("2026-09-05T12:00:00Z", "Measure", {
                5: 10.16,
                6: 5.08,
                36: "feet",
            }),
        ]);
        const details = required(api.getRecentWebObservations(1)[0]).details;

        expect(details).toMatchObject({
            heightCm: 10.16,
            heightIn: 4,
            measurementUnit: "feet",
            widthCm: 5.08,
            widthIn: 2,
        });
        expect(details).not.toHaveProperty("height");
        expect(details).not.toHaveProperty("width");
    });

    it("filters on the server before the limit and retains legacy one-argument behavior", () => {
        expect.hasAssertions();

        const { api, historyReads } = runtime([
            row("2026-09-01T12:00:00Z", "Measure"),
            row("2026-09-02T12:00:00Z", "Water"),
            row("2026-09-03T12:00:00Z", "Weigh", { 1: "P02" }),
            row("2026-09-04T12:00:00Z", "Weigh", { 1: "P02" }),
            row("2026-09-05T12:00:00Z", "Water", { 35: "Removed" }),
            ...Array.from({ length: 20 }, (_, index) =>
                row(
                    `2026-09-06T${String(index).padStart(2, "0")}:00:00Z`,
                    "Weigh",
                    { 1: "P02" }
                )
            ),
        ]);

        expect(
            api
                .getRecentWebObservations(1, { event: "Water", plantId: "P01" })
                .map((entry) => entry.observedAtIso)
        ).toStrictEqual(["2026-09-02T12:00:00.000Z"]);
        expect(
            Array.from(
                api.getRecentWebObservations(10, { plantId: "P01" }),
                (entry) => entry.event
            )
        ).toStrictEqual(["Water", "Measure"]);
        expect(
            api
                .getRecentWebObservations(1, { event: "Measure" })
                .map((entry) => entry.event)
        ).toStrictEqual(["Measure"]);
        expect(api.getRecentWebObservations(10)).toHaveLength(10);
        expect(
            api.getRecentWebObservations(25, { event: "", plantId: " " })
        ).toHaveLength(24);
        expect(
            Array.from(api.getRecentWebObservations(10, { plantId: "P03" }))
        ).toStrictEqual([]);
        expect(historyReads).toHaveBeenCalledTimes(6);
    });

    it.each([
        null,
        [],
        new Date("2026-09-06T12:00:00Z"),
        new Map(),
        "Water",
        { plantId: "P99" },
        { plantId: 1 },
        { plantId: null },
        { event: "water" },
        { event: false },
        { events: "Water" },
    ])("rejects invalid filters without reading History: %j", (filters) => {
        expect.hasAssertions();

        const { api, historyReads } = runtime();

        expect(() => api.getRecentWebObservations(10, filters)).toThrow(
            /History/v
        );
        expect(historyReads).not.toHaveBeenCalled();
    });

    it("sorts same-day and same-time recent entries by observation, recording, then row order", () => {
        expect.hasAssertions();

        const { api } = runtime([
            row("2026-09-05T12:00:00Z", "Check", {
                9: new Date("2026-09-06T12:00:00Z"),
                26: "recorded-later",
            }),
            row("2026-09-05T12:00:00Z", "Water", { 26: "row-earlier" }),
            row("2026-09-05T12:00:00Z", "Weigh", { 26: "row-later" }),
            row("2026-09-05T13:00:00Z", "Weigh", { 26: "observed-later" }),
        ]);

        expect(
            api.getRecentWebObservations(10).map((entry) => entry.observationId)
        ).toStrictEqual([
            "observed-later",
            "recorded-later",
            "row-later",
            "row-earlier",
        ]);
    });

    it.each([
        "in",
        "cm",
        "",
    ])(
        "returns dimensions in their original %s unit alongside normalized values",
        (unit) => {
            expect.hasAssertions();

            const { api } = runtime([
                row("2026-09-05T12:00:00Z", "Measure", {
                    5: 10.16,
                    6: 5.08,
                    34: "Ruler",
                    36: unit,
                    37: 9999,
                }),
            ]);

            expect(
                required(api.getRecentWebObservations(1)[0]).details
            ).toMatchObject({
                height: unit === "in" ? 4 : 10.16,
                heightCm: 10.16,
                heightIn: 4,
                measurementMethod: "Ruler",
                measurementUnit: unit || "cm",
                width: unit === "in" ? 2 : 5.08,
                widthCm: 5.08,
                widthIn: 2,
            });
        }
    );

    it.each([
        [
            "Humidity",
            { 34: "Hygrometer", 42: 0 },
            { measurementMethod: "Hygrometer", relativeHumidity: 0 },
        ],
        [
            "Inspect",
            { 7: "Leaves firm", 34: "Observed" },
            { condition: "Leaves firm", measurementMethod: "Observed" },
        ],
        [
            "Light",
            { 34: "Light app", 43: 0, 44: 0 },
            { lux: 0, measurementMethod: "Light app", ppfd: 0 },
        ],
        [
            "Water",
            { 16: "Yes", 17: "MSU 13-3-15", 18: "1/4 tsp", 40: "Spot", 41: 25 },
            {
                nutrientAmount: "1/4 tsp",
                nutrientProduct: "MSU 13-3-15",
                nutrientsUsed: "Yes",
                waterAmount: 25,
                wateringApplication: "Spot",
            },
        ],
        [
            "Check",
            { 7: "Firm", 32: "Dry surface" },
            { condition: "Firm", soilMoisture: "Dry surface" },
        ],
        [
            "Repot",
            { 19: "3 in", 20: "4 in", 33: "Perlite mix" },
            { medium: "Perlite mix", potSize: "4 in", previousPotSize: "3 in" },
        ],
        [
            "Flower",
            { 21: 2, 22: "Opening" },
            { flowerCount: 2, flowerDetails: "Opening" },
        ],
        [
            "Photo",
            { 23: "https://photos.app.goo.gl/Example" },
            { photoUrl: "https://photos.app.goo.gl/Example" },
        ],
        [
            "Pest",
            { 24: "Scale", 25: "Removed manually" },
            { pestIssue: "Scale", pestTreatment: "Removed manually" },
        ],
        [
            "Rotation",
            { 39: 90 },
            { rotationDegrees: 90 },
        ],
        [
            "Weigh",
            { 34: "Scale" },
            { measurementMethod: "Scale" },
        ],
        [
            "Clean",
            {},
            {},
        ],
        [
            "Prune",
            {},
            {},
        ],
        [
            "Other",
            {},
            {},
        ],
    ])(
        "returns meaningful %s fields plus notes and provenance",
        (event, cells, details) => {
            expect.hasAssertions();

            const notes =
                '<img src=x onerror="alert(1)"> & <script>bad()</script>';
            const { api } = runtime([
                row("2026-09-05T12:00:00Z", event, {
                    ...cells,
                    8: notes,
                    11: "A1",
                    26: "observation-id",
                    27: "Mobile logger",
                    29: "save-group",
                    30: "prior-observation",
                    31: "Corrected transcription",
                }),
            ]);
            const entry = required(api.getRecentWebObservations(1)[0]);

            expect(entry).toMatchObject({
                details: {
                    ...details,
                    correctionReason: "Corrected transcription",
                    correctsObservationId: "prior-observation",
                    entrySource: "Mobile logger",
                    notes,
                    observationQuality: "Measured",
                    potLabel: "A1",
                    potSetup: 1,
                    recordedAtIso: "2026-09-05T12:00:00.000Z",
                    recordStatus: "Active",
                    saveGroup: "save-group",
                },
                observationId: "observation-id",
                observedAtIso: "2026-09-05T12:00:00.000Z",
            });

            const serialized = JSON.stringify(entry);

            expect(JSON.parse(serialized)).toStrictEqual(
                structuredClone(entry)
            );
        }
    );

    it("returns only safe scalars, preserves formula escaping and omits absent measurement dimensions", () => {
        expect.hasAssertions();

        const { api } = runtime([
            row("invalid", "Measure", {
                4: NaN,
                5: Infinity,
                6: "",
                8: '\'=IMPORTXML("x")',
                9: new Date("invalid"),
                36: "unknown",
            }),
        ]);
        const entry = required(api.getRecentWebObservations(1)[0]);

        expect(entry).toMatchObject({
            details: { measurementUnit: "unknown", notes: '\'=IMPORTXML("x")' },
            observedAtIso: "",
            weight: "",
        });
        expect(entry.details).not.toHaveProperty("height");
        expect(entry.details).not.toHaveProperty("heightCm");
        expect(entry.details).not.toHaveProperty("width");
        expect(entry.details).not.toHaveProperty("recordedAtIso");
        expect(api.webHistoryDetailValue_({ nested: "value" })).toBe("");
        expect(api.webHistoryDetailValue_(false)).toBe(false);
    });
});

describe("temperature bootstrap measurements", () => {
    it("keeps independent corrected air and soil readings, timestamps, zero and negatives", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        try {
            vi.setSystemTime(now);
            const rows = [
                row("2026-09-06T10:00:00Z", "Temperature", {
                    26: "air-original",
                    50: 25,
                    51: "Air",
                    52: "C",
                }),
                row("2026-09-06T11:00:00Z", "Temperature", {
                    26: "soil-original",
                    50: -5,
                    51: "Soil",
                    52: "C",
                }),
                row("2026-09-06T10:00:00Z", "Temperature", {
                    26: "air-corrected",
                    30: "air-original",
                    50: 0,
                    51: "Air",
                    52: "F",
                }),
                row("2026-09-06T12:00:00Z", "Temperature", {
                    35: "Removed",
                    50: 10,
                    51: "Soil",
                }),
                row("2026-09-07T12:00:00Z", "Temperature", {
                    50: 20,
                    51: "Air",
                }),
                row("2026-09-06T13:00:00Z", "Temperature", {
                    50: Infinity,
                    51: "Soil",
                }),
                row("2026-09-06T14:00:00Z", "Check", { 50: 22, 51: "Air" }),
                row("2026-09-06T15:00:00Z", "Humidity", { 42: 60 }),
            ];
            const before = structuredClone(rows);
            const { api, historyReads } = runtime(rows);
            const bootstrap = api.getWebAppBootstrap();

            expect(bootstrap.plants[0]).toMatchObject({
                latestAirTemperature: 0,
                latestAirTemperatureAt: "2026-09-06T10:00:00.000Z",
                latestRelativeHumidity: 60,
                latestRelativeHumidityAt: "2026-09-06T15:00:00.000Z",
                latestSoilTemperature: -5,
                latestSoilTemperatureAt: "2026-09-06T11:00:00.000Z",
            });
            expect(bootstrap.plants[1]).not.toHaveProperty(
                "latestAirTemperature"
            );
            expect(historyReads).toHaveBeenCalledTimes(1);
            expect(rows).toStrictEqual(before);
        } finally {
            vi.useRealTimers();
        }
    });
});

describe("recorded location custom function", () => {
    it("sorts moves chronologically, preserves same-time physical order and ignores removed/future rows", () => {
        expect.hasAssertions();

        vi.useFakeTimers();
        try {
            vi.setSystemTime(now);
            const rows = [
                row("2026-09-06T12:00:00Z", "Move", {
                    48: "Shelf",
                    49: "Desk",
                }),
                row("2026-09-06T10:00:00Z", "Move", {
                    26: null,
                    48: null,
                    49: "Shelf",
                }),
                row("2026-09-06T12:00:00Z", "Move", {
                    48: "Desk",
                    49: "Window",
                }),
                row("2026-09-06T13:00:00Z", "Move", {
                    35: "Removed",
                    49: "Removed",
                }),
                row("2026-09-07T13:00:00Z", "Move", { 49: "Future" }),
            ];
            const api = runtime(rows).api;
            const result = structuredClone(api.GARDEN_RECORDED_LOCATIONS(rows));

            expect(result.slice(1).map((entry) => entry[3])).toStrictEqual([
                "Shelf",
                "Desk",
                "Window",
            ]);
            expect(result.slice(1).map((entry) => entry[3])).not.toContain(
                "Removed"
            );
            expect(result.slice(1).map((entry) => entry[3])).not.toContain(
                "Future"
            );
            expect(result[1]?.slice(2)).toStrictEqual([
                "",
                "Shelf",
                "",
            ]);
            expect(api.getWebAppBootstrap().plants[0]?.currentLocation).toBe(
                "Window"
            );

            const helpers = {
                active: () => true,
                corrections: () => ({ order: [0, 0], superseded: new Set() }),
                timestamp: api.webHistoryTimestamp_,
            };
            const tied = [
                row("2026-09-06T10:00:00Z", "Move", { 49: "One" }),
                row("2026-09-06T10:00:00Z", "Move", { 49: "Two" }),
                row("2026-09-06T11:00:00Z", "Move", { 49: "Three" }),
            ];

            expect(
                structuredClone(api.recordedLocationRows_(tied, now, helpers))
                    .slice(1)
                    .map((entry) => entry[3])
            ).toStrictEqual([
                "One",
                "Two",
                "Three",
            ]);
        } finally {
            vi.useRealTimers();
        }
    });
});
