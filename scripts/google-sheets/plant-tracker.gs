/**
 * Bound Google Apps Script for the Garden Plant Tracker workbook.
 *
 * The mobile web app and Quick log tab are input surfaces. Each save archives
 * one or more event-specific rows in History without overwriting older data.
 */

/* exported onOpen, onEdit, doGet, openMobileEntry, getWebAppBootstrap,
   syncWebNutrientPreferences, saveWebNutrientDose,
   processAppSheetEntry, processQueuedAppSheetEntries, installAppSheetBulkSheet,
   installAppSheetQueueTrigger, saveWebObservation, saveWebObservationBatch,
   saveBulkCareObservation, saveBulkWaterObservation, getRecentWebObservations,
   getWebSaveStatus, getWebBatchSaveStatus, installGardenLogger, installAppSheetIntake,
   refreshGardenWorkbook, refreshGardenAnalytics, recalculateGardenWorkbook, refreshGardenWorkbookPages01To10,
   refreshGardenWorkbookPages11To20, refreshGardenWorkbookPages21To30,
   refreshGardenWorkbookPages31To32, refreshGardenWorkbookPages33To34,
   refreshGardenWorkbookPages35To36, refreshGardenWorkbookPage37, refreshGardenWorkbookPage38, refreshGardenWorkbookPage39, refreshGardenWorkbookPage40, refreshGardenWorkbookPage41,
   dryDownModelFormula_, installDailyCareDashboard, GARDEN_CYCLE_COMPARISON, GARDEN_ENVIRONMENT_READINGS, GARDEN_RECORDED_LOCATIONS */

const GARDEN_LOGGER = Object.freeze({
    version: "5.49.0",
    dayStartHour: 4,
    spreadsheetId: "1XatdY2Z7izqHtE1ZVfCyu3yWkFviKllhqVQT2Z_88M0",
    quickLogSheet: "Quick log",
    historySheet: "History",
    historyViewSheet: "History view",
    plantTrackerSheet: "Plant tracker",
    baselinesSheet: "Baselines",
    dryDownModelsSheet: "Dry-down models",
    workbookCalculationsSheet: "Workbook calculations",
    appSheetEntriesSheet: "App entries",
    appSheetBulkSheet: "App bulk",
    headerRow: 4,
    bulkControlRow: 3,
    firstInputRow: 5,
    saveColumn: 3,
    dateColumn: 4,
    firstEntryColumn: 5,
    lastEntryColumn: 15,
    bulkEventColumn: 2,
    eventColumn: 5,
    weightStateColumn: 6,
    weightColumn: 7,
    heightColumn: 8,
    widthColumn: 9,
    measurementUnitColumn: 13,
    fieldGuideColumn: 14,
    currentLabelColumn: 15,
    currentPotSizeHeader: "Current pot size",
    historyColumns: 12,
    historyWeightStateColumn: 4,
    historyWeightColumn: 5,
    historyHelperStartColumn: 13,
    historyHelperColumns: 3,
    requestIdColumn: 16,
    requestIdHeader: "Request ID",
    historyDetailStartColumn: 17,
    historyDetailColumns: 10,
    historyProvenanceStartColumn: 27,
    historyProvenanceColumns: 10,
    historyMeasurementStartColumn: 37,
    historyMeasurementColumns: 3,
    historyRotationStartColumn: 40,
    historyRotationColumns: 1,
    historyWaterStartColumn: 41,
    historyWaterColumns: 2,
    historyHumidityColumn: 43,
    historyLightStartColumn: 44,
    historyLightColumns: 2,
    historyCareStartColumn: 46,
    historyRotationFacingStartColumn: 68,
    historyStoredColumns: 69,
    historyCapacityRows: 50001,
    historyAnchorsSheet: "History anchors",
    historyAnchorsSheetId: 907202613,
    historyAnchorsMarker: "Garden History anchor index v1",
    wateringMapSheet: "Watering map",
    wateringMapSheetId: 907202615,
    lockTimeoutMs: 5000,
    spreadsheetUrl:
        "https://docs.google.com/spreadsheets/d/1XatdY2Z7izqHtE1ZVfCyu3yWkFviKllhqVQT2Z_88M0/edit",
    quickLogUrl:
        "https://docs.google.com/spreadsheets/d/1XatdY2Z7izqHtE1ZVfCyu3yWkFviKllhqVQT2Z_88M0/edit?gid=2015971861#gid=2015971861",
    fieldGuideUrl: "https://nick2bad4u.github.io/Gardening/",
    trackerUrl:
        "https://nick2bad4u.github.io/Gardening/layouts/plant-tracker.html",
    historyUrl:
        "https://nick2bad4u.github.io/Gardening/layouts/plant-history.html",
    layoutUrl:
        "https://nick2bad4u.github.io/Gardening/layouts/grow-spot-layout.html",
    calendarUrl:
        "https://nick2bad4u.github.io/Gardening/layouts/indoor-acclimation-calendar.html",
    photosUrl:
        "https://nick2bad4u.github.io/Gardening/layouts/photo-album.html",
    faviconUrl: "https://i.gyazo.com/0fdb0739ffe391ade24deb6df2973a21.png",
});

/** @type {Readonly<Record<string, Readonly<{currentImageUrl?: string; nurseryLabelImageUrl?: string}>>>} */
const WEB_PLANT_IMAGE_URLS = Object.freeze({
    P01: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/d74483025d55eaa5a8f242b1088e63dd.jpg",
    }),
    P02: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/cf2f02119e769c5db8aef2eaaa1ecdcc.jpg",
    }),
    P03: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/16784f3bec421b84f050e72c5c8a5dae.jpg",
    }),
    P04: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/ac11466d734bfa7b406ccbd7a58057d2.jpg",
    }),
    P05: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/8d647c4e8a0306c3ec77b18fda570c7c.jpg",
    }),
    P06: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/69be73cfc39fb5819c5355e91e6402cc.jpg",
    }),
    P07: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/ce880313d0ff83b3587003c536de218a.jpg",
    }),
    P08: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/f7e1a9d53922fa92d6bf662904da0d0a.jpg",
    }),
    P09: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/c35899fe81d1be02512a3d5bdea813a3.jpg",
    }),
    P10: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/eb94b52eeafac12ce869a661fcdb3f1e.jpg",
    }),
    P11: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/51f68e4e6d970ef775550c77754c9b5d.jpg",
    }),
    P12: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/de10da31ae4d98c089486a6ef0aefbf9.jpg",
    }),
    P13: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/244b18ddb7bf6beb7942ab94ef492227.jpg",
    }),
    P14: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/018a854ff35307af4511f0333677472c.jpg",
    }),
    P15: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/1a79f72e567fd569a019855e319dd841.jpg",
    }),
    P16: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/d4a58b8c2c7fadabc2667f9d60e1906c.jpg",
    }),
    P17: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/0382998ccef80e8e35e67cd146aed6a1.jpg",
    }),
    P18: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/ebea036fd6fa53fe1ec4fe0bf45ce2e5.jpg",
    }),
    P19: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/c5553b1972af905d097020742a883ce0.jpg",
    }),
    P20: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/7954fb6f93fc71827ac45cd854eeb25a.jpg",
    }),
    P21: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/6fdda39d86f77b957ef59ffae9e8503d.jpg",
    }),
    P22: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/b193fbdcef1169d6175c324dec12c0f1.jpg",
    }),
    P23: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/387921a6f4930d7051201ed54fb9339d.jpg",
        nurseryLabelImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-08-29-p23-paper-spine-label.webp",
    }),
    P24: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/8cb990678c4ca9fd73e5953240b88487.jpg",
        nurseryLabelImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-08-29-p24-coconut-crystal-label.webp",
    }),
    P25: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/19eeb627281c6ea948a362374a27204d.jpg",
        nurseryLabelImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-08-29-p25-raindrops-label.webp",
    }),
    P26: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/a6a4ab586c57518f3fa5d785dcdb279b.jpg",
        nurseryLabelImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-08-29-p26-eves-needle-label.webp",
    }),
    P27: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/d0e5da659c8ad07efa7f1410a4be62ec.jpg",
        nurseryLabelImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-08-29-p27-black-widow-label.webp",
    }),
    P28: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/2f26321ee8048f4b88f28545beff1fc2.jpg",
        nurseryLabelImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-08-29-p28-royal-flush-label.webp",
    }),
    P29: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/fe4a88cf3a9ab04d4f1ed7635f0bf2c5.jpg",
        nurseryLabelImageUrl:
            "https://i.gyazo.com/0c5b48d210d0984454f90f5d791b980f.webp",
    }),
    P30: Object.freeze({
        currentImageUrl:
            "https://thumb.gyazo.com/thumb/960/52ca4a6bae0a377ae39bac78665e32f9.jpg",
        nurseryLabelImageUrl:
            "https://i.gyazo.com/a9b8fd1b6ab2e49c263806566ad79087.webp",
    }),
    P31: Object.freeze({
        currentImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-09-20-p33-peperomia-obtipan-bicolor-acquisition.jpg",
        nurseryLabelImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-09-20-p33-peperomia-obtipan-bicolor-acquisition.jpg",
    }),
    P32: Object.freeze({
        currentImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-09-20-p34-tradescantia-spathacea-tricolor-acquisition.jpg",
        nurseryLabelImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-09-20-p34-tradescantia-spathacea-tricolor-acquisition.jpg",
    }),
    P39: Object.freeze({
        currentImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-10-21-p39-fittonia-detail.jpg",
        nurseryLabelImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-10-21-p39-p40-leafjoy-labels.jpg",
    }),
    P41: Object.freeze({
        currentImageUrl: "",
        nurseryLabelImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-10-28-p41-alpine-spires-label.jpg",
    }),
    P40: Object.freeze({
        currentImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-10-21-p40-peperomia-overview.jpg",
        nurseryLabelImageUrl:
            "https://nick2bad4u.github.io/Gardening/assets/nursery-labels/2026-10-21-p39-p40-leafjoy-labels.jpg",
    }),
});

const WEB_EVENT_OPTIONS = Object.freeze([
    "Water",
    "Weigh",
    "Mist",
    "Humidity",
    "Temperature",
    "Leaf VPD",
    "Light",
    "Check",
    "Inspect",
    "Measure",
    "Rotation",
    "Move",
    "Environment",
    "Clean",
    "Prune",
    "Repot",
    "Propagate",
    "Flower",
    "Photo",
    "Pest",
    "Other",
]);
// Preserve established storage order for retries from older/offline clients.
const STORED_EVENT_OPTIONS = Object.freeze([
    "Water",
    "Weigh",
    "Measure",
    "Humidity",
    "Check",
    "Rotation",
    "Clean",
    "Prune",
    "Repot",
    "Flower",
    "Photo",
    "Pest",
    "Other",
    "Inspect",
    "Light",
    "Mist",
    "Move",
    "Temperature",
    "Environment",
    "Propagate",
    "Support",
    "Leaf VPD",
]);
const BULK_WEB_EVENT_OPTIONS = Object.freeze([
    "Water",
    "Mist",
    "Check",
    "Inspect",
    "Rotation",
    "Move",
    "Environment",
    "Clean",
    "Prune",
    "Propagate",
    "Pest",
    "Other",
]);
const MIST_TARGET_OPTIONS = Object.freeze([
    "Leaves",
    "Exposed roots",
    "Soil surface",
    "Stem / plant body",
    "Moss / support",
    "Other",
]);
const TEMPERATURE_TARGET_OPTIONS = Object.freeze(["Air", "Soil"]);
const ENVIRONMENT_ASPECT_OPTIONS = Object.freeze([
    "Light",
    "Airflow",
    "Enclosure",
    "Heating",
    "Other",
]);
const PROPAGATION_METHOD_OPTIONS = Object.freeze([
    "Stem cutting",
    "Leaf cutting",
    "Offset",
    "Division",
    "Seed",
    "Other",
]);
const SUPPORT_ACTION_OPTIONS = Object.freeze(["Add", "Adjust", "Remove"]);
const HISTORY_CARE_HEADERS = Object.freeze([
    "Mist targets",
    "Mist amount (mL)",
    "Mist details",
    "Previous location",
    "New location",
    "Temperature (°C)",
    "Temperature target",
    "Temperature entry unit",
    "Environment aspect",
    "Previous setting",
    "New setting",
    "Propagation method",
    "Propagation details",
    "Support action",
    "Support details",
    "Leaf temperature (°C)",
    "Leaf temperature entry unit",
    "Paired air temperature (°C)",
    "Paired air temperature entry unit",
    "Paired relative humidity (%)",
    "Leaf VPD (kPa)",
    "Leaf VPD source",
]);
const APP_SHEET_CARE_HEADERS = Object.freeze(
    HISTORY_CARE_HEADERS.map((header) => header.replace(" (°C)", ""))
);
const APP_SHEET_BULK_CARE_HEADERS = Object.freeze([
    ...HISTORY_CARE_HEADERS.slice(0, 5),
    ...HISTORY_CARE_HEADERS.slice(8, 15),
]);

// Retained only to validate stale/offline payloads created before logger 5.16.
// New observations are stored as Routine. Derived views mark a same-save
// watering weight, or the first subsequent weight within five days, Wet and
// close only the final eligible pre-watering reading as Dry, without rewriting
// canonical History.
const WEIGHT_STATE_OPTIONS = Object.freeze(["Dry", "Wet", "Routine"]);
const RECENT_LIMIT_OPTIONS = Object.freeze([10, 25, 50, 100]);
const WET_WEIGHT_WINDOW_DAYS = 5;
const WET_WEIGHT_WINDOW_MS = WET_WEIGHT_WINDOW_DAYS * 24 * 60 * 60 * 1000;

const QUICK_LOG_HEADERS = Object.freeze([
    "Plant ID",
    "Plant / current label",
    "Save",
    "Started at",
    "Event",
    "Weight state",
    "Weight (g)",
    "Height",
    "Width",
    "Plant condition",
    "Notes",
    "Pot setup",
    "Measurement unit",
    "Watering application",
    "Water amount (mL)",
]);

const HISTORY_HEADERS = Object.freeze([
    "Date",
    "Plant ID",
    "Event",
    "Weight state",
    "Weight (g)",
    "Height (cm)",
    "Width (cm)",
    "Plant condition",
    "Notes",
    "Recorded",
    "Pot setup",
    "Pot label at entry",
]);

const HISTORY_DETAIL_HEADERS = Object.freeze([
    "Nutrients used",
    "Nutrient product",
    "Nutrient amount",
    "Previous pot size",
    "Pot size",
    "Flower count",
    "Flower details",
    "Photo URL",
    "Pest / issue",
    "Treatment / action",
]);

const HISTORY_PROVENANCE_HEADERS = Object.freeze([
    "Observation ID",
    "Entry source",
    "Observation quality",
    "Save group / batch ID",
    "Corrects observation ID",
    "Correction reason",
    "Soil moisture",
    "Medium / substrate",
    "Measurement method",
    "Record status",
]);

const HISTORY_MEASUREMENT_HEADERS = Object.freeze([
    "Measurement unit",
    "Height (in)",
    "Width (in)",
]);

const HISTORY_ROTATION_HEADERS = Object.freeze(["Rotation (°)"]);
const HISTORY_ROTATION_FACING_HEADERS = Object.freeze([
    "Rotation from facing",
    "Rotation to facing",
]);
const ROTATION_FACING_OPTIONS = Object.freeze(["N", "E", "S", "W"]);

const HISTORY_WATER_HEADERS = Object.freeze([
    "Watering application",
    "Water amount (mL)",
]);

const APP_SHEET_ENTRY_LEGACY_HEADERS = Object.freeze([
    "Entry ID",
    "Started at",
    "Plant ID",
    "Events",
    "Weight state",
    "Weight (g)",
    "Height",
    "Width",
    "Measurement unit",
    "Plant condition",
    "Soil moisture",
    "Notes",
    "Nutrients used",
    "Nutrient product",
    "Nutrient amount",
    "Pot size",
    "Medium / substrate",
    "Measurement quality",
    "Measurement method",
    "Flower count",
    "Flower details",
    "Photo URL",
    "Pest / issue",
    "Treatment / action",
    "Created by",
    "Created at",
    "Status",
    "Status message",
    "Request ID",
    "History rows",
    "Saved at",
]);
const APP_SHEET_ENTRY_V514_HEADERS = Object.freeze([
    ...APP_SHEET_ENTRY_LEGACY_HEADERS,
    "Rotation (°)",
]);
const HISTORY_HUMIDITY_HEADERS = Object.freeze(["Relative humidity (%)"]);
const HISTORY_LIGHT_HEADERS = Object.freeze([
    "PPFD (µmol/m²/s)",
    "Illuminance (lux)",
]);

const APP_SHEET_ENTRY_V525_HEADERS = Object.freeze([
    ...APP_SHEET_ENTRY_V514_HEADERS,
    ...HISTORY_WATER_HEADERS,
]);
const APP_SHEET_ENTRY_V532_HEADERS = Object.freeze([
    ...APP_SHEET_ENTRY_V525_HEADERS,
    ...HISTORY_HUMIDITY_HEADERS,
]);
const APP_SHEET_ENTRY_V534_HEADERS = Object.freeze([
    ...APP_SHEET_ENTRY_V532_HEADERS,
    ...HISTORY_LIGHT_HEADERS,
]);
const APP_SHEET_ENTRY_V545_HEADERS = Object.freeze([
    ...APP_SHEET_ENTRY_V534_HEADERS,
    ...APP_SHEET_CARE_HEADERS,
]);
const APP_SHEET_ENTRY_HEADERS = Object.freeze([
    ...APP_SHEET_ENTRY_V545_HEADERS,
    ...HISTORY_ROTATION_FACING_HEADERS,
]);
const APP_SHEET_QUEUE_STATUSES = Object.freeze(["Queued", "Retry"]);
const APP_SHEET_QUEUE_LIMIT = 50;

const APP_SHEET_BULK_V512_PLANTS = Object.freeze([
    "P01",
    "P02",
    "P03",
    "P04",
    "P05",
    "P06",
    "P07",
    "P08",
    "P09",
    "P10",
    "P11",
    "P12",
    "P13",
    "P14",
    "P15",
    "P16",
    "P17",
    "P18",
    "P19",
    "P20",
    "P21",
    "P22",
]);

const APP_SHEET_BULK_V513_PLANTS = Object.freeze([
    ...APP_SHEET_BULK_V512_PLANTS,
    "P23",
    "P24",
    "P25",
    "P26",
    "P27",
    "P28",
]);

const APP_SHEET_BULK_V514_PLANTS = Object.freeze([
    ...APP_SHEET_BULK_V513_PLANTS,
    "P29",
    "P30",
]);

const APP_SHEET_BULK_PLANTS = Object.freeze([
    ...APP_SHEET_BULK_V514_PLANTS,
    "P31",
    "P32",
    "P35",
    "P36",
    "P37",
    "P38",
    "P39",
    "P40",
    "P41",
]);
// Owner reassigned the two purchased houseplants to P31/P32. Old P33/P34
// requests stay retired; freshness guards prevent canceled-order draft reuse.
const ARCHIVED_PLANT_IDS = Object.freeze(["P33", "P34"]);
const HOUSEPLANT_INVENTORY_REVISION = "id528";

const APP_SHEET_BULK_LEGACY_HEADERS = Object.freeze([
    "Round ID",
    "Started at",
    "Observed at",
    "Weight state",
    ...APP_SHEET_BULK_V512_PLANTS.map((plantId) => `${plantId} weight (g)`),
    "Notes",
    "Created by",
    "Created at",
    "Status",
    "Status message",
    "Request count",
    "Saved count",
    "Saved at",
]);

const APP_SHEET_BULK_ACTION_OPTIONS = Object.freeze([
    "Water",
    "Weigh",
    "Water + weigh",
    "Rotation",
    "Check",
    "Clean",
    "Prune",
    "Pest",
    "Other",
    "Inspect",
    "Mist",
    "Move",
    "Environment",
    "Propagate",
]);

const APP_SHEET_BULK_V511_HEADERS = Object.freeze([
    "Round ID",
    "Started at",
    "Observed at",
    "Round action",
    "Watered plants",
    "Weight state",
    ...APP_SHEET_BULK_V512_PLANTS.map((plantId) => `${plantId} weight (g)`),
    "Notes",
    "Created by",
    "Created at",
    "Status",
    "Status message",
    "Request count",
    "Saved count",
    "Saved at",
]);

const APP_SHEET_BULK_V512_HEADERS = Object.freeze([
    ...APP_SHEET_BULK_V511_HEADERS.slice(0, 4),
    "Selected plants",
    ...APP_SHEET_BULK_V511_HEADERS.slice(5),
    "Rotation (°)",
    "Plant condition",
    "Soil moisture",
    "Pest / issue",
    "Treatment / action",
    "Nutrients used",
    "Nutrient product",
    "Nutrient amount",
]);

const APP_SHEET_BULK_V513_HEADERS = Object.freeze([
    ...APP_SHEET_BULK_V512_HEADERS.slice(0, 6),
    ...APP_SHEET_BULK_V513_PLANTS.map((plantId) => `${plantId} weight (g)`),
    ...APP_SHEET_BULK_V512_HEADERS.slice(6 + APP_SHEET_BULK_V512_PLANTS.length),
]);

const APP_SHEET_BULK_V514_HEADERS = Object.freeze([
    ...APP_SHEET_BULK_V513_HEADERS.slice(0, 6),
    ...APP_SHEET_BULK_V514_PLANTS.map((plantId) => `${plantId} weight (g)`),
    ...APP_SHEET_BULK_V513_HEADERS.slice(6 + APP_SHEET_BULK_V513_PLANTS.length),
]);
const APP_SHEET_BULK_V525_HEADERS = Object.freeze([
    ...APP_SHEET_BULK_V514_HEADERS,
    ...HISTORY_WATER_HEADERS,
]);

// Append new inventory weights; never shift the existing AppSheet columns.
const APP_SHEET_BULK_V526_HEADERS = Object.freeze([
    ...APP_SHEET_BULK_V525_HEADERS,
    // P31/P32 fields are reused only after the owner-authorized empty proof.
    "P31 weight (g)",
    "P32 weight (g)",
]);
const APP_SHEET_BULK_V528_HEADERS = Object.freeze([
    ...APP_SHEET_BULK_V526_HEADERS,
    // Retired P33/P34 compatibility fields remain in their original positions.
    "P33 weight (g)",
    "P34 weight (g)",
]);
const APP_SHEET_BULK_V529_HEADERS = Object.freeze([
    ...APP_SHEET_BULK_V528_HEADERS,
    "P35 weight (g)",
    "P36 weight (g)",
]);
const APP_SHEET_BULK_V531_HEADERS = Object.freeze([
    ...APP_SHEET_BULK_V529_HEADERS,
    "P37 weight (g)",
]);

const APP_SHEET_BULK_V534_HEADERS = Object.freeze([
    ...APP_SHEET_BULK_V531_HEADERS,
    "P38 weight (g)",
]);

const APP_SHEET_BULK_V536_HEADERS = Object.freeze([
    ...APP_SHEET_BULK_V534_HEADERS,
    ...APP_SHEET_BULK_CARE_HEADERS,
]);

const APP_SHEET_BULK_V538_HEADERS = Object.freeze([
    ...APP_SHEET_BULK_V536_HEADERS,
    "P39 weight (g)",
    "P40 weight (g)",
]);

const APP_SHEET_BULK_V545_HEADERS = Object.freeze([
    ...APP_SHEET_BULK_V538_HEADERS,
    "P41 weight (g)",
]);
const APP_SHEET_BULK_HEADERS = Object.freeze([
    ...APP_SHEET_BULK_V545_HEADERS,
    "Rotation to facing",
    "Rotation facing snapshot",
]);

const APP_SHEET_BULK_ACTION_INDEX = 3;
const APP_SHEET_BULK_SELECTED_PLANTS_INDEX = 4;
const APP_SHEET_BULK_WEIGHT_STATE_INDEX = 5;
const APP_SHEET_BULK_WEIGHT_START_INDEX = 6;
const APP_SHEET_BULK_NOTES_INDEX =
    APP_SHEET_BULK_WEIGHT_START_INDEX + APP_SHEET_BULK_V514_PLANTS.length;
const APP_SHEET_BULK_STATUS_INDEX = APP_SHEET_BULK_NOTES_INDEX + 3;
const APP_SHEET_BULK_ROTATION_INDEX = APP_SHEET_BULK_STATUS_INDEX + 5;
const APP_SHEET_BULK_CONDITION_INDEX = APP_SHEET_BULK_ROTATION_INDEX + 1;
const APP_SHEET_BULK_SOIL_MOISTURE_INDEX = APP_SHEET_BULK_ROTATION_INDEX + 2;
const APP_SHEET_BULK_PEST_ISSUE_INDEX = APP_SHEET_BULK_ROTATION_INDEX + 3;
const APP_SHEET_BULK_PEST_TREATMENT_INDEX = APP_SHEET_BULK_ROTATION_INDEX + 4;
const APP_SHEET_BULK_NUTRIENTS_USED_INDEX = APP_SHEET_BULK_ROTATION_INDEX + 5;
const APP_SHEET_BULK_NUTRIENT_PRODUCT_INDEX = APP_SHEET_BULK_ROTATION_INDEX + 6;
const APP_SHEET_BULK_NUTRIENT_AMOUNT_INDEX = APP_SHEET_BULK_ROTATION_INDEX + 7;
const APP_SHEET_BULK_WATERING_APPLICATION_INDEX =
    APP_SHEET_BULK_ROTATION_INDEX + 8;
const APP_SHEET_BULK_WATER_AMOUNT_INDEX = APP_SHEET_BULK_ROTATION_INDEX + 9;

const NUTRIENT_OPTIONS = Object.freeze(["Yes", "No"]);
const WATERING_APPLICATION_OPTIONS = Object.freeze([
    "Flood / soak-through",
    "Thorough",
    "Partial",
    "Spot",
]);
const NUTRIENT_PRODUCT_OPTIONS = Object.freeze([
    "MSU 13-3-15",
    "SuperThrive Foliage Pro",
]);
const SOIL_MOISTURE_OPTIONS = Object.freeze([
    "Dry",
    "Slightly moist",
    "Moist",
    "Wet",
    "Unknown",
]);
const MEASUREMENT_UNIT_OPTIONS = Object.freeze(["in", "cm"]);
const MEASUREMENT_QUALITY_OPTIONS = Object.freeze(["Measured", "Estimated"]);
const MEASUREMENT_METHOD_OPTIONS = Object.freeze([
    "Ruler",
    "Estimated from photo",
    "Estimated visually",
    "Other",
    "Unspecified",
]);
// Canonical History also stores provenance for non-dimension events.
const HISTORY_MEASUREMENT_METHOD_OPTIONS = Object.freeze([
    "Scale",
    "Ruler",
    "Estimated from photo",
    "Estimated visually",
    "Observed",
    "Other",
    "Unspecified",
    "Hygrometer",
    "Light app",
    "Lux meter",
    "Thermometer",
    "IR thermometer",
    "VPD meter",
    "Leaf temperature + air/RH",
]);

// Documented starting sizes. A later Repot entry supersedes these values.
/** @type {Readonly<Record<string, string>>} */
const INITIAL_POT_SIZE_BY_PLANT = Object.freeze({
    P01: "4 in",
    P02: "4 in",
    P03: "4 in",
    P04: "4 in",
    P05: "4 in",
    P06: "4 in",
    P07: "4 in",
    P08: "4 in",
    P09: "4 in",
    P10: "4 in",
    P11: "4 in",
    P12: "4 in",
    P13: "4 in",
    P14: "4 in",
    P15: "4 in",
    P16: "4 in",
    P17: "4 in",
    P18: "4 in",
    P19: "8 in wide",
    P20: "7 in diagonal",
    P21: "6 in",
    P22: "5 in",
    P23: "4 in",
    P24: "4 in",
    P25: "4 in",
    P26: "4 in",
    P27: "4 in",
    P28: "4 in",
    P30: "5 in",
});

const BASELINE_VIEW_HEADERS = Object.freeze([
    "Plant ID",
    "Plant",
    "Latest weight (g)",
    "Latest weight (lb)",
    "Last weighed",
    "Current pot size",
    "Current pot label",
    "Calibration status",
    "Trend readiness",
    "Trend review",
    "Remeasure status",
    "Next dry check",
    "Recent loss / day",
    "Trend anchor",
    "Last water",
    "Plant condition",
    "Last condition check",
    "Medium / substrate",
    "Data quality summary",
    "Pot setup",
    "Current-cycle points",
    "Current-setup weights",
    "Dry weight (g)",
    "Current-setup waterings",
    "Wet weight (g)",
    "Capacity (g)",
    "Last setup change",
    "Latest measure quality",
    "Latest dimensions",
    "Measurement unit",
    "Drying rate (g/day)",
    "Predicted dry date",
    "Forecast confidence",
    "Forecast sort date",
    "Recommended water date",
    "Watering guidance",
]);

const DASHBOARD_VIEW_HEADERS = Object.freeze([
    "Page",
    "Plant ID",
    "Plant / current label",
    "Last watered",
    "Days since water",
    "Latest weight (lb)",
    "Latest weight (g)",
    "Dry weight (g)",
    "Current weight difference (g)",
    "Predicted dry date",
    "Forecast",
    "Height (cm)",
    "Width (cm)",
    "Waterings",
    "Measurements",
    "Avg completed gap (days)",
    "Calibration",
    "Trend",
    "Trend review",
    "Remeasure",
    "Next dry check",
    "Data quality",
    "Model water-date estimate",
    "Model readiness notes",
    "Weight measurements",
    "Last weight change (g)",
    "Last interval loss (g/day)",
    "Average of last 3 weights (g)",
    "Average change across last 3 weights (g)",
    "Last 3 readings loss (g/day)",
    "Curve inspection",
    "Lowest weight in last 90 days (g)",
    "Latest minus 90-day minimum (g)",
]);

const WEIGHT_DIFFERENCE_NOTE =
    "Latest measured whole-pot weight minus the completed-cycle dry reference for the current pot setup. Positive = above the reference; negative = below it. Blank means a reading or dry reference is unavailable. This is not a soil-moisture measurement or an automatic watering instruction.";

const PLANT_HEADER_SECTIONS = Object.freeze([
    {
        column: 1,
        width: 3,
        title: "⚖ Current Weight",
        dark: "#174a68",
        light: "#edf5fb",
        label: "#dcecf7",
    },
    {
        column: 4,
        width: 3,
        title: "💧 Model Estimates",
        dark: "#725316",
        light: "#fff9eb",
        label: "#f6eacb",
    },
    {
        column: 7,
        width: 4,
        title: "🔎 Data Quality",
        dark: "#574372",
        light: "#f5f0fa",
        label: "#e9def4",
    },
]);

/** @param {string} latest @param {string} dry @returns {string} */
function currentWeightDifferenceFormula_(latest, dry) {
    return `=IF(AND(ISNUMBER(${latest}),${latest}>0,ISNUMBER(${dry}),${dry}>0),${latest}-${dry},"")`;
}

/** Style only the plant-page title, navigation, and six metric rows. */
/** @param {GardenSheet} sheet @returns {void} */
function formatPlantPageHeader_(sheet) {
    sheet.getRange(1, 1, 10, 10).setVerticalAlignment("middle").setWrap(true);
    sheet
        .getRange(1, 1, 1, 10)
        .setBackground("#173c2b")
        .setFontColor("#ffffff")
        .setFontSize(18)
        .setFontWeight("bold");
    sheet
        .getRange(2, 1, 1, 10)
        .setBackground("#e8f1ea")
        .setFontColor("#24533f")
        .setFontStyle("italic")
        .setFontSize(12);
    sheet
        .getRange(3, 1, 1, 10)
        .setBackground("#f6f7f3")
        .setFontColor("#24533f")
        .setFontWeight("bold");
    PLANT_HEADER_SECTIONS.forEach(
        ({ column, width, title, dark, light, label }) => {
            sheet
                .getRange(4, column, 1, width)
                .setValue(title)
                .setBackground(dark)
                .setFontColor("#ffffff")
                .setFontWeight("bold")
                .setFontSize(12);
            sheet
                .getRange(5, column, 6, width)
                .setBackground(light)
                .setFontColor(dark)
                .setFontSize(11);
            sheet
                .getRange(5, column, 6, 1)
                .setBackground(label)
                .setFontWeight("bold")
                .setFontSize(10);
        }
    );
    sheet.getRange(5, 2, 4, 2).setFontWeight("bold").setFontSize(13);
    sheet
        .getRange(8, 1, 1, 3)
        .setBackground("#d4e9f7")
        .setFontColor("#174a68")
        .setNote(WEIGHT_DIFFERENCE_NOTE);
    sheet.getRange(8, 2, 1, 2).setNumberFormat("+0.0;-0.0;0.0");
    sheet.setRowHeight(1, 44);
    sheet.setRowHeight(2, 30);
    sheet.setRowHeights(3, 2, 32);
    sheet.setRowHeights(5, 6, 44);
    sheet.autoResizeRows(5, 6);
}

/** @type {Readonly<Record<string, readonly [string, string]>>} */
const WORKBOOK_EVENT_COLORS = Object.freeze({
    Humidity: Object.freeze(/** @type {const} */ (["#dff5f2", "#24645e"])),
    Light: Object.freeze(/** @type {const} */ (["#fff0c7", "#684b00"])),
    Inspect: Object.freeze(/** @type {const} */ (["#dff2e4", "#24543a"])),
    Mist: Object.freeze(/** @type {const} */ (["#dff5f2", "#24645e"])),
    Move: Object.freeze(/** @type {const} */ (["#e9e5fc", "#514278"])),
    Temperature: Object.freeze(/** @type {const} */ (["#fce4d8", "#854329"])),
    Environment: Object.freeze(/** @type {const} */ (["#e3edd9", "#476036"])),
    Propagate: Object.freeze(/** @type {const} */ (["#d8f2dd", "#28613a"])),
    Support: Object.freeze(/** @type {const} */ (["#eee4d9", "#64503a"])),
    Water: Object.freeze(/** @type {const} */ (["#d9eefc", "#174a68"])),
    Weigh: Object.freeze(/** @type {const} */ (["#e9e1f8", "#47306b"])),
    Measure: Object.freeze(/** @type {const} */ (["#dff2e4", "#24543a"])),
    Check: Object.freeze(/** @type {const} */ (["#fff0c7", "#684b00"])),
    Rotation: Object.freeze(/** @type {const} */ (["#e3f1f1", "#285b5b"])),
    Clean: Object.freeze(/** @type {const} */ (["#f2f2f2", "#424242"])),
    Prune: Object.freeze(/** @type {const} */ (["#e8f0d9", "#3c5724"])),
    Repot: Object.freeze(/** @type {const} */ (["#f7e3cf", "#6e3d18"])),
    Flower: Object.freeze(/** @type {const} */ (["#f9dcea", "#722a4d"])),
    Photo: Object.freeze(/** @type {const} */ (["#e1e8f7", "#2d4775"])),
    Pest: Object.freeze(/** @type {const} */ (["#f8d4d4", "#7a1d1d"])),
    Other: Object.freeze(/** @type {const} */ (["#ece9df", "#4c5148"])),
});

function onOpen() {
    SpreadsheetApp.getUi()
        .createMenu("Garden logger")
        .addItem("Open mobile entry", "openMobileEntry")
        .addItem("Verify logger", "installGardenLogger")
        .addItem("Verify AppSheet intake", "installAppSheetIntake")
        .addItem("Refresh workbook views", "refreshGardenWorkbook")
        .addItem("Refresh P37 page", "refreshGardenWorkbookPage37")
        .addItem("Refresh P38 page", "refreshGardenWorkbookPage38")
        .addItem("Refresh P39 page", "refreshGardenWorkbookPage39")
        .addItem("Refresh P40 page", "refreshGardenWorkbookPage40")
        .addItem("Refresh P41 page", "refreshGardenWorkbookPage41")
        .addItem("Recalculate workbook", "recalculateGardenWorkbook")
        .addSeparator()
        .addItem("Open Quick log", "openQuickLog")
        .addItem("Open History", "openHistory")
        .addSeparator()
        .addItem(
            "Exclude selected History observations",
            "removeSelectedHistoryObservations"
        )
        .addToUi();
}

function openMobileEntry() {
    const html = HtmlService.createHtmlOutputFromFile("Index")
        .setWidth(430)
        .setHeight(680);
    SpreadsheetApp.getUi().showModalDialog(html, "Garden care logger");
}

function doGet() {
    return HtmlService.createHtmlOutputFromFile("Index")
        .setTitle("Garden care logger")
        .setFaviconUrl(GARDEN_LOGGER.faviconUrl)
        .addMetaTag(
            "viewport",
            "width=device-width, initial-scale=1, viewport-fit=cover"
        )
        .addMetaTag("mobile-web-app-capable", "yes")
        .addMetaTag("apple-mobile-web-app-capable", "yes");
}

// The owner-only web app shares these preferences across browsers. They never
// participate in observation history, retries, or the nutrient opt-in.
const NUTRIENT_PREFERENCES_PROPERTY = "gardenLoggerNutrientPreferencesV1";
const NUTRIENT_PREFERENCES_MAX_PRODUCTS = 20;
const NUTRIENT_PREFERENCES_MAX_BYTES = 8000;

/**
 * @template {string} K
 * @param {unknown} value
 * @param {K[]} keys
 * @returns {Record<K, unknown>}
 */
function nutrientPreferenceObject_(value, keys) {
    if (!value || typeof value !== "object" || Array.isArray(value))
        throw new Error("NUTRIENT_PREFERENCES_INVALID: Expected an object.");
    const record = /** @type {Record<string, unknown>} */ (value);
    /** @type {readonly string[]} */
    const allowedKeys = keys;
    if (
        Object.keys(record).some((key) => !allowedKeys.includes(key)) ||
        keys.some((key) => !Object.hasOwn(record, key))
    )
        throw new Error("NUTRIENT_PREFERENCES_INVALID: Unsupported fields.");
    return /** @type {Record<K, unknown>} */ (record);
}

/** @param {unknown} value @param {boolean} [allowEmpty] @returns {string} */
function nutrientPreferenceText_(value, allowEmpty = false) {
    if (
        typeof value !== "string" ||
        value.length > 120 ||
        (!allowEmpty && !value.trim())
    )
        throw new Error(
            "NUTRIENT_PREFERENCES_INVALID: Product and dose must contain at most 120 characters."
        );
    return value.trim();
}

/** @param {unknown} value @returns {string} */
function nutrientPreferenceProduct_(value) {
    const product = nutrientPreferenceText_(value);
    if (product === "prototype" || Object.hasOwn(Object.prototype, product))
        throw new Error("NUTRIENT_PREFERENCES_INVALID: Unsupported product.");
    return product;
}

/** @param {unknown} value @returns {GardenNutrientPreferences} */
function validateNutrientPreferences_(value) {
    const record = nutrientPreferenceObject_(value, ["product", "doses"]);
    if (
        !record.doses ||
        typeof record.doses !== "object" ||
        Array.isArray(record.doses)
    )
        throw new Error(
            "NUTRIENT_PREFERENCES_INVALID: Expected product doses."
        );
    const entries = Object.entries(record.doses);
    if (entries.length > NUTRIENT_PREFERENCES_MAX_PRODUCTS)
        throw new Error(
            "NUTRIENT_PREFERENCES_LIMIT: At most 20 products can be saved."
        );
    /** @type {Record<string, string>} */
    const doses = {};
    for (const [name, amount] of entries) {
        const product = nutrientPreferenceProduct_(name);
        if (product !== name)
            throw new Error(
                "NUTRIENT_PREFERENCES_INVALID: Product names cannot have surrounding spaces."
            );
        doses[product] = nutrientPreferenceText_(amount);
    }
    const product = nutrientPreferenceText_(record.product, true);
    if (product && !Object.hasOwn(doses, product))
        throw new Error(
            "NUTRIENT_PREFERENCES_INVALID: Selected product has no saved dose."
        );
    const preferences = { product, doses };
    if (
        gardenAnalyticsPayloadBytes_(JSON.stringify(preferences)) >
        NUTRIENT_PREFERENCES_MAX_BYTES
    )
        throw new Error(
            "NUTRIENT_PREFERENCES_LIMIT: Saved doses exceed the storage limit."
        );
    return preferences;
}

/** @returns {GardenNutrientPreferences} */
function readNutrientPreferences_() {
    const stored = PropertiesService.getScriptProperties().getProperty(
        NUTRIENT_PREFERENCES_PROPERTY
    );
    if (stored === null) return { product: "", doses: {} };
    try {
        return validateNutrientPreferences_(JSON.parse(stored));
    } catch {
        throw new Error(
            "NUTRIENT_PREFERENCES_STORAGE: Saved doses could not be read. Existing settings have been preserved."
        );
    }
}

/** @param {GardenNutrientPreferences} preferences */
function storeNutrientPreferences_(preferences) {
    const serialized = JSON.stringify(
        validateNutrientPreferences_(preferences)
    );
    const properties = PropertiesService.getScriptProperties();
    properties.setProperty(NUTRIENT_PREFERENCES_PROPERTY, serialized);
    if (properties.getProperty(NUTRIENT_PREFERENCES_PROPERTY) !== serialized)
        throw new Error(
            "NUTRIENT_PREFERENCES_STORAGE: Could not confirm the saved dose. Refresh before trying again."
        );
}

/** @template T @param {() => T} operation @returns {T} */
function withNutrientPreferenceLock_(operation) {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(GARDEN_LOGGER.lockTimeoutMs))
        throw new Error(
            "NUTRIENT_PREFERENCES_BUSY: Another save is running. Try again shortly."
        );
    try {
        return operation();
    } finally {
        lock.releaseLock();
    }
}

/**
 * Read shared doses, optionally importing browser-only doses for missing products.
 * Existing shared doses always win during migration, including concurrent imports.
 * @param {unknown} [legacy]
 * @returns {GardenNutrientPreferences}
 */
function syncWebNutrientPreferences(legacy = null) {
    if (legacy === null) return readNutrientPreferences_();
    const imported = validateNutrientPreferences_(legacy);
    return withNutrientPreferenceLock_(() => {
        const preferences = readNutrientPreferences_();
        let changed = false;
        for (const [product, amount] of Object.entries(imported.doses)) {
            if (Object.hasOwn(preferences.doses, product)) continue;
            preferences.doses[product] = amount;
            changed = true;
        }
        if (!preferences.product && imported.product) {
            preferences.product = imported.product;
            changed = true;
        }
        if (changed) storeNutrientPreferences_(preferences);
        return preferences;
    });
}

/**
 * Update only the chosen product. A stale browser must review a newer dose before
 * replacing it; replaying an already committed dose is harmless.
 * @param {unknown} payload
 * @returns {{saved: boolean, preferences: GardenNutrientPreferences}}
 */
function saveWebNutrientDose(payload) {
    const record = nutrientPreferenceObject_(payload, [
        "product",
        "amount",
        "expectedAmount",
    ]);
    const product = nutrientPreferenceProduct_(record.product);
    const amount = nutrientPreferenceText_(record.amount);
    const expectedAmount = nutrientPreferenceText_(record.expectedAmount, true);
    return withNutrientPreferenceLock_(() => {
        const preferences = readNutrientPreferences_();
        const current = Object.hasOwn(preferences.doses, product)
            ? preferences.doses[product]
            : "";
        if (current !== expectedAmount && current !== amount)
            return { saved: false, preferences };
        if (current !== amount || preferences.product !== product) {
            preferences.doses[product] = amount;
            preferences.product = product;
            storeNutrientPreferences_(preferences);
        }
        return { saved: true, preferences };
    });
}

function getWebAppBootstrap() {
    const diagnostics = gardenDiagnosticContext_("getWebAppBootstrap");
    return gardenDiagnosticPhase_(diagnostics, "run", () =>
        webAppBootstrap_(diagnostics)
    );
}

/** @param {GardenDiagnosticContext} diagnostics */
function webAppBootstrap_(diagnostics) {
    const refreshedAt = new Date();
    const spreadsheet = gardenDiagnosticPhase_(
        diagnostics,
        "spreadsheet.open",
        getGardenSpreadsheet_
    );
    const historyRows = gardenDiagnosticPhase_(
        diagnostics,
        "history.read",
        () => readHistorySnapshot_(spreadsheet)
    );
    const {
        trackerValues,
        trackerFormulas,
        currentPotSizeColumn,
        baselineValues,
    } = gardenDiagnosticPhase_(diagnostics, "roster.read", () => {
        const tracker = requireSheet_(
            spreadsheet,
            GARDEN_LOGGER.plantTrackerSheet
        );
        const baselines = requireSheet_(
            spreadsheet,
            GARDEN_LOGGER.baselinesSheet
        );
        const trackerRowCount = Math.max(0, tracker.getLastRow() - 1);
        const currentPotSizeColumn = optionalColumnForHeader_(
            tracker,
            GARDEN_LOGGER.currentPotSizeHeader
        );
        const trackerColumnCount = Math.max(
            GARDEN_LOGGER.currentLabelColumn,
            currentPotSizeColumn
        );
        const trackerRange = trackerRowCount
            ? tracker.getRange(2, 1, trackerRowCount, trackerColumnCount)
            : null;
        /** @type {GardenHistoryRow[]} */
        const trackerValues = trackerRange ? trackerRange.getValues() : [];
        const trackerFormulas = trackerRange ? trackerRange.getFormulas() : [];
        const baselineValues = baselinePotSetupData_(baselines).rows;
        return {
            trackerValues,
            trackerFormulas,
            currentPotSizeColumn,
            baselineValues,
        };
    });
    const timeZone = spreadsheet.getSpreadsheetTimeZone();
    const {
        potSizeByPlant,
        locations,
        wateringReads,
        rotationReads,
        actionContexts,
        activitySummaries,
        weightReads,
        environmentReads,
        forecasts,
    } = gardenDiagnosticPhase_(diagnostics, "models.compute", () => {
        const potSetupByPlant = new Map(
            baselineValues.map(([plantId, potSetup]) => [
                cleanText_(plantId),
                potSetup || 1,
            ])
        );
        const potSizeByPlant = latestPotSizesFromRows_(
            historyRows,
            potSetupByPlant
        );
        const locations = new Map(
            recordedLocationRows_(historyRows, refreshedAt, {
                corrections: historyCorrectionContext_,
                active: activeHistoryRow_,
                timestamp: webHistoryTimestamp_,
            })
                .slice(1)
                .map((row) => [cleanText_(row[1]), cleanText_(row[3])])
        );
        const wateringReads = webWateringReadModelsFromRows_(
            historyRows,
            refreshedAt,
            timeZone
        );
        const rotationReads = webRotationReadModelsFromRows_(
            historyRows,
            potSetupByPlant,
            refreshedAt
        );
        const actionContexts = webActionContextsFromRows_(
            historyRows,
            potSetupByPlant,
            refreshedAt
        );
        const activitySummaries = plantActivitySummariesFromRows_(
            historyRows,
            potSetupByPlant,
            trackerValues.map(([id]) => cleanText_(id))
        );
        const weightReads = webWeightReadModelsFromRows_(
            historyRows,
            potSetupByPlant,
            refreshedAt,
            timeZone
        );
        const environmentReads = webEnvironmentReadModelsFromRows_(
            historyRows,
            refreshedAt
        );
        const forecasts = dryDownModelsFromHistory_(
            historyRows,
            trackerValues.map(([id]) => [id]),
            timeZone
        );
        return {
            potSizeByPlant,
            locations,
            wateringReads,
            rotationReads,
            actionContexts,
            activitySummaries,
            weightReads,
            environmentReads,
            forecasts,
        };
    });
    return gardenDiagnosticPhase_(diagnostics, "response.assemble", () => {
        const plants = trackerValues
            .filter(([plantId]) => cleanText_(plantId))
            .map((row, index) => {
                const [
                    plantId,
                    commonName,
                    scientificName,
                    lastWatered,
                    daysSinceWater,
                ] = row;
                const label = row[GARDEN_LOGGER.currentLabelColumn - 1];
                const fieldGuideUrl = fieldGuideUrlForRow_(
                    trackerFormulas[index]
                );
                const imageUrls = WEB_PLANT_IMAGE_URLS[cleanText_(plantId)];
                const weightRead =
                    weightReads.byPlant.get(cleanText_(plantId)) ||
                    webPlantWeightReadModel_(
                        [],
                        1,
                        refreshedAt.getTime(),
                        null
                    );
                const dryOrLowestWeight = weightRead.weightSeries.previousDry;
                const wateringRead = wateringReads.get(cleanText_(plantId));
                return {
                    id: cleanText_(plantId),
                    name: cleanText_(commonName),
                    scientificName: cleanText_(scientificName),
                    label: cleanText_(label),
                    currentImageUrl: imageUrls?.currentImageUrl || "",
                    nurseryLabelImageUrl: imageUrls?.nurseryLabelImageUrl || "",
                    potSetup: weightRead.weightSeries.potSetup,
                    currentPotSize:
                        potSizeByPlant.get(cleanText_(plantId)) ||
                        cleanText_(row[currentPotSizeColumn - 1]) ||
                        (weightRead.weightSeries.potSetup === 1
                            ? INITIAL_POT_SIZE_BY_PLANT[cleanText_(plantId)]
                            : "") ||
                        "Not logged",
                    lastWatered: formatClientDate_(
                        lastWatered,
                        timeZone,
                        "MMM d, yyyy"
                    ),
                    daysSinceWater:
                        daysSinceWater === "" || daysSinceWater === null
                            ? ""
                            : Number(daysSinceWater),
                    lastWateredDayKey: wateringRead?.dayKey || "",
                    lastWateredNutrientsUsed: wateringRead?.nutrientsUsed || "",
                    lastWateredNutrientStreakCount:
                        wateringRead?.nutrientStreakCount || 0,
                    rotationFacing: rotationReads.get(cleanText_(plantId)),
                    actionContexts:
                        actionContexts.get(cleanText_(plantId)) || {},
                    latestWeight: weightRead.latestWeight,
                    latestWeightAt: weightRead.latestWeightAt,
                    ...environmentReads.get(cleanText_(plantId)),
                    weightSeries: weightRead.weightSeries,
                    dryOrLowestWeight: dryOrLowestWeight
                        ? dryOrLowestWeight.weight
                        : "",
                    dryOrLowestWeightBasis: dryOrLowestWeight
                        ? "Completed cycle"
                        : "",
                    dryOrLowestWeightDate: dryOrLowestWeight
                        ? formatClientDate_(
                              new Date(dryOrLowestWeight.observedAt),
                              timeZone,
                              "MMM d, yyyy"
                          )
                        : "",
                    dryForecastWindow:
                        forecasts.get(cleanText_(plantId))?.window || "",
                    dryForecastBasis:
                        forecasts.get(cleanText_(plantId))?.basis || "",
                    recommendedWaterDate:
                        forecasts.get(cleanText_(plantId))?.waterDate || "",
                    wateringGuidance:
                        forecasts.get(cleanText_(plantId))?.waterGuidance || "",
                    activitySummary: activitySummaries.get(cleanText_(plantId)),
                    currentLocation: locations.get(cleanText_(plantId)) || "",
                    fieldGuideUrl,
                    historyUrl: `${GARDEN_LOGGER.historyUrl}?id=${encodeURIComponent(cleanText_(plantId))}`,
                };
            })
            .filter((plant) => !ARCHIVED_PLANT_IDS.includes(plant.id));
        assertUniquePlantIds_(plants);
        const plantNames = new Map(
            plants.map((plant) => [plant.id, plant.name])
        );

        return {
            version: GARDEN_LOGGER.version,
            historyCapacity: historyCapacityStatus_(historyRows),
            workbookCalculation: workbookCalculationStatus_(spreadsheet),
            timeZone,
            serverTime: refreshedAt.toISOString(),
            wateringAgesAvailable: true,
            actionContextsAvailable: true,
            dayKey: weightReads.dayKey,
            dayStartHour: GARDEN_LOGGER.dayStartHour,
            weighedTodayPlantIds: weightReads.weighedTodayPlantIds.filter(
                (id) => plantNames.has(id)
            ),
            events: [...WEB_EVENT_OPTIONS],
            links: {
                spreadsheet: GARDEN_LOGGER.spreadsheetUrl,
                quickLog: GARDEN_LOGGER.quickLogUrl,
                fieldGuide: GARDEN_LOGGER.fieldGuideUrl,
                tracker: GARDEN_LOGGER.trackerUrl,
                layout: GARDEN_LOGGER.layoutUrl,
                calendar: GARDEN_LOGGER.calendarUrl,
                photos: GARDEN_LOGGER.photosUrl,
            },
            plants,
            recent: recentObservationsFromRows_(
                historyRows,
                timeZone,
                10,
                plantNames
            ),
        };
    });
}

/** @param {unknown} value @param {GardenOptionalNumber} weight @returns {string} */
function normalizeWeightState_(value, weight) {
    const weightState = cleanText_(value);
    if (weightState && !WEIGHT_STATE_OPTIONS.includes(weightState)) {
        throw new Error("Weight state must be Dry, Wet, or Routine.");
    }
    if (weight === "") return "";
    return "Routine";
}

/**
 * @param {readonly string[]} eventNames
 * @param {GardenOptionalNumber} weight
 * @param {GardenOptionalNumber} height
 * @param {GardenOptionalNumber} width
 * @returns {void}
 */
function validateMeasurementEvents_(eventNames, weight, height, width) {
    if (eventNames.includes("Weigh") && weight === "") {
        throw new Error("Enter a weight for the Weigh event.");
    }
    if (eventNames.includes("Measure") && height === "" && width === "") {
        throw new Error("Enter a height or width for the Measure event.");
    }
}

/** @param {readonly string[]} eventNames @param {unknown} condition @param {unknown} soilMoisture @returns {void} */
function validateCheckDetails_(eventNames, condition, soilMoisture) {
    if (eventNames.includes("Inspect") && !cleanText_(condition)) {
        throw new Error("Enter plant condition for the Inspect event.");
    }
    if (eventNames.includes("Check") && !cleanText_(soilMoisture)) {
        throw new Error(
            "Enter soil moisture for the Soil check event. Use Inspect for plant condition."
        );
    }
}

/** @param {unknown} value @param {readonly string[]} eventNames @param {string} measurementMethod @returns {string} */
function normalizeMeasurementQuality_(value, eventNames, measurementMethod) {
    if (!eventNames.includes("Measure")) return "";
    if (measurementMethod === "Ruler") return "Measured";
    if (
        measurementMethod === "Estimated from photo" ||
        measurementMethod === "Estimated visually"
    )
        return "Estimated";
    const normalized = cleanText_(value) || "Estimated";
    if (!MEASUREMENT_QUALITY_OPTIONS.includes(normalized)) {
        throw new Error("Measurement quality must be Measured or Estimated.");
    }
    return normalized;
}

/** @param {unknown} value @param {readonly string[]} eventNames @param {string} [fallback] @returns {string} */
function normalizeMeasurementUnit_(value, eventNames, fallback = "cm") {
    if (!eventNames.includes("Measure")) return "";
    const raw = cleanText_(value).toLowerCase() || fallback;
    /** @type {Readonly<Record<string, string>>} */
    const aliases = {
        in: "in",
        inch: "in",
        inches: "in",
        cm: "cm",
        centimeter: "cm",
        centimeters: "cm",
        centimetre: "cm",
        centimetres: "cm",
    };
    const normalized = aliases[raw];
    if (!normalized || !MEASUREMENT_UNIT_OPTIONS.includes(normalized)) {
        throw new Error("Measurement unit must be in or cm.");
    }
    return normalized;
}

/** @param {GardenOptionalNumber} value @param {string} unit @returns {GardenOptionalNumber} */
function measurementToCentimeters_(value, unit) {
    if (value === "") return "";
    if (unit !== "in") return value;
    return Math.round(Number(value) * 2.54 * 10000) / 10000;
}

/** @param {unknown} value @param {readonly string[]} eventNames @returns {string} */
function normalizeMeasurementMethod_(value, eventNames) {
    if (!eventNames.includes("Measure")) return "";
    const normalized = cleanText_(value) || "Unspecified";
    if (!MEASUREMENT_METHOD_OPTIONS.includes(normalized)) {
        throw new Error(
            `Measurement method must be one of: ${MEASUREMENT_METHOD_OPTIONS.join(", ")}.`
        );
    }
    return normalized;
}

/** @param {unknown} value @returns {value is GardenEntryPayload} */
function isGardenEntryPayload_(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {GardenEntryPayload} payload
 * @param {ReadonlyMap<string, GardenEntryPlant>} [plantRecords]
 * @returns {GardenPreparedWebObservation}
 */
function prepareWebObservation_(spreadsheet, payload, plantRecords) {
    const plantId = cleanText_(payload?.plantId);
    if (ARCHIVED_PLANT_IDS.includes(plantId)) {
        throw new Error(
            `Plant ${plantId} is retired. Refresh or sync and review the plant selection; the unsaved entry is retained.`
        );
    }
    if (
        ["P31", "P32"].includes(plantId) &&
        payload.inventoryRevision !== HOUSEPLANT_INVENTORY_REVISION
    ) {
        throw new Error(
            "This draft predates the P31/P32 plant reassignment. Refresh or sync and review the plant selection before creating a new entry; the unsaved draft is retained."
        );
    }
    /** @type {GardenEntryPlant | null | undefined} */
    const plant = plantRecords
        ? plantRecords.get(plantId)
        : plantRecordForId_(
              spreadsheet,
              plantId,
              Array.isArray(payload.events) && payload.events.includes("Repot")
          );
    if (!plant) throw new Error("Choose a valid plant.");

    const payloadEvents = payload.events;
    const requestedEvents = Array.isArray(payloadEvents)
        ? STORED_EVENT_OPTIONS.filter((eventName) =>
              payloadEvents.includes(eventName)
          )
        : [];
    const weight = optionalPositiveNumber_(payload.weight, "Weight");
    const heightInput = optionalPositiveNumber_(payload.height, "Height");
    const widthInput = optionalPositiveNumber_(payload.width, "Width");
    const condition = cleanText_(payload.condition);
    const soilMoisture = cleanText_(payload.soilMoisture);
    const medium = cleanText_(payload.medium);
    const notes = cleanText_(payload.notes);
    const weightState = normalizeWeightState_(payload.weightState, weight);
    // AppSheet retains hidden field values when an event selection changes.
    // Keep raw values for completed retry matching, but infer only selected care.
    const explicitCareEvents = ["AppSheet", "AppSheet bulk"].includes(
        cleanText_(payload.entrySource)
    );

    const eventNames = buildEventNamesFromList_(
        requestedEvents,
        weightState,
        weight,
        heightInput,
        widthInput,
        !explicitCareEvents || requestedEvents.includes("Inspect")
            ? condition
            : "",
        notes,
        !explicitCareEvents || requestedEvents.includes("Check")
            ? soilMoisture
            : ""
    );
    validateMeasurementEvents_(eventNames, weight, heightInput, widthInput);
    const measurementMethod = normalizeMeasurementMethod_(
        payload.measurementMethod,
        eventNames
    );
    const measurementQuality = normalizeMeasurementQuality_(
        payload.measurementQuality,
        eventNames,
        measurementMethod
    );
    // Old queued drafts were created by a centimeters-only form, so an absent
    // unit remains centimeters for backward-compatible retries. Logger 5.8
    // always sends an explicit unit and defaults new form entries to inches.
    const measurementUnit = normalizeMeasurementUnit_(
        payload.measurementUnit,
        eventNames,
        "cm"
    );
    const height = measurementToCentimeters_(heightInput, measurementUnit);
    const width = measurementToCentimeters_(widthInput, measurementUnit);
    const details = eventDetailsFromPayload_(payload, eventNames, plant);

    const requestId = normalizeRequestId_(payload.requestId, true);
    const observationDate = normalizeDate_(payload.observedAt);
    const potSetup = eventNames.includes("Repot")
        ? plant.potSetup + 1
        : plant.potSetup;
    return {
        plant,
        observation: {
            plantId,
            eventNames,
            observationDate,
            weightState,
            weight,
            height,
            width,
            condition,
            soilMoisture,
            medium,
            notes,
            potSetup,
            currentLabel: plant.label,
            requestId,
            details,
            entrySource: normalizeWebEntrySource_(payload.entrySource),
            measurementQuality,
            measurementMethod,
            measurementUnit,
        },
    };
}

/**
 * AppSheet automation entrypoint. AppSheet writes only to the flat intake
 * table; this bridge then archives the entry through the same canonical,
 * idempotent History writer used by the mobile logger.
 * @param {unknown} entryId
 */
function processAppSheetEntry(entryId) {
    const spreadsheet = getGardenSpreadsheet_();
    const entries = requireSheet_(
        spreadsheet,
        GARDEN_LOGGER.appSheetEntriesSheet
    );
    ensureAppSheetEntryColumns_(entries);
    assertHeaders_(entries, APP_SHEET_ENTRY_HEADERS, 1);

    const normalizedEntryId = cleanText_(entryId);
    if (!normalizedEntryId) throw new Error("AppSheet Entry ID is required.");

    const rowCount = Math.max(0, entries.getLastRow() - 1);
    if (!rowCount) {
        throw new Error(`AppSheet entry ${normalizedEntryId} was not found.`);
    }
    /** @type {GardenHistoryRow[]} */
    const rows = entries
        .getRange(2, 1, rowCount, APP_SHEET_ENTRY_HEADERS.length)
        .getValues();
    const matches = rows
        .map((row, index) => ({ row, rowNumber: index + 2 }))
        .filter(({ row }) => cleanText_(row[0]) === normalizedEntryId);
    const match = matches[0];
    if (!match || matches.length !== 1) {
        throw new Error(
            matches.length
                ? `AppSheet Entry ID ${normalizedEntryId} is duplicated.`
                : `AppSheet entry ${normalizedEntryId} was not found.`
        );
    }

    const { row, rowNumber } = match;
    const storedStatus = cleanText_(row[26]);
    const storedRequestId = cleanText_(row[28]);
    if (storedStatus === "Saved") {
        return {
            ok: true,
            duplicate: true,
            entryId: normalizedEntryId,
            requestId: storedRequestId,
            historyRows: Number(row[29]) || 0,
            message: cleanText_(row[27]) || "This AppSheet entry is saved.",
        };
    }

    const requestId = normalizeRequestId_(
        storedRequestId || `appsheet-${normalizedEntryId}`,
        true
    );
    const payload = appSheetPayloadFromRow_(row, requestId);
    try {
        const batch = saveWebObservationBatch([payload]);
        const result = batch.results[0];
        if (result?.ok) {
            writeAppSheetEntryReceipt_(entries, rowNumber, {
                status: "Saved",
                message: result.message,
                requestId,
                historyRows: result.historyRows,
                savedAt: new Date(),
            });
            SpreadsheetApp.flush();
            return {
                ...result,
                entryId: normalizedEntryId,
            };
        }

        const message =
            result?.message ||
            "This entry needs correction before it can be saved.";
        writeAppSheetEntryReceipt_(entries, rowNumber, {
            status: result?.retryable ? "Retry" : "Needs correction",
            message,
            requestId,
            historyRows: 0,
            savedAt: "",
        });
        SpreadsheetApp.flush();
        return {
            ...(result || { ok: false, retryable: false, message }),
            entryId: normalizedEntryId,
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        writeAppSheetEntryReceipt_(entries, rowNumber, {
            status: "Retry",
            message,
            requestId,
            historyRows: 0,
            savedAt: "",
        });
        SpreadsheetApp.flush();
        throw error;
    }
}

/**
 * Processes AppSheet intake rows from the same bound project as the mobile
 * logger. AppSheet supports only standalone Apps Script projects, so a
 * time-driven trigger keeps canonical History writes inside this project's
 * shared script lock instead of introducing a second, uncoordinated writer.
 */
function processQueuedAppSheetEntries() {
    const diagnostics = gardenDiagnosticContext_(
        "processQueuedAppSheetEntries"
    );
    return gardenDiagnosticPhase_(diagnostics, "run", () => {
        const spreadsheet = gardenDiagnosticPhase_(
            diagnostics,
            "open-workbook",
            getGardenSpreadsheet_
        );
        const entries = gardenDiagnosticPhase_(
            diagnostics,
            "single-intake",
            () => processQueuedAppSheetEntryRows_(spreadsheet)
        );
        return finishAppSheetQueueRun_(spreadsheet, entries, diagnostics);
    });
}

/** @param {GardenSpreadsheet} spreadsheet */
function processQueuedAppSheetEntryRows_(spreadsheet) {
    const startedAt = Date.now();
    const entries = requireSheet_(
        spreadsheet,
        GARDEN_LOGGER.appSheetEntriesSheet
    );
    ensureAppSheetEntryColumns_(entries);
    assertHeaders_(entries, APP_SHEET_ENTRY_HEADERS, 1);

    const rowCount = Math.max(0, entries.getLastRow() - 1);
    if (!rowCount) {
        return appSheetQueueSummary_(0, [], 0, startedAt);
    }

    /** @type {GardenHistoryRow[]} */
    const rows = entries
        .getRange(2, 1, rowCount, APP_SHEET_ENTRY_HEADERS.length)
        .getValues();
    /** @type {Map<string, number>} */
    const idCounts = new Map();
    rows.forEach((row) => {
        const entryId = cleanText_(row[0]);
        if (entryId) idCounts.set(entryId, (idCounts.get(entryId) || 0) + 1);
    });

    const queued = rows
        .map((row, index) => ({ row, rowNumber: index + 2 }))
        .filter(({ row }) =>
            APP_SHEET_QUEUE_STATUSES.includes(cleanText_(row[26]))
        );
    const selected = queued.slice(0, APP_SHEET_QUEUE_LIMIT);
    const deferredCount = Math.max(0, queued.length - selected.length);
    /** @type {(GardenEntryReceipt & {rowNumber: number})[]} */
    const receipts = [];
    /** @type {{entryId: string; payload: GardenEntryPayload; requestId: string; rowNumber: number}[]} */
    const pending = [];

    selected.forEach(({ row, rowNumber }) => {
        const entryId = cleanText_(row[0]);
        const storedRequestId = cleanText_(row[28]);
        try {
            if (!entryId) throw new Error("AppSheet Entry ID is required.");
            if (idCounts.get(entryId) !== 1) {
                throw new Error(`AppSheet Entry ID ${entryId} is duplicated.`);
            }
            const requestId = normalizeRequestId_(
                storedRequestId || `appsheet-${entryId}`,
                true
            );
            pending.push({
                entryId,
                payload: appSheetPayloadFromRow_(row, requestId),
                requestId,
                rowNumber,
            });
        } catch (error) {
            receipts.push({
                rowNumber,
                status: "Needs correction",
                message: error instanceof Error ? error.message : String(error),
                requestId: storedRequestId,
                historyRows: 0,
                savedAt: "",
            });
        }
    });

    if (pending.length) {
        try {
            const batch = saveWebObservationBatch(
                pending.map(({ payload }) => payload)
            );
            pending.forEach((item, index) => {
                const result = batch.results[index];
                const ok = Boolean(result?.ok);
                const retryable = Boolean(result?.retryable);
                const failureStatus = retryable ? "Retry" : "Needs correction";
                receipts.push({
                    rowNumber: item.rowNumber,
                    status: ok ? "Saved" : failureStatus,
                    message:
                        result?.message ||
                        "This entry needs correction before it can be saved.",
                    requestId: item.requestId,
                    historyRows: result?.ok
                        ? Number(result.historyRows) || 0
                        : 0,
                    savedAt: ok ? new Date() : "",
                });
            });
        } catch (error) {
            const message =
                error instanceof Error ? error.message : String(error);
            pending.forEach((item) => {
                receipts.push({
                    rowNumber: item.rowNumber,
                    status: "Retry",
                    message,
                    requestId: item.requestId,
                    historyRows: 0,
                    savedAt: "",
                });
            });
        }
    }

    if (receipts.length) {
        receipts.forEach((receipt) =>
            writeAppSheetEntryReceipt_(entries, receipt.rowNumber, receipt)
        );
        SpreadsheetApp.flush();
    }

    const summary = appSheetQueueSummary_(
        queued.length,
        receipts,
        deferredCount,
        startedAt
    );
    return summary;
}

/**
 * @param {number} queuedCount
 * @param {readonly GardenEntryReceipt[]} receipts
 * @param {number} deferredCount
 * @param {number} startedAt
 */
function appSheetQueueSummary_(
    queuedCount,
    receipts,
    deferredCount,
    startedAt
) {
    const savedCount = receipts.filter(
        ({ status }) => status === "Saved"
    ).length;
    const needsCorrectionCount = receipts.filter(
        ({ status }) => status === "Needs correction"
    ).length;
    const retryCount = receipts.filter(
        ({ status }) => status === "Retry"
    ).length;
    return {
        ok: needsCorrectionCount === 0 && retryCount === 0,
        queuedCount,
        processedCount: receipts.length,
        savedCount,
        needsCorrectionCount,
        retryCount,
        deferredCount,
        elapsedMs: Date.now() - startedAt,
    };
}

/** @param {string} operation @returns {GardenDiagnosticContext} */
function gardenDiagnosticContext_(operation) {
    let runId = "unavailable";
    try {
        runId = Utilities.getUuid();
    } catch {
        // Diagnostics must not prevent a read or save when UUID generation fails.
    }
    return { operation, runId, startedAt: Date.now() };
}

/**
 * Emit before native calls so a hard timeout leaves the active stage in logs.
 * Only fixed diagnostic labels and timing are logged; errors may contain private data.
 * @template T
 * @param {GardenDiagnosticContext} diagnostics
 * @param {string} stage
 * @param {() => T} action
 * @returns {T}
 */
function gardenDiagnosticPhase_(diagnostics, stage, action) {
    const startedAt = Date.now();
    /** @param {"started" | "completed" | "failed"} status */
    const log = (status) => {
        try {
            const now = Date.now();
            const message = JSON.stringify({
                loggerVersion: GARDEN_LOGGER.version,
                operation: diagnostics.operation,
                runId: diagnostics.runId,
                stage,
                status,
                elapsedMs: now - diagnostics.startedAt,
                stageElapsedMs: now - startedAt,
            });
            if (status === "failed") console.error(message);
            else console.info(message);
        } catch {
            // Diagnostic output must not change writes, receipts, or original errors.
        }
    };
    log("started");
    try {
        const result = action();
        log("completed");
        return result;
    } catch (error) {
        log("failed");
        throw error;
    }
}

/** @param {GardenSpreadsheet} spreadsheet @param {GardenEntryQueueSummary} entrySummary @param {GardenDiagnosticContext} [diagnostics] */
function finishAppSheetQueueRun_(
    spreadsheet,
    entrySummary,
    diagnostics = gardenDiagnosticContext_("processQueuedAppSheetEntries")
) {
    const bulkSummary = gardenDiagnosticPhase_(diagnostics, "bulk-intake", () =>
        processQueuedAppSheetBulkEntries_(spreadsheet)
    );
    // All intake writers have released their canonical script lock. Analytics
    // failures never turn a saved observation or receipt into a failed save.
    // Refresh on each ten-minute tick. Reusing a recent manual calculation can
    // otherwise leave the next tick beyond the consumers' fifteen-minute limit.
    const analytics = refreshGardenAnalyticsSafely_(spreadsheet, diagnostics);
    const summary = {
        ...entrySummary,
        ok: entrySummary.ok && bulkSummary.ok,
        bulk: bulkSummary,
        analytics,
        elapsedMs: Date.now() - diagnostics.startedAt,
    };
    console.info(
        JSON.stringify({
            loggerVersion: GARDEN_LOGGER.version,
            operation: "processQueuedAppSheetEntries",
            runId: diagnostics.runId,
            stage: "summary",
            status: "completed",
            queuedCount: summary.queuedCount,
            processedCount: summary.processedCount,
            savedCount: summary.savedCount,
            needsCorrectionCount: summary.needsCorrectionCount,
            retryCount: summary.retryCount,
            deferredCount: summary.deferredCount,
            bulkQueuedCount: bulkSummary.queuedCount,
            bulkProcessedCount: bulkSummary.processedCount,
            bulkSavedRoundCount: bulkSummary.savedRoundCount,
            bulkRequestedCount: bulkSummary.requestedCount,
            bulkSavedRequestCount: bulkSummary.savedRequestCount,
            bulkNeedsCorrectionCount: bulkSummary.needsCorrectionCount,
            bulkRetryCount: bulkSummary.retryCount,
            bulkDeferredCount: bulkSummary.deferredCount,
            analyticsStatus: analytics.status,
            analyticsSkipped: analytics.skipped === true,
            historyRows: analytics.historyRows,
            payloadBytes: analytics.payloadBytes,
            elapsedMs: summary.elapsedMs,
        })
    );
    return summary;
}

/**
 * Expands each queued AppSheet bulk-care row into stable per-plant requests.
 * A whole Water, Weigh, or Water + weigh round is kept together, so a normal
 * collection round reaches the canonical writer in one saveWebObservationBatch()
 * call.
 * @param {GardenSpreadsheet} spreadsheet
 */
function processQueuedAppSheetBulkEntries_(spreadsheet) {
    const startedAt = Date.now();
    const bulkSheet = spreadsheet.getSheetByName(
        GARDEN_LOGGER.appSheetBulkSheet
    );
    if (!bulkSheet) {
        return appSheetBulkQueueSummary_(false, 0, [], 0, startedAt);
    }
    // Earlier AppSheet schemas, including 74 columns, remain usable until an explicit upgrade.
    migrateLegacyAppSheetBulkSheet_(bulkSheet, false);
    const bulkHeaders = [
        APP_SHEET_BULK_HEADERS,
        APP_SHEET_BULK_V545_HEADERS,
        APP_SHEET_BULK_V538_HEADERS,
        APP_SHEET_BULK_V536_HEADERS,
        APP_SHEET_BULK_V534_HEADERS,
        APP_SHEET_BULK_V531_HEADERS,
        APP_SHEET_BULK_V529_HEADERS,
        APP_SHEET_BULK_V528_HEADERS,
        APP_SHEET_BULK_V526_HEADERS,
        APP_SHEET_BULK_V525_HEADERS,
    ].find((headers) => bulkSheet.getLastColumn() === headers.length);
    if (!bulkHeaders) {
        throw new Error(
            "Unexpected App bulk columns; review the schema before processing queued rounds."
        );
    }
    assertHeaders_(bulkSheet, bulkHeaders, 1);

    const rowCount = Math.max(0, bulkSheet.getLastRow() - 1);
    if (!rowCount) {
        return appSheetBulkQueueSummary_(true, 0, [], 0, startedAt);
    }

    /** @type {GardenHistoryRow[]} */
    const rows = bulkSheet
        .getRange(2, 1, rowCount, bulkHeaders.length)
        .getValues();
    /** @type {Map<string, number>} */
    const idCounts = new Map();
    rows.forEach((row) => {
        const roundId = cleanText_(row[0]);
        if (roundId) {
            idCounts.set(roundId, (idCounts.get(roundId) || 0) + 1);
        }
    });

    const queued = rows
        .map((row, index) => ({ row, rowNumber: index + 2 }))
        .filter(({ row }) =>
            APP_SHEET_QUEUE_STATUSES.includes(
                cleanText_(row[APP_SHEET_BULK_STATUS_INDEX])
            )
        );
    /** @type {(GardenBulkReceipt & {rowNumber: number})[]} */
    const receipts = [];
    /** @type {{roundId: string; rowNumber: number; requests: ReturnType<typeof appSheetBulkPayloadsFromRow_>}[]} */
    const pendingRounds = [];
    let selectedRequestCount = 0;
    let deferredCount = 0;

    queued.forEach(({ row, rowNumber }) => {
        const roundId = cleanText_(row[0]);
        let capturingRotationSnapshot = false;
        try {
            if (!roundId) throw new Error("AppSheet Round ID is required.");
            if (idCounts.get(roundId) !== 1) {
                throw new Error(`AppSheet Round ID ${roundId} is duplicated.`);
            }
            if (appSheetBulkRotationHasPredecessor_(queued, row, rowNumber)) {
                // Freeze only after earlier turns reach canonical History.
                // A failed or deferred predecessor must never become a speculative origin.
                deferredCount += 1;
                return;
            }
            capturingRotationSnapshot = appSheetBulkRotationNeedsCapture_(
                row,
                roundId
            );
            const rotationRow = freezeAppSheetBulkRotation_(
                spreadsheet,
                bulkSheet,
                rowNumber,
                row,
                roundId
            );
            capturingRotationSnapshot = false;
            const requests = appSheetBulkPayloadsFromRow_(rotationRow, roundId);
            if (!requests.length) {
                throw new Error(
                    "Select at least one watered plant or enter at least one weight before sending this round."
                );
            }
            if (
                selectedRequestCount > 0 &&
                selectedRequestCount + requests.length > APP_SHEET_QUEUE_LIMIT
            ) {
                deferredCount += 1;
                return;
            }
            selectedRequestCount += requests.length;
            pendingRounds.push({ roundId, rowNumber, requests });
        } catch (error) {
            const invalidSnapshot =
                error instanceof Error &&
                "retryable" in error &&
                error.retryable === false;
            receipts.push({
                rowNumber,
                status:
                    capturingRotationSnapshot && !invalidSnapshot
                        ? "Retry"
                        : "Needs correction",
                message: error instanceof Error ? error.message : String(error),
                requestCount: 0,
                savedCount: 0,
                savedAt: "",
            });
        }
    });

    const pendingRequests = pendingRounds.flatMap(({ requests }) => requests);
    if (pendingRequests.length) {
        try {
            const batch = saveWebObservationBatch(
                pendingRequests.map(({ payload }) => payload)
            );
            let resultIndex = 0;
            pendingRounds.forEach((round) => {
                const results = round.requests.map((request) => ({
                    plantId: request.plantId,
                    result: batch.results[resultIndex++],
                }));
                const savedCount = results.filter(
                    ({ result }) => result?.ok
                ).length;
                const failures = results.filter(({ result }) => !result?.ok);
                const hasDeterministicFailure = failures.some(
                    ({ result }) => result && !result.retryable
                );
                const failureStatus = hasDeterministicFailure
                    ? "Needs correction"
                    : "Retry";
                const status = failures.length ? failureStatus : "Saved";
                receipts.push({
                    rowNumber: round.rowNumber,
                    status,
                    message: appSheetBulkResultMessage_(
                        round.requests.length,
                        savedCount,
                        failures
                    ),
                    requestCount: round.requests.length,
                    savedCount,
                    savedAt: status === "Saved" ? new Date() : "",
                });
            });
        } catch (error) {
            const message =
                error instanceof Error ? error.message : String(error);
            pendingRounds.forEach((round) => {
                receipts.push({
                    rowNumber: round.rowNumber,
                    status: "Retry",
                    message,
                    requestCount: round.requests.length,
                    savedCount: 0,
                    savedAt: "",
                });
            });
        }
    }

    if (receipts.length) {
        receipts.forEach((receipt) =>
            writeAppSheetBulkReceipt_(bulkSheet, receipt.rowNumber, receipt)
        );
        SpreadsheetApp.flush();
    }

    const summary = appSheetBulkQueueSummary_(
        true,
        queued.length,
        receipts,
        deferredCount,
        startedAt
    );
    console.info(
        JSON.stringify({
            loggerVersion: GARDEN_LOGGER.version,
            operation: "processQueuedAppSheetBulkEntries",
            queuedCount: summary.queuedCount,
            processedCount: summary.processedCount,
            savedRoundCount: summary.savedRoundCount,
            requestedCount: summary.requestedCount,
            savedRequestCount: summary.savedRequestCount,
            needsCorrectionCount: summary.needsCorrectionCount,
            retryCount: summary.retryCount,
            deferredCount: summary.deferredCount,
            elapsedMs: summary.elapsedMs,
        })
    );
    return summary;
}

/**
 * @param {{row: GardenHistoryRow; rowNumber: number}[]} queued
 * @param {GardenHistoryRow} row
 * @param {number} rowNumber
 * @returns {boolean}
 */
function appSheetBulkRotationHasPredecessor_(queued, row, rowNumber) {
    if (
        cleanText_(row[APP_SHEET_BULK_ACTION_INDEX]) !== "Rotation" ||
        !cleanText_(row[77]) ||
        cleanText_(row[78])
    )
        return false;
    const selected = appSheetBulkSelectedPlants_(
        row[APP_SHEET_BULK_SELECTED_PLANTS_INDEX]
    );
    const observedAt = webHistoryTimestamp_(row[2] || row[1]);
    return queued.some((candidate) => {
        if (
            candidate.rowNumber === rowNumber ||
            cleanText_(candidate.row[APP_SHEET_BULK_ACTION_INDEX]) !==
                "Rotation"
        )
            return false;
        const candidateTime = webHistoryTimestamp_(
            candidate.row[2] || candidate.row[1]
        );
        if (
            candidateTime > observedAt ||
            (candidateTime === observedAt && candidate.rowNumber > rowNumber)
        )
            return false;
        return cleanText_(candidate.row[APP_SHEET_BULK_SELECTED_PLANTS_INDEX])
            .split(/[,;]/)
            .map(cleanText_)
            .some((id) => selected.has(id));
    });
}

/** @param {GardenHistoryRow} row @param {string} roundId @returns {boolean} */
function appSheetBulkRotationNeedsCapture_(row, roundId) {
    if (cleanText_(row[APP_SHEET_BULK_ACTION_INDEX]) !== "Rotation")
        return false;
    if (cleanText_(row[78])) {
        appSheetBulkRotationSnapshot_(row, roundId);
        return false;
    }
    const target = cleanText_(row[77]);
    if (!target) return false;
    rotationFacing_(target, true);
    return true;
}

/** @param {GardenHistoryRow} row @param {string} roundId */
function appSheetBulkPayloadsFromRow_(row, roundId) {
    const selection = row[APP_SHEET_BULK_SELECTED_PLANTS_INDEX];
    const selectedIds = Array.isArray(selection)
        ? selection.map(cleanText_)
        : cleanText_(selection).split(/[,;]/).map(cleanText_);
    if (selectedIds.some((id) => ARCHIVED_PLANT_IDS.includes(id))) {
        throw new Error(
            "P33 and P34 are retired IDs. Refresh or sync and review the plant selection. Remove them from the selected plants before retrying."
        );
    }
    const archivedWeights = ARCHIVED_PLANT_IDS.filter((plantId) =>
        cleanText_(row[APP_SHEET_BULK_HEADERS.indexOf(`${plantId} weight (g)`)])
    );
    if (archivedWeights.length) {
        throw new Error(
            `Archived plant weight fields must be blank: ${archivedWeights.join(", ")}. Remove these canceled-order entries before retrying.`
        );
    }
    const observedAt = row[2] || row[1] || "";
    const action = normalizeAppSheetBulkAction_(
        row[APP_SHEET_BULK_ACTION_INDEX]
    );
    const includesWater = action === "Water" || action === "Water + weigh";
    const includesWeigh = action === "Weigh" || action === "Water + weigh";
    const validatedSelection = appSheetBulkSelectedPlants_(selection);
    const rotationTarget = action === "Rotation" ? cleanText_(row[77]) : "";
    const rotationSnapshot = action === "Rotation" ? cleanText_(row[78]) : "";
    const rotations =
        rotationTarget || rotationSnapshot
            ? appSheetBulkRotationSnapshot_(row, roundId).rotationByPlant
            : null;
    /** @type {Set<string>} */
    const selectedPlants =
        includesWeigh && !includesWater ? new Set() : validatedSelection;
    // Weight state is inferred from completed watering cycles after the row is
    // archived. Ignore the legacy staging value so AppSheet and offline drafts
    // cannot stamp a classification that will become stale.
    const weightState = includesWeigh ? "Routine" : "";
    const notes = cleanText_(row[APP_SHEET_BULK_NOTES_INDEX]);
    const sharedDetails = {
        mistTargets: row[62],
        mistAmountMl: row[63],
        mistDetails: row[64],
        moveFrom: row[65],
        moveTo: row[66],
        environmentAspect: row[67],
        environmentFrom: row[68],
        environmentTo: row[69],
        propagationMethod: row[70],
        propagationDetails: row[71],
        supportAction: row[72],
        supportDetails: row[73],
        rotationDegrees: row[APP_SHEET_BULK_ROTATION_INDEX],
        condition: cleanText_(row[APP_SHEET_BULK_CONDITION_INDEX]),
        soilMoisture: cleanText_(row[APP_SHEET_BULK_SOIL_MOISTURE_INDEX]),
        pestIssue: cleanText_(row[APP_SHEET_BULK_PEST_ISSUE_INDEX]),
        pestTreatment: cleanText_(row[APP_SHEET_BULK_PEST_TREATMENT_INDEX]),
        nutrientsUsed: cleanText_(row[APP_SHEET_BULK_NUTRIENTS_USED_INDEX]),
        nutrientProduct: cleanText_(row[APP_SHEET_BULK_NUTRIENT_PRODUCT_INDEX]),
        nutrientAmount: cleanText_(row[APP_SHEET_BULK_NUTRIENT_AMOUNT_INDEX]),
        wateringApplication: cleanText_(
            row[APP_SHEET_BULK_WATERING_APPLICATION_INDEX]
        ),
        waterAmount: row[APP_SHEET_BULK_WATER_AMOUNT_INDEX],
    };

    /** @type {Map<string, GardenCell>} */
    const weights = new Map();
    APP_SHEET_BULK_PLANTS.forEach((plantId) => {
        if (!includesWeigh) return;
        const weight =
            row[APP_SHEET_BULK_HEADERS.indexOf(`${plantId} weight (g)`)];
        if (
            (typeof weight === "number" && Number.isFinite(weight)) ||
            cleanText_(weight)
        ) {
            weights.set(plantId, weight);
        }
    });
    if (includesWater && !selectedPlants.size) {
        throw new Error("Select at least one watered plant for this round.");
    }
    if (!includesWater && !includesWeigh && !selectedPlants.size) {
        throw new Error("Select at least one plant for this round.");
    }
    if (includesWeigh && !weights.size) {
        throw new Error("Enter at least one plant weight for this round.");
    }

    return APP_SHEET_BULK_PLANTS.flatMap((plantId) => {
        const events = [];
        if (includesWater && selectedPlants.has(plantId)) events.push("Water");
        const hasWeight = weights.has(plantId);
        const weight = hasWeight ? weights.get(plantId) : "";
        if (hasWeight) events.push("Weigh");
        if (!includesWater && !includesWeigh && selectedPlants.has(plantId)) {
            events.push(action);
        }
        if (!events.length) return [];
        if (["P31", "P32"].includes(plantId) && !roundId.startsWith("id528-")) {
            throw new Error(
                "This round predates the P31/P32 reassignment. Sync AppSheet and review the plant selection before creating a new round; the unsaved round is retained."
            );
        }
        const requestId = normalizeRequestId_(
            `appsheet-bulk-${roundId}-${plantId}`,
            true
        );
        return [
            {
                plantId,
                payload: {
                    requestId,
                    inventoryRevision: roundId.startsWith("id528-")
                        ? HOUSEPLANT_INVENTORY_REVISION
                        : "",
                    observedAt,
                    plantId,
                    events,
                    weightState: hasWeight ? weightState : "",
                    weight,
                    notes,
                    ...sharedDetails,
                    ...rotations?.[plantId],
                    entrySource: "AppSheet bulk",
                },
            },
        ];
    });
}

/** @param {string} left @param {string} right @returns {number} */
function compareRotationPlantIds_(left, right) {
    if (left === right) return 0;
    return left < right ? -1 : 1;
}

/**
 * Validate the immutable origin snapshot before expanding any per-plant retry.
 * The target, observation date, selection and round ID cannot drift underneath it.
 * @param {GardenHistoryRow} row
 * @param {string} roundId
 * @returns {GardenBulkRotationSnapshot}
 */
function appSheetBulkRotationSnapshot_(row, roundId) {
    const text = cleanText_(row[78]);
    if (!text || text.length > 20000)
        throw new Error(
            "The bulk rotation needs a confirmed per-plant facing snapshot before saving."
        );
    let value;
    try {
        value = JSON.parse(text);
    } catch {
        throw new Error(
            "The bulk rotation facing snapshot is unreadable; keep the round for review."
        );
    }
    const plantIds = [
        ...appSheetBulkSelectedPlants_(
            row[APP_SHEET_BULK_SELECTED_PLANTS_INDEX]
        ),
    ].sort(compareRotationPlantIds_);
    const date = row[2] || row[1];
    const observedAt = webHistoryTimestamp_(date);
    const toFacing = rotationFacing_(row[77], true);
    if (
        !value ||
        typeof value !== "object" ||
        Array.isArray(value) ||
        value.version !== 1 ||
        value.roundId !== roundId ||
        !observedAt ||
        value.observedAt !== new Date(observedAt).toISOString() ||
        value.toFacing !== toFacing ||
        JSON.stringify(value.plantIds) !== JSON.stringify(plantIds)
    )
        throw new Error(
            "This bulk rotation no longer matches its frozen facing snapshot. Keep the original round for retries; create a new round for changed observations."
        );
    const rotations = rotationByPlantDetails_(value.rotationByPlant, plantIds);
    if (
        [...rotations.values()].some(
            (rotation) => rotation.rotationToFacing !== toFacing
        )
    )
        throw new Error(
            "The frozen per-plant rotations do not match the round's target facing."
        );
    return {
        version: 1,
        roundId,
        observedAt: value.observedAt,
        plantIds,
        toFacing,
        rotationByPlant: Object.fromEntries(rotations),
    };
}

/**
 * Freeze AppSheet's per-plant origins under the writer lock, flush and read back
 * the snapshot before any History write. Later partial retries reuse these exact
 * endpoints even after other observations or corrections change current facing.
 * @param {GardenSpreadsheet} spreadsheet
 * @param {GardenSheet} sheet
 * @param {number} rowNumber
 * @param {GardenHistoryRow} row
 * @param {string} roundId
 * @returns {GardenHistoryRow}
 */
function freezeAppSheetBulkRotation_(
    spreadsheet,
    sheet,
    rowNumber,
    row,
    roundId
) {
    if (
        normalizeAppSheetBulkAction_(row[APP_SHEET_BULK_ACTION_INDEX]) !==
            "Rotation" ||
        (!cleanText_(row[77]) && !cleanText_(row[78]))
    )
        return row;
    if (cleanText_(row[78])) {
        appSheetBulkRotationSnapshot_(row, roundId);
        return row;
    }
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(GARDEN_LOGGER.lockTimeoutMs))
        throw new Error(
            "Another reading is finishing. The bulk rotation facing snapshot has not been changed; retry this round."
        );
    try {
        const current = sheet
            .getRange(rowNumber, 1, 1, APP_SHEET_BULK_HEADERS.length)
            .getValues()[0];
        if (
            !current ||
            current[0] !== row[0] ||
            current
                .slice(0, 78)
                .some(
                    (cell, index) =>
                        comparableHistoryValue_(cell) !==
                        comparableHistoryValue_(row[index])
                )
        )
            throw Object.assign(
                new Error(
                    "The AppSheet rotation round changed while its origins were being captured. Sync and review the retained round."
                ),
                { retryable: false }
            );
        if (cleanText_(current[78])) {
            try {
                appSheetBulkRotationSnapshot_(current, roundId);
            } catch (error) {
                throw Object.assign(
                    new Error(
                        error instanceof Error ? error.message : String(error)
                    ),
                    { retryable: false }
                );
            }
            return current;
        }
        const plantIds = [
            ...appSheetBulkSelectedPlants_(
                current[APP_SHEET_BULK_SELECTED_PLANTS_INDEX]
            ),
        ].sort(compareRotationPlantIds_);
        const timestamp = webHistoryTimestamp_(current[2] || current[1]);
        if (!timestamp)
            throw Object.assign(
                new Error(
                    "Record the bulk rotation date and time before freezing its facings."
                ),
                { retryable: false }
            );
        const target = rotationFacing_(current[77], true);
        const plants = plantRecordsById_(spreadsheet, false);
        const setups = new Map(
            plantIds.map((id) => {
                const plant = plants.get(id);
                if (!plant)
                    throw Object.assign(
                        new Error(`Plant ID ${id} is not valid.`),
                        { retryable: false }
                    );
                return [id, plant.potSetup];
            })
        );
        const facings = webRotationReadModelsFromRows_(
            readHistorySnapshot_(spreadsheet),
            setups,
            new Date(Math.min(timestamp, Date.now()))
        );
        /** @type {Record<string, GardenObservationDetails>} */
        const rotationByPlant = {};
        for (const id of plantIds) {
            /** @type {GardenObservationDetails} */
            const details = {};
            addRotationDetails_(
                details,
                {
                    rotationFromFacing: facings.get(id)?.facing || "",
                    rotationToFacing: target,
                },
                ["Rotation"]
            );
            rotationByPlant[id] = details;
        }
        const serialized = JSON.stringify({
            version: 1,
            roundId,
            observedAt: new Date(timestamp).toISOString(),
            plantIds,
            toFacing: target,
            rotationByPlant,
        });
        const destination = sheet.getRange(rowNumber, 79, 1, 1);
        destination.setValue(serialized);
        SpreadsheetApp.flush();
        if (destination.getValue() !== serialized)
            throw new Error(
                "The bulk rotation facing snapshot could not be confirmed. No rotation has been sent; retry the retained round."
            );
        current[78] = serialized;
        return current;
    } finally {
        lock.releaseLock();
    }
}

/** @param {unknown} value @returns {string} */
function normalizeAppSheetBulkAction_(value) {
    const action = cleanText_(value) || "Weigh";
    if (
        action !== "Support" &&
        !APP_SHEET_BULK_ACTION_OPTIONS.includes(action)
    ) {
        throw new Error(
            `Round action must be one of: ${APP_SHEET_BULK_ACTION_OPTIONS.join(", ")}.`
        );
    }
    return action;
}

/** @param {unknown} value @returns {Set<string>} */
function appSheetBulkSelectedPlants_(value) {
    return appSheetBulkWateredPlants_(value);
}

// Retain the original parser name for older tests, open Apps Script tabs, and callers.
/** @param {unknown} value @returns {Set<string>} */
function appSheetBulkWateredPlants_(value) {
    const values = Array.isArray(value)
        ? value
        : cleanText_(value).split(/[,;]/).map(cleanText_).filter(Boolean);
    const selected = new Set(values.map((plantId) => cleanText_(plantId)));
    const invalid = [...selected].filter(
        (plantId) => !APP_SHEET_BULK_PLANTS.includes(plantId)
    );
    if (invalid.length) {
        throw new Error(
            `Unknown selected plant ID: ${invalid.join(", ")}. P33 and P34 are retired IDs. Refresh or sync and review the plant selection.`
        );
    }
    return selected;
}

/**
 * @param {number} requestCount
 * @param {number} savedCount
 * @param {readonly {plantId: string; result: GardenWebObservationResult | undefined}[]} failures
 * @returns {string}
 */
function appSheetBulkResultMessage_(requestCount, savedCount, failures) {
    if (!failures.length) {
        return `${savedCount} plant update${savedCount === 1 ? "" : "s"} saved.`;
    }
    const details = failures
        .map(({ plantId, result }) => {
            const message =
                result?.message ||
                "The server returned no result for this plant.";
            return `${plantId}: ${message}`;
        })
        .join(" ");
    return `${savedCount} of ${requestCount} saved. ${details}`;
}

/** @param {GardenSheet} sheet @param {number} rowNumber @param {GardenBulkReceipt} receipt @returns {void} */
function writeAppSheetBulkReceipt_(sheet, rowNumber, receipt) {
    sheet
        .getRange(rowNumber, APP_SHEET_BULK_STATUS_INDEX + 1, 1, 5)
        .setValues([
            [
                receipt.status,
                safeSheetText_(receipt.message),
                receipt.requestCount,
                receipt.savedCount,
                receipt.savedAt,
            ],
        ]);
    sheet
        .getRange(rowNumber, APP_SHEET_BULK_STATUS_INDEX + 5)
        .setNumberFormat("M/d/yyyy h:mm:ss am/pm");
}

/**
 * @param {boolean} installed
 * @param {number} queuedCount
 * @param {readonly GardenBulkReceipt[]} receipts
 * @param {number} deferredCount
 * @param {number} startedAt
 */
function appSheetBulkQueueSummary_(
    installed,
    queuedCount,
    receipts,
    deferredCount,
    startedAt
) {
    const savedRoundCount = receipts.filter(
        ({ status }) => status === "Saved"
    ).length;
    const needsCorrectionCount = receipts.filter(
        ({ status }) => status === "Needs correction"
    ).length;
    const retryCount = receipts.filter(
        ({ status }) => status === "Retry"
    ).length;
    return {
        ok: needsCorrectionCount === 0 && retryCount === 0,
        installed,
        queuedCount,
        processedCount: receipts.length,
        savedRoundCount,
        requestedCount: receipts.reduce(
            (sum, receipt) => sum + (Number(receipt.requestCount) || 0),
            0
        ),
        savedRequestCount: receipts.reduce(
            (sum, receipt) => sum + (Number(receipt.savedCount) || 0),
            0
        ),
        needsCorrectionCount,
        retryCount,
        deferredCount,
        elapsedMs: Date.now() - startedAt,
    };
}

/**
 * Creates or verifies the flat AppSheet bulk-care intake sheet. This is a
 * staging surface only; the trigger moves queued weight, watering, rotation,
 * and other supported bulk-care rounds through the canonical History writer.
 */
function installAppSheetBulkSheet() {
    const spreadsheet = getGardenSpreadsheet_();
    let sheet = spreadsheet.getSheetByName(GARDEN_LOGGER.appSheetBulkSheet);
    const created = !sheet;
    if (!sheet) {
        const entries = requireSheet_(
            spreadsheet,
            GARDEN_LOGGER.appSheetEntriesSheet
        );
        sheet = spreadsheet.insertSheet(
            GARDEN_LOGGER.appSheetBulkSheet,
            entries.getIndex()
        );
    }

    if (!sheet.getLastRow()) {
        ensureSheetColumnCapacity_(sheet, APP_SHEET_BULK_HEADERS.length);
        sheet
            .getRange(1, 1, 1, APP_SHEET_BULK_HEADERS.length)
            .setValues([[...APP_SHEET_BULK_HEADERS]]);
    }
    const migrated = migrateLegacyAppSheetBulkSheet_(sheet);
    assertHeaders_(sheet, APP_SHEET_BULK_HEADERS, 1);

    const dataRowCount = Math.max(1, sheet.getMaxRows() - 1);
    const actionValidation = SpreadsheetApp.newDataValidation()
        .requireValueInList([...APP_SHEET_BULK_ACTION_OPTIONS], true)
        .setAllowInvalid(false)
        .build();
    const weightValidation = SpreadsheetApp.newDataValidation()
        .requireNumberGreaterThan(0)
        .setAllowInvalid(false)
        .build();
    const statusValidation = SpreadsheetApp.newDataValidation()
        .requireValueInList(
            ["Queued", "Retry", "Saved", "Needs correction"],
            true
        )
        .setAllowInvalid(false)
        .build();

    sheet
        .getRange(2, APP_SHEET_BULK_ACTION_INDEX + 1, dataRowCount, 1)
        .setDataValidation(actionValidation);
    sheet
        .getRange(2, APP_SHEET_BULK_ACTION_INDEX + 1, dataRowCount, 2)
        .setNumberFormat("@");
    sheet
        .getRange(
            2,
            APP_SHEET_BULK_WEIGHT_START_INDEX + 1,
            dataRowCount,
            APP_SHEET_BULK_V514_PLANTS.length
        )
        .setDataValidation(weightValidation)
        .setNumberFormat("0.0");
    sheet
        .getRange(2, APP_SHEET_BULK_STATUS_INDEX + 1, dataRowCount, 1)
        .setDataValidation(statusValidation);
    sheet
        .getRange(2, APP_SHEET_BULK_V526_HEADERS.length + 1, dataRowCount, 2)
        .setDataValidation(
            SpreadsheetApp.newDataValidation()
                .requireValueInList([""], false)
                .setAllowInvalid(false)
                .build()
        )
        .setNumberFormat("0.0");
    sheet
        .getRange(2, APP_SHEET_BULK_V525_HEADERS.length + 1, dataRowCount, 2)
        .setDataValidation(weightValidation)
        .setNumberFormat("0.0");
    sheet
        .getRange(2, APP_SHEET_BULK_V528_HEADERS.length + 1, dataRowCount, 3)
        .setDataValidation(weightValidation)
        .setNumberFormat("0.0");
    sheet
        .getRange(
            2,
            APP_SHEET_BULK_V536_HEADERS.length + 1,
            dataRowCount,
            APP_SHEET_BULK_HEADERS.length - APP_SHEET_BULK_V536_HEADERS.length
        )
        .setDataValidation(weightValidation)
        .setNumberFormat("0.0");
    const rotationValidation = SpreadsheetApp.newDataValidation()
        .requireNumberBetween(1, 360)
        .setAllowInvalid(false)
        .build();
    const soilMoistureValidation = SpreadsheetApp.newDataValidation()
        .requireValueInList([...SOIL_MOISTURE_OPTIONS], true)
        .setAllowInvalid(false)
        .build();
    const nutrientValidation = SpreadsheetApp.newDataValidation()
        .requireValueInList([...NUTRIENT_OPTIONS], true)
        .setAllowInvalid(false)
        .build();
    const nutrientProductValidation = SpreadsheetApp.newDataValidation()
        .requireValueInList([...NUTRIENT_PRODUCT_OPTIONS], true)
        .setAllowInvalid(false)
        .build();
    const wateringApplicationValidation = SpreadsheetApp.newDataValidation()
        .requireValueInList([...WATERING_APPLICATION_OPTIONS], true)
        .setAllowInvalid(false)
        .build();
    const waterAmountValidation = SpreadsheetApp.newDataValidation()
        .requireNumberGreaterThan(0)
        .setAllowInvalid(false)
        .build();
    sheet
        .getRange(2, APP_SHEET_BULK_ROTATION_INDEX + 1, dataRowCount, 1)
        .setDataValidation(rotationValidation)
        .setNumberFormat("0.##");
    sheet
        .getRange(2, APP_SHEET_BULK_SOIL_MOISTURE_INDEX + 1, dataRowCount, 1)
        .setDataValidation(soilMoistureValidation);
    sheet
        .getRange(2, APP_SHEET_BULK_NUTRIENTS_USED_INDEX + 1, dataRowCount, 1)
        .setDataValidation(nutrientValidation);
    sheet
        .getRange(2, APP_SHEET_BULK_NUTRIENT_PRODUCT_INDEX + 1, dataRowCount, 1)
        .setDataValidation(nutrientProductValidation);
    sheet
        .getRange(
            2,
            APP_SHEET_BULK_WATERING_APPLICATION_INDEX + 1,
            dataRowCount,
            1
        )
        .setDataValidation(wateringApplicationValidation);
    sheet
        .getRange(2, APP_SHEET_BULK_WATER_AMOUNT_INDEX + 1, dataRowCount, 1)
        .setDataValidation(waterAmountValidation)
        .setNumberFormat("0.##");

    sheet
        .getRange(1, 1, 1, APP_SHEET_BULK_HEADERS.length)
        .setBackground("#24533f")
        .setFontColor("#ffffff")
        .setFontWeight("bold");
    sheet
        .getRange(2, 2, dataRowCount, 2)
        .setNumberFormat("M/d/yyyy h:mm:ss am/pm");
    sheet
        .getRange(2, APP_SHEET_BULK_NOTES_INDEX + 3, dataRowCount, 1)
        .setNumberFormat("M/d/yyyy h:mm:ss am/pm");
    sheet
        .getRange(2, APP_SHEET_BULK_STATUS_INDEX + 5, dataRowCount, 1)
        .setNumberFormat("M/d/yyyy h:mm:ss am/pm");
    sheet.setFrozenRows(1);
    sheet.setHiddenGridlines(true);
    sheet.setColumnWidth(1, 130);
    sheet.setColumnWidths(2, 3, 165);
    sheet.setColumnWidth(APP_SHEET_BULK_ACTION_INDEX + 1, 135);
    sheet.setColumnWidth(APP_SHEET_BULK_SELECTED_PLANTS_INDEX + 1, 240);
    sheet.setColumnWidth(APP_SHEET_BULK_WEIGHT_STATE_INDEX + 1, 120);
    sheet.setColumnWidths(
        APP_SHEET_BULK_WEIGHT_START_INDEX + 1,
        APP_SHEET_BULK_V514_PLANTS.length,
        105
    );
    sheet.setColumnWidths(APP_SHEET_BULK_V525_HEADERS.length + 1, 2, 105);
    sheet.setColumnWidths(APP_SHEET_BULK_V526_HEADERS.length + 1, 2, 105);
    sheet.setColumnWidths(APP_SHEET_BULK_V528_HEADERS.length + 1, 3, 105);
    sheet.setColumnWidth(APP_SHEET_BULK_NOTES_INDEX + 1, 280);
    sheet.setColumnWidth(APP_SHEET_BULK_ROTATION_INDEX + 1, 110);
    sheet.setColumnWidths(APP_SHEET_BULK_CONDITION_INDEX + 1, 4, 190);
    sheet.setColumnWidths(APP_SHEET_BULK_NUTRIENTS_USED_INDEX + 1, 3, 160);
    sheet.setColumnWidth(APP_SHEET_BULK_WATERING_APPLICATION_INDEX + 1, 180);
    sheet.setColumnWidth(APP_SHEET_BULK_WATER_AMOUNT_INDEX + 1, 130);
    sheet.hideColumns(APP_SHEET_BULK_NOTES_INDEX + 2, 7);
    sheet.showColumns(APP_SHEET_BULK_V525_HEADERS.length + 1, 2);
    sheet.hideColumns(APP_SHEET_BULK_V526_HEADERS.length + 1, 2);
    sheet.showColumns(APP_SHEET_BULK_V528_HEADERS.length + 1, 3);

    configureCareColumns_(sheet, APP_SHEET_BULK_HEADERS);
    configureRotationFacingColumns_(sheet, APP_SHEET_BULK_HEADERS);
    const result = {
        created,
        migrated,
        sheet: GARDEN_LOGGER.appSheetBulkSheet,
        columnCount: APP_SHEET_BULK_HEADERS.length,
        plantCount: APP_SHEET_BULK_PLANTS.length,
    };
    console.info(
        JSON.stringify({
            loggerVersion: GARDEN_LOGGER.version,
            operation: "installAppSheetBulkSheet",
            ...result,
        })
    );
    return result;
}

/** @param {GardenSheet} sheet @param {boolean} [shouldUpgradeInventory] @returns {boolean} */
function migrateLegacyAppSheetBulkSheet_(sheet, shouldUpgradeInventory = true) {
    /** @param {readonly string[]} expectedHeaders @returns {boolean} */
    const hasHeaders = (expectedHeaders) => {
        if (sheet.getLastColumn() < expectedHeaders.length) return false;
        const currentHeaders = firstDisplayRow_(
            sheet.getRange(1, 1, 1, expectedHeaders.length)
        ).map((value) => value.trim());
        return expectedHeaders.every(
            (header, index) => currentHeaders[index] === header
        );
    };

    if (hasHeaders(APP_SHEET_BULK_HEADERS)) return false;
    const priorSchema = [
        { headers: APP_SHEET_BULK_V545_HEADERS, lastColumn: "BY" },
        { headers: APP_SHEET_BULK_V538_HEADERS, lastColumn: "BX" },
        { headers: APP_SHEET_BULK_V536_HEADERS, lastColumn: "BV" },
        { headers: APP_SHEET_BULK_V534_HEADERS, lastColumn: "BJ" },
        { headers: APP_SHEET_BULK_V531_HEADERS, lastColumn: "BI" },
        { headers: APP_SHEET_BULK_V529_HEADERS, lastColumn: "BH" },
        { headers: APP_SHEET_BULK_V528_HEADERS, lastColumn: "BF" },
        { headers: APP_SHEET_BULK_V526_HEADERS, lastColumn: "BD" },
        { headers: APP_SHEET_BULK_V525_HEADERS, lastColumn: "BB" },
    ].find(({ headers }) => hasHeaders(headers));
    if (priorSchema) {
        if (!shouldUpgradeInventory) return false;
        const priorHeaders = priorSchema.headers;
        if (sheet.getLastColumn() > priorHeaders.length) {
            throw new Error(
                `Unexpected App bulk columns after ${priorSchema.lastColumn}; review before appending new plant weights.`
            );
        }
        ensureSheetColumnCapacity_(sheet, APP_SHEET_BULK_HEADERS.length);
        sheet
            .getRange(
                1,
                priorHeaders.length + 1,
                1,
                APP_SHEET_BULK_HEADERS.length - priorHeaders.length
            )
            .setValues([APP_SHEET_BULK_HEADERS.slice(priorHeaders.length)]);
        return true;
    }

    if (hasHeaders(APP_SHEET_BULK_V514_HEADERS)) {
        ensureSheetColumnCapacity_(sheet, APP_SHEET_BULK_HEADERS.length);
        sheet
            .getRange(1, 1, 1, APP_SHEET_BULK_HEADERS.length)
            .setValues([[...APP_SHEET_BULK_HEADERS]]);
        return true;
    }

    let migrated = false;
    if (sheet.getLastColumn() >= APP_SHEET_BULK_LEGACY_HEADERS.length) {
        const legacyHeaders = firstDisplayRow_(
            sheet.getRange(1, 1, 1, APP_SHEET_BULK_LEGACY_HEADERS.length)
        ).map((value) => value.trim());
        const isLegacy = APP_SHEET_BULK_LEGACY_HEADERS.every(
            (header, index) => legacyHeaders[index] === header
        );
        if (isLegacy) {
            sheet.insertColumnsAfter(3, 2);
            sheet
                .getRange(1, 4, 1, 2)
                .setValues([["Round action", "Watered plants"]]);
            const migratedRows = Math.max(0, sheet.getLastRow() - 1);
            if (migratedRows) {
                sheet.getRange(2, 4, migratedRows, 1).setValue("Weigh");
            }
            migrated = true;
        }
    }

    const hasV511Headers = () => {
        if (sheet.getLastColumn() < APP_SHEET_BULK_V511_HEADERS.length) {
            return false;
        }
        const currentHeaders = firstDisplayRow_(
            sheet.getRange(1, 1, 1, APP_SHEET_BULK_V511_HEADERS.length)
        ).map((value) => value.trim());
        return APP_SHEET_BULK_V511_HEADERS.every(
            (header, index) =>
                currentHeaders[index] === header ||
                (index === APP_SHEET_BULK_SELECTED_PLANTS_INDEX &&
                    currentHeaders[index] === "Selected plants")
        );
    };

    if (hasV511Headers()) {
        ensureSheetColumnCapacity_(sheet, APP_SHEET_BULK_V512_HEADERS.length);
        sheet
            .getRange(1, 1, 1, APP_SHEET_BULK_V512_HEADERS.length)
            .setValues([[...APP_SHEET_BULK_V512_HEADERS]]);
        migrated = true;
    }

    const priorPlantContract = [
        {
            headers: APP_SHEET_BULK_V513_HEADERS,
            plants: APP_SHEET_BULK_V513_PLANTS,
        },
        {
            headers: APP_SHEET_BULK_V512_HEADERS,
            plants: APP_SHEET_BULK_V512_PLANTS,
        },
    ].find(({ headers }) => hasHeaders(headers));
    if (!priorPlantContract) return migrated;

    const insertedWeightColumns =
        APP_SHEET_BULK_V514_PLANTS.length - priorPlantContract.plants.length;
    const oldLastWeightColumn =
        APP_SHEET_BULK_WEIGHT_START_INDEX + priorPlantContract.plants.length;
    sheet.insertColumnsAfter(oldLastWeightColumn, insertedWeightColumns);
    ensureSheetColumnCapacity_(sheet, APP_SHEET_BULK_HEADERS.length);
    sheet
        .getRange(1, 1, 1, APP_SHEET_BULK_HEADERS.length)
        .setValues([[...APP_SHEET_BULK_HEADERS]]);
    return true;
}

/** @param {GardenSheet} sheet @param {boolean} [configureColumn] @returns {boolean} */
function ensureAppSheetEntryColumns_(sheet, configureColumn = false) {
    const currentWidth = Math.min(
        sheet.getLastColumn(),
        APP_SHEET_ENTRY_LEGACY_HEADERS.length
    );
    if (currentWidth < APP_SHEET_ENTRY_LEGACY_HEADERS.length) return false;
    const currentHeaders = firstDisplayRow_(
        sheet.getRange(1, 1, 1, APP_SHEET_ENTRY_LEGACY_HEADERS.length)
    ).map((value) => value.trim());
    const compatible = APP_SHEET_ENTRY_LEGACY_HEADERS.every(
        (header, index) => currentHeaders[index] === header
    );
    if (!compatible) return false;

    const extensionStartColumn = APP_SHEET_ENTRY_LEGACY_HEADERS.length + 1;
    const extensionWidth =
        Math.min(sheet.getMaxColumns(), APP_SHEET_ENTRY_HEADERS.length) -
        APP_SHEET_ENTRY_LEGACY_HEADERS.length;
    const extensionHeaders =
        extensionWidth > 0
            ? firstDisplayRow_(
                  sheet.getRange(1, extensionStartColumn, 1, extensionWidth)
              ).map((value) => value.trim())
            : [];
    const expectedExtension = APP_SHEET_ENTRY_HEADERS.slice(
        APP_SHEET_ENTRY_LEGACY_HEADERS.length
    );
    extensionHeaders.forEach((header, index) => {
        if (
            header !== expectedExtension[index] &&
            !isReplaceableGeneratedHeader_(header, extensionStartColumn + index)
        ) {
            throw new Error(
                `App entries!${columnName_(extensionStartColumn + index)}1 must be "${expectedExtension[index]}".`
            );
        }
    });
    if (
        extensionHeaders[3] !== HISTORY_HUMIDITY_HEADERS[0] &&
        sheet.getMaxColumns() >= 35
    ) {
        const destination = sheet.getRange(
            2,
            35,
            Math.max(1, sheet.getLastRow() - 1),
            1
        );
        if (
            destination.getValues().some((row) => row[0] !== "") ||
            destination.getFormulas().some((row) => row[0])
        ) {
            throw new Error(
                "App entries!AI contains existing data; review before adding humidity."
            );
        }
    }
    HISTORY_LIGHT_HEADERS.forEach((header, index) => {
        if (extensionHeaders[4 + index] === header) return;
        const column = 36 + index;
        if (column > sheet.getMaxColumns()) return;
        const destination = sheet.getRange(
            2,
            column,
            Math.max(1, sheet.getLastRow() - 1),
            1
        );
        if (
            destination.getValues().some((row) => row[0] !== "") ||
            destination.getFormulas().some((row) => row[0])
        ) {
            throw new Error(
                `App entries!${columnName_(column)} contains existing data; review before adding light readings.`
            );
        }
    });
    APP_SHEET_CARE_HEADERS.forEach((header, index) => {
        const column = 38 + index;
        if (
            extensionHeaders[6 + index] === header ||
            column > sheet.getMaxColumns()
        )
            return;
        const destination = sheet.getRange(
            2,
            column,
            Math.max(1, sheet.getLastRow() - 1),
            1
        );
        if (
            destination.getValues().some((row) => row[0] !== "") ||
            destination.getFormulas().some((row) => row[0])
        )
            throw new Error(
                `App entries!${columnName_(column)} contains existing data; review before adding care events.`
            );
    });
    HISTORY_ROTATION_FACING_HEADERS.forEach((header, index) => {
        const column = 60 + index;
        if (
            extensionHeaders[column - extensionStartColumn] === header ||
            column > sheet.getMaxColumns()
        )
            return;
        const destination = sheet.getRange(
            2,
            column,
            Math.max(1, sheet.getLastRow() - 1),
            1
        );
        if (
            destination.getValues().some((row) => row[0] !== "") ||
            destination.getFormulas().some((row) => row[0])
        )
            throw new Error(
                `App entries!${columnName_(column)} contains existing data; review before adding rotation facings.`
            );
    });
    ensureSheetColumnCapacity_(sheet, APP_SHEET_ENTRY_HEADERS.length);
    const changed = expectedExtension.some(
        (header, index) => extensionHeaders[index] !== header
    );
    if (changed) {
        sheet
            .getRange(1, extensionStartColumn, 1, expectedExtension.length)
            .setValues([[...expectedExtension]]);
        clearCareColumnValidations_(sheet, APP_SHEET_ENTRY_HEADERS);
    }
    if (configureColumn) {
        const dataRowCount = Math.max(1, sheet.getMaxRows() - 1);
        const plantIdColumn = APP_SHEET_ENTRY_HEADERS.indexOf("Plant ID") + 1;
        const rotationColumn =
            APP_SHEET_ENTRY_HEADERS.indexOf("Rotation (°)") + 1;
        const wateringApplicationColumn =
            APP_SHEET_ENTRY_HEADERS.indexOf("Watering application") + 1;
        const waterAmountColumn =
            APP_SHEET_ENTRY_HEADERS.indexOf("Water amount (mL)") + 1;
        const plantIdValidation = SpreadsheetApp.newDataValidation()
            .requireValueInList([...APP_SHEET_BULK_PLANTS], true)
            .setAllowInvalid(false)
            .build();
        sheet
            .getRange(2, plantIdColumn, dataRowCount, 1)
            .setDataValidation(plantIdValidation);
        const rotationValidation = SpreadsheetApp.newDataValidation()
            .requireNumberBetween(0, 360)
            .setAllowInvalid(false)
            .build();
        sheet
            .getRange(2, rotationColumn, dataRowCount, 1)
            .setDataValidation(rotationValidation)
            .setNumberFormat("0.##");
        const wateringApplicationValidation = SpreadsheetApp.newDataValidation()
            .requireValueInList([...WATERING_APPLICATION_OPTIONS], true)
            .setAllowInvalid(false)
            .build();
        const waterAmountValidation = SpreadsheetApp.newDataValidation()
            .requireNumberGreaterThan(0)
            .setAllowInvalid(false)
            .build();
        sheet
            .getRange(2, wateringApplicationColumn, dataRowCount, 1)
            .setDataValidation(wateringApplicationValidation);
        sheet
            .getRange(2, waterAmountColumn, dataRowCount, 1)
            .setDataValidation(waterAmountValidation)
            .setNumberFormat("0.##");
        sheet
            .getRange(1, extensionStartColumn, 1, expectedExtension.length)
            .setBackground("#24533f")
            .setFontColor("#ffffff")
            .setFontWeight("bold");
        sheet.setColumnWidth(rotationColumn, 110);
        sheet.setColumnWidth(wateringApplicationColumn, 180);
        sheet.setColumnWidth(waterAmountColumn, 130);
        sheet
            .getRange(2, 35, dataRowCount, 1)
            .setDataValidation(
                SpreadsheetApp.newDataValidation()
                    .requireNumberBetween(0, 100)
                    .setAllowInvalid(false)
                    .build()
            )
            .setNumberFormat("0.##");
        sheet
            .getRange(2, 36, dataRowCount, 2)
            .setDataValidation(lightReadingValidation_())
            .setNumberFormat("0.##");
        configureCareColumns_(sheet, APP_SHEET_ENTRY_HEADERS);
        configureRotationFacingColumns_(sheet, APP_SHEET_ENTRY_HEADERS);
        const nutrientProductColumn =
            APP_SHEET_ENTRY_HEADERS.indexOf("Nutrient product") + 1;
        const nutrientProductValidation = SpreadsheetApp.newDataValidation()
            .requireValueInList([...NUTRIENT_PRODUCT_OPTIONS], true)
            .setAllowInvalid(false)
            .build();
        sheet
            .getRange(2, nutrientProductColumn, dataRowCount, 1)
            .setDataValidation(nutrientProductValidation);
    }
    return changed;
}

/** @param {GardenSheet} sheet @param {number} requiredColumns @returns {void} */
function ensureSheetColumnCapacity_(sheet, requiredColumns) {
    const currentColumns = sheet.getMaxColumns();
    const missingColumns = requiredColumns - currentColumns;
    if (missingColumns > 0) {
        sheet.insertColumnsAfter(currentColumns, missingColumns);
    }
}

/** @param {unknown} header @param {number} columnNumber @returns {boolean} */
function isReplaceableGeneratedHeader_(header, columnNumber) {
    const normalized = cleanText_(header);
    return !normalized || normalized === `Column ${columnNumber}`;
}

function installAppSheetQueueTrigger() {
    const handler = "processQueuedAppSheetEntries";
    const matching = ScriptApp.getProjectTriggers().filter(
        (trigger) => trigger.getHandlerFunction() === handler
    );
    // Apps Script does not expose a trigger's minute interval. Create the new
    // schedule before deleting legacy copies so a transient creation failure
    // cannot leave the bridge without any trigger.
    ScriptApp.newTrigger(handler).timeBased().everyMinutes(10).create();
    matching.forEach((trigger) => ScriptApp.deleteTrigger(trigger));

    const result = {
        handler,
        created: true,
        removedTriggerCount: matching.length,
        removedDuplicateCount: Math.max(0, matching.length - 1),
    };
    console.info(
        JSON.stringify({
            loggerVersion: GARDEN_LOGGER.version,
            operation: "installAppSheetQueueTrigger",
            ...result,
        })
    );
    return result;
}

/** @param {GardenHistoryRow} row @param {string} requestId @returns {GardenEntryPayload} */
function appSheetPayloadFromRow_(row, requestId) {
    return {
        requestId,
        observedAt: row[1] || "",
        plantId: cleanText_(row[2]),
        inventoryRevision: cleanText_(row[0]).startsWith("id528-")
            ? HOUSEPLANT_INVENTORY_REVISION
            : "",
        events: appSheetEventList_(row[3]),
        weightState: cleanText_(row[4]),
        weight: row[5],
        height: row[6],
        width: row[7],
        measurementUnit: cleanText_(row[8]) || "in",
        condition: cleanText_(row[9]),
        soilMoisture: cleanText_(row[10]),
        notes: cleanText_(row[11]),
        nutrientsUsed: cleanText_(row[12]),
        nutrientProduct: cleanText_(row[13]),
        nutrientAmount: cleanText_(row[14]),
        potSize: cleanText_(row[15]),
        medium: cleanText_(row[16]),
        measurementQuality: cleanText_(row[17]),
        measurementMethod: cleanText_(row[18]),
        flowerCount: row[19],
        flowerDetails: cleanText_(row[20]),
        photoUrl: cleanText_(row[21]),
        pestIssue: cleanText_(row[22]),
        pestTreatment: cleanText_(row[23]),
        rotationDegrees:
            cleanText_(row[59]) || cleanText_(row[60]) ? undefined : row[31],
        ...(cleanText_(row[59]) || cleanText_(row[60])
            ? { rotationFromFacing: row[59], rotationToFacing: row[60] }
            : {}),
        wateringApplication: cleanText_(row[32]),
        waterAmount: row[33],
        relativeHumidity: row[34],
        ppfd: row[35],
        lux: row[36],
        mistTargets: row[37],
        mistAmountMl: row[38],
        mistDetails: row[39],
        moveFrom: row[40],
        moveTo: row[41],
        temperature: row[42],
        temperatureTarget: row[43],
        temperatureUnit: row[44],
        environmentAspect: row[45],
        environmentFrom: row[46],
        environmentTo: row[47],
        propagationMethod: row[48],
        propagationDetails: row[49],
        supportAction: row[50],
        supportDetails: row[51],
        leafTemperature: row[52],
        leafTemperatureUnit: row[53],
        leafAirTemperature: row[54],
        leafAirTemperatureUnit: row[55],
        leafHumidity: row[56],
        leafVpd: row[57],
        leafVpdSource: row[58],
        entrySource: "AppSheet",
    };
}

/** @param {unknown} value @returns {string[]} */
function appSheetEventList_(value) {
    if (Array.isArray(value)) return uniqueTextValues_(value);
    return uniqueTextValues_(cleanText_(value).split(/[,;]/));
}

/** @param {GardenSheet} sheet @param {number} rowNumber @param {GardenEntryReceipt} receipt @returns {void} */
function writeAppSheetEntryReceipt_(sheet, rowNumber, receipt) {
    sheet
        .getRange(rowNumber, 27, 1, 5)
        .setValues([
            [
                receipt.status,
                safeSheetText_(receipt.message),
                receipt.requestId,
                receipt.historyRows,
                receipt.savedAt,
            ],
        ]);
    sheet.getRange(rowNumber, 31).setNumberFormat("M/d/yyyy h:mm:ss am/pm");
}

/** @param {GardenSpreadsheet} spreadsheet @param {GardenPreparedWebObservation} prepared @returns {GardenWebObservationSuccess} */
function appendPreparedWebObservation_(spreadsheet, prepared) {
    const result = appendObservation_(spreadsheet, prepared.observation);
    if (prepared.observation.eventNames.includes("Repot")) {
        updateBaselinePotSetup_(
            spreadsheet,
            prepared.observation.plantId,
            result.potSetup
        );
    }

    return webObservationResult_(prepared, result);
}

/** @param {GardenPreparedWebObservation} prepared @param {GardenEntryWriteResult} result @returns {GardenWebObservationSuccess} */
function webObservationResult_(prepared, result) {
    const { plant } = prepared;
    const { requestId, plantId } = prepared.observation;
    return {
        ok: true,
        duplicate: result.duplicate,
        requestId,
        plantId,
        plantName: plant.name,
        label: plant.label,
        events: result.eventNames,
        historyRows: result.historyRows,
        observedAt: result.observationDate.toISOString(),
        recordedAt: result.recordedAt.toISOString(),
        message: result.duplicate
            ? `${result.eventNames.join(" + ")} was already saved for ${plant.name}. No duplicate was added.`
            : `${result.eventNames.join(" + ")} saved for ${plant.name}.`,
    };
}

/** @param {unknown} payload @returns {GardenWebObservationSuccess} */
function saveWebObservation(payload) {
    const spreadsheet = getGardenSpreadsheet_();
    const prepared = prepareWebObservation_(
        spreadsheet,
        isGardenEntryPayload_(payload) ? payload : {}
    );
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(GARDEN_LOGGER.lockTimeoutMs)) {
        throw new Error(
            "Another reading is finishing. Your entry is still safe on this screen; wait a few seconds and tap Save again."
        );
    }

    try {
        return appendPreparedWebObservation_(spreadsheet, prepared);
    } finally {
        flushAndReleaseLock_(lock);
    }
}

/**
 * Saves a phone-side queue in one Apps Script request. Each item keeps its own
 * request ID, so a retry can safely finish a partially completed batch without
 * duplicating observations that already reached History.
 * @param {unknown} payloads
 */
function saveWebObservationBatch(payloads) {
    if (!Array.isArray(payloads) || payloads.length < 1) {
        throw new Error("The observation queue is empty.");
    }
    if (payloads.length > 50) {
        throw new Error("Send at most 50 queued observations at a time.");
    }

    const startedAt = Date.now();
    /** @type {unknown[]} */
    const queuedPayloads = payloads;
    /** @type {GardenPendingObservationResults} */
    const results = Array.from({ length: queuedPayloads.length }, () => null);
    const requestIds = queuedPayloads.map((payload, index) => {
        const entry = isGardenEntryPayload_(payload) ? payload : {};
        // Preserve malformed falsy payload values in validation errors and receipts.
        try {
            return normalizeRequestId_(
                payload ? entry.requestId : payload,
                true
            );
        } catch (error) {
            results[index] = {
                ok: false,
                requestId: cleanText_(payload ? entry.requestId : payload),
                plantId: cleanText_(payload ? entry.plantId : payload),
                retryable: false,
                errorCode: "VALIDATION",
                message: error instanceof Error ? error.message : String(error),
            };
            return "";
        }
    });
    const validRequestIds = requestIds.filter(Boolean);
    if (new Set(validRequestIds).size !== validRequestIds.length) {
        throw new Error(
            "Every queued observation must have a unique request ID."
        );
    }

    const spreadsheet = getGardenSpreadsheet_();
    const needsPreviousPotSize = queuedPayloads.some(
        (payload) =>
            isGardenEntryPayload_(payload) &&
            Array.isArray(payload.events) &&
            payload.events.includes("Repot")
    );
    const plantRecords = plantRecordsById_(spreadsheet, needsPreviousPotSize);
    /** @type {GardenIndexedWebObservation[]} */
    const prepared = [];
    queuedPayloads.forEach((payload, index) => {
        if (results[index]) return;
        const entry = isGardenEntryPayload_(payload) ? payload : {};
        try {
            prepared.push({
                index,
                value: prepareWebObservation_(spreadsheet, entry, plantRecords),
            });
        } catch (error) {
            results[index] = {
                ok: false,
                requestId: requestIds[index] || "",
                plantId: cleanText_(entry.plantId),
                retryable: false,
                errorCode: "VALIDATION",
                message: error instanceof Error ? error.message : String(error),
            };
        }
    });

    if (!prepared.length) {
        return batchObservationResult_(results);
    }

    const preparedAt = Date.now();
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(GARDEN_LOGGER.lockTimeoutMs)) {
        throw new Error(
            "Another reading is finishing. The queue remains on this phone; wait a few seconds and send it again."
        );
    }

    const lockedAt = Date.now();
    let writeTiming = {
        capacityBlocked: false,
        validationCleanupMs: 0,
        validationRowsCleared: 0,
        historyWriteMs: 0,
    };
    try {
        writeTiming = appendPreparedWebObservationBatch_(
            spreadsheet,
            prepared,
            results
        );
        if (!writeTiming.capacityBlocked)
            prepared
                .filter(
                    (item) =>
                        results[item.index]?.ok &&
                        item.value.observation.eventNames.includes("Repot")
                )
                .forEach((item) =>
                    updateBaselinePotSetup_(
                        spreadsheet,
                        item.value.observation.plantId,
                        item.value.observation.potSetup
                    )
                );
    } finally {
        const flushStartedAt = Date.now();
        try {
            flushAndReleaseLock_(lock);
        } finally {
            const completedAt = Date.now();
            const completedResults = results.filter(
                (result) => result !== null
            );
            console.info(
                JSON.stringify({
                    loggerVersion: GARDEN_LOGGER.version,
                    operation: "saveWebObservationBatch",
                    requestedCount: payloads.length,
                    newRowCount: completedResults.reduce(
                        (count, result) =>
                            count +
                            (result.ok && !result.duplicate
                                ? result.historyRows
                                : 0),
                        0
                    ),
                    duplicateCount: completedResults.filter(
                        (result) => result.ok && result.duplicate
                    ).length,
                    failureCount:
                        payloads.length -
                        completedResults.filter((result) => result.ok).length,
                    prepareMs: preparedAt - startedAt,
                    lockWaitMs: lockedAt - preparedAt,
                    validationCleanupMs: writeTiming.validationCleanupMs,
                    validationRowsCleared: writeTiming.validationRowsCleared,
                    historyWriteMs: writeTiming.historyWriteMs,
                    flushMs: completedAt - flushStartedAt,
                    elapsedMs: completedAt - startedAt,
                })
            );
        }
    }

    const batchResult = batchObservationResult_(results);
    return batchResult;
}

/** @param {GardenPendingObservationResults} results */
function batchObservationResult_(results) {
    const completedResults = results.map((result) => {
        if (!result)
            throw new Error("A queued observation has no save result.");
        return result;
    });
    const savedCount = completedResults.filter((result) => result.ok).length;
    const savedMessage = `${savedCount} queued observation${savedCount === 1 ? "" : "s"} saved`;
    return {
        ok: savedCount === results.length,
        savedCount,
        failedCount: results.length - savedCount,
        results: completedResults,
        message:
            savedCount === results.length
                ? `${savedMessage}.`
                : `${savedMessage}; ${results.length - savedCount} still need attention.`,
    };
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {readonly GardenIndexedWebObservation[]} items
 * @param {GardenPendingObservationResults} results
 */
function appendPreparedWebObservationBatch_(spreadsheet, items, results) {
    const history = requireSheet_(spreadsheet, GARDEN_LOGGER.historySheet);
    assertHeaders_(history, HISTORY_HEADERS, 1);
    const snapshot = historyObservationSnapshot_(history);
    let nextRow = Math.max(snapshot.lastReservedRow + 1, 2);
    /** @type {{targetRow: number; storedRows: GardenHistoryRow[]}[]} */
    const repairs = [];
    /** @type {GardenHistoryRow[]} */
    const newRows = [];
    let newRowsStart = 0;
    /** @type {{index: number; prepared: GardenPreparedWebObservation; result: GardenEntryWriteResult}[]} */
    const pendingResults = [];
    const writeTiming = {
        capacityBlocked: false,
        validationCleanupMs: 0,
        validationRowsCleared: 0,
        historyWriteMs: 0,
    };

    items.forEach(({ index, value: prepared }) => {
        const input = prepared.observation;
        const requestId = input.requestId;
        /** @type {"HISTORY_CONFLICT" | "VALIDATION"} */
        let errorCode = "HISTORY_CONFLICT";
        try {
            const existing = snapshot.rowsByRequest.get(requestId) || [];
            /* New request IDs and existing retry IDs are both covered; V8 reports a synthetic alternate branch. */
            if (existing.length) {
                const existingResult = existingObservationResult_(
                    input,
                    requestId,
                    existing.map((entry) => entry.rowNumber),
                    existing.map((entry) => entry.values)
                );
                /* Complete retries and incomplete reservations are both covered; V8 reports a synthetic alternate branch. */
                if (existingResult) {
                    results[index] = webObservationResult_(
                        prepared,
                        existingResult
                    );
                    return;
                }
            }

            // Resolve completed retries before enforcing new-entry requirements.
            errorCode = "VALIDATION";
            validateCheckDetails_(
                input.eventNames,
                input.condition,
                input.soilMoisture
            );
            errorCode = "HISTORY_CONFLICT";
            const targetRow = existing[0]?.rowNumber ?? nextRow;
            const recordedAt = new Date();
            const storedRows = storedObservationRows_(
                input,
                requestId,
                targetRow,
                recordedAt
            );
            if (existing.length) {
                repairs.push({ targetRow, storedRows });
            } else {
                if (!newRowsStart) newRowsStart = targetRow;
                newRows.push(...storedRows);
                nextRow += storedRows.length;
            }
            pendingResults.push({
                index,
                prepared,
                result: observationWriteResult_(
                    input,
                    requestId,
                    targetRow,
                    recordedAt,
                    false
                ),
            });
        } catch (error) {
            results[index] = {
                ok: false,
                requestId,
                plantId: input.plantId,
                plantName: prepared.plant.name,
                retryable: false,
                errorCode,
                message: error instanceof Error ? error.message : String(error),
            };
        }
    });

    const exceedsCapacity =
        repairs.some(
            ({ targetRow, storedRows }) =>
                targetRow + storedRows.length - 1 >
                GARDEN_LOGGER.historyCapacityRows
        ) ||
        (newRows.length > 0 &&
            newRowsStart + newRows.length - 1 >
                GARDEN_LOGGER.historyCapacityRows);
    if (exceedsCapacity) {
        pendingResults.forEach(({ index, prepared }) => {
            results[index] = {
                ok: false,
                requestId: prepared.observation.requestId,
                plantId: prepared.observation.plantId,
                plantName: prepared.plant.name,
                retryable: false,
                errorCode: "HISTORY_CAPACITY",
                message: historyCapacityError_().message,
            };
        });
        writeTiming.capacityBlocked = true;
        return writeTiming;
    }
    if (!pendingResults.length) return writeTiming;
    ensurePlantHistoryWriteCapacity_(spreadsheet, history, [
        ...repairs,
        ...(newRows.length
            ? [{ targetRow: newRowsStart, storedRows: newRows }]
            : []),
    ]);
    prepareHistoryForObservationWrites_(history);

    repairs.forEach(({ targetRow, storedRows }) => {
        const timing = writeStoredObservationRows_(
            history,
            targetRow,
            storedRows
        );
        writeTiming.validationCleanupMs += timing.validationCleanupMs;
        writeTiming.validationRowsCleared += timing.validationRowsCleared;
        writeTiming.historyWriteMs += timing.historyWriteMs;
    });
    if (newRows.length) {
        const timing = writeStoredObservationRows_(
            history,
            newRowsStart,
            newRows
        );
        writeTiming.validationCleanupMs += timing.validationCleanupMs;
        writeTiming.validationRowsCleared += timing.validationRowsCleared;
        writeTiming.historyWriteMs += timing.historyWriteMs;
    }
    pendingResults.forEach(({ index, prepared, result }) => {
        results[index] = webObservationResult_(prepared, result);
    });
    return writeTiming;
}

/** @param {GardenSheet} history */
function historyObservationSnapshot_(history) {
    const rowCount = Math.max(0, history.getLastRow() - 1);
    /** @type {Map<string, GardenHistorySnapshotEntry[]>} */
    const rowsByRequest = new Map();
    if (!rowCount) return { lastReservedRow: 1, rowsByRequest };

    /** @type {GardenHistoryRow[]} */
    const storedRows = history
        .getRange(
            2,
            1,
            rowCount,
            Math.min(
                GARDEN_LOGGER.historyStoredColumns,
                history.getMaxColumns()
            )
        )
        .getValues();
    let lastReservedRow = 1;
    storedRows.forEach((values, index) => {
        const rowNumber = index + 2;
        const requestId = cleanText_(values[GARDEN_LOGGER.requestIdColumn - 1]);
        if (cleanText_(values[0]) || cleanText_(values[1]) || requestId) {
            lastReservedRow = rowNumber;
        }
        if (!requestId) return;

        const requestRows = rowsByRequest.get(requestId) || [];
        requestRows.push({ rowNumber, values });
        rowsByRequest.set(requestId, requestRows);
    });
    return { lastReservedRow, rowsByRequest };
}

/** @param {unknown} payload */
function saveBulkCareObservation(payload) {
    if (!isGardenEntryPayload_(payload))
        throw new Error("Choose at least one plant.");
    const spreadsheet = getGardenSpreadsheet_();
    const plantIds = uniqueTextValues_(
        Array.isArray(payload?.plantIds) ? payload.plantIds : []
    );
    if (!plantIds.length) throw new Error("Choose at least one plant.");

    const eventNames = normalizeBulkWebEvents_(payload.events);
    const entrySource = normalizeWebEntrySource_(
        payload.entrySource || "Mobile bulk care"
    );

    const plantRecords = plantRecordsById_(spreadsheet, false);
    const plants = plantIds.map((plantId) => {
        const plant = plantRecords.get(plantId);
        if (!plant) throw new Error(`Plant ID ${plantId} is not valid.`);
        return plant;
    });
    const details = eventDetailsFromPayload_(payload, eventNames, null);
    const rotations = bulkRotationDetails_(payload, eventNames, plantIds);
    const notes = cleanText_(payload.notes);
    const observationDate = normalizeDate_(payload.observedAt);
    const baseRequestId = normalizeRequestId_(payload.requestId, true);
    let batch;
    try {
        batch = saveWebObservationBatch(
            plants.map((plant) => ({
                requestId: `${baseRequestId.slice(0, 88)}-${plant.id}`,
                observedAt: observationDate,
                plantId: plant.id,
                inventoryRevision: payload.inventoryRevision,
                events: eventNames,
                notes,
                ...details,
                nutrientsUsed: details.nutrientsUsed,
                nutrientProduct: details.nutrientProduct,
                nutrientAmount: details.nutrientAmount,
                condition: cleanText_(payload.condition),
                soilMoisture: cleanText_(payload.soilMoisture),
                pestIssue: details.pestIssue,
                pestTreatment: details.pestTreatment,
                rotationDegrees: details.rotationDegrees,
                ...rotations?.get(plant.id),
                entrySource,
            }))
        );
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (message.includes("Another reading is finishing")) {
            throw new Error(
                "Another reading is finishing. The bulk-care round remains on this screen; wait a few seconds and save again.",
                { cause: error }
            );
        }
        throw error;
    }
    const failedIndex = batch.results.findIndex((result) => !result?.ok);
    if (failedIndex >= 0) {
        const failed = batch.results[failedIndex];
        throw new Error(
            failed?.message ||
                "The bulk-care round could not be saved. Try again with the same round."
        );
    }

    const duplicates = batch.results.filter(
        (result) => result.duplicate
    ).length;
    let message;
    if (duplicates === plants.length) {
        message = `This ${plants.length}-plant ${eventNames.join(" + ")} round was already saved. No duplicates were added.`;
    } else {
        const plantSuffix = plants.length === 1 ? "" : "s";
        message = `${eventNames.join(" + ")} saved for ${plants.length} plant${plantSuffix}.`;
    }
    return {
        ok: true,
        plantCount: plants.length,
        duplicateCount: duplicates,
        events: eventNames,
        message,
    };
}

/**
 * @param {GardenEntryPayload} payload
 * @param {string[]} eventNames
 * @param {string[]} plantIds
 * @returns {Map<string, GardenObservationDetails> | null}
 */
function bulkRotationDetails_(payload, eventNames, plantIds) {
    if (!eventNames.includes("Rotation")) return null;
    if (payload.rotationByPlant !== undefined)
        return rotationByPlantDetails_(payload.rotationByPlant, plantIds);
    if (
        payload.rotationFromFacing !== undefined ||
        payload.rotationToFacing !== undefined
    )
        throw new Error(
            "Bulk cardinal rotations need separate from/to facings for every selected plant."
        );
    return null;
}

/** @param {unknown} events @returns {string[]} */
function normalizeBulkWebEvents_(events) {
    const requested = uniqueTextValues_(Array.isArray(events) ? events : []);
    if (!requested.length) {
        throw new Error("Choose at least one bulk-care event.");
    }
    const invalid = requested.filter(
        (eventName) =>
            eventName !== "Support" &&
            !BULK_WEB_EVENT_OPTIONS.includes(eventName)
    );
    if (invalid.length) {
        throw new Error(
            `Bulk care supports only: ${BULK_WEB_EVENT_OPTIONS.join(", ")}.`
        );
    }
    return [...BULK_WEB_EVENT_OPTIONS, "Support"].filter((eventName) =>
        requested.includes(eventName)
    );
}

// Backward-compatible endpoint for logger tabs opened before 5.12.0.
/** @param {unknown} payload */
function saveBulkWaterObservation(payload) {
    return saveBulkCareObservation({
        ...(isGardenEntryPayload_(payload) ? payload : {}),
        events: ["Water"],
        entrySource: "Mobile bulk water",
    });
}

/** @param {unknown} limit @param {Parameters<typeof normalizeWebHistoryFilters_>[0]} [filters] */
function getRecentWebObservations(limit, filters = {}) {
    const spreadsheet = getGardenSpreadsheet_();
    const plantNames = plantNamesById_(spreadsheet);
    const normalizedFilters = normalizeWebHistoryFilters_(filters, plantNames);
    return getRecentObservations_(
        spreadsheet,
        spreadsheet.getSpreadsheetTimeZone(),
        normalizeRecentLimit_(limit),
        plantNames,
        normalizedFilters
    );
}

/**
 * Checks whether a browser save request reached History after its callback was
 * lost. The browser keeps the same request ID across retries, so this read lets
 * it clear an already-saved draft without asking the user to discard it.
 * @param {unknown} payload
 */
function getWebSaveStatus(payload) {
    const entry = isGardenEntryPayload_(payload) ? payload : {};
    const spreadsheet = getGardenSpreadsheet_();
    const history = requireSheet_(spreadsheet, GARDEN_LOGGER.historySheet);
    assertHeaders_(history, HISTORY_HEADERS, 1);
    ensureHistoryRequestIdColumn_(history);

    const requestId = normalizeRequestId_(
        payload ? entry.requestId : payload,
        true
    );
    const plantIds = uniqueTextValues_(
        Array.isArray(entry.plantIds) ? entry.plantIds : []
    );
    const requestIds = plantIds.length
        ? plantIds.map((plantId) => `${requestId.slice(0, 88)}-${plantId}`)
        : [requestId];
    const requests = requestIds.map((candidateId) =>
        savedRequestStatus_(history, candidateId)
    );
    const savedCount = requests.filter(
        (request) => request.state === "saved"
    ).length;
    let state = "missing";
    if (savedCount === requestIds.length) {
        state = "saved";
    } else if (
        savedCount > 0 ||
        requests.some((request) => request.state === "incomplete")
    ) {
        state = "partial";
    }

    let message =
        "This request is not in History yet. Retry with the same entry to save it safely.";
    if (state === "saved") {
        message = "The entry is already in History.";
    } else if (state === "partial") {
        message =
            "Part of this request reached History. Retry with the same entry to finish it safely.";
    }

    return {
        state,
        requestId,
        expectedCount: requestIds.length,
        savedCount,
        message,
    };
}

/** @param {unknown} requests */
function getWebBatchSaveStatus(requests) {
    if (!Array.isArray(requests) || requests.length > 50) {
        throw new Error("Provide up to 50 queued request IDs.");
    }
    const normalized = requests.map(normalizeBatchStatusRequest_);
    if (
        new Set(normalized.map(({ requestId }) => requestId)).size !==
        normalized.length
    ) {
        throw new Error("Queued request IDs must be unique.");
    }

    const spreadsheet = getGardenSpreadsheet_();
    const history = requireSheet_(spreadsheet, GARDEN_LOGGER.historySheet);
    assertHeaders_(history, HISTORY_HEADERS, 1);
    ensureHistoryRequestIdColumn_(history);
    const snapshot = historyObservationSnapshot_(history);
    return normalized.map((request) =>
        savedRequestStatusFromSnapshot_(snapshot, request)
    );
}

/** @param {unknown} request @returns {GardenBatchStatusRequest} */
function normalizeBatchStatusRequest_(request) {
    if (typeof request === "string") {
        return { requestId: normalizeRequestId_(request, true) };
    }
    const payload = isGardenEntryPayload_(request) ? request : {};
    const requestId = normalizeRequestId_(
        request ? payload.requestId : request,
        true
    );
    const plantId = cleanText_(payload.plantId);
    const rawExpectedCount = payload.expectedCount;
    if (rawExpectedCount === undefined || rawExpectedCount === null) {
        return { requestId, plantId };
    }
    const expectedCount = Number(rawExpectedCount);
    if (
        !Number.isInteger(expectedCount) ||
        expectedCount < 1 ||
        expectedCount > WEB_EVENT_OPTIONS.length + 1
    ) {
        throw new Error(
            `Expected History rows must be an integer from 1 to ${WEB_EVENT_OPTIONS.length + 1}.`
        );
    }
    return { requestId, plantId, expectedCount };
}

/** @param {GardenHistorySnapshot} snapshot @param {GardenBatchStatusRequest} request */
function savedRequestStatusFromSnapshot_(snapshot, request) {
    const entries = snapshot.rowsByRequest.get(request.requestId) || [];
    const expectedCount = request.expectedCount;
    const includeShape =
        Boolean(request.plantId) || expectedCount !== undefined;
    if (!entries.length) {
        return {
            state: "missing",
            requestId: request.requestId,
            ...(includeShape ? { savedCount: 0 } : {}),
            ...(expectedCount !== undefined ? { expectedCount } : {}),
        };
    }

    const firstRow = entries[0]?.rowNumber;
    const contiguous =
        firstRow !== undefined &&
        entries.every((entry, index) => entry.rowNumber === firstRow + index);
    const completeEntries = entries.filter(
        ({ values }) =>
            values[0] instanceof Date &&
            cleanText_(values[1]) &&
            cleanText_(values[2]) &&
            (!request.plantId || cleanText_(values[1]) === request.plantId)
    );
    const expectedShape =
        (expectedCount === undefined || entries.length === expectedCount) &&
        completeEntries.length === entries.length;
    const state = contiguous && expectedShape ? "saved" : "incomplete";
    return {
        state,
        requestId: request.requestId,
        ...(includeShape ? { savedCount: completeEntries.length } : {}),
        ...(expectedCount !== undefined ? { expectedCount } : {}),
    };
}

/** @param {GoogleAppsScript.Events.SheetsOnEdit | null} [event] @returns {void} */
function onEdit(event) {
    if (!event?.range) {
        return;
    }

    const range = event.range;
    const sheet = range.getSheet();
    if (sheet.getName() !== GARDEN_LOGGER.quickLogSheet) {
        return;
    }

    if (
        range.getRow() === GARDEN_LOGGER.bulkControlRow &&
        range.getColumn() === GARDEN_LOGGER.saveColumn &&
        event.value === "TRUE"
    ) {
        applyBulkEvent_(sheet);
        return;
    }

    if (
        range.getRow() >= GARDEN_LOGGER.firstInputRow &&
        range.getLastRow() >= GARDEN_LOGGER.firstInputRow
    ) {
        stampEntryStartedAt_(sheet, range);
        if (range.getNumRows() === 1 && range.getNumColumns() === 1) {
            updateInferredEvent_(sheet, range.getRow(), range.getColumn());
        }
    }

    if (
        range.getRow() < GARDEN_LOGGER.firstInputRow ||
        range.getColumn() !== GARDEN_LOGGER.saveColumn ||
        event.value !== "TRUE"
    ) {
        return;
    }

    const lock = LockService.getScriptLock();
    if (!lock.tryLock(GARDEN_LOGGER.lockTimeoutMs)) {
        markSaveError_(
            range,
            "Another reading is finishing. This row was not cleared; wait a few seconds and tap Save again."
        );
        return;
    }

    try {
        archiveQuickLogRow_(sheet, range.getRow());
    } catch (error) {
        markSaveError_(
            range,
            error instanceof Error ? error.message : String(error)
        );
    } finally {
        flushAndReleaseLock_(lock);
    }
}

function installGardenLogger() {
    const spreadsheet = SpreadsheetApp.getActive();
    const quickLog = requireSheet_(spreadsheet, GARDEN_LOGGER.quickLogSheet);
    const history = requireSheet_(spreadsheet, GARDEN_LOGGER.historySheet);

    ensureQuickLogWaterColumns_(quickLog);
    assertHeaders_(quickLog, QUICK_LOG_HEADERS, GARDEN_LOGGER.headerRow);
    assertHeaders_(history, HISTORY_HEADERS, 1);
    const scriptTimeZone = Session.getScriptTimeZone();
    const spreadsheetTimeZone = spreadsheet.getSpreadsheetTimeZone();
    if (scriptTimeZone !== spreadsheetTimeZone) {
        throw new Error(
            `Apps Script timezone (${scriptTimeZone}) must match the spreadsheet timezone (${spreadsheetTimeZone}).`
        );
    }
    const bootstrap = getWebAppBootstrap();
    assertUniquePlantIds_(bootstrap.plants);
    ensureHistoryRequestIdColumn_(history);
    ensureHistoryDetailColumns_(history);
    ensureHistoryProvenanceColumns_(history);
    ensureHistoryMeasurementColumns_(history, true);
    ensureHistoryRotationColumns_(history, true);
    ensureHistoryWaterColumns_(history, true);
    ensureHistoryHumidityColumn_(history, true);
    ensureHistoryLightColumns_(history, true);
    ensureHistoryCareColumns_(history, true);
    ensureHistoryRotationFacingColumns_(history, true);
    ensureHistoryAnchors_(spreadsheet);
    ensureWateringMapFeed_(spreadsheet);
    ensureHistoryView_(spreadsheet);
    const appEntries = requireSheet_(
        spreadsheet,
        GARDEN_LOGGER.appSheetEntriesSheet
    );
    ensureAppSheetEntryColumns_(appEntries, true);
    ensureQuickLogWaterColumns_(quickLog, true);
    ensureQuickLogValidations_(quickLog);
    ensureWarningOnlyProtection_(
        quickLog,
        GARDEN_LOGGER.firstInputRow,
        1,
        bootstrap.plants.length,
        2,
        "Garden logger managed Quick log identity columns (A:B)"
    );
    const historyDataRows = Math.max(1, history.getMaxRows() - 1);
    ensureWarningOnlyProtection_(
        history,
        2,
        GARDEN_LOGGER.historyHelperStartColumn,
        historyDataRows,
        GARDEN_LOGGER.historyHelperColumns,
        "Garden logger derived helper formulas (M:O)"
    );
    ensureWarningOnlyProtection_(
        history,
        2,
        GARDEN_LOGGER.requestIdColumn,
        historyDataRows,
        1,
        "Garden logger retry keys (P)"
    );
    ensureWarningOnlyProtection_(
        history,
        2,
        GARDEN_LOGGER.historyProvenanceStartColumn,
        historyDataRows,
        6,
        "Garden logger observation identity and correction provenance (AA:AF)"
    );
    ensureWarningOnlyProtection_(
        history,
        2,
        GARDEN_LOGGER.historyProvenanceStartColumn +
            GARDEN_LOGGER.historyProvenanceColumns -
            1,
        historyDataRows,
        1,
        "Garden logger active/removed record status (AJ)"
    );
    ensureWarningOnlyProtection_(
        history,
        2,
        GARDEN_LOGGER.historyMeasurementStartColumn + 1,
        historyDataRows,
        2,
        "Garden logger derived inch conversions (AL:AM)"
    );
    history.hideColumns(GARDEN_LOGGER.requestIdColumn);
    history.hideColumns(GARDEN_LOGGER.historyProvenanceStartColumn, 6);
    quickLog.hideColumns(GARDEN_LOGGER.weightStateColumn);
    history.hideColumns(GARDEN_LOGGER.historyWeightStateColumn);
    const historyView = requireSheet_(
        spreadsheet,
        GARDEN_LOGGER.historyViewSheet
    );
    historyView.hideColumns(GARDEN_LOGGER.historyWeightStateColumn);

    PropertiesService.getDocumentProperties().setProperties({
        gardenLoggerVersion: GARDEN_LOGGER.version,
        gardenLoggerInstalledAt: new Date().toISOString(),
    });

    quickLog
        .getRange("E4")
        .setNote(
            "Optional main event. Weight infers Weigh; height or width infers Measure. A weight saved with Water is Wet; otherwise the first positive weight within five days after Water is Wet. The last eligible non-Wet weight before a later Water is Dry; other weights remain Routine."
        );
    quickLog
        .getRange("D4")
        .setNote(
            "Automatically stamped when the first unsaved entry is made on this plant row. You can edit it for a backdated observation."
        );
    quickLog
        .getRange("C4")
        .setNote(
            `Garden logger ${GARDEN_LOGGER.version} verified. One Save tap can archive multiple event rows.`
        );
    spreadsheet.toast(
        `Logger ${GARDEN_LOGGER.version} is ready. Weight state is inferred automatically. Choose the new cardinal facing for rotations; the amount is calculated when the previous facing is known.`,
        "Garden logger verified",
        6
    );
}

function installAppSheetIntake() {
    const spreadsheet = getGardenSpreadsheet_();
    const entries = requireSheet_(
        spreadsheet,
        GARDEN_LOGGER.appSheetEntriesSheet
    );
    const entryColumnsChanged = ensureAppSheetEntryColumns_(entries, true);
    const bulk = installAppSheetBulkSheet();
    return { entryColumnsChanged, bulk };
}

/**
 * Rebuilds the human-facing Dashboard, Baselines, and active workbook pages.
 * Canonical History and writable intake data are never rewritten here.
 */
function refreshGardenWorkbook() {
    const spreadsheet = getGardenSpreadsheet_();
    const plants = workbookPlantRecords_(spreadsheet);
    refreshBaselineView_(spreadsheet, plants);
    refreshDashboardView_(spreadsheet, plants);
    plants.forEach((plant, index) =>
        refreshPlantPage_(spreadsheet, plants, index, plant)
    );
    organizeWorkbookSheets_(spreadsheet);
    SpreadsheetApp.flush();
    spreadsheet.toast(
        `Dashboard, Baselines, and ${plants.length} plant pages were refreshed for logger ${GARDEN_LOGGER.version}.`,
        "Garden workbook refreshed",
        8
    );
    return {
        loggerVersion: GARDEN_LOGGER.version,
        plantPages: plants.length,
        baselineColumns: BASELINE_VIEW_HEADERS.length,
        dashboardColumns: DASHBOARD_VIEW_HEADERS.length,
    };
}

/**
 * Refreshes P01-P10 without rebuilding the shared workbook views.
 * Use the page batches when a complete workbook refresh exceeds the Apps
 * Script execution or Google Sheets service limit.
 */
function refreshGardenWorkbookPages01To10() {
    return refreshGardenWorkbookPageRange_(0, 10);
}

/** Refreshes P11-P20 without rebuilding the shared workbook views. */
function refreshGardenWorkbookPages11To20() {
    return refreshGardenWorkbookPageRange_(10, 20);
}

/** Refreshes P21-P30 without rebuilding the shared workbook views. */
function refreshGardenWorkbookPages21To30() {
    return refreshGardenWorkbookPageRange_(20, 30);
}

/** Refresh the two active houseplant pages after the owner-approved reassignment. */
function refreshGardenWorkbookPages31To32() {
    return refreshGardenWorkbookPageRange_(30, 32);
}

/** Refreshes the two new mesemb pots without rebuilding shared views. */
function refreshGardenWorkbookPages35To36() {
    return refreshGardenWorkbookPageRange_(32, 34);
}

/** Refreshes P37 without rebuilding the shared workbook views. */
function refreshGardenWorkbookPage37() {
    return refreshGardenWorkbookPageRange_(34, 35);
}

/** Refreshes P38 without rebuilding the shared workbook views. */
function refreshGardenWorkbookPage38() {
    return refreshGardenWorkbookPageRange_(35, 36);
}

/** Refreshes P39 without rebuilding the shared workbook views. */
function refreshGardenWorkbookPage39() {
    return refreshGardenWorkbookPageRange_(36, 37);
}

/** Refreshes P40 without rebuilding the shared workbook views. */
function refreshGardenWorkbookPage40() {
    return refreshGardenWorkbookPageRange_(37, 38);
}

/** Refreshes P41 without rebuilding the shared workbook views. */
function refreshGardenWorkbookPage41() {
    return refreshGardenWorkbookPageRange_(38, 39);
}

/** Retains the retired entry point for stale callers. */
function refreshGardenWorkbookPages33To34() {
    throw new Error(
        "P33 and P34 are retired; refresh active P31/P32 pages instead."
    );
}

/** @param {number} startIndex @param {number} endIndex */
function refreshGardenWorkbookPageRange_(startIndex, endIndex) {
    const spreadsheet = getGardenSpreadsheet_();
    const plants = workbookPlantRecords_(spreadsheet);
    const pageBatch = plants.slice(startIndex, endIndex);
    pageBatch.forEach((plant, batchIndex) =>
        refreshPlantPage_(spreadsheet, plants, startIndex + batchIndex, plant)
    );
    organizeWorkbookSheets_(spreadsheet);
    SpreadsheetApp.flush();
    const firstPage = pageBatch[0];
    const lastPage = pageBatch.at(-1);
    if (!firstPage || !lastPage)
        throw new Error("No plant pages were selected for refresh.");
    const firstPlant = firstPage.id;
    const lastPlant = lastPage.id;
    spreadsheet.toast(
        `${firstPlant}-${lastPlant} pages were refreshed for logger ${GARDEN_LOGGER.version}.`,
        "Garden plant pages refreshed",
        8
    );
    return {
        loggerVersion: GARDEN_LOGGER.version,
        firstPlant,
        lastPlant,
        plantPages: pageBatch.length,
    };
}

/** @param {GardenSpreadsheet} spreadsheet @returns {GardenWorkbookPlant[]} */
function workbookPlantRecords_(spreadsheet) {
    const tracker = requireSheet_(spreadsheet, GARDEN_LOGGER.plantTrackerSheet);
    const rowCount = Math.max(0, tracker.getLastRow() - 1);
    const range = tracker.getRange(
        2,
        1,
        rowCount,
        GARDEN_LOGGER.currentLabelColumn
    );
    const values = range.getDisplayValues();
    const formulas = range.getFormulas();
    /** @type {Map<string, GardenWorkbookPlant>} */
    const byId = new Map();
    values.forEach((row, index) => {
        const id = cleanText_(row[0]);
        if (!id) return;
        byId.set(id, {
            id,
            name: cleanText_(row[1]) || id,
            scientificName: cleanText_(row[2]),
            label: cleanText_(row[GARDEN_LOGGER.currentLabelColumn - 1]),
            fieldGuideUrl: fieldGuideUrlForRow_(formulas[index]),
            trackerRow: index + 2,
        });
    });
    const plants = APP_SHEET_BULK_PLANTS.map((id) => byId.get(id));
    const missing = APP_SHEET_BULK_PLANTS.filter((id) => !byId.has(id));
    if (missing.length) {
        throw new Error(
            `Plant tracker is missing workbook pages for: ${missing.join(", ")}.`
        );
    }
    return plants.filter((plant) => plant !== undefined);
}

const DRY_DOWN_MODEL_HEADERS = Object.freeze([
    "Plant ID",
    "Pot setup",
    "Completed dry (g)",
    "Current wet (g)",
    "Current-cycle points",
    "Learned cycles",
    "Modeled loss (g/day)",
    "Forecast date",
    "Window start",
    "Window end",
    "Forecast basis",
    "Trend readiness",
    "Trend review",
    "Current fit",
    "Recommended water date",
    "Watering guidance",
    "Last weight change (g)",
    "Last interval loss (g/day)",
    "Average of last 3 weights (g)",
    "Average change across last 3 weights (g)",
    "Last 3 readings loss (g/day)",
    "Curve inspection",
]);

/**
 * One range calculation for the entire collection, not one server call per cell.
 * Input columns: serial date, plant, event, recorded state, grams, setup,
 * request ID, batch ID, record status, watering application, quality, method,
 * observation ID, and corrected observation ID. Older 12-column calls remain valid.
 * Dates are numeric Sheets serials so the workbook timezone survives round trips.
 * No services, volatile inputs, stored state, or writes to History are involved.
 * @param {GardenHistoryRow[]} history
 * @param {GardenCell | GardenCell[][]} plantIds
 * @returns {GardenDryDownRow[]}
 * @customfunction
 */
function GARDEN_DRY_DOWN(history, plantIds) {
    // Sheets supplies a scalar for a one-cell range, even when written A1:A1.
    const ids = Array.isArray(plantIds) ? plantIds : [[plantIds]];
    const grouped = dryDownRecordsByPlant_(history);
    return ids
        .filter(([id]) => cleanText_(id))
        .map(([id]) =>
            dryDownOutputRow_(cleanText_(id), grouped.get(cleanText_(id)) || [])
        );
}

/** @param {GardenHistoryRow[]} history @returns {Map<string, DryDownRecord[]>} */
function dryDownRecordsByPlant_(history) {
    /** @type {Map<string, DryDownRecord[]>} */
    const grouped = new Map();
    const correctionOrder = correctionRecordContext_(
        history.map((row, index) => ({
            index,
            id: cleanText_(row[12]),
            corrects: cleanText_(row[13]),
            plant: cleanText_(row[1]),
            event: cleanText_(row[2]),
            setup: positiveIntegerOrDefault_(row[5], 1),
            active: row[8] !== "Removed",
        }))
    ).order;
    history.forEach((row, index) => {
        const id = cleanText_(row[1]);
        if (!id || row[8] === "Removed") return;
        const records = grouped.get(id) || [];
        const date = typeof row[0] === "number" ? row[0] : 0;
        const setup = positiveIntegerOrDefault_(row[5], 1);
        // Retain setup markers even when the event has no usable weight/date.
        records.push({
            index: correctionOrder[index] ?? index,
            date,
            setup,
            event: cleanText_(row[2]),
            weight: typeof row[4] === "number" ? row[4] : 0,
            save: cleanText_(row[7] || row[6]),
            application: cleanText_(row[9]),
            estimated: /estimat/i.test(String(row[10]) + " " + String(row[11])),
        });
        grouped.set(id, records);
    });
    return grouped;
}

/** @param {string} id @param {DryDownRecord[]} records @returns {GardenDryDownRow} */
function dryDownOutputRow_(id, records) {
    const plantId = cleanText_(id);
    const model = dryDownModelForPlant_(records);
    const watering = wateringRecommendation_(plantId, model);
    const output = dryDownPolicyOutput_(plantId, model);
    return [
        plantId,
        model.setup,
        output.dry,
        output.wet,
        model.count,
        model.learned,
        output.loss,
        output.date,
        output.early,
        output.late,
        output.basis,
        output.readiness,
        output.review,
        output.fit,
        watering.date,
        watering.guidance,
        ...model.recent,
        output.inspection,
    ];
}

/** @param {string} plantId @param {GardenDryDownModel} model @returns {GardenDryDownModel} */
function dryDownPolicyOutput_(plantId, model) {
    if (plantId === "P38") {
        return {
            ...model,
            dry: "",
            wet: "",
            loss: "",
            date: "",
            early: "",
            late: "",
            basis: "Closed-jar terrarium",
            readiness:
                "Closed-jar terrarium; inspect enclosure, substrate and plants",
            inspection:
                "Closed-jar terrarium; no weight-based watering trigger",
        };
    }
    if (["P28", "P35", "P36"].includes(plantId)) {
        return {
            ...model,
            date: "",
            early: "",
            late: "",
            basis:
                model.basis === "Need a watering"
                    ? "No watering recorded"
                    : model.basis,
            readiness: "Manual leaf-cycle readiness; weigh when useful",
            inspection: "Leaf-cycle check only",
        };
    }
    if (["P39", "P40", "P41"].includes(plantId)) {
        return {
            ...model,
            dry: "",
            wet: "",
            loss: "",
            date: "",
            early: "",
            late: "",
            fit: "",
            basis: "Manual houseplant care",
            readiness: "Manual houseplant readiness; weigh when useful",
            review: "Manual substrate and plant-condition check",
            inspection:
                "Manual houseplant care; no weight-based watering trigger",
        };
    }
    if (["P31", "P32"].includes(plantId)) {
        return {
            ...model,
            basis:
                model.basis === "Need a watering"
                    ? "No watering recorded"
                    : model.basis,
            readiness: "Manual houseplant readiness; weigh when useful",
            inspection:
                "Manual houseplant readiness; no cactus dry-out trigger",
        };
    }
    if (plantId === "P21") {
        return { ...model, inspection: "Check upper 2 in of mix" };
    }
    return model;
}

// Menu actions, scoped installers, and formula builders called by workbook-audit.mjs.
/* exported installWateringRecommendations, appPlantChartsFormula_,
   plantChartHelperFormula_, installDashboardWeightCounts, openQuickLog, openHistory */

/**
 * Conditional planning dates, not automatic watering instructions. A completed
 * pre-water weight is not proof of bone-dry soil. The learned dry-down curve
 * updates the date; it cannot learn an optimal drought delay from watering
 * timestamps without independent root-zone and plant-condition evidence.
 * @param {string} plantId
 * @param {GardenDryDownModel} model
 * @returns {GardenWateringRecommendation}
 */
function wateringRecommendation_(plantId, model) {
    if (ARCHIVED_PLANT_IDS.includes(plantId)) {
        return {
            date: "",
            guidance: "Retired plant ID; no care recommendation.",
        };
    }
    /** @type {Record<string, string>} */
    const manual = {
        P38: "Closed-jar terrarium; inspect enclosure, substrate and plants. Record humidity and weight as observations; do not use a cactus dry reference, plateau, or full-dry cycle as permission to water.",
        P21: "Inspect upper 2 in of mix; water when dry there. Do not wait for the whole root ball to become bone dry.",
        P31: "Allow the mix to partially dry before watering and draining. Do not wait for the whole root ball to become bone dry or use a cactus dry reference or plateau as permission to water.",
        P39: "Keep lightly moist with good drainage; check the upper mix and root zone as the surface begins to dry. Avoid saturation and whole-pot drought; do not use a cactus dry-weight plateau.",
        P41: "Allow partial drying; check below the surface and confirm drainage. Avoid persistently wet roots and prolonged whole-pot drought; do not use a cactus dry-weight plateau.",
        P40: "Allow partial drying; check below the surface and confirm drainage. Avoid persistently wet roots and prolonged whole-pot drought; do not use a cactus dry-weight plateau.",
        P32: "Allow the upper 1–2 in of mix to dry before watering and draining. Do not wait for the whole root ball to become bone dry or use a cactus dry reference or plateau as permission to water.",
        P28: "Inspect inner-leaf firmness and leaf replacement. A dry pot or wrinkled old leaves alone do not mean water.",
        P35: "Inspect each Lithops pair and its leaf-replacement stage. Do not water during leaf replacement; dry pot weight, a plateau, or wrinkled old leaves alone do not establish readiness for the shared pot.",
        P36: "Inspect inner-leaf firmness and leaf replacement. A dry pot, a plateau, or wrinkled old leaves alone do not mean water; assess the current leaf cycle and substrate before watering.",
    };
    const manualGuidance = manual[plantId];
    if (manualGuidance) {
        return { date: "", guidance: manualGuidance };
    }
    if (!APP_SHEET_BULK_PLANTS.includes(plantId)) {
        return {
            date: "",
            guidance: "No verified watering rule — inspect plant.",
        };
    }
    const guidance = wateringReadinessGuidance_(plantId);
    if (
        typeof model.date !== "number" ||
        !Number.isFinite(model.date) ||
        model.date <= 0
    ) {
        return { date: "", guidance: model.basis + ". " + guidance };
    }
    return {
        date: Math.floor(model.date),
        guidance:
            (model.inspection?.startsWith("Inspect now")
                ? "Inspect moisture now; this is not proof of dryness. "
                : "Estimated; confirm readiness first. ") + guidance,
    };
}

/** @param {string} plantId @returns {string} */
function wateringReadinessGuidance_(plantId) {
    if (plantId === "P22") {
        return "During active growth, let much of the mix dry; no extra drought delay. If resting, inspect before watering.";
    }
    if (["P19", "P20", "P30"].includes(plantId)) {
        return "Confirm the shared root zone is dry, inspect every component, and verify drainage before a thorough watering; no fixed extra dry days.";
    }
    return "Confirm the root zone is dry and the plant is ready; reduce watering during rest. No fixed extra dry days.";
}

/** @param {DryDownRecord} left @param {DryDownRecord} right @returns {boolean} */
function dryDownRecordsShareSave_(left, right) {
    return left.save && right.save
        ? left.save === right.save
        : left.date === right.date;
}

/**
 * Locate the first sorted weight at or after a date/index boundary.
 * @param {DryDownRecord[]} weights
 * @param {number} date
 * @param {number} index
 * @param {boolean} [after]
 * @returns {number}
 */
function dryDownWeightBoundary_(weights, date, index, after = false) {
    let low = 0;
    let high = weights.length;
    while (low < high) {
        const middle = Math.floor((low + high) / 2);
        const record = weights[middle];
        if (!record) {
            throw new Error("Missing weight at a calculated cycle boundary.");
        }
        if (
            record.date < date ||
            (record.date === date &&
                (record.index < index || (after && record.index === index)))
        ) {
            low = middle + 1;
        } else {
            high = middle;
        }
    }
    return low;
}

/** @param {DryDownRecord[]} records @returns {GardenDryDownCycle[]} */
function dryDownCycles_(records) {
    const ordered = records
        .filter((r) => Number.isFinite(r.date) && r.date > 0)
        .sort((a, b) => a.date - b.date || a.index - b.index);
    const weights = ordered.filter(
        (r) =>
            r.event === "Weigh" &&
            Number.isFinite(r.weight) &&
            r.weight > 0 &&
            !r.estimated
    );
    const waterings = ordered.filter((r) => r.event === "Water");
    /** @type {GardenDryDownCycle[]} */
    const cycles = waterings.map((water, index) => {
        const next = waterings[index + 1];
        // Save identity wins over row ordering (Weigh can precede Water).
        const end = next
            ? dryDownWeightBoundary_(weights, next.date, next.index)
            : weights.length;
        const windowEnd = Math.min(
            end,
            dryDownWeightBoundary_(
                weights,
                water.date + WET_WEIGHT_WINDOW_DAYS,
                Infinity
            )
        );
        const windowStart = dryDownWeightBoundary_(
            weights,
            water.date,
            -Infinity
        );
        const afterWater = dryDownWeightBoundary_(
            weights,
            water.date,
            water.index,
            true
        );
        /** @param {DryDownRecord} r @returns {boolean} */
        const outsideNextSave = (r) =>
            !next || !dryDownRecordsShareSave_(r, next);
        /** @type {DryDownRecord | undefined} */
        let wet;
        for (let i = windowEnd - 1; i >= windowStart; i -= 1) {
            const record = weights[i];
            if (
                record &&
                dryDownRecordsShareSave_(record, water) &&
                outsideNextSave(record)
            ) {
                wet = record;
                break;
            }
        }
        if (!wet) {
            for (let i = afterWater; i < windowEnd; i += 1) {
                const record = weights[i];
                if (record && outsideNextSave(record)) {
                    wet = record;
                    break;
                }
            }
        }
        const start = wet
            ? dryDownWeightBoundary_(weights, wet.date, wet.index)
            : afterWater;
        const points = weights.slice(start, end).filter(outsideNextSave);
        return { water, next, wet, points, dry: null, beforeDry: undefined };
    });
    const wetIndices = new Set(
        cycles.flatMap((c) => (c.wet ? [c.wet.index] : []))
    );
    /** @type {DryDownRecord | null} */
    let previous = null;
    cycles.forEach((cycle) => {
        const start = previous
            ? dryDownWeightBoundary_(
                  weights,
                  previous.date,
                  previous.index,
                  true
              )
            : 0;
        const end = dryDownWeightBoundary_(
            weights,
            cycle.water.date,
            cycle.water.index
        );
        for (let i = end - 1; i >= start; i -= 1) {
            const record = weights[i];
            if (
                record &&
                !wetIndices.has(record.index) &&
                !dryDownRecordsShareSave_(record, cycle.water)
            ) {
                cycle.beforeDry = record;
                break;
            }
        }
        previous = cycle.water;
    });
    cycles.forEach((cycle, index) => {
        cycle.dry = cycles[index + 1]?.beforeDry || null;
    });
    return cycles;
}

/**
 * Log-linear exponential fit with an observed endpoint and a small positive
 * noise band. The asymptote is dry - tolerance, not zero whole-pot weight.
 * This permits a measured completed endpoint in a log fit without log(0).
 * @param {DryDownRecord[]} points
 * @param {number} dry
 * @param {number} tolerance
 * @returns {GardenDryDownCurve}
 */
function fitDryDownCurve_(points, dry, tolerance) {
    const unique = new Map(points.map((p) => [p.date, p]));
    const recent = [...unique.values()]
        .sort((a, b) => a.date - b.date)
        .slice(-12);
    const empty = {
        count: recent.length,
        span: 0,
        fit: 0,
        decay: 0,
        error: 0,
        gain: false,
    };
    const [first, ...remaining] = recent;
    const last = remaining.at(-1);
    if (!first || !last) return empty;
    const span = last.date - first.date;
    const gain = recent.some((p, i) => {
        const previous = recent[i - 1];
        return (
            previous !== undefined &&
            p.weight - previous.weight > Math.max(2, tolerance * 2)
        );
    });
    const floor = dry - tolerance;
    if (span < 1 || recent.some((p) => p.weight <= floor)) {
        return { ...empty, span, gain };
    }
    const coordinates = recent.map((p) => ({
        x: p.date - first.date,
        y: Math.log(p.weight - floor),
    }));
    const xMean =
        coordinates.reduce((sum, point) => sum + point.x, 0) /
        coordinates.length;
    const yMean =
        coordinates.reduce((sum, point) => sum + point.y, 0) /
        coordinates.length;
    const xx = coordinates.reduce((sum, { x }) => sum + (x - xMean) ** 2, 0);
    const yy = coordinates.reduce((sum, { y }) => sum + (y - yMean) ** 2, 0);
    const xy = coordinates.reduce(
        (sum, { x, y }) => sum + (x - xMean) * (y - yMean),
        0
    );
    const slope = xy / xx;
    const fit = yy > 0 ? Math.min(1, xy ** 2 / (xx * yy)) : 0;
    const residualError = coordinates.reduce(
        (sum, { x, y }) => sum + (y - yMean - slope * (x - xMean)) ** 2,
        0
    );
    const error =
        recent.length > 2 && slope !== 0
            ? Math.sqrt(residualError / (recent.length - 2) / xx) /
              Math.abs(slope)
            : 1;
    return { count: recent.length, span, fit, decay: -slope, error, gain };
}

/** @param {GardenDryDownCurve} curve @returns {boolean} */
function usableDryDownCurve_(curve) {
    return (
        curve.count >= 4 &&
        curve.span >= 3 &&
        curve.fit >= 0.6 &&
        curve.decay > 0 &&
        !curve.gain
    );
}

/** @param {DryDownRecord} water @returns {boolean} */
function fullWateringForForecast_(water) {
    // Blank is the legacy contract; do not invent an application in History.
    return ["", "Flood / soak-through", "Thorough"].includes(water.application);
}

/**
 * @param {GardenDryDownCycle[]} cycles
 * @param {GardenDryDownCycle} current
 * @returns {GardenLearnedDryDownCurve[]}
 */
function learnedDryDownCurves_(cycles, current) {
    return cycles
        .slice(0, -1)
        .flatMap((cycle) => {
            const endpoint = cycle.dry;
            if (
                !cycle.wet ||
                !endpoint ||
                !cycle.next ||
                !fullWateringForForecast_(cycle.water) ||
                !fullWateringForForecast_(cycle.next) ||
                current.water.date - endpoint.date > 180
            )
                return [];
            const capacity = cycle.wet.weight - endpoint.weight;
            if (capacity <= Math.max(5, cycle.wet.weight * 0.01)) return [];
            const curve = fitDryDownCurve_(
                cycle.points,
                endpoint.weight,
                Math.max(2, capacity * 0.05)
            );
            if (!usableDryDownCurve_(curve)) return [];
            return [{ ...curve, ended: endpoint.date }];
        })
        .slice(-5);
}

/** @param {DryDownRecord[]} records @returns {GardenDryDownModel} */
function dryDownModelForPlant_(records) {
    const setup = Math.max(1, ...records.map((r) => r.setup));
    const setupRecords = records.filter((r) => r.setup === setup);
    const cycles = dryDownCycles_(setupRecords);
    const current = cycles.at(-1);
    /** @type {GardenDryDownModel} */
    const model = {
        setup,
        dry: "",
        wet: "",
        count: 0,
        learned: 0,
        loss: "",
        date: "",
        early: "",
        late: "",
        basis: "Need a watering",
        readiness: "Need 4 post-water weights",
        review: "No trend",
        fit: "",
        recent: recentWeightMetrics_(current?.points || []),
        inspection: "Collecting current-cycle readings",
    };
    // An undated boundary cannot be placed before or after the visible curve.
    // Match the descriptive activity summary: do not silently reuse old data.
    if (
        setupRecords.some(
            (r) =>
                ["Water", "Repot"].includes(r.event) &&
                (!Number.isFinite(r.date) || r.date <= 0)
        )
    )
        return {
            ...model,
            recent: ["", "", "", "", ""],
            basis: "Undated watering / repot — check records",
            readiness: "Resolve the cycle boundary",
            review: "Invalid cycle boundary",
            inspection: "Check watering / repot dates",
        };
    if (!current) return model;
    const completedDry = cycles.map((c) => c.beforeDry).findLast(Boolean);
    model.dry = completedDry ? completedDry.weight : "";
    model.wet = current.wet ? current.wet.weight : "";
    model.count = new Set(current.points.map((p) => p.date)).size;
    model.inspection = cycleInspection_(
        current.points,
        current.wet ? model.dry : "",
        current.water.date
    );
    if (!fullWateringForForecast_(current.water)) {
        return {
            ...model,
            basis: "Partial / spot watering — reweigh",
            readiness: "Full-cycle forecast not applicable",
            inspection: "Partial watering — inspect moisture directly",
        };
    }
    if (model.inspection.startsWith("Unexpected gain"))
        return {
            ...model,
            basis: "Current cycle differs — reweigh",
            readiness: "Reweigh current cycle",
            review: model.inspection,
        };
    if (!current.wet)
        return (
            observedInspectionModel_(model, current) || {
                ...model,
                basis: "Need a wet weight within 5 days",
                readiness: "Need a wet weight within 5 days",
            }
        );
    if (!completedDry)
        return (
            observedInspectionModel_(model, current) || {
                ...model,
                basis: "Need a completed dry cycle",
                readiness: "Need a completed dry cycle",
            }
        );
    const capacity = current.wet.weight - completedDry.weight;
    if (capacity <= Math.max(5, current.wet.weight * 0.01)) {
        return (
            observedInspectionModel_(model, current) || {
                ...model,
                basis: "Recheck wet / dry anchors",
                readiness: "Recheck wet / dry anchors",
                inspection:
                    "Check wet-weight timing / reference; no reliable moisture conclusion",
            }
        );
    }
    const tolerance = Math.max(2, capacity * 0.05);
    const curve = fitDryDownCurve_(
        current.points,
        completedDry.weight,
        tolerance
    );
    model.fit = curve.count >= 2 ? curve.fit : "";
    const learned = learnedDryDownCurves_(cycles, current);
    model.learned = learned.length;
    const supported = usableDryDownCurve_(curve);
    model.readiness = dryDownCurrentReadiness_(curve, supported);
    const inspection = observedInspectionModel_(model, current);
    if (inspection) return inspection;
    if (dryDownCurveContradicts_(curve)) {
        return {
            ...model,
            basis: "Current cycle differs — reweigh",
            review: curve.gain
                ? "Unexpected gain — check setup"
                : "Recheck curve",
        };
    }
    if (!supported && learned.length === 0) {
        return { ...model, basis: model.readiness };
    }
    return applyDryDownForecast_(
        model,
        {
            currentDate: current.water.date,
            dry: completedDry.weight,
            latest: current.points.reduce((_, point) => point, current.wet),
        },
        curve,
        learned,
        tolerance,
        supported
    );
}

/**
 * Observation-based inspection can stand without a calibrated future forecast.
 * All callers have already rejected partial waterings and unexpected gains.
 * @param {GardenDryDownModel} model
 * @param {GardenDryDownCycle} current
 * @returns {GardenDryDownModel | null}
 */
function observedInspectionModel_(model, current) {
    const latest = current.points.at(-1);
    if (!latest || !model.inspection.startsWith("Inspect now")) return null;
    const both = model.inspection.includes("reference +");
    const plateau = model.inspection.includes("plateau");
    return {
        ...model,
        date: latest.date,
        early: latest.date,
        late: latest.date + 1,
        basis: both
            ? "Reference reached + observed plateau — inspect moisture"
            : plateau
              ? "Observed plateau — inspect moisture"
              : "Previous weight reference reached — inspect moisture",
        readiness: "Inspection supported by current weights",
        review: "OK",
    };
}

/**
 * Observed metrics use distinct timestamps in the current watering cycle only.
 * Changes are signed (new minus old); loss rates are positive for drying.
 * Three-point daily loss is elapsed-time weighted, never a mean of unequal
 * interval rates. A weight mean has no meaningful grams-per-day equivalent.
 * @param {DryDownRecord[]} points
 * @returns {GardenRecentWeightMetrics}
 */
function recentWeightMetrics_(points) {
    const recent = [...new Map(points.map((p) => [p.date, p])).values()]
        .sort((a, b) => a.date - b.date)
        .slice(-3);
    const latest = recent.at(-1);
    const previous = recent.at(-2);
    const first = recent[0];
    if (!latest || !previous) return ["", "", "", "", ""];
    const change = latest.weight - previous.weight;
    const loss = -change / (latest.date - previous.date);
    if (recent.length < 3 || !first) return [change, loss, "", "", ""];
    return [
        change,
        loss,
        recent.reduce((sum, p) => sum + p.weight, 0) / 3,
        (latest.weight - first.weight) / 2,
        (first.weight - latest.weight) / (latest.date - first.date),
    ];
}

/**
 * Practical inspection heuristic, not a validated soil-moisture classifier.
 * Independent reference and plateau evidence at the latest observation.
 * Four time-spaced tail readings span 2-10 days, after a measured earlier
 * decline of at least a day beginning 24 hours after watering. There is no
 * seven-day lockout. The 2 g allowance is measurement noise, not a dry cutoff.
 * @param {DryDownRecord[]} points
 * @param {GardenOptionalNumber} dry
 * @param {number} [waterDate]
 * @returns {string}
 */
function cycleInspection_(points, dry, waterDate) {
    return cycleInspectionEvidence_(points, dry, waterDate).inspection;
}

/**
 * @param {DryDownRecord[]} points
 * @param {GardenOptionalNumber} dry
 * @param {number} [waterDate]
 * @returns {GardenInspectionEvidence}
 */
function cycleInspectionEvidence_(points, dry, waterDate) {
    const unique = [
        ...new Map(
            points
                .filter(
                    (p) =>
                        Number.isFinite(p.date) &&
                        p.date > 0 &&
                        Number.isFinite(p.weight) &&
                        p.weight > 0 &&
                        !p.estimated
                )
                .map((p) => [p.date, p])
        ).values(),
    ].sort((a, b) => a.date - b.date);
    const first = unique[0];
    const latest = unique.at(-1);
    /** @type {GardenInspectionEvidence} */
    const evidence = {
        referenceReached: false,
        plateau: false,
        earlierRate: "",
        tailRate: "",
        tail: [],
        inspection: "Collecting current-cycle readings",
    };
    if (!first || !latest || unique.length < 2) return evidence;
    const noise = 2;
    const gained = unique.some((p, index) => {
        const previous = unique[index - 1];
        return previous && p.weight - previous.weight > noise;
    });
    if (gained)
        return { ...evidence, inspection: "Unexpected gain — check setup" };
    // A reference already above the first post-water reading cannot establish
    // a current-cycle crossing. It may be stale or the wet weight mistimed.
    evidence.referenceReached =
        typeof dry === "number" &&
        Number.isFinite(dry) &&
        dry > 0 &&
        first.weight - dry > Math.max(5, first.weight * 0.01) &&
        latest.weight <= dry;
    // Frequent same-day reweighs must not displace the useful multi-day tail.
    /** @type {DryDownRecord[]} */
    const tail = [];
    for (const point of unique.slice().reverse()) {
        const newer = tail[0];
        if (!newer || newer.date - point.date >= 0.5) tail.unshift(point);
        if (tail.length === 4) break;
    }
    evidence.tail = tail;
    const tailFirst = tail[0];
    if (!tailFirst) return evidence;
    const span = latest.date - tailFirst.date;
    const early = unique.filter(
        (p) =>
            p.date >= (waterDate ?? first.date) + 1 && p.date <= tailFirst.date
    );
    const earlyFirst = early[0];
    const earlyLast = early.at(-1);
    const totalLoss = first.weight - latest.weight;
    if (
        tail.length === 4 &&
        span >= 2 &&
        span <= 10 &&
        totalLoss >= noise * 5 &&
        earlyFirst &&
        earlyLast &&
        earlyLast.date - earlyFirst.date >= 1 &&
        earlyFirst.weight - earlyLast.weight > noise * 2
    ) {
        const earlyRate = measuredLossRate_(early);
        const tailRate = measuredLossRate_(tail);
        evidence.earlierRate = earlyRate;
        evidence.tailRate = tailRate;
        const spread =
            Math.max(...tail.map((p) => p.weight)) -
            Math.min(...tail.map((p) => p.weight));
        const previous = unique.findLast((p) => latest.date - p.date >= 0.5);
        const renewedLoss =
            previous &&
            previous.weight - latest.weight > noise &&
            (previous.weight - latest.weight) / (latest.date - previous.date) >
                earlyRate * 0.4;
        evidence.plateau =
            earlyRate > 0 &&
            !renewedLoss &&
            tailFirst.weight - latest.weight >= -noise &&
            Math.max(0, tailRate) <= earlyRate * 0.2 &&
            spread <= Math.max(noise, totalLoss * 0.05);
    }
    evidence.inspection =
        evidence.referenceReached && evidence.plateau
            ? "Inspect now — previous reference + sustained plateau"
            : evidence.referenceReached
              ? "Inspect now — previous reference reached"
              : evidence.plateau
                ? "Inspect now — sustained plateau"
                : totalLoss <= noise
                  ? "Little measured change — inspect moisture; dryness unconfirmed"
                  : "No sustained plateau yet — follow weight and moisture";
    return evidence;
}

/**
 * Least-squares loss rate uses every timestamp and its actual elapsed time.
 * @param {DryDownRecord[]} points
 * @returns {number}
 */
function measuredLossRate_(points) {
    const first = points[0];
    if (!first || points.length < 2) return 0;
    const meanTime =
        points.reduce((sum, p) => sum + p.date - first.date, 0) / points.length;
    const meanWeight =
        points.reduce((sum, p) => sum + p.weight, 0) / points.length;
    const variance = points.reduce(
        (sum, p) => sum + (p.date - first.date - meanTime) ** 2,
        0
    );
    if (variance === 0) return 0;
    return (
        -points.reduce(
            (sum, p) =>
                sum +
                (p.date - first.date - meanTime) * (p.weight - meanWeight),
            0
        ) / variance
    );
}

/** @param {GardenDryDownCurve} curve @param {boolean} supported @returns {string} */
function dryDownCurrentReadiness_(curve, supported) {
    const collecting =
        curve.count < 4
            ? "Need 4 post-water weights"
            : "Need a stable 3-day curve";
    return supported ? "Current cycle supported" : collecting;
}

/** @param {GardenDryDownCurve} curve @returns {boolean} */
function dryDownCurveContradicts_(curve) {
    return (
        curve.gain ||
        (curve.count >= 4 &&
            curve.span >= 3 &&
            (curve.decay <= 0 || curve.fit < 0.6))
    );
}

/**
 * @param {GardenLearnedDryDownCurve[]} learned
 * @param {number} currentDate
 * @returns {{log: number, spread: number}}
 */
function dryDownPrior_(learned, currentDate) {
    const weightedCurves = learned.map((curve) => ({
        curve,
        weight:
            curve.fit *
            Math.exp((-Math.LN2 * (currentDate - curve.ended)) / 60),
    }));
    const sum = weightedCurves.reduce((total, { weight }) => total + weight, 0);
    if (sum <= 0) return { log: 0, spread: 0 };
    const log =
        weightedCurves.reduce(
            (total, { curve, weight }) =>
                total + weight * Math.log(curve.decay),
            0
        ) / sum;
    const spread = Math.sqrt(
        weightedCurves.reduce(
            (total, { curve, weight }) =>
                total + weight * (Math.log(curve.decay) - log) ** 2,
            0
        ) / sum
    );
    return { log, spread };
}

/**
 * Early points can update a learned estimate, but never fully replace it.
 * @param {GardenDryDownCurve} curve
 * @param {boolean} hasHistory
 * @param {boolean} currentUsable
 * @param {boolean} supported
 * @returns {number}
 */
function dryDownCurrentInfluence_(curve, hasHistory, currentUsable, supported) {
    const early = Math.min(0.4, (curve.count - 1) * 0.2, curve.span / 10);
    const supportedInfluence = Math.min(1, 0.7 + (curve.count - 4) * 0.15);
    const currentInfluence = supported ? supportedInfluence : early;
    const learnedInfluence = currentUsable ? currentInfluence : 0;
    return hasHistory ? learnedInfluence : 1;
}

/**
 * @param {GardenDryDownCurve} curve
 * @param {number} learnedCount
 * @param {boolean} supported
 * @returns {number}
 */
function dryDownMinimumSpread_(curve, learnedCount, supported) {
    const historical = learnedCount > 1 ? Math.log(1.4) : Math.log(1.6);
    return supported && curve.count >= 6 ? Math.log(1.25) : historical;
}

/** @param {number} alpha @param {boolean} supported @returns {string} */
function dryDownForecastBasis_(alpha, supported) {
    const current =
        alpha < 1 ? "Current curve + history" : "Current-cycle curve";
    const updated = supported ? current : "Blended historical estimate";
    return alpha === 0 ? "Historical estimate" : updated;
}

/**
 * @param {GardenDryDownCurve} curve
 * @param {number} learnedCount
 * @param {number} priorLog
 * @param {number} lossFraction
 * @param {boolean} supported
 * @returns {string}
 */
function dryDownForecastReview_(
    curve,
    learnedCount,
    priorLog,
    lossFraction,
    supported
) {
    const historical =
        curve.decay > Math.exp(priorLog) * 1.75
            ? "Faster than learned — reweigh"
            : "OK";
    const unlearned = lossFraction > 0.03 ? "Rapid loss — reweigh" : "OK";
    const current = learnedCount > 0 ? historical : unlearned;
    return supported ? current : "No current-cycle alert";
}

/**
 * @param {GardenDryDownModel} model
 * @param {GardenDryDownForecastAnchors} anchors
 * @param {GardenDryDownCurve} curve
 * @param {GardenLearnedDryDownCurve[]} learned
 * @param {number} tolerance
 * @param {boolean} supported
 * @returns {GardenDryDownModel}
 */
function applyDryDownForecast_(
    model,
    anchors,
    curve,
    learned,
    tolerance,
    supported
) {
    const { latest, dry, currentDate } = anchors;
    const prior = dryDownPrior_(learned, currentDate);
    const currentUsable =
        curve.span >= 1 && curve.decay > 0 && curve.fit >= 0.6;
    const alpha = dryDownCurrentInfluence_(
        curve,
        learned.length > 0,
        currentUsable,
        supported
    );
    const currentLog = currentUsable ? Math.log(curve.decay) : prior.log;
    const decay = Math.exp((1 - alpha) * prior.log + alpha * currentLog);
    const residual = latest.weight - (dry - tolerance);
    const days = Math.max(
        0,
        Math.log(Math.max(1, residual / (tolerance * 2))) / decay
    );
    if (!Number.isFinite(days) || days > 90) {
        return { ...model, basis: "Forecast too uncertain — reweigh" };
    }
    // A planning envelope, NOT a statistical confidence interval.
    const spread = Math.min(
        Math.log(3),
        Math.max(
            dryDownMinimumSpread_(curve, learned.length, supported),
            prior.spread * 1.64,
            supported ? curve.error * 1.64 : 0,
            Math.abs(currentLog - prior.log) * Math.sqrt(alpha * (1 - alpha))
        )
    );
    model.loss = decay * Math.max(0, residual);
    model.date = latest.date + days;
    model.early = latest.date + Math.max(0, days / Math.exp(spread) - 1);
    model.late = latest.date + days * Math.exp(spread) + 1;
    model.basis = dryDownForecastBasis_(alpha, supported);
    model.readiness = supported
        ? "Current cycle supported"
        : "Historical estimate · " + curve.count + "/4 current readings";
    model.review = dryDownForecastReview_(
        curve,
        learned.length,
        prior.log,
        model.loss / latest.weight,
        supported
    );
    return model;
}

// Apps Script service calls dominate full-ledger conversion; reuse native V8
// formatters within this execution, while still resolving DST for each instant.
/** @type {Map<string, Intl.DateTimeFormat | null>} */
const dryDownTimeZoneFormatters_ = new Map();

/** @param {Date} date @param {string} timeZone @returns {string | null} */
function dryDownNativeTimeZoneOffset_(date, timeZone) {
    if (!dryDownTimeZoneFormatters_.has(timeZone)) {
        let formatter = null;
        try {
            formatter = new Intl.DateTimeFormat("en-US", {
                timeZone,
                timeZoneName: "longOffset",
            });
        } catch {
            // Preserve Utilities behavior for zones/runtime options Intl rejects.
        }
        dryDownTimeZoneFormatters_.set(timeZone, formatter);
    }
    const formatter = dryDownTimeZoneFormatters_.get(timeZone);
    if (formatter && typeof formatter.formatToParts === "function") {
        const offset = formatter
            .formatToParts(date)
            .find((part) => part.type === "timeZoneName")?.value;
        if (offset === "GMT" || offset === "UTC") return "+0000";
        const match = offset?.match(/^(?:GMT|UTC)([+-])(\d{2}):(\d{2})$/);
        if (match) return match[0].slice(3).replace(":", "");
        // Historical offsets with seconds must retain Utilities' minute policy.
    }
    return null;
}

/** @param {GardenCell} value @param {string} timeZone @returns {number} */
function dryDownSerialDate_(value, timeZone) {
    if (
        !(value instanceof Date) &&
        typeof value !== "string" &&
        typeof value !== "number"
    )
        return 0;
    const date = new Date(value);
    if (!value || !Number.isFinite(date.getTime())) return 0;
    const offset = (
        dryDownNativeTimeZoneOffset_(date, timeZone) ??
        Utilities.formatDate(date, timeZone, "Z")
    ).match(/^([+-])(\d{2})(\d{2})$/);
    let minutes = 0;
    if (offset) {
        minutes = Number(offset[2]) * 60 + Number(offset[3]);
        if (offset[1] === "-") minutes = -minutes;
    }
    return date.getTime() / 86400000 + 25569 + minutes / 1440;
}

/**
 * @param {GardenHistoryRow[]} historyRows
 * @param {GardenCell | GardenCell[][]} plantIds
 * @param {string} timeZone
 * @returns {Map<string, GardenDryDownSummary>}
 */
function dryDownModelsFromHistory_(historyRows, plantIds, timeZone) {
    const rows = historyRows.map((row) => [
        dryDownSerialDate_(row[0], timeZone),
        row[1],
        row[2],
        row[3],
        row[4],
        row[10],
        row[15],
        row[29],
        row[35],
        row[40],
        row[28],
        row[34],
        row[26],
        row[30],
    ]);
    const today = dryDownSerialDate_(new Date(), timeZone);
    /** @param {GardenOptionalNumber} value @returns {string} */
    const day = (value) =>
        Utilities.formatDate(
            new Date((Number(value) - 25569) * 86400000),
            "UTC",
            "MMM d"
        );
    return new Map(
        GARDEN_DRY_DOWN(rows, plantIds).map(
            /** @returns {[string, GardenDryDownSummary]} */ (model) => {
                let window = "";
                if (model[7] !== "") {
                    const overdue =
                        Number(model[9]) < Math.floor(today)
                            ? "Overdue — reweigh · "
                            : "";
                    window = overdue + day(model[8]) + "–" + day(model[9]);
                }
                let basis = String(model[10]);
                if (model[5]) {
                    const suffix = model[5] === 1 ? "" : "s";
                    basis += " · " + model[5] + " learned cycle" + suffix;
                }
                const waterDate = model[14] === "" ? "" : day(model[14]);
                return [
                    model[0],
                    { window, basis, waterDate, waterGuidance: model[15] },
                ];
            }
        )
    );
}

/** @returns {string} */
function dryDownModelFormula_() {
    return `=GARDEN_DRY_DOWN({ARRAYFORMULA(N(History!A2:A${GARDEN_LOGGER.historyCapacityRows})),History!B2:E${GARDEN_LOGGER.historyCapacityRows},History!K2:K${GARDEN_LOGGER.historyCapacityRows},History!P2:P${GARDEN_LOGGER.historyCapacityRows},History!AD2:AD${GARDEN_LOGGER.historyCapacityRows},History!AJ2:AJ${GARDEN_LOGGER.historyCapacityRows},History!AO2:AO${GARDEN_LOGGER.historyCapacityRows},History!AC2:AC${GARDEN_LOGGER.historyCapacityRows},History!AI2:AI${GARDEN_LOGGER.historyCapacityRows},History!AA2:AA${GARDEN_LOGGER.historyCapacityRows},History!AE2:AE${GARDEN_LOGGER.historyCapacityRows}},'Plant tracker'!A2:A${APP_SHEET_BULK_PLANTS.length + 1})`;
}

/** @param {number} row @param {string} column @returns {string} */
function dryDownLookupFormula_(row, column) {
    return guardedDryDownFormula_(
        `XLOOKUP($A${row},'Dry-down models'!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},'Dry-down models'!$${column}$2:$${column}$${APP_SHEET_BULK_PLANTS.length + 1},"")`,
        `$A${row}`
    );
}

/** @param {string} expression @param {string} plant @returns {string} */
function guardedDryDownFormula_(expression, plant) {
    const end = APP_SHEET_BULK_PLANTS.length + 1;
    const clock = "'Workbook calculations'!$E$2";
    const calculated = "'Workbook calculations'!$H$2";
    const ready = `AND('Workbook calculations'!$I$2="Ready",ISNUMBER(${calculated}),${calculated}>0,${clock}>=${calculated},(${clock}-${calculated})*1440<=15,XLOOKUP(${plant},'Dry-down models'!$A$2:$A$${end},'Dry-down models'!$B$2:$B$${end},0)=XLOOKUP(${plant},Baselines!$A$2:$A$${end},Baselines!$T$2:$T$${end},-1))`;
    return `IF(${ready},${expression},"")`;
}

/** @param {GardenSpreadsheet} spreadsheet @returns {{status: string, calculatedAt?: string}} */
function workbookCalculationStatus_(spreadsheet) {
    try {
        const sheet = spreadsheet.getSheetByName(
            GARDEN_LOGGER.workbookCalculationsSheet
        );
        if (!sheet) return { status: "Unavailable" };
        const [calculatedAt, status] =
            sheet.getRange("H2:I2").getValues()[0] || [];
        return {
            status: cleanText_(status) || "Awaiting native refresh",
            ...(calculatedAt instanceof Date &&
            Number.isFinite(calculatedAt.getTime())
                ? { calculatedAt: calculatedAt.toISOString() }
                : {}),
        };
    } catch {
        console.error(
            JSON.stringify({
                operation: "workbookCalculationStatus",
                status: "failed",
            })
        );
        return { status: "Unavailable" };
    }
}

/** Backward-compatible analytics action. @returns {GardenAnalyticsRefreshResult} */
function refreshGardenAnalytics() {
    return recalculateGardenWorkbook();
}

/** Refresh calculations without rebuilding layout or changing observations.
 * Callable from the workbook menu, an assigned drawing, and the mobile logger.
 * @returns {GardenAnalyticsRefreshResult}
 */
function recalculateGardenWorkbook() {
    const spreadsheet = getGardenSpreadsheet_();
    spreadsheet.toast("Recalculating workbook…", "Garden calculations", 8);
    const result = refreshGardenAnalyticsSafely_(spreadsheet);
    let message =
        "Recalculation failed. Previous results and saved observations are retained; retry the refresh.";
    if (result.status === "Ready") {
        message = "Workbook calculations refreshed from History.";
    } else if (result.status === "Busy") {
        message = "Another save or calculation is running. Try again shortly.";
    }
    spreadsheet.toast(message, "Garden calculations", 8);
    return result;
}

/**
 * Web apps have no document lock. Reserve a cross-context refresh lease under
 * the writer lock, then immediately release that lock before reading History.
 * Eight minutes exceeds Apps Script's six-minute execution limit, so a crashed
 * execution cannot leave a permanent reservation or overlap its replacement.
 * @returns {string | null}
 */
function acquireGardenAnalyticsLease_() {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(1)) return null;
    try {
        const properties = PropertiesService.getScriptProperties();
        const key = "gardenAnalyticsRefreshLeaseV1";
        const current = properties.getProperty(key);
        const expiresAt = current ? Number(current.split(":")[0]) : 0;
        if (Number.isFinite(expiresAt) && expiresAt > Date.now()) return null;
        const lease = `${Date.now() + 480000}:${Utilities.getUuid()}`;
        properties.setProperty(key, lease);
        return lease;
    } finally {
        lock.releaseLock();
    }
}

/** @param {string} lease @returns {void} */
function releaseGardenAnalyticsLease_(lease) {
    const lock = LockService.getScriptLock();
    // A save can temporarily delay cleanup. The bounded lease still recovers.
    if (!lock.tryLock(1)) return;
    try {
        const properties = PropertiesService.getScriptProperties();
        const key = "gardenAnalyticsRefreshLeaseV1";
        if (properties.getProperty(key) === lease)
            properties.deleteProperty(key);
    } finally {
        lock.releaseLock();
    }
}

/** @param {GardenSpreadsheet} spreadsheet @param {GardenDiagnosticContext} [diagnostics] @returns {GardenAnalyticsRefreshResult} */
function refreshGardenAnalyticsSafely_(
    spreadsheet,
    diagnostics = gardenDiagnosticContext_("refreshGardenAnalytics")
) {
    try {
        return gardenDiagnosticPhase_(diagnostics, "analytics", () =>
            refreshGardenAnalytics_(spreadsheet, diagnostics)
        );
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return { status: "Refresh failed", message };
    }
}

// Exactly the 22 columns consumed by the four analytics outputs and their
// correction resolver. Omitted formula/helper columns remain blank in the rows.
/** @type {readonly GardenAnalyticsHistoryBlock[]} */
const GARDEN_ANALYTICS_HISTORY_BLOCKS = Object.freeze([
    ["A", "A", 0, 1],
    ["B", "E", 1, 4],
    ["I", "I", 8, 1],
    ["K", "K", 10, 1],
    ["P", "P", 15, 1],
    ["AA", "AA", 26, 1],
    ["AC", "AE", 28, 3],
    ["AI", "AJ", 34, 2],
    ["AO", "AO", 40, 1],
    ["AQ", "AS", 42, 3],
    ["AW", "AZ", 48, 4],
]);

/** @param {unknown} value @returns {Record<string, unknown>} */
function gardenAnalyticsReadObject_(value) {
    if (!value || typeof value !== "object" || Array.isArray(value))
        throw new Error("Invalid analytics History response object.");
    return /** @type {Record<string, unknown>} */ (value);
}

/** @param {unknown} value @returns {GardenAnalyticsPrimitive} */
function gardenAnalyticsReadPrimitive_(value) {
    if (value === undefined || value === null) return "";
    if (
        typeof value === "string" ||
        typeof value === "boolean" ||
        (typeof value === "number" && Number.isFinite(value))
    )
        return value;
    throw new Error("Invalid analytics History response cell.");
}

/**
 * Consume validated blocks while the API response is in this short-lived scope.
 * @param {string} spreadsheetId
 * @param {readonly GardenAnalyticsHistoryBlock[]} blocks
 * @param {number} rowCount
 * @param {"SERIAL_NUMBER" | "FORMATTED_STRING"} render
 * @param {(block: GardenAnalyticsHistoryBlock, values: GardenAnalyticsPrimitive[][]) => void} consume
 */
function gardenAnalyticsReadValues_(
    spreadsheetId,
    blocks,
    rowCount,
    render,
    consume
) {
    if (
        typeof Sheets === "undefined" ||
        typeof Sheets.Spreadsheets?.Values?.batchGet !== "function"
    )
        throw new Error(
            "Advanced Sheets values service is unavailable for analytics."
        );
    const response = gardenAnalyticsReadObject_(
        Sheets.Spreadsheets.Values.batchGet(spreadsheetId, {
            ranges: blocks.map(
                ([first, last]) => `'History'!${first}2:${last}${rowCount + 1}`
            ),
            majorDimension: "ROWS",
            valueRenderOption: "UNFORMATTED_VALUE",
            dateTimeRenderOption: render,
        })
    );
    const ranges = response["valueRanges"];
    if (
        response["spreadsheetId"] !== spreadsheetId ||
        !Array.isArray(ranges) ||
        ranges.length !== blocks.length
    )
        throw new Error(
            "Incomplete or wrong-workbook analytics History response."
        );
    for (const [index, block] of blocks.entries()) {
        const [first, last, , width] = block;
        const range = gardenAnalyticsReadObject_(ranges[index]);
        const suffix = `!${first}2:${last}${rowCount + 1}`;
        if (
            (range["range"] !== `'History'${suffix}` &&
                range["range"] !== `History${suffix}`) ||
            range["majorDimension"] !== "ROWS"
        )
            throw new Error(
                "Analytics History range or orientation differs from the request."
            );
        const values = range["values"] ?? [];
        if (!Array.isArray(values) || values.length > rowCount)
            throw new Error(
                "Analytics History response exceeds requested rows."
            );
        consume(
            block,
            values.map((row) => {
                if (!Array.isArray(row) || row.length > width)
                    throw new Error(
                        "Analytics History response exceeds requested columns."
                    );
                return row.map((cell) => gardenAnalyticsReadPrimitive_(cell));
            })
        );
    }
}

/** @param {number} milliseconds @param {string} timeZone @returns {number | null} */
function gardenAnalyticsNativeOffset_(milliseconds, timeZone) {
    const date = new Date(milliseconds);
    if (!Number.isFinite(date.getTime())) return null;
    const offset = dryDownNativeTimeZoneOffset_(date, timeZone);
    if (offset === null) return null;
    return (
        (Number(offset.slice(1, 3)) * 60 + Number(offset.slice(3, 5))) *
        (offset[0] === "-" ? -1 : 1) *
        60000
    );
}

/**
 * Invert a proven date-like serial only when its local wall time has one native
 * instant. Fold/gap times and historical second offsets use native cell reads.
 * @param {number} serial
 * @param {string} timeZone
 * @param {Map<number, (number | null)[] | null>} offsetsByDay
 * @returns {Date | null}
 */
function gardenAnalyticsSerialDate_(serial, timeZone, offsetsByDay) {
    const wall = Math.round((serial - 25569) * 86400000);
    if (!Number.isFinite(wall) || !Number.isFinite(new Date(wall).getTime()))
        return null;
    const day = Math.floor(wall / 86400000);
    if (!offsetsByDay.has(day)) {
        const offsets = [-36, 12, 36].map((hour) =>
            gardenAnalyticsNativeOffset_(
                day * 86400000 + hour * 3600000,
                timeZone
            )
        );
        offsetsByDay.set(
            day,
            offsets.includes(null) ? null : [...new Set(offsets)]
        );
    }
    const offsets = offsetsByDay.get(day);
    if (!offsets) return null;
    /** @type {number[]} */
    const candidates = [];
    for (const offset of offsets) {
        if (offset === null) return null;
        const instant = wall - offset;
        const actualOffset = gardenAnalyticsNativeOffset_(instant, timeZone);
        if (actualOffset === null) return null;
        if (instant + actualOffset === wall) candidates.push(instant);
    }
    const [instant] = candidates;
    return candidates.length === 1 && instant !== undefined
        ? new Date(instant)
        : null;
}

/**
 * @param {GardenSheet} history
 * @param {GardenHistoryRow[]} rows
 * @param {Map<number, number[]>} fallback
 */
function gardenAnalyticsReadFallback_(history, rows, fallback) {
    for (const [column, indices] of fallback) {
        /** @type {{start: number, end: number}[]} */
        const groups = [];
        for (const index of indices) {
            const previous = groups.at(-1);
            if (previous && previous.end + 1 === index) previous.end = index;
            else groups.push({ start: index, end: index });
        }
        for (const { start, end } of groups) {
            /** @type {unknown} */
            const native = history
                .getRange(start + 2, column + 1, end - start + 1, 1)
                .getValues();
            if (!Array.isArray(native) || native.length !== end - start + 1)
                throw new Error(
                    "Native analytics fallback has unexpected row dimensions."
                );
            native.forEach((row, offset) => {
                if (!Array.isArray(row) || row.length !== 1)
                    throw new Error(
                        "Native analytics fallback has unexpected column dimensions."
                    );
                const target = rows[start + offset];
                if (!target)
                    throw new Error(
                        "Native analytics fallback row is outside History."
                    );
                const value = row[0];
                target[column] =
                    value instanceof Date
                        ? value
                        : gardenAnalyticsReadPrimitive_(value);
            });
        }
    }
}

/**
 * Reconcile one validated pair, restoring dates or recording native fallback.
 * @param {GardenHistoryRow} row
 * @param {GardenAnalyticsPrimitive} right
 * @param {number} target
 * @param {number} index
 * @param {string} timeZone
 * @param {Map<number, (number | null)[] | null>} offsetsByDay
 * @param {Map<number, number[]>} fallback
 * @returns {void}
 */
function gardenAnalyticsApplyPairedCell_(
    row,
    right,
    target,
    index,
    timeZone,
    offsetsByDay,
    fallback
) {
    const left = row[target];
    const dateLike = typeof left === "number" && typeof right === "string";
    if (!dateLike && left !== right)
        throw new Error(
            "Paired analytics History reads disagree; retry a stable snapshot."
        );
    const hashText = typeof left === "string" && left.startsWith("#");
    if (!dateLike && !hashText) return;
    const date =
        target === 0 && typeof left === "number"
            ? gardenAnalyticsSerialDate_(left, timeZone, offsetsByDay)
            : null;
    if (date) row[target] = date;
    else {
        const indices = fallback.get(target) ?? [];
        indices.push(index);
        fallback.set(target, indices);
    }
}

/**
 * Read only consumed columns. Paired date renders distinguish native Dates from
 * ordinary numbers without an expensive native number-format read. Never parse
 * the localized display string. Hash-prefixed cells are read natively because
 * API error diagnostics and literal text must both retain their native value.
 * @param {GardenSpreadsheet} spreadsheet
 * @param {GardenSheet} history
 * @param {number} rowCount
 * @param {string} timeZone
 * @returns {GardenHistoryRow[]}
 */
function gardenAnalyticsHistoryRows_(spreadsheet, history, rowCount, timeZone) {
    if (
        !Number.isInteger(rowCount) ||
        rowCount < 0 ||
        rowCount >= GARDEN_LOGGER.historyCapacityRows
    )
        throw new Error("History exceeds the supported analytics capacity.");
    if (!rowCount) return [];
    const spreadsheetId = spreadsheet.getId();
    const blocks = GARDEN_ANALYTICS_HISTORY_BLOCKS;
    /** @type {GardenHistoryRow[]} */
    const rows = Array.from({ length: rowCount }, () =>
        Array.from({ length: GARDEN_LOGGER.historyStoredColumns }, () => "")
    );
    gardenAnalyticsReadValues_(
        spreadsheetId,
        blocks,
        rowCount,
        "SERIAL_NUMBER",
        (block, values) => {
            const [, , column, width] = block;
            for (const [index, row] of rows.entries()) {
                for (let offset = 0; offset < width; offset += 1)
                    row[column + offset] = values[index]?.[offset] ?? "";
            }
        }
    );
    const firstDates = rows.map((row) => row[0]);
    /** @type {Map<number, number[]>} */
    const fallback = new Map();
    /** @type {Map<number, (number | null)[] | null>} */
    const offsetsByDay = new Map();
    gardenAnalyticsReadValues_(
        spreadsheetId,
        blocks,
        rowCount,
        "FORMATTED_STRING",
        (block, values) => {
            const [, , column, width] = block;
            for (const [index, row] of rows.entries()) {
                for (let offset = 0; offset < width; offset += 1) {
                    gardenAnalyticsApplyPairedCell_(
                        row,
                        values[index]?.[offset] ?? "",
                        column + offset,
                        index,
                        timeZone,
                        offsetsByDay,
                        fallback
                    );
                }
            }
        }
    );
    gardenAnalyticsReadFallback_(history, rows, fallback);
    gardenAnalyticsReadValues_(
        spreadsheetId,
        [["A", "A", 0, 1]],
        rowCount,
        "SERIAL_NUMBER",
        (_block, values) => {
            if (
                firstDates.some(
                    (value, index) => value !== (values[index]?.[0] ?? "")
                )
            )
                throw new Error(
                    "History timestamps changed between analytics reads; discard this snapshot."
                );
        }
    );
    return rows;
}

/**
 * A cross-context lease serializes derived refreshes. The full-ledger read and
 * publication never hold the canonical writer lock.
 * @param {GardenSpreadsheet} spreadsheet
 * @param {GardenDiagnosticContext} [diagnostics]
 * @returns {GardenAnalyticsRefreshResult}
 */
function refreshGardenAnalytics_(
    spreadsheet,
    diagnostics = gardenDiagnosticContext_("refreshGardenAnalytics")
) {
    const lease = gardenDiagnosticPhase_(
        diagnostics,
        "analytics.lease",
        acquireGardenAnalyticsLease_
    );
    if (!lease) return { status: "Busy" };
    /** @type {GardenSheet | undefined} */
    let calculations;
    try {
        calculations = gardenDiagnosticPhase_(
            diagnostics,
            "analytics.prepare",
            () => {
                calculations = requireSheet_(
                    spreadsheet,
                    GARDEN_LOGGER.workbookCalculationsSheet
                );
                ensureSheetColumnCapacity_(calculations, 11);
                return calculations;
            }
        );
        // Keep the preceding snapshot and its state until atomic publication.
        // An early status write forces dependent workbook formulas to recalculate
        // before the full History read and again when the new snapshot arrives.
        const { asOf, timeZone, rowCount, rows, selectedPlant, selectedSetup } =
            gardenDiagnosticPhase_(diagnostics, "analytics.read", () => {
                const asOf = new Date();
                const timeZone = spreadsheet.getSpreadsheetTimeZone();
                const history = requireSheet_(
                    spreadsheet,
                    GARDEN_LOGGER.historySheet
                );
                const rowCount = Math.max(0, history.getLastRow() - 1);
                if (rowCount > GARDEN_LOGGER.historyCapacityRows - 1)
                    throw new Error(
                        "History exceeds the supported analytics capacity."
                    );
                const rows = gardenAnalyticsHistoryRows_(
                    spreadsheet,
                    history,
                    rowCount,
                    timeZone
                );
                const selectedPlant = cleanText_(
                    requireSheet_(spreadsheet, "Insights")
                        .getRange("B228")
                        .getValue()
                );
                const baselineRows = requireSheet_(
                    spreadsheet,
                    GARDEN_LOGGER.baselinesSheet
                )
                    .getRange(2, 1, APP_SHEET_BULK_PLANTS.length, 20)
                    .getValues();
                const selectedSetup =
                    baselineRows.find(
                        (row) => cleanText_(row[0]) === selectedPlant
                    )?.[19] ?? "";
                return {
                    asOf,
                    timeZone,
                    rowCount,
                    rows,
                    selectedPlant,
                    selectedSetup,
                };
            });
        const dateSerials = new Map();
        const outputs = gardenDiagnosticPhase_(
            diagnostics,
            "analytics.calculate",
            () =>
                gardenAnalyticsOutputs_(
                    rows,
                    selectedPlant,
                    selectedSetup,
                    asOf,
                    timeZone,
                    dateSerials
                )
        );
        const publicationSheet = calculations;
        const { requests, payloadBytes } = gardenDiagnosticPhase_(
            diagnostics,
            "analytics.prepare-publication",
            () => {
                const specifications = [
                    {
                        name: GARDEN_LOGGER.dryDownModelsSheet,
                        column: 1,
                        width: DRY_DOWN_MODEL_HEADERS.length,
                        rows: outputs.models,
                    },
                    {
                        name: "Workbook analytics",
                        column: 1,
                        width: 4,
                        rows: outputs.cycles,
                    },
                    {
                        name: "Environment data",
                        column: 1,
                        width: 12,
                        rows: outputs.environment,
                    },
                    {
                        name: "Environment data",
                        column: 23,
                        width: 5,
                        rows: outputs.locations,
                    },
                ];
                const requests = specifications.flatMap((output) => {
                    const sheet = requireSheet_(spreadsheet, output.name);
                    ensureSheetColumnCapacity_(
                        sheet,
                        output.column + output.width - 1
                    );
                    ensureSheetRowCapacity_(sheet, output.rows.length);
                    return gardenAnalyticsCellsRequests_(
                        sheet,
                        output.column,
                        output.width,
                        output.rows,
                        timeZone,
                        dateSerials
                    );
                });
                requests.push({
                    updateCells: {
                        range: {
                            sheetId: publicationSheet.getSheetId(),
                            startRowIndex: 0,
                            endRowIndex: 2,
                            startColumnIndex: 7,
                            endColumnIndex: 11,
                        },
                        rows: [
                            {
                                values: [
                                    "Analytics calculated at",
                                    "Analytics status",
                                    "Cycle plant ID",
                                    "Cycle pot setup",
                                ].map((value) =>
                                    correctionCell_(value, timeZone)
                                ),
                            },
                            {
                                values: [
                                    asOf,
                                    "Ready",
                                    selectedPlant,
                                    selectedSetup,
                                ].map((value) =>
                                    correctionCell_(value, timeZone)
                                ),
                            },
                        ],
                        fields: "userEnteredValue",
                    },
                });
                requests.push({
                    repeatCell: {
                        range: {
                            sheetId: publicationSheet.getSheetId(),
                            startRowIndex: 1,
                            endRowIndex: 2,
                            startColumnIndex: 7,
                            endColumnIndex: 8,
                        },
                        cell: {
                            userEnteredFormat: {
                                numberFormat: {
                                    type: "DATE_TIME",
                                    pattern: "mmm d, yyyy h:mm:ss AM/PM",
                                },
                            },
                        },
                        fields: "userEnteredFormat.numberFormat",
                    },
                });
                requests.push({
                    updateCells: {
                        range: {
                            sheetId: publicationSheet.getSheetId(),
                            startRowIndex: 1,
                            endRowIndex: 2,
                            startColumnIndex: 4,
                            endColumnIndex: 5,
                        },
                        rows: [
                            {
                                values: [
                                    {
                                        userEnteredValue: {
                                            formulaValue: "=NOW()",
                                        },
                                    },
                                ],
                            },
                        ],
                        fields: "userEnteredValue",
                    },
                });
                // One atomic commit publishes all four outputs, clears their old tails,
                // and advances the successful timestamp. A lost reply cannot expose a
                // mixed-generation result; the next scheduled run safely recomputes.
                const payloadBytes = gardenAnalyticsPayloadBytes_(
                    JSON.stringify({ requests })
                );
                // Stay below Apps Script's 50 MB request limit with headroom for the
                // native API envelope. Never truncate canonical evidence to fit a cache.
                if (payloadBytes > 40000000)
                    throw new Error(
                        "Analytics output exceeds the 40 MB atomic refresh limit. Keep the previous snapshot and review the output size."
                    );
                return { requests, payloadBytes };
            }
        );
        gardenDiagnosticPhase_(diagnostics, "analytics.publish", () =>
            correctionBatchUpdate_(spreadsheet, requests)
        );
        gardenDiagnosticPhase_(diagnostics, "analytics.flush", () =>
            SpreadsheetApp.flush()
        );
        return {
            status: "Ready",
            calculatedAt: asOf.toISOString(),
            historyRows: rowCount,
            payloadBytes,
        };
    } catch (error) {
        try {
            if (calculations) {
                const failureSheet = calculations;
                gardenDiagnosticPhase_(
                    diagnostics,
                    "analytics.failure-status",
                    () => failureSheet.getRange("I2").setValue("Refresh failed")
                );
                // Commit failure before releasing the lease so this buffered
                // write cannot overwrite a later refresh's Ready publication.
                gardenDiagnosticPhase_(
                    diagnostics,
                    "analytics.failure-flush",
                    () => SpreadsheetApp.flush()
                );
            }
        } catch {
            // The stage log records this failure without replacing the original error.
        }
        throw error;
    } finally {
        try {
            gardenDiagnosticPhase_(diagnostics, "analytics.release-lease", () =>
                releaseGardenAnalyticsLease_(lease)
            );
        } catch {
            // The bounded lease remains the fallback when cleanup fails.
        }
    }
}

/** @param {string} value @returns {number} */
function gardenAnalyticsPayloadBytes_(value) {
    let bytes = 0;
    for (const character of value) {
        const code = character.codePointAt(0) || 0;
        if (code <= 127) bytes += 1;
        else if (code <= 2047) bytes += 2;
        else if (code <= 65535) bytes += 3;
        else bytes += 4;
    }
    return bytes;
}

/**
 * Keep the existing algorithms and canonical correction context intact.
 * @param {GardenHistoryRow[]} history
 * @param {GardenCell} plantId
 * @param {GardenCell} setup
 * @param {Date} asOf
 * @param {string} timeZone
 * @param {Map<number, number>} [dateSerials]
 */
function gardenAnalyticsOutputs_(
    history,
    plantId,
    setup,
    asOf,
    timeZone,
    dateSerials = new Map()
) {
    const projection = history.map((row) => [
        row[0],
        row[1],
        row[2],
        row[3],
        row[4],
        row[10],
        row[15],
        row[29],
        row[35],
        row[40],
        row[28],
        row[34],
        row[26],
        row[30],
    ]);
    const dryDown = projection.map((row) => {
        const date = row[0];
        if (!(date instanceof Date))
            return [typeof date === "number" ? date : 0, ...row.slice(1)];
        const key = date.getTime();
        if (!dateSerials.has(key))
            dateSerials.set(key, dryDownSerialDate_(date, timeZone));
        return [dateSerials.get(key), ...row.slice(1)];
    });
    const correctionContext = historyCorrectionContext_(history);
    const environmentHelpers = {
        corrections: () => correctionContext,
        active: activeHistoryRow_,
        timestamp: webHistoryTimestamp_,
    };
    return {
        models: [
            [...DRY_DOWN_MODEL_HEADERS],
            ...GARDEN_DRY_DOWN(
                dryDown,
                APP_SHEET_BULK_PLANTS.map((id) => [id])
            ),
        ],
        cycles: cycleComparisonRows_(projection, plantId, setup, asOf, {
            recordsByPlant: dryDownRecordsByPlant_,
            cycles: dryDownCycles_,
            dateLabel: (days) =>
                Utilities.formatDate(
                    new Date(days * 86400000),
                    timeZone,
                    "yyyy-MM-dd"
                ),
        }),
        environment: environmentRows_(history, asOf, environmentHelpers),
        locations: recordedLocationRows_(history, asOf, environmentHelpers),
    };
}

/**
 * The range deliberately includes the previous tail: updateCells clears any
 * uncovered cells in this owned rectangle without touching neighboring data.
 * @param {GardenSheet} sheet
 * @param {number} column
 * @param {number} width
 * @param {GardenCell[][]} rows
 * @param {string} timeZone
 * @param {Map<number, number>} [dateSerials]
 * @returns {GardenAnalyticsCellsRequest}
 */
function gardenAnalyticsCellsRequest_(
    sheet,
    column,
    width,
    rows,
    timeZone,
    dateSerials = new Map()
) {
    if (rows.some((row) => row.length !== width))
        throw new Error("Invalid analytics output width.");
    return {
        updateCells: {
            range: {
                sheetId: sheet.getSheetId(),
                startRowIndex: 0,
                endRowIndex: Math.max(rows.length, sheet.getLastRow()),
                startColumnIndex: column - 1,
                endColumnIndex: column + width - 1,
            },
            rows: rows.map((row) => ({
                values: row.map((value) => {
                    if (!(value instanceof Date))
                        return correctionCell_(value, timeZone);
                    const key = value.getTime();
                    if (!dateSerials.has(key))
                        dateSerials.set(
                            key,
                            dryDownSerialDate_(value, timeZone)
                        );
                    return {
                        userEnteredValue: { numberValue: dateSerials.get(key) },
                    };
                }),
            })),
            fields: "userEnteredValue",
        },
    };
}

/**
 * Compress columns whose serialized data cells are identical. Clear the owned
 * rectangle first, then restore headers, repeated values and variable blocks in
 * the same atomic batch. Empty cells remain genuinely empty; formats survive.
 * @param {GardenSheet} sheet
 * @param {number} column
 * @param {number} width
 * @param {GardenCell[][]} rows
 * @param {string} timeZone
 * @param {Map<number, number>} [dateSerials]
 * @returns {GardenCorrectionSheetsRequest[]}
 */
function gardenAnalyticsCellsRequests_(
    sheet,
    column,
    width,
    rows,
    timeZone,
    dateSerials = new Map()
) {
    const baseline = gardenAnalyticsCellsRequest_(
        sheet,
        column,
        width,
        rows,
        timeZone,
        dateSerials
    );
    if (rows.length < 128) return [baseline];
    const original = baseline.updateCells;
    const header = original.rows[0];
    const first = original.rows[1];
    if (!header || !first) return [baseline];
    const constant = Array.from({ length: width }, (_, index) => {
        const encoded = JSON.stringify(first.values[index]);
        return original.rows
            .slice(2)
            .every((row) => JSON.stringify(row.values[index]) === encoded);
    });
    if (!constant.some(Boolean)) return [baseline];
    /** @type {GardenCorrectionSheetsRequest[]} */
    const candidates = [
        {
            updateCells: {
                range: { ...original.range },
                rows: [],
                fields: "userEnteredValue",
            },
        },
        {
            updateCells: {
                start: {
                    sheetId: original.range.sheetId,
                    rowIndex: 0,
                    columnIndex: column - 1,
                },
                rows: [header],
                fields: "userEnteredValue",
            },
        },
    ];
    for (let index = 0; index < width;) {
        if (constant[index]) {
            const cell = first.values[index];
            if (cell?.userEnteredValue)
                candidates.push({
                    repeatCell: {
                        range: {
                            sheetId: original.range.sheetId,
                            startRowIndex: 1,
                            endRowIndex: rows.length,
                            startColumnIndex: column - 1 + index,
                            endColumnIndex: column + index,
                        },
                        cell,
                        fields: "userEnteredValue",
                    },
                });
            index++;
            continue;
        }
        const start = index;
        while (index < width && !constant[index]) index++;
        const end = index;
        candidates.push({
            updateCells: {
                start: {
                    sheetId: original.range.sheetId,
                    rowIndex: 1,
                    columnIndex: column - 1 + start,
                },
                rows: original.rows.slice(1).map((row) => ({
                    values: row.values.slice(start, end),
                })),
                fields: "userEnteredValue",
            },
        });
    }
    return gardenAnalyticsPayloadBytes_(JSON.stringify(candidates)) <
        gardenAnalyticsPayloadBytes_(JSON.stringify([baseline]))
        ? candidates
        : [baseline];
}

/** @param {GardenSpreadsheet} spreadsheet @returns {void} */
function refreshDryDownModels_(spreadsheet) {
    const sheet =
        spreadsheet.getSheetByName(GARDEN_LOGGER.dryDownModelsSheet) ||
        spreadsheet.insertSheet(GARDEN_LOGGER.dryDownModelsSheet);
    ensureSheetColumnCapacity_(sheet, DRY_DOWN_MODEL_HEADERS.length);
    ensureSheetRowCapacity_(sheet, APP_SHEET_BULK_PLANTS.length + 1);
    sheet
        .getRange(1, 1, 1, DRY_DOWN_MODEL_HEADERS.length)
        .setValues([[...DRY_DOWN_MODEL_HEADERS]]);
    // Analytics are published together by refreshGardenAnalytics_. Never
    // reinstall a large custom-function argument or clear the last good result.
    sheet
        .getRange(`H2:J${APP_SHEET_BULK_PLANTS.length + 1}`)
        .setNumberFormat("mmm d, yyyy");
    sheet
        .getRange(`O2:O${APP_SHEET_BULK_PLANTS.length + 1}`)
        .setNumberFormat("mmm d, yyyy");
    sheet
        .getRange("A1")
        .setNote(
            "Read-only derived models. Recalculates from active History; no editable observations. Keep this helper disconnected from AppSheet."
        );
    sheet.hideSheet();
}

/**
 * Update only forecast formulas; preserve owner layout, charts, and all History.
 * @returns {{loggerVersion: string, plants: number, historyChanged: boolean, baselineColumns: number}}
 */
function installDryDownLearning() {
    const spreadsheet = getGardenSpreadsheet_();
    const plants = workbookPlantRecords_(spreadsheet);
    refreshWorkbookCalculations_(spreadsheet, plants);
    refreshDryDownModels_(spreadsheet);
    const sheet = requireSheet_(spreadsheet, GARDEN_LOGGER.baselinesSheet);
    [9, 10, 12, 19, 21, 23, 25, 31, 32, 33, 34].forEach((column) => {
        sheet
            .getRange(2, column, plants.length, 1)
            .setValues(
                plants.map((plant, index) => [
                    baselineViewRow_(index + 2, plant)[column - 1],
                ])
            );
    });
    sheet.getRange(`I2:J${APP_SHEET_BULK_PLANTS.length + 1}`).setWrap(true);
    sheet.getRange(`L2:L${APP_SHEET_BULK_PLANTS.length + 1}`).setWrap(true);
    sheet.getRange(`AG2:AG${APP_SHEET_BULK_PLANTS.length + 1}`).setWrap(true);
    sheet.autoResizeRows(2, plants.length);
    sheet
        .getRange("AE1:AG1")
        .setNotes([
            [
                "Exponential modeled loss at the latest reading, learned from up to five recent completed cycles of this plant/setup and updated by current-cycle weights.",
                "Near-dry reweigh estimate. See Next dry check for a planning window, not a watering deadline or statistical confidence interval.",
                "Historical, blended, or current-cycle basis; number of reliable completed cycles. Four readings across three days support the current curve, not every forecast.",
            ],
        ]);
    SpreadsheetApp.flush();
    return {
        loggerVersion: GARDEN_LOGGER.version,
        plants: plants.length,
        historyChanged: false,
        baselineColumns: BASELINE_VIEW_HEADERS.length,
    };
}

/** @param {number} row @returns {string} */
function completedDryWeightFormula_(row) {
    return "=" + dryDownLookupFormula_(row, "C");
}

/**
 * Append only the requested derived columns; keep owner charts/layout intact.
 * @returns {{loggerVersion: string, plants: number, historyChanged: boolean}}
 */
function installWateringRecommendations() {
    const spreadsheet = getGardenSpreadsheet_();
    const plants = workbookPlantRecords_(spreadsheet);
    /** @type {[string, number, number, string][]} */
    const targets = [
        [GARDEN_LOGGER.baselinesSheet, 1, 35, "A"],
        ["Dashboard", 6, 23, "B"],
    ];
    // Preflight both destinations before changing either one.
    targets.forEach(([name, headerRow, column]) => {
        const sheet = requireSheet_(spreadsheet, name);
        if (sheet.getMaxColumns() < column) {
            return;
        }
        const width = Math.min(2, sheet.getMaxColumns() - column + 1);
        const destination = sheet.getRange(
            headerRow,
            column,
            plants.length + 1,
            width
        );
        /** @type {GardenHistoryRow[]} */
        const values = destination.getValues();
        const formulas = destination.getFormulas();
        const headers = values[0];
        const expected = ["Recommended water date", "Watering guidance"];
        if (!headers) throw new Error(`Missing ${name} destination headers.`);
        headers.forEach((value, index) => {
            const unlabelledContent =
                value === "" &&
                values.some(
                    (row, rowIndex) =>
                        row[index] !== "" || formulas[rowIndex]?.[index] !== ""
                );
            if (
                (value !== "" &&
                    value !== expected[index] &&
                    !(
                        name === "Dashboard" &&
                        value === DASHBOARD_VIEW_HEADERS[column - 1 + index]
                    )) ||
                unlabelledContent
            ) {
                throw new Error(
                    `Unexpected ${name} column ${column + index}; review before installing.`
                );
            }
        });
    });
    installDryDownLearning();
    targets.forEach(([name, headerRow, column, idColumn]) => {
        const sheet = requireSheet_(spreadsheet, name);
        ensureSheetColumnCapacity_(sheet, column + 1);
        ensureSheetRowCapacity_(sheet, headerRow + plants.length);
        sheet
            .getRange(headerRow, column, 1, 2)
            .setValues([
                name === "Dashboard"
                    ? DASHBOARD_VIEW_HEADERS.slice(column - 1, column + 1)
                    : ["Recommended water date", "Watering guidance"],
            ]);
        sheet.getRange(headerRow + 1, column, plants.length, 2).setValues(
            plants.map((_, index) =>
                ["O", "P"].map((modelColumn) => {
                    const plantReference = `$${idColumn}${headerRow + index + 1}`;
                    const lookup = `XLOOKUP(${plantReference},'Dry-down models'!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},'Dry-down models'!$${modelColumn}$2:$${modelColumn}$${APP_SHEET_BULK_PLANTS.length + 1},"")`;
                    return `=${guardedDryDownFormula_(lookup, plantReference)}`;
                })
            )
        );
        formatWateringRecommendationColumns_(
            sheet,
            headerRow,
            column,
            plants.length
        );
    });
    SpreadsheetApp.flush();
    return {
        loggerVersion: GARDEN_LOGGER.version,
        plants: plants.length,
        historyChanged: false,
    };
}

/**
 * @param {GardenSheet} sheet
 * @param {number} headerRow
 * @param {number} column
 * @param {number} count
 * @returns {void}
 */
function formatWateringRecommendationColumns_(sheet, headerRow, column, count) {
    sheet
        .getRange(headerRow, column, 1, 2)
        .setBackground("#24533f")
        .setFontColor("#ffffff")
        .setFontWeight("bold")
        .setWrap(true)
        .setNotes([
            [
                "Conditional planning date from the learned same-plant, same-pot dry-down curve. Confirm actual dryness and plant readiness; not a watering deadline. No universal 4- or 6-day drought delay.",
                "Plant-specific readiness checks. Money tree and split rock intentionally have no weight-only water date. Historical watering timing does not establish an optimal drought duration.",
            ],
        ]);
    sheet
        .getRange(headerRow + 1, column, count, 1)
        .setNumberFormat("mmm d, yyyy");
    sheet
        .getRange(headerRow + 1, column, count, 2)
        .setBackground("#edf4ee")
        .setFontColor("#173c2b")
        .setWrap(true)
        .setVerticalAlignment("middle");
    sheet.setColumnWidth(column, 165);
    sheet.setColumnWidth(column + 1, 360);
    sheet.autoResizeRows(headerRow + 1, count);
}

// Match the public growth-series policy without changing canonical evidence.
/** @returns {string} */
function measuredDimensionCondition_() {
    return `(((LOWER(TRIM(History!$AC$2:$AC$${GARDEN_LOGGER.historyCapacityRows}))="measured")+((LOWER(TRIM(History!$AC$2:$AC$${GARDEN_LOGGER.historyCapacityRows}))="corrected")*(LOWER(TRIM(History!$AI$2:$AI$${GARDEN_LOGGER.historyCapacityRows}))="ruler")))>0)*(REGEXMATCH(LOWER(History!$AI$2:$AI$${GARDEN_LOGGER.historyCapacityRows}),"estimat")=FALSE)`;
}

/** @param {number} row @returns {string} */
function remeasureStatusFormula_(row) {
    return `=LET(lastEstimate,IFNA(MAX(FILTER(History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows}=$A${row},History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows}="Measure",REGEXMATCH(LOWER(History!$AC$2:$AC$${GARDEN_LOGGER.historyCapacityRows}&" "&History!$AI$2:$AI$${GARDEN_LOGGER.historyCapacityRows}),"estimat"),History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows}<>"Removed")),0),lastMeasured,IFNA(MAX(FILTER(History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows}=$A${row},History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows}="Measure",${measuredDimensionCondition_()},History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows}<>"Removed")),0),IF(lastEstimate>lastMeasured,"Due now",IF(lastMeasured>0,"Current","No measurement")))`;
}

/** @returns {string} */
function appPlantChartsFormula_() {
    return `=IFNA(LET(eligible,ARRAYFORMULA(${measuredDimensionCondition_()}),heights,ARRAYFORMULA(IF(eligible,History!AL2:AL${GARDEN_LOGGER.historyCapacityRows},"")),widths,ARRAYFORMULA(IF(eligible,History!AM2:AM${GARDEN_LOGGER.historyCapacityRows},"")),FILTER({History!A2:A${GARDEN_LOGGER.historyCapacityRows},History!B2:B${GARDEN_LOGGER.historyCapacityRows},History!E2:E${GARDEN_LOGGER.historyCapacityRows},ARRAYFORMULA(IF(History!E2:E${GARDEN_LOGGER.historyCapacityRows}="","",History!E2:E${GARDEN_LOGGER.historyCapacityRows}/453.59237)),heights,widths,History!O2:O${GARDEN_LOGGER.historyCapacityRows},ARRAYFORMULA(IF(History!O2:O${GARDEN_LOGGER.historyCapacityRows}="","",History!E2:E${GARDEN_LOGGER.historyCapacityRows}))},History!AJ2:AJ${GARDEN_LOGGER.historyCapacityRows}<>"Removed",History!B2:B${GARDEN_LOGGER.historyCapacityRows}<>"",((History!E2:E${GARDEN_LOGGER.historyCapacityRows}<>"")+(heights<>"")+(widths<>""))>0)),"")`;
}

/** @param {string} plantId @returns {string} */
function plantChartHelperFormula_(plantId) {
    return `=IFNA(SORT(SORTN(FILTER({'App plant charts'!A2:A${GARDEN_LOGGER.historyCapacityRows},'App plant charts'!C2:C${GARDEN_LOGGER.historyCapacityRows},ARRAYFORMULA(IF('App plant charts'!E2:E${GARDEN_LOGGER.historyCapacityRows}="","",'App plant charts'!E2:E${GARDEN_LOGGER.historyCapacityRows}*2.54)),ARRAYFORMULA(IF('App plant charts'!F2:F${GARDEN_LOGGER.historyCapacityRows}="","",'App plant charts'!F2:F${GARDEN_LOGGER.historyCapacityRows}*2.54))},'App plant charts'!B2:B${GARDEN_LOGGER.historyCapacityRows}="${formulaString_(plantId)}"),4999,0,1,FALSE),1,TRUE),"")`;
}

/** @param {number} row @returns {string} */
function latestWetWeightFormula_(row) {
    return "=" + dryDownLookupFormula_(row, "D");
}

/** @param {number} row @returns {string} */
function currentCyclePointCountFormula_(row) {
    return "=" + dryDownLookupFormula_(row, "E");
}

/** @param {number} row @returns {string} */
function currentCurveLossFormula_(row) {
    return "=" + dryDownLookupFormula_(row, "G");
}

/** @param {number} row @returns {string} */
function predictedDryDateFormula_(row) {
    return "=" + dryDownLookupFormula_(row, "H");
}

/** Reuse the shared measured pair so both values retain identical ordering. */
/** @param {number} row @param {number} valueColumn @returns {string} */
function latestMeasuredWeightFormula_(row, valueColumn) {
    const column = valueColumn === 1 ? "B" : "C";
    const end = APP_SHEET_BULK_PLANTS.length + 1;
    return `=XLOOKUP($A${row},'Workbook calculations'!$A$2:$A$${end},'Workbook calculations'!$${column}$2:$${column}$${end},"")`;
}

/** Install only derived calculations; never write canonical or staging data. */
/** @param {GardenSpreadsheet} spreadsheet @param {GardenWorkbookViewPlant[]} plants */
function refreshWorkbookCalculations_(spreadsheet, plants) {
    ensureHistoryAnchors_(spreadsheet);
    const existing = spreadsheet.getSheetByName(
        GARDEN_LOGGER.workbookCalculationsSheet
    );
    const sheet =
        existing ||
        spreadsheet.insertSheet(GARDEN_LOGGER.workbookCalculationsSheet);
    if (!existing)
        sheet
            .protect()
            .setDescription("Read-only workbook calculations")
            .setWarningOnly(true);
    ensureSheetColumnCapacity_(sheet, 6);
    ensureSheetRowCapacity_(sheet, plants.length + 1);
    sheet
        .getRange(1, 1, 1, 6)
        .setValues([
            [
                "Plant ID",
                "Latest measured weight (g)",
                "Latest measured at",
                "",
                "Calculated as of",
                "Calculation date",
            ],
        ])
        .setFontFamily("JetBrains Mono");
    sheet.getRange(2, 1, plants.length, 3).clearContent();
    sheet
        .getRange("E2")
        .setFormula("=NOW()")
        .setNumberFormat("mmm d, yyyy h:mm am/pm");
    sheet.getRange("F2").setFormula("=INT(E2)").setNumberFormat("mmm d, yyyy");
    plants.forEach((plant, index) => {
        const row = index + 2;
        sheet.getRange(row, 1).setValue(plant.id);
        sheet.getRange(row, 2).setFormula(
            dailyCareWeightFormula_(
                row,
                {
                    history: GARDEN_LOGGER.historyCapacityRows,
                    baseline: plants.length + 1,
                },
                "A",
                "'Workbook calculations'!$E$2"
            )
        );
    });
    sheet.getRange(2, 2, plants.length, 1).setNumberFormat("0.0");
    sheet
        .getRange(2, 3, plants.length, 1)
        .setNumberFormat("mmm d, yyyy h:mm am/pm");
    sheet
        .getRange("A1")
        .setNote(
            "Read-only derived calculations. The shared clock describes the last calculation, not guaranteed live time. Keep disconnected from AppSheet."
        );
    sheet.hideSheet();
}

/** Current-setup evidence wins; owner clarifications apply only to their setup. */
/** @param {number} row @param {GardenWorkbookViewPlant} plant @returns {string} */
function baselineMediumFormula_(row, plant) {
    let mediumFallback = ["P23", "P24", "P25", "P26", "P27", "P28"].includes(
        plant.id
    )
        ? `IF($T${row}=1,"Approximately 80% Molly's Succulent Mix / 20% perlite (owner estimate, September 20, 2026)","Not recorded")`
        : '"Not recorded"';
    if (["P31", "P32"].includes(plant.id))
        mediumFallback = `IF($T${row}=1,"Approximately 70% greenhouse houseplant mix / 30% perlite (owner estimate, October 24, 2026)","Not recorded")`;
    if (plant.id === "P38")
        mediumFallback = `IF($T${row}=1,"LECA balls and larger volcanic rock below a light, fluffy coco-coir-containing substrate; exact recipe unknown (owner report, October 24, 2026)","Not recorded")`;
    const recorded = `INDEX(SORT(FILTER({History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},History!$AH$2:$AH$${GARDEN_LOGGER.historyCapacityRows}},History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows}=$A${row},History!$K$2:$K$${GARDEN_LOGGER.historyCapacityRows}=$T${row},History!$AH$2:$AH$${GARDEN_LOGGER.historyCapacityRows}<>"",History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows}<>"Removed"),1,FALSE),1,2)`;
    if (plant.id === "P37")
        return `=LET(recorded,IFNA(${recorded},""),IF(AND($T${row}=2,OR(recorded="",recorded&""="6")),"100% Molly's Succulent Mix; no added perlite (owner clarification, October 24, 2026)",IF(recorded="","Not recorded",recorded)))`;
    return `=IFNA(${recorded},${mediumFallback})`;
}

/** @param {number} rowNumber @param {GardenWorkbookViewPlant} plant @returns {string[]} */
function baselineViewRow_(rowNumber, plant) {
    const row = rowNumber;
    const values = [
        plant.id,
        plant.name,
        latestMeasuredWeightFormula_(row, 1),
        `=IF(C${row}="","",C${row}/453.59237)`,
        latestMeasuredWeightFormula_(row, 2),
        `=IFNA(INDEX(SORT(FILTER({History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},History!$U$2:$U$${GARDEN_LOGGER.historyCapacityRows}},History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows}=$A${row},History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows}="Repot",History!$K$2:$K$${GARDEN_LOGGER.historyCapacityRows}=$T${row},History!$U$2:$U$${GARDEN_LOGGER.historyCapacityRows}<>"",History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows}<>"Removed"),1,FALSE),1,2),XLOOKUP($A${row},'Plant tracker'!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},'Plant tracker'!$AB$2:$AB$${APP_SHEET_BULK_PLANTS.length + 1},"Not recorded"))`,
        `=XLOOKUP($A${row},'Plant tracker'!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},'Plant tracker'!$O$2:$O$${APP_SHEET_BULK_PLANTS.length + 1},"")`,
        plant.id === "P38"
            ? '="Closed-jar terrarium; inspect enclosure, substrate and plants"'
            : ["P39", "P40", "P41"].includes(plant.id)
              ? '="Manual houseplant care; inspect mix and drainage"'
              : `=IFS(V${row}<1,"Collecting weights",Y${row}="","Need a wet weight",W${row}="","Need a completed dry cycle",Z${row}="","Recheck weights",TRUE,"Calibrated")`,
        `=${dryDownLookupFormula_(row, "L")}`,
        `=LET(review,XLOOKUP($A${row},'Plant tracker'!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},'Plant tracker'!$AD$2:$AD$${APP_SHEET_BULK_PLANTS.length + 1},""),IF(review<>"",review,${dryDownLookupFormula_(row, "M")}))`,
        remeasureStatusFormula_(row),
        `=IF(AF${row}<>"",LET(early,${dryDownLookupFormula_(row, "I")},late,${dryDownLookupFormula_(row, "J")},IF(late<'Workbook calculations'!$F$2,"Inspect / reweigh now","Reweigh "&TEXT(early,"mmm d")&"–"&TEXT(late,"mmm d"))),${dryDownLookupFormula_(row, "K")})`,
        `=IF(OR(AE${row}="",C${row}<=0),"",AE${row}/C${row})`,
        `=IF(MAX(N(O${row}),N(AA${row}))=0,"No anchor",IF(N(O${row})>=N(AA${row}),"Water","Repot"))`,
        `=IFNA(MAX(FILTER(History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows}=$A${row},History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows}="Water",History!$K$2:$K$${GARDEN_LOGGER.historyCapacityRows}=$T${row},History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows}<>"Removed")),"")`,
        `=IFNA(INDEX(SORT(FILTER({History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},History!$H$2:$H$${GARDEN_LOGGER.historyCapacityRows}},History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows}=$A${row},REGEXMATCH(History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows},"^(Check|Inspect)$"),History!$H$2:$H$${GARDEN_LOGGER.historyCapacityRows}<>"",History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows}<>"Removed"),1,FALSE),1,2),"Not recorded")`,
        `=IFNA(MAX(FILTER(History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows}=$A${row},REGEXMATCH(History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows},"^(Check|Inspect)$"),History!$H$2:$H$${GARDEN_LOGGER.historyCapacityRows}<>"",History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows}<>"Removed")),"")`,
        baselineMediumFormula_(row, plant),
        `=LET(flags,TEXTJOIN(" · ",TRUE,IF(H${row}<>"Calibrated",H${row},""),IF(AND(J${row}<>"OK",J${row}<>"No trend",J${row}<>"No current-cycle alert",J${row}<>"Owner-confirmed normal"),J${row},""),IF(K${row}="Due now","Remeasure due",""),IF(REGEXMATCH(AG${row},"Overdue"),"Dry forecast overdue","")),IF(flags="","No current flags",flags))`,
        `=IFNA(MAX(FILTER(History!$K$2:$K$${GARDEN_LOGGER.historyCapacityRows},History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows}=$A${row},History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows}<>"Removed")),1)`,
        currentCyclePointCountFormula_(row),
        `=COUNTIFS(History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows},$A${row},History!$E$2:$E$${GARDEN_LOGGER.historyCapacityRows},">0",History!$K$2:$K$${GARDEN_LOGGER.historyCapacityRows},$T${row},History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows},"<>Removed")`,
        completedDryWeightFormula_(row),
        `=COUNTIFS(History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows},$A${row},History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows},"Water",History!$K$2:$K$${GARDEN_LOGGER.historyCapacityRows},$T${row},History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows},"<>Removed")`,
        latestWetWeightFormula_(row),
        `=IF(OR(W${row}="",Y${row}="",Y${row}<=W${row}),"",Y${row}-W${row})`,
        `=IFNA(MAX(FILTER(History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows}=$A${row},History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows}="Repot",History!$K$2:$K$${GARDEN_LOGGER.historyCapacityRows}=$T${row},History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows}<>"Removed")),"")`,
        `=IFNA(INDEX(SORT(FILTER({History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},History!$AC$2:$AC$${GARDEN_LOGGER.historyCapacityRows}},History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows}=$A${row},History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows}="Measure",History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows}<>"Removed"),1,FALSE),1,2),"No measurement")`,
        `=XLOOKUP($A${row},'Plant tracker'!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},'Plant tracker'!$AJ$2:$AJ$${APP_SHEET_BULK_PLANTS.length + 1},"Not recorded")`,
        `=XLOOKUP($A${row},'Plant tracker'!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},'Plant tracker'!$AI$2:$AI$${APP_SHEET_BULK_PLANTS.length + 1},"cm")`,
        currentCurveLossFormula_(row),
        predictedDryDateFormula_(row),
        `=LET(basis,${dryDownLookupFormula_(row, "K")},learned,${dryDownLookupFormula_(row, "F")},late,${dryDownLookupFormula_(row, "J")},basis&IF(learned>0," · "&learned&" learned cycle"&IF(learned=1,"","s"),"")&IF(AND(late<>"",late<'Workbook calculations'!$F$2)," · Overdue — reweigh",""))`,
        `=IF(AF${row}="",DATE(9999,12,31),AF${row})`,
        `=${dryDownLookupFormula_(row, "O")}`,
        `=${dryDownLookupFormula_(row, "P")}`,
    ];
    if (["P39", "P40", "P41"].includes(plant.id)) {
        for (const index of [22, 24, 25, 30, 31, 34]) values[index] = '=""';
        values[9] = '="Manual substrate and plant-condition check"';
        values[11] = '="Manual houseplant care; inspect mix and drainage"';
        values[32] = '="Manual houseplant care"';
    }
    return values;
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {GardenWorkbookViewPlant[]} plants
 * @returns {void}
 */
function refreshBaselineView_(spreadsheet, plants) {
    refreshWorkbookCalculations_(spreadsheet, plants);
    refreshDryDownModels_(spreadsheet);
    const sheet = requireSheet_(spreadsheet, GARDEN_LOGGER.baselinesSheet);
    ensureSheetColumnCapacity_(sheet, BASELINE_VIEW_HEADERS.length);
    ensureSheetRowCapacity_(sheet, plants.length + 1);
    sheet
        .getRange(1, 1, sheet.getMaxRows(), BASELINE_VIEW_HEADERS.length)
        .clearContent();
    sheet
        .getRange(1, 1, 1, BASELINE_VIEW_HEADERS.length)
        .setValues([[...BASELINE_VIEW_HEADERS]])
        .setBackground("#24533f")
        .setFontColor("#ffffff")
        .setFontWeight("bold")
        .setWrap(true);
    sheet
        .getRange("V1:Y1")
        .setNotes([
            [
                "Count of all active weight readings in the current pot setup.",
                "Most recent eligible dry anchor: the final non-Wet weight before a later watering in the same pot setup.",
                "Count of active watering events in the current pot setup.",
                "Most recent Wet anchor: a same-save watering weight, or the first positive weight within five days after Water in the current pot setup.",
            ],
        ]);
    sheet
        .getRange("M1")
        .setNote(
            "Current modeled loss as a fraction of the latest whole-pot weight per day. The exponential curve slows as the pot approaches its completed dry anchor."
        );
    sheet
        .getRange("AE1:AG1")
        .setNotes([
            [
                "Exponential modeled loss at the latest reading, learned from up to five recent completed cycles of this plant/setup and updated by current-cycle weights.",
                "Near-dry reweigh estimate. See Next dry check for a planning window, not a watering deadline or statistical confidence interval.",
                "Historical, blended, or current-cycle basis; number of reliable completed cycles. Four readings across three days support the current curve, not every forecast.",
            ],
        ]);
    sheet
        .getRange(2, 1, plants.length, BASELINE_VIEW_HEADERS.length)
        .setValues(
            plants.map((plant, index) => baselineViewRow_(index + 2, plant))
        )
        .setVerticalAlignment("middle");
    sheet.setFrozenRows(1);
    sheet.setFrozenColumns(2);
    sheet.setHiddenGridlines(true);
    sheet.getRange(2, 3, plants.length, 1).setNumberFormat("0.0");
    sheet.getRange(2, 4, plants.length, 1).setNumberFormat("0.000");
    [5, 15, 17, 27].forEach((column) =>
        sheet
            .getRange(2, column, plants.length, 1)
            .setNumberFormat("mmm d, yyyy h:mm am/pm")
    );
    [32, 34].forEach((column) =>
        sheet
            .getRange(2, column, plants.length, 1)
            .setNumberFormat("mmm d, yyyy")
    );
    [23, 25, 26, 31].forEach((column) =>
        sheet.getRange(2, column, plants.length, 1).setNumberFormat("0.0")
    );
    sheet.getRange(2, 13, plants.length, 1).setNumberFormat("0.0000");
    sheet.setColumnWidths(1, BASELINE_VIEW_HEADERS.length, 120);
    sheet.setColumnWidth(2, 230);
    sheet.setColumnWidth(12, 210);
    sheet.setColumnWidth(18, 220);
    sheet.setColumnWidth(19, 240);
    sheet.setColumnWidth(33, 220);
    formatWateringRecommendationColumns_(sheet, 1, 35, plants.length);
    sheet.getRange(`I2:J${APP_SHEET_BULK_PLANTS.length + 1}`).setWrap(true);
    sheet.getRange(`L2:L${APP_SHEET_BULK_PLANTS.length + 1}`).setWrap(true);
    sheet.getRange(`AG2:AG${APP_SHEET_BULK_PLANTS.length + 1}`).setWrap(true);
    sheet.autoResizeRows(2, plants.length);
}

/** Count numeric scale readings, using the same exclusions as the summary. */
/** @param {number} row @returns {string} */
function dashboardWeightCountFormula_(row) {
    return `=IF(TRIM($B${row})="","",SUMPRODUCT(IFERROR(N(EXACT(TRIM(History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows}),TRIM($B${row})))*N(EXACT(TRIM(History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows}),"Weigh"))*N(EXACT(TRIM(History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows}),"Removed")=FALSE)*N(ISNUMBER(History!$E$2:$E$${GARDEN_LOGGER.historyCapacityRows}))*N(History!$E$2:$E$${GARDEN_LOGGER.historyCapacityRows}>0)*N(REGEXMATCH(History!$AC$2:$AC$${GARDEN_LOGGER.historyCapacityRows}&" "&History!$AI$2:$AI$${GARDEN_LOGGER.historyCapacityRows},"(?i)estimat")=FALSE),0)))`;
}

/** Rolling measured minimum for the same whole-pot setup as the latest reading. */
/** @param {number} row @returns {string} */
function dashboardMinimumWeightFormula_(row) {
    const end = APP_SHEET_BULK_PLANTS.length + 1;
    return `=IFNA(LET(setup,XLOOKUP($B${row},Baselines!$A$2:$A$${end},Baselines!$T$2:$T$${end},""),clock,'Workbook calculations'!$E$2,MIN(FILTER(History!$E$2:$E$${GARDEN_LOGGER.historyCapacityRows},EXACT(TRIM(History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows}),$B${row}),EXACT(TRIM(History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows}),"Weigh"),History!$K$2:$K$${GARDEN_LOGGER.historyCapacityRows}=setup,History!$K$2:$K$${GARDEN_LOGGER.historyCapacityRows}<>"",EXACT(TRIM(History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows}),"Removed")=FALSE,ISNUMBER(History!$E$2:$E$${GARDEN_LOGGER.historyCapacityRows}),History!$E$2:$E$${GARDEN_LOGGER.historyCapacityRows}>0,ISNUMBER(History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows}),History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows}>0,History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows}>=clock-90,History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows}<=clock,REGEXMATCH(History!$AC$2:$AC$${GARDEN_LOGGER.historyCapacityRows}&" "&History!$AI$2:$AI$${GARDEN_LOGGER.historyCapacityRows},"(?i)estimat")=FALSE))),"")`;
}

/**
 * Install only the maintained inventory in Dashboard column Y; preserve other cells.
 * @returns {{version: string, range: string, plants: number}}
 */
function installDashboardWeightCounts() {
    const spreadsheet = getGardenSpreadsheet_();
    const sheet = requireSheet_(spreadsheet, "Dashboard");
    if (sheet.getMaxRows() < APP_SHEET_BULK_PLANTS.length + 6) {
        throw new Error(
            `Dashboard needs existing plant rows through row ${APP_SHEET_BULK_PLANTS.length + 6}.`
        );
    }
    if (sheet.getMaxColumns() >= 25) {
        const destination = sheet.getRange(
            6,
            25,
            APP_SHEET_BULK_PLANTS.length + 1,
            1
        );
        if (destination.isPartOfMerge()) {
            throw new Error(
                `Dashboard Y6:Y${APP_SHEET_BULK_PLANTS.length + 6} contains merged cells; review before installing.`
            );
        }
        /** @type {GardenHistoryRow[]} */
        const values = destination.getValues();
        const formulas = destination.getFormulas();
        const header = values[0]?.[0];
        if (
            (header !== "" && header !== "Weight measurements") ||
            (header === "" &&
                values.some(
                    (row, index) => row[0] !== "" || formulas[index]?.[0] !== ""
                ))
        ) {
            throw new Error(
                "Unexpected Dashboard column Y; review before installing."
            );
        }
    }
    ensureSheetColumnCapacity_(sheet, 25);
    sheet
        .getRange(6, 25)
        .setValue("Weight measurements")
        .setBackground("#24533f")
        .setFontColor("#ffffff")
        .setFontWeight("bold")
        .setWrap(true);
    sheet
        .getRange(7, 25, APP_SHEET_BULK_PLANTS.length, 1)
        .setValues(
            Array.from({ length: APP_SHEET_BULK_PLANTS.length }, (_, index) => [
                dashboardWeightCountFormula_(index + 7),
            ])
        )
        .setNumberFormat("0");
    return {
        version: GARDEN_LOGGER.version,
        range: `Dashboard!Y6:Y${APP_SHEET_BULK_PLANTS.length + 6}`,
        plants: APP_SHEET_BULK_PLANTS.length,
    };
}

/** Preflight every source before the scoped presentation installer writes. */
/** @param {GardenSpreadsheet} spreadsheet @returns {GardenDailyCareSources} */
function dailyCareSources_(spreadsheet) {
    const dashboard = requireSheet_(spreadsheet, "Dashboard");
    const tracker = requireSheet_(spreadsheet, "Plant tracker");
    const baselines = requireSheet_(spreadsheet, "Baselines");
    const integrity = requireSheet_(spreadsheet, "Integrity");
    const history = requireSheet_(spreadsheet, "History");
    const models = requireSheet_(spreadsheet, "Dry-down models");
    assertHeaders_(models, DRY_DOWN_MODEL_HEADERS, 1);
    assertHeaders_(dashboard, DASHBOARD_VIEW_HEADERS, 6);
    assertHeaders_(baselines, BASELINE_VIEW_HEADERS, 1);
    assertHeaders_(tracker, ["Plant ID", "Plant / planter"], 1);
    if (tracker.getRange(1, 15).getDisplayValue() !== "Current pot label") {
        throw new Error("Plant tracker O1 must be Current pot label.");
    }
    assertHeaders_(integrity, ["Check", "Count", "Status", "What it means"], 4);
    assertHeaders_(
        integrity,
        [
            "Plant ID",
            "Plant",
            "Quality summary",
            "Priority",
            "Evidence",
            "Recommended action",
        ],
        23
    );
    if (history.getMaxColumns() < 42) {
        throw new Error(
            "Daily care requires the existing 42-column History schema."
        );
    }
    const historyHeaders = firstDisplayRow_(history.getRange(1, 1, 1, 42));
    /** @type {[number, string][]} */
    const expectedHistoryHeaders = [
        [0, "Date"],
        [1, "Plant ID"],
        [2, "Event"],
        [4, "Weight (g)"],
        [9, "Recorded"],
        [10, "Pot setup"],
        [28, "Observation quality"],
        [34, "Measurement method"],
        [35, "Record status"],
        [41, "Water amount (mL)"],
    ];
    expectedHistoryHeaders.forEach(([index, header]) => {
        if (historyHeaders[index] !== header)
            throw new Error(`Unexpected History header: ${header}.`);
    });
    const bounds = {
        tracker: Math.max(2, tracker.getLastRow()),
        baseline: Math.max(2, baselines.getLastRow()),
        integrity: Math.max(24, integrity.getLastRow()),
        model: Math.max(2, models.getLastRow()),
        history: Math.min(
            history.getMaxRows(),
            GARDEN_LOGGER.historyCapacityRows
        ),
    };
    if (bounds.history < 2)
        throw new Error(
            "History needs room for the maintained observation range."
        );
    const plants = tracker
        .getRange(2, 1, bounds.tracker - 1, 2)
        .getDisplayValues()
        .map(([id = "", name = ""]) => ({ id, name }))
        .filter((plant) => plant.id);
    if (
        !plants.length ||
        plants.some(
            (plant) => !/^P\d{2}$/u.test(plant.id) || !plant.name.trim()
        )
    ) {
        throw new Error("Daily care needs a valid current plant inventory.");
    }
    assertUniquePlantIds_(plants);
    const modelIds = models
        .getRange(2, 1, bounds.model - 1, 1)
        .getDisplayValues()
        .flat();
    if (
        plants.some(
            (plant) => modelIds.filter((id) => id === plant.id).length !== 1
        )
    )
        throw new Error(
            "Daily care needs one Dry-down models row for every plant."
        );
    const baselineIds = baselines
        .getRange(2, 1, bounds.baseline - 1, 1)
        .getDisplayValues()
        .flat();
    const integrityIds = integrity
        .getRange(24, 1, bounds.integrity - 23, 1)
        .getDisplayValues()
        .flat();
    const plantsWithPages = plants.map((plant) => {
        if (
            baselineIds.filter((id) => id === plant.id).length !== 1 ||
            integrityIds.filter((id) => id === plant.id).length !== 1
        ) {
            throw new Error(
                `Daily care needs one maintained Baselines and Integrity row for ${plant.id}.`
            );
        }
        return {
            ...plant,
            pageId: plantPageSheet_(spreadsheet, plant.id).getSheetId(),
        };
    });
    /** @type {GardenHistoryRow[]} */
    const checks = integrity.getRange(5, 1, 17, 4).getValues();
    const checkFormulas = integrity.getRange(5, 2, 17, 2).getFormulas();
    if (
        checks.some(
            ([name, count, status], index) =>
                !name ||
                typeof count !== "number" ||
                !Number.isFinite(count) ||
                count < 0 ||
                typeof status !== "string" ||
                !["Pass", "Fail", "Action", "Info"].includes(status) ||
                !checkFormulas[index] ||
                checkFormulas[index].some((formula) => !formula)
        )
    ) {
        throw new Error(
            "Integrity needs its maintained numeric checks and Pass/Fail/Action/Info formulas in A5:D21."
        );
    }
    const errorFormula = dailyCareErrorScanFormula_(
        integrity.getRange(12, 2).getFormula()
    );
    return {
        dashboard,
        tracker,
        baselines,
        integrity,
        plants: plantsWithPages,
        bounds,
        errorFormula,
    };
}

/** Exclude only the new KPI cells from the existing scan to avoid a cycle. */
/** @param {string} formula @returns {string} */
function dailyCareErrorScanFormula_(formula) {
    const scan =
        /ARRAYFORMULA\(N\(ISERROR\((?:'Dashboard'|Dashboard)!\$?A\$?1:\$?([XZ])\$?(\d+)\)\)\)/gu;
    const matches = [...formula.matchAll(scan)];
    const match = matches[0];
    const dashboardReferences = (formula.match(/Dashboard/gu) || []).length;
    if (
        matches.length === 1 &&
        match !== undefined &&
        dashboardReferences === 1 &&
        Number(match[2]) >= 6
    ) {
        const end = match[2];
        // The installed audit also names Y:Z, outside the 24-column grid.
        // A standalone out-of-grid range needs a zero fallback. ISERROR
        // still counts actual cell errors if those columns are later added.
        const tail =
            match[1] === "Z"
                ? `,ARRAYFORMULA(IFERROR(N(ISERROR(Dashboard!Y1:Z${end})),0))`
                : "";
        return formula.replace(
            scan,
            `ARRAYFORMULA(N(ISERROR(Dashboard!A1:T${end}))),ARRAYFORMULA(N(ISERROR(Dashboard!U1:X1))),ARRAYFORMULA(N(ISERROR(Dashboard!U4:X${end})))${tail}`
        );
    }
    const installed =
        /ARRAYFORMULA\(N\(ISERROR\(Dashboard!A1:T(\d+)\)\)\),ARRAYFORMULA\(N\(ISERROR\(Dashboard!U1:X1\)\)\),ARRAYFORMULA\(N\(ISERROR\(Dashboard!U4:X\1\)\)\)(,ARRAYFORMULA\(IFERROR\(N\(ISERROR\(Dashboard!Y1:(?:Z|AE|AG)\1\)\),0\)\))?/u.exec(
            formula
        );
    if (
        installed &&
        Number(installed[1]) >= 6 &&
        matches.length === 0 &&
        dashboardReferences === (installed[2] ? 4 : 3)
    )
        return formula;
    throw new Error(
        "Unexpected Integrity formula-error scan; review its Dashboard dependency before installing Daily care."
    );
}

/**
 * Pair the weight and time using the original observation's position for ties.
 * Resolve only this plant/setup's Weigh correction chains. Unresolved, cyclic,
 * duplicate, or active-parent references fall back to their physical row.
 */
/**
 * @param {number} row
 * @param {Pick<GardenDailyCareBounds, 'history' | 'baseline'>} bounds
 * @param {string} [plantColumn]
 * @param {string} [clock]
 * @returns {string}
 */
function dailyCareWeightFormula_(
    row,
    bounds,
    plantColumn = "B",
    clock = "NOW()"
) {
    /** @param {string} column @returns {string} */
    const h = (column) => `History!$${column}$2:$${column}$${bounds.history}`;
    const plantId = `$${plantColumn}${row}`;
    const records = `FILTER({${h("E")},${h("A")},ROW(${h("A")}),${h("AA")},${h("AE")},${h("AJ")},${h("AC")},${h("AI")}},EXACT(TRIM(${h("B")}),${plantId}),EXACT(TRIM(${h("C")}),"Weigh"),${h("K")}=setup,${h("K")}<>"")`;
    return [
        `=IFNA(LET(setup,XLOOKUP(${plantId},Baselines!$A$2:$A$${bounds.baseline},Baselines!$T$2:$T$${bounds.baseline},""),records,${records},`,
        "physical,INDEX(records,0,3),identities,INDEX(records,0,4),parents,INDEX(records,0,5),states,INDEX(records,0,6),",
        'validParents,ARRAYFORMULA((parents<>"")*(COUNTIF(identities,parents)=1)*(COUNTIF(identities,identities)=1)*(IFNA(XLOOKUP(parents,identities,states),"")="Removed")),',
        'anchors,REDUCE(ARRAYFORMULA(IF(parents="",physical,0)),SEQUENCE(MAX(1,SUM(ARRAYFORMULA(N(parents<>""))))),LAMBDA(previous,step,ARRAYFORMULA(IF(parents="",physical,IF(validParents,IFNA(XLOOKUP(parents,identities,previous),0),0))))),',
        `readings,SORT(FILTER({INDEX(records,0,1),INDEX(records,0,2),ARRAYFORMULA(IF(anchors=0,physical,anchors)),physical},EXACT(TRIM(states),"Removed")=FALSE,ISNUMBER(INDEX(records,0,1)),INDEX(records,0,1)>0,ISNUMBER(INDEX(records,0,2)),INDEX(records,0,2)>0,INDEX(records,0,2)<=${clock},REGEXMATCH(INDEX(records,0,7)&" "&INDEX(records,0,8),"(?i)estimat")=FALSE),2,FALSE,3,FALSE,4,FALSE),`,
        'HSTACK(INDEX(readings,1,1),INDEX(readings,1,2))),{"",""})',
    ].join("");
}

/**
 * @param {GardenDailyCarePlant} plant
 * @param {number} row
 * @param {GardenDailyCareBounds} bounds
 * @returns {string[]}
 */
function dailyCareRow_(plant, row, bounds) {
    const trackerIds = `'Plant tracker'!$A$2:$A$${bounds.tracker}`;
    const labels = `'Plant tracker'!$O$2:$O$${bounds.tracker}`;
    /** @param {string} column @returns {string} */
    const lookup = (column) =>
        `XLOOKUP($B${row},Baselines!$A$2:$A$${bounds.baseline},Baselines!$${column}$2:$${column}$${bounds.baseline},"")`;
    /** @param {string} column @returns {string} */
    const action = (column) =>
        `XLOOKUP($B${row},Integrity!$A$24:$A$${bounds.integrity},Integrity!$${column}$24:$${column}$${bounds.integrity},"")`;
    return [
        `=IF($B${row}="","",HYPERLINK("#gid=${plant.pageId}","View"))`,
        `=XLOOKUP("${formulaString_(plant.id)}",${trackerIds},${trackerIds},"")`,
        `=IF($B${row}="","",LET(name,XLOOKUP($B${row},${trackerIds},'Plant tracker'!$B$2:$B$${bounds.tracker},""),label,XLOOKUP($B${row},${trackerIds},ARRAYFORMULA(IF(${labels}="","",${labels})),""),name&IF(label="",""," · label "&label)))`,
        dailyCareWeightFormula_(row, bounds),
        "",
        `=LET(dry,${lookup("W")},IF(AND(ISNUMBER(D${row}),D${row}>0,ISNUMBER(dry),dry>0),D${row}-dry,""))`,
        `=IF($B${row}="","",LET(window,${lookup("L")},IF(OR(window="",window=0),"No reweigh window yet",window)))`,
        `=IF($B${row}="","",LET(priority,${action("D")},action,${action("F")},IF(OR(priority="OK",priority="Info",priority="No current flags"),"No follow-up recorded",IF(OR(action="",action=0),"Review plant checks",action))))`,
    ];
}

/**
 * A native formula keeps the rolling care day live without volatile arguments
 * to a custom function. Every other day is a measurement cadence, not a water
 * interval. Near-dry and unsupported curves get daily observations instead.
 * @param {number} detailRow
 * @param {string} column
 * @param {GardenDailyCareBounds} bounds
 * @returns {string}
 */
function dailyCareWeekFormula_(detailRow, column, bounds) {
    /** @param {string} field @returns {string} */
    const baseline = (field) =>
        `XLOOKUP(plant,Baselines!$A$2:$A$${bounds.baseline},Baselines!$${field}$2:$${field}$${bounds.baseline},"")`;
    /** @param {string} field @returns {string} */
    const model = (field) =>
        guardedDryDownFormula_(
            `XLOOKUP(plant,'Dry-down models'!$A$2:$A$${bounds.model},'Dry-down models'!$${field}$2:$${field}$${bounds.model},"")`,
            "plant"
        );
    const offset = `${GARDEN_LOGGER.dayStartHour}/24`;
    return [
        `=IF($B${detailRow}="","",IFERROR(LET(plant,$B${detailRow},day,${column}$6,today,$B$6,weight,$D${detailRow},weighed,$E${detailRow},`,
        `watered,${baseline("O")},dry,${model("C")},wet,${model("D")},early,${model("I")},planned,${model("O")},review,${model("M")},points,${model("E")},`,
        `lastDay,IF(AND(ISNUMBER(weighed),weighed>0),INT(ROUND(weighed-${offset},8)),today-2),waterDay,IF(AND(ISNUMBER(watered),watered>0),INT(ROUND(watered-${offset},8)),0),`,
        'special,OR(plant="P21",plant="P28",plant="P31",plant="P32",plant="P35",plant="P36",plant="P39",plant="P40",plant="P41"),hasForecast,AND(ISNUMBER(early),early>0),',
        'reviewNeeded,AND(review<>"",review<>"OK",review<>"No trend",review<>"No current-cycle alert",review<>"Owner-confirmed normal"),',
        "nearMass,AND(ISNUMBER(weight),weight>0,weighed>=watered,ISNUMBER(dry),dry>0,ISNUMBER(wet),wet>dry,weight<=dry+MAX(2,0.05*(wet-dry))),",
        `nearDay,AND(hasForecast,day>=INT(early-${offset})),waterCheck,AND(NOT(special),NOT(reviewNeeded),OR(nearDay,nearMass,AND(ISNUMBER(planned),planned>0,day>=planned))),`,
        "daily,OR(NOT(hasForecast),points<4,reviewNeeded,nearDay,nearMass),cadence,IF(daily,1,2),",
        "afterWater,AND(ISNUMBER(watered),watered>0,OR(NOT(ISNUMBER(weighed)),watered>weighed)),",
        "nextDay,MAX(today,IF(afterWater,waterDay,lastDay+cadence)),due,AND(day>=nextDay,MOD(day-nextDay,cadence)=0),",
        "saved,AND(day=today,lastDay=today,NOT(afterWater)),waterSaved,AND(day=today,waterDay=today),",
        'inspection,IF(plant="P21","Check top 2 in",IF(plant="P32","Check upper mix",IF(OR(plant="P28",plant="P35",plant="P36"),IF(OR(due,saved),"Inspect inner leaves",""),IF(waterCheck,"Water check","")))),',
        'task,IF(saved,"✓ Weighed",IF(due,IF(reviewNeeded,"Reweigh / review",IF(AND(afterWater,day=waterDay),"Weigh after draining","Weigh")),"")),',
        'TEXTJOIN(CHAR(10),TRUE,IF(waterSaved,"✓ Water logged",""),task,IF(waterSaved,"",inspection),IF(AND(task="",inspection="",NOT(waterSaved)),"—",""))),"Review source data"))',
    ].join("");
}

/** Count failed/action CHECKS, not raw counts (some passing checks expect 1). */
/**
 * @param {GardenDailyCareStatus} status
 * @param {number} sheetId
 * @param {string} range
 * @returns {string}
 */
function dailyCareIndicatorFormula_(status, sheetId, range) {
    const statusRanges = ["Integrity!$C$5:$C$21", "Integrity!$G$5:$G$14"];
    const statuses = ["Pass", "Fail", "Action", "Info"];
    if (!range) throw new Error("Integrity range is required.");
    const countTerms = statusRanges.map(
        (range) => `COUNTIF(${range},"${status}")`
    );
    const availableTerms = statusRanges.flatMap((range) =>
        statuses.map((value) => `COUNTIF(${range},"${value}")`)
    );
    const count = `SUM(${countTerms.join(",")})`;
    const requiredStatuses = [
        ...Array.from(
            { length: 17 },
            (_, index) => `ISFORMULA(Integrity!C${index + 5})`
        ),
        ...Array.from(
            { length: 10 },
            (_, index) => `ISFORMULA(Integrity!G${index + 5})`
        ),
    ];
    const available = `AND(SUM(${availableTerms.join(",")})=27,${requiredStatuses.join(",")})`;
    const empty = status === "Fail" ? "0 · Healthy" : "0 · None outstanding";
    const label = status === "Fail" ? " failed check" : " follow-up check";
    return `=HYPERLINK("#gid=${sheetId}&range=${range}",IFERROR(IF(${available},IF(${count}=0,"${empty}",${count}&"${label}"&IF(${count}=1,"","s")),"Checks unavailable"),"Checks unavailable"))`;
}

/** @param {GardenSheet} dashboard @returns {GardenRange[]} */
function dailyCareDashboardMerges_(dashboard) {
    return dashboard
        .getRange(1, 1, dashboard.getMaxRows(), DASHBOARD_VIEW_HEADERS.length)
        .getMergedRanges()
        .filter((range) => {
            if (range.getColumn() > 3 || range.getLastColumn() <= 3)
                return false;
            const title =
                range.getRow() === 1 &&
                range.getNumRows() === 1 &&
                range.getColumn() === 1;
            const kpi =
                [2, 3].includes(range.getRow()) &&
                range.getNumRows() === 1 &&
                range.getColumn() === 3 &&
                range.getLastColumn() === 4;
            if (!title && !kpi)
                throw new Error(
                    "Unexpected Dashboard merge crosses column C; review before freezing."
                );
            return true;
        });
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {GardenSheet} dashboard
 * @returns {GardenDailyCareDestination}
 */
function dailyCareDestination_(spreadsheet, dashboard) {
    const marker = "Garden logger managed Daily care v3";
    const markers = new Set([
        marker,
        "Garden logger managed Daily care v2",
        "Garden logger managed Daily care v1",
    ]);
    const daily = spreadsheet.getSheetByName("Daily care");
    if (
        daily &&
        (!markers.has(daily.getRange(1, 1).getNote()) ||
            daily.getRange(1, 1).getDisplayValue() !==
                "Daily care · read-only") &&
        (daily.getLastRow() > 0 ||
            daily.getRange(1, 1).getNote() ||
            daily.getCharts().length)
    ) {
        throw new Error(
            "Daily care is occupied by unrelated content; nothing was changed."
        );
    }
    if (
        daily &&
        daily.getLastColumn() >
            (daily.getRange(1, 1).getNote() === marker ? 14 : 8)
    )
        throw new Error("Daily care has content outside its managed A:H area.");
    if (daily && daily.getLastColumn() > 8) {
        if (daily.getMaxColumns() < 14)
            throw new Error("Daily care recent-weight columns are incomplete.");
        const checks = dailyCareChecksRow_(daily);
        const first = (checks + 7) / 2;
        const outside = daily
            .getRange(1, 9, daily.getLastRow(), 6)
            .getValues()
            .some(
                (row, index) =>
                    (index + 1 < first || index + 1 > checks - 3) &&
                    row.some((value) => value !== "")
            );
        if (outside)
            throw new Error(
                "Daily care has content outside its managed recent-weight area."
            );
    }
    const protections = daily
        ? daily.getProtections(SpreadsheetApp.ProtectionType.SHEET)
        : [];
    if (
        protections.some(
            (protection) =>
                !markers.has(protection.getDescription()) ||
                !protection.canEdit()
        )
    )
        throw new Error(
            "Daily care has an unrelated or inaccessible sheet protection."
        );
    const slots = dashboard.getRange(2, 21, 2, 4);
    const values = slots.getDisplayValues();
    const formulas = slots.getFormulas();
    const owned = daily && markers.has(daily.getRange(1, 1).getNote());
    const expected = [
        ["Data issues", "", "Observations still needed", ""],
        [
            owned
                ? dailyCareIndicatorFormula_(
                      "Fail",
                      daily.getSheetId(),
                      `A${dailyCareChecksRow_(daily)}`
                  )
                : "",
            "",
            owned
                ? dailyCareIndicatorFormula_(
                      "Action",
                      daily.getSheetId(),
                      `A${dailyCareChecksRow_(daily)}`
                  )
                : "",
            "",
        ],
    ];
    values.forEach((cells, row) =>
        cells.forEach((value, column) => {
            const entered = formulas[row]?.[column] || value;
            if (entered && (!owned || entered !== expected[row]?.[column]))
                throw new Error(
                    "Dashboard U2:X3 is occupied; nothing was changed."
                );
        })
    );
    const merges = slots.getMergedRanges();
    if (
        merges.some(
            (range) =>
                ![2, 3].includes(range.getRow()) ||
                range.getNumRows() !== 1 ||
                ![21, 23].includes(range.getColumn()) ||
                range.getNumColumns() !== 2
        )
    )
        throw new Error("Unexpected Dashboard KPI merge.");
    return { daily, marker, protection: protections[0] };
}

/** The saved detail anchor keeps a rerun safe after inventory size changes. */
/** @param {GardenSheet} sheet @returns {number} */
function dailyCareChecksRow_(sheet) {
    const row = Number(sheet.getRange(2, 1).getNote());
    if (!Number.isInteger(row) || row < 9)
        throw new Error("Daily care is missing its managed checks anchor.");
    return row;
}

/**
 * Legacy installer for pre-retirement workbook copies only. Production retired
 * Daily care on September 16, 2026 in favor of the generated daily report.
 * No menu, trigger or workbook refresh calls this compatibility installer.
 * Install only presentation; never rebuild Dashboard or write observations.
 * @deprecated Do not run against production; it recreates the retired tab.
 * @returns {{sheet: string, sheetId: number, plants: number, mainRange: string,
 * checksRange: string, weekRange: string, dashboardRange: string, dashboardFrozenColumns: number,
 * integrityRange: string, historyChanged: boolean}}
 */
function installDailyCareDashboard() {
    const spreadsheet = getGardenSpreadsheet_();
    const source = dailyCareSources_(spreadsheet);
    const crossingMerges = dailyCareDashboardMerges_(source.dashboard);
    const destination = dailyCareDestination_(spreadsheet, source.dashboard);
    const sheet = destination.daily || spreadsheet.insertSheet("Daily care");
    const detailHeader = source.plants.length + 10;
    const detailStart = detailHeader + 1;
    const checksRow = detailHeader + source.plants.length + 3;
    const lastRow = checksRow + 17;
    ensureSheetColumnCapacity_(sheet, 14);
    ensureSheetRowCapacity_(sheet, lastRow);
    const filter = sheet.getFilter();
    const criteria = filter
        ? Array.from({ length: 14 }, (_, index) =>
              filter.getColumnFilterCriteria(index + 1)
          )
        : [];
    if (filter) filter.remove();
    sheet
        .getRange(1, 1, Math.max(lastRow, sheet.getLastRow()), 14)
        .breakApart()
        .clearContent()
        .clearFormat();
    // Move the old A:C freeze before creating the new B:H legend merge.
    sheet.setFrozenColumns(1);
    sheet
        .getRange(1, 1)
        .setValue("Daily care · read-only")
        .setNote(destination.marker);
    sheet
        .getRange(1, 4, 1, 5)
        .merge()
        .setValue("Next 7 days · weigh & inspect");
    sheet.getRange(2, 1).setValue("Data issues").setNote(String(checksRow));
    sheet.getRange(2, 4).setValue("Observations still needed");
    sheet
        .getRange(3, 1)
        .setFormula(
            dailyCareIndicatorFormula_(
                "Fail",
                sheet.getSheetId(),
                `A${checksRow}`
            )
        );
    sheet
        .getRange(3, 4)
        .setFormula(
            dailyCareIndicatorFormula_(
                "Action",
                sheet.getSheetId(),
                `A${checksRow}`
            )
        );
    sheet
        .getRange(4, 1)
        .setValue(
            "Rolling care days start at 4 a.m. · save observations in the logger."
        );
    sheet
        .getRange(4, 4)
        .setValue(
            "Water only after checking the root zone and plant. Future tasks update with each saved reading."
        );
    sheet.getRange(4, 4, 1, 5).merge();
    sheet
        .getRange(5, 1)
        .setFormula(
            `=HYPERLINK("#gid=${source.dashboard.getSheetId()}&range=A6:Y6","Dashboard · all statistics")`
        );
    sheet
        .getRange(5, 4)
        .setFormula(
            `=HYPERLINK("#gid=${sheet.getSheetId()}&range=A${detailHeader}:H${detailHeader + source.plants.length}","Weights, forecast windows & follow-ups ↓")`
        );
    [2, 3, 5].forEach((row) => {
        sheet.getRange(row, 4, 1, 5).merge();
    });
    const headers = [
        "Page",
        "Plant ID",
        "Plant / current label",
        "Latest measured weight (g)",
        "Last weighed",
        "Current weight difference (g)",
        "Reweigh window",
        "Follow-up",
    ];
    sheet.getRange(detailHeader, 1, 1, 8).setValues([headers]);
    sheet.getRange(detailHeader, 6).setNote(WEIGHT_DIFFERENCE_NOTE);
    refreshRecentWeightColumns_(
        sheet,
        detailHeader,
        9,
        "B",
        source.plants.length
    );
    sheet
        .getRange(detailStart, 1, source.plants.length, 8)
        .setValues(
            source.plants.map((plant, index) =>
                dailyCareRow_(plant, index + detailStart, source.bounds)
            )
        );
    sheet.getRange(6, 1).setValue("Plant · pot label");
    sheet
        .getRange(6, 2, 1, 7)
        .setValues([
            Array.from(
                { length: 7 },
                (_, index) =>
                    `=INT(ROUND(NOW()-${GARDEN_LOGGER.dayStartHour}/24,8))+${index}`
            ),
        ])
        .setNumberFormat("ddd, mmm d");
    sheet.getRange(7, 1, source.plants.length, 8).setValues(
        source.plants.map((plant, index) => {
            const detail = detailStart + index;
            return [
                `=HYPERLINK("#gid=${plant.pageId}",$B${detail}&" · "&$C${detail})`,
                ...["B", "C", "D", "E", "F", "G", "H"].map((column) =>
                    dailyCareWeekFormula_(detail, column, source.bounds)
                ),
            ];
        })
    );
    sheet
        .getRange(detailHeader - 2, 2, 1, 7)
        .merge()
        .setValue(
            "Weigh: every other day away from the dry window; daily near it or while learning. ✓ = saved this care day. — = no planned weighing. Water check: inspect readiness first; no automatic watering. Money tree: upper 2 in. Split rock: inner leaves / leaf replacement."
        );
    sheet
        .getRange(checksRow, 1, 18, 8)
        .setValues(
            Array.from({ length: 18 }, (_, index) =>
                ["A", "", "", "B", "C", "D", "", ""].map((column) =>
                    column
                        ? `=IF(Integrity!${column}${index + 4}="","",Integrity!${column}${index + 4})`
                        : ""
                )
            )
        );
    for (let row = checksRow; row <= lastRow; row++) {
        sheet.getRange(row, 6, 1, 3).merge();
    }
    sheet
        .getRange(checksRow - 1, 4)
        .setValue(
            "Existing Integrity results · Fail = data issue; Action = observations needed; Info is informational. Use each plant's View link and Follow-up above."
        );
    sheet.getRange(checksRow - 1, 4, 1, 5).merge();
    sheet
        .getRange(1, 1, lastRow, 8)
        .setVerticalAlignment("middle")
        .setWrap(true);
    [1, 6, detailHeader, checksRow].forEach((row) =>
        sheet
            .getRange(row, 1, 1, 8)
            .setBackground("#24533f")
            .setFontColor("#ffffff")
            .setFontWeight("bold")
    );
    sheet
        .getRange(detailStart, 4, source.plants.length, 1)
        .setNumberFormat("0.0");
    sheet
        .getRange(detailStart, 5, source.plants.length, 1)
        .setNumberFormat("mmm d, yyyy h:mm am/pm");
    sheet
        .getRange(detailStart, 6, source.plants.length, 1)
        .setNumberFormat("+0.0;-0.0;0.0");
    sheet.getRange(checksRow + 1, 4, 17, 1).setNumberFormat("0");
    [280, 145, 180, 155, 165, 160, 170, 210].forEach((width, index) =>
        sheet.setColumnWidth(index + 1, width)
    );
    sheet.setFrozenRows(6);
    sheet.setHiddenGridlines(true);
    sheet.showSheet();
    sheet.autoResizeRows(1, lastRow);
    const newFilter = sheet
        .getRange(detailHeader, 1, source.plants.length + 1, 14)
        .createFilter();
    criteria.forEach((criterion, index) => {
        if (criterion) newFilter.setColumnFilterCriteria(index + 1, criterion);
    });
    const protection =
        destination.protection ||
        sheet.protect().setDescription(destination.marker);
    protection.setDescription(destination.marker);
    protection.setWarningOnly(false).setUnprotectedRanges([]);
    protection.addEditor(Session.getEffectiveUser());
    protection.removeEditors(protection.getEditors());
    if (protection.canDomainEdit()) protection.setDomainEdit(false);
    // The error scan must stop depending on the KPI cells before they depend on it.
    if (source.integrity.getRange(12, 2).getFormula() !== source.errorFormula)
        source.integrity.getRange(12, 2).setFormula(source.errorFormula);
    crossingMerges.forEach((range) => {
        const title = range.getRow() === 1;
        range.breakApart();
        if (title) {
            source.dashboard.getRange(1, 1, 1, 3).merge().setWrap(true);
        }
    });
    source.dashboard.getRange(1, 1, 1, 3).setWrap(true);
    source.dashboard.autoResizeRows(1, 1);
    source.dashboard.setFrozenColumns(3);
    source.dashboard
        .getRange(2, 21, 2, 4)
        .breakApart()
        .setBackground("#edf4ee")
        .setFontColor("#173c2b")
        .setFontWeight("bold");
    /** @type {[number, string, GardenDailyCareStatus][]} */
    const indicators = [
        [21, "Data issues", "Fail"],
        [23, "Observations still needed", "Action"],
    ];
    indicators.forEach(([column, label, status]) => {
        source.dashboard
            .getRange(2, column, 1, 2)
            .merge()
            .setValue(label)
            .setWrap(true);
        source.dashboard
            .getRange(3, column, 1, 2)
            .merge()
            .setFormula(
                dailyCareIndicatorFormula_(
                    status,
                    sheet.getSheetId(),
                    `A${checksRow}`
                )
            );
    });
    dailyCareIndicatorStyles_(source.dashboard, [
        ["U3:V3", "Fail"],
        ["W3:X3", "Action"],
    ]);
    dailyCareIndicatorStyles_(sheet, [
        ["A3", "Fail"],
        ["D3", "Action"],
    ]);
    dailyCareWeekStyles_(sheet, source.plants.length);
    spreadsheet.setRecalculationInterval(
        SpreadsheetApp.RecalculationInterval.MINUTE
    );
    SpreadsheetApp.flush();
    return {
        sheet: "Daily care",
        sheetId: sheet.getSheetId(),
        plants: source.plants.length,
        mainRange: `Daily care!A${detailHeader}:H${detailHeader + source.plants.length}`,
        weekRange: `Daily care!A6:H${source.plants.length + 6}`,
        checksRange: `Daily care!A${checksRow}:H${lastRow}`,
        dashboardRange: "Dashboard!U2:X3",
        dashboardFrozenColumns: 3,
        integrityRange: "Integrity!B12",
        historyChanged: false,
    };
}

/** @param {GardenSheet} sheet @param {number} count @returns {void} */
function dailyCareWeekStyles_(sheet, count) {
    const range = sheet.getRange(7, 2, count, 7);
    range.setHorizontalAlignment("center");
    // This entire projection is installer-owned; replace its previous rules.
    const rules = sheet
        .getConditionalFormatRules()
        .filter(
            (rule) =>
                !rule
                    .getRanges()
                    .some((item) => item.getA1Notation().startsWith("B7:"))
        );
    const styles = [
        [
            '=REGEXMATCH(B7,"Review source|Reweigh / review")',
            "#f8d4d4",
            "#7a1d1d",
        ],
        [
            '=REGEXMATCH(B7,"Water check|Check top|Inspect inner")',
            "#fff0c7",
            "#684b00",
        ],
        ['=REGEXMATCH(B7,"✓")', "#d8eadc", "#173c2b"],
        ['=REGEXMATCH(B7,"Weigh")', "#d9eaf6", "#173f5f"],
    ];
    styles.forEach(([formula = "", background = "", color = ""]) => {
        rules.push(
            SpreadsheetApp.newConditionalFormatRule()
                .whenFormulaSatisfied(formula)
                .setBackground(background)
                .setFontColor(color)
                .setRanges([range])
                .build()
        );
    });
    sheet.setConditionalFormatRules(rules);
}

/** Preserve unrelated Dashboard rules; replace only rules on our own KPI cells. */
/**
 * @param {GardenSheet} sheet
 * @param {[string, GardenDailyCareStatus][]} indicators
 * @returns {void}
 */
function dailyCareIndicatorStyles_(sheet, indicators) {
    const owned = new Set(indicators.map(([range]) => range));
    const rules = sheet
        .getConditionalFormatRules()
        .filter(
            (rule) =>
                !rule
                    .getRanges()
                    .every((range) => owned.has(range.getA1Notation()))
        );
    indicators.forEach(([range, status]) => {
        const issueBackground = status === "Fail" ? "#f8d4d4" : "#fff0c7";
        const issueForeground = status === "Fail" ? "#7a1d1d" : "#684b00";
        [true, false].forEach((healthy) =>
            rules.push(
                SpreadsheetApp.newConditionalFormatRule()
                    .whenFormulaSatisfied(
                        healthy
                            ? `=LEFT(${range.split(":")[0]},2)="0 "`
                            : `=AND(ISNUMBER(SEARCH(" check",${range.split(":")[0]})),LEFT(${range.split(":")[0]},2)<>"0 ")`
                    )
                    .setBackground(healthy ? "#edf4ee" : issueBackground)
                    .setFontColor(healthy ? "#173c2b" : issueForeground)
                    .setRanges([sheet.getRange(range)])
                    .build()
            )
        );
    });
    sheet.setConditionalFormatRules(rules);
}
/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {GardenWorkbookViewPlant} plant
 * @param {number} index
 * @returns {string[]}
 */
function dashboardViewRow_(spreadsheet, plant, index) {
    const dashboardRow = index + 7;
    const trackerRow = plant.trackerRow;
    const baselineRow = index + 2;
    const page = plantPageSheet_(spreadsheet, plant.id);
    return [
        `=HYPERLINK("#gid=${page.getSheetId()}","View")`,
        plant.id,
        `='Plant tracker'!B${trackerRow}&IF('Plant tracker'!O${trackerRow}="",""," · label "&'Plant tracker'!O${trackerRow})`,
        `='Plant tracker'!D${trackerRow}`,
        `='Plant tracker'!E${trackerRow}`,
        `=Baselines!D${baselineRow}`,
        `=Baselines!C${baselineRow}`,
        `=Baselines!W${baselineRow}`,
        currentWeightDifferenceFormula_(`G${dashboardRow}`, `H${dashboardRow}`),
        `=Baselines!AF${baselineRow}`,
        `=Baselines!AG${baselineRow}`,
        `='Plant tracker'!I${trackerRow}`,
        `='Plant tracker'!K${trackerRow}`,
        `=COUNTIFS(History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows},$B${dashboardRow},History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows},"Water",History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows},"<>Removed")`,
        `=COUNTIFS(History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows},$B${dashboardRow},History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows},"Measure",History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows},"<>Removed")`,
        `=IFERROR(AVERAGE(IFNA(LET(dates,SORT(UNIQUE(ARRAYFORMULA(INT(FILTER(History!$A$2:$A${GARDEN_LOGGER.historyCapacityRows},History!$B$2:$B${GARDEN_LOGGER.historyCapacityRows}="${formulaString_(plant.id)}",History!$C$2:$C${GARDEN_LOGGER.historyCapacityRows}="Water",History!$AJ$2:$AJ${GARDEN_LOGGER.historyCapacityRows}<>"Removed",ISNUMBER(History!$A$2:$A${GARDEN_LOGGER.historyCapacityRows}),History!$A$2:$A${GARDEN_LOGGER.historyCapacityRows}>0)))),1,TRUE),count,ROWS(dates),IF(count<2,"",ARRAYFORMULA(FILTER(dates,SEQUENCE(count)>1)-FILTER(dates,SEQUENCE(count)<count)))),"")),"—")`,
        `=Baselines!H${baselineRow}`,
        `=Baselines!I${baselineRow}`,
        `=Baselines!J${baselineRow}`,
        `=Baselines!K${baselineRow}`,
        `=Baselines!L${baselineRow}`,
        `=Baselines!S${baselineRow}`,
        `=Baselines!AI${baselineRow}`,
        `=Baselines!AJ${baselineRow}`,
        dashboardWeightCountFormula_(dashboardRow),
        ...["Q", "R", "S", "T", "U", "V"].map((column) => {
            const plantReference = `$B${dashboardRow}`;
            const lookup = `IFNA(INDEX('Dry-down models'!${column}$2:${column}$${APP_SHEET_BULK_PLANTS.length + 1},MATCH(${plantReference},'Dry-down models'!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},0)),"")`;
            return `=${guardedDryDownFormula_(lookup, plantReference)}`;
        }),
        dashboardMinimumWeightFormula_(dashboardRow),
        currentWeightDifferenceFormula_(
            `G${dashboardRow}`,
            `AF${dashboardRow}`
        ),
    ];
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {GardenWorkbookViewPlant[]} plants
 * @returns {void}
 */
function refreshDashboardView_(spreadsheet, plants) {
    const sheet = requireSheet_(spreadsheet, "Dashboard");
    ensureSheetColumnCapacity_(sheet, DASHBOARD_VIEW_HEADERS.length);
    ensureSheetRowCapacity_(sheet, plants.length + 6);
    const rebuildRange = sheet.getRange(
        1,
        1,
        sheet.getMaxRows(),
        DASHBOARD_VIEW_HEADERS.length
    );
    // Older Dashboard layouts ended with a merged A:R footer. P30 now lands on
    // that former footer row, so clearing values without removing every legacy
    // merge causes Sheets to retain only the row's top-left cell. Make the
    // rebuild independent of whichever historical layout preceded it.
    rebuildRange.breakApart().clearContent().setFontFamily("JetBrains Mono");
    sheet.getRange(1, 1, 1, 3).merge();
    sheet
        .getRange(1, 1)
        .setValue("Garden Dashboard · observations and model estimates")
        .setBackground("#173c2b")
        .setFontColor("#ffffff")
        .setFontSize(18)
        .setFontWeight("bold")
        .setHorizontalAlignment("left");
    sheet
        .getRange(4, 1, 1, 3)
        .merge()
        .setFormula(
            `=HYPERLINK("${GARDEN_LOGGER.fieldGuideUrl}watering/","Open watering map ↗")`
        )
        .setWrap(true);
    sheet
        .getRange(4, 4, 1, 5)
        .merge()
        .setValue("Model dates are estimates; use plant and soil checks.")
        .setWrap(true);
    sheet.getRange(5, 1).setValue("Calculated as of");
    sheet
        .getRange(5, 2, 1, 2)
        .merge()
        .setFormula("='Workbook calculations'!$E$2")
        .setNumberFormat("mmm d, yyyy h:mm am/pm");
    sheet
        .getRange(5, 4, 1, 5)
        .merge()
        .setValue("Calculated as of ← · cached workbook time");
    sheet
        .getRange(4, 1, 2, 8)
        .setFontFamily("JetBrains Mono")
        .setFontSize(10)
        .setFontWeight("normal")
        .setVerticalAlignment("middle")
        .setHorizontalAlignment("left")
        .setWrap(true);
    sheet.showRows(4, 2);
    sheet.setRowHeight(4, 32);
    sheet.setRowHeight(5, 26);
    sheet
        .getRange(6, 14)
        .setNote(
            "Count of active recorded Water events. Same-day entries can be separate events; completed intervals combine dates."
        );
    /** @type {[string, string][]} */
    const summary = [
        [
            "Plants tracked",
            `=COUNTA('Plant tracker'!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1})`,
        ],
        [
            "Logs this month",
            `=COUNTIFS(History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},">="&EOMONTH('Workbook calculations'!$F$2,-1)+1,History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows},"<>Removed")`,
        ],
        [
            "Waterings this month",
            `=COUNTIFS(History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows},"Water",History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},">="&EOMONTH('Workbook calculations'!$F$2,-1)+1,History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows},"<>Removed")`,
        ],
        [
            "Remeasure due",
            `=COUNTIF(Baselines!$K$2:$K$${APP_SHEET_BULK_PLANTS.length + 1},"Due now")`,
        ],
        [
            "Last observation",
            `=IFNA(TEXT(MAX(FILTER(History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows}<>"Removed")),"mmm d, yyyy"),"—")`,
        ],
        [
            "Active source rows",
            `=COUNTIFS(History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},"<>",History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows},"<>Removed")`,
        ],
        [
            "Weight readings",
            `=COUNTIFS(History!$E$2:$E$${GARDEN_LOGGER.historyCapacityRows},">0",History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows},"<>Removed")`,
        ],
        [
            "Forecast ready",
            `=COUNT(Baselines!$AF$2:$AF$${APP_SHEET_BULK_PLANTS.length + 1})&" / "&COUNTIFS(Baselines!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},"<>",Baselines!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},"<>P39",Baselines!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},"<>P40",Baselines!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},"<>P41")`,
        ],
        [
            "Current curve supported",
            `=COUNTIF(Baselines!$I$2:$I$${APP_SHEET_BULK_PLANTS.length + 1},"Current cycle supported")&" / "&COUNTIFS(Baselines!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},"<>",Baselines!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},"<>P39",Baselines!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},"<>P40",Baselines!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},"<>P41")`,
        ],
        [
            "Calibrated",
            `=COUNTIF(Baselines!$H$2:$H$${APP_SHEET_BULK_PLANTS.length + 1},"Calibrated")&" / "&COUNTIFS(Baselines!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},"<>",Baselines!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},"<>P39",Baselines!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},"<>P40",Baselines!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},"<>P41")`,
        ],
    ];
    const integrity = spreadsheet.getSheetByName("Integrity");
    if (integrity) {
        summary.push(
            [
                "Data issues",
                dailyCareIndicatorFormula_(
                    "Fail",
                    integrity.getSheetId(),
                    "A4:H21"
                ),
            ],
            [
                "Observations still needed",
                dailyCareIndicatorFormula_(
                    "Action",
                    integrity.getSheetId(),
                    "A4:H21"
                ),
            ]
        );
    }
    summary.forEach(([label, formula], index) => {
        const column = index * 2 + 1;
        const width = column === 3 ? 1 : 2;
        const labelRange = sheet.getRange(2, column, 1, width);
        const valueRange = sheet.getRange(3, column, 1, width);
        if (width > 1) {
            labelRange.merge();
            valueRange.merge();
        }
        labelRange.setValue(label);
        valueRange.setFormula(formula);
    });
    sheet
        .getRange(2, 1, 2, summary.length * 2)
        .setBackground("#edf4ee")
        .setFontColor("#173c2b")
        .setVerticalAlignment("middle");
    sheet
        .getRange(2, 1, 1, summary.length * 2)
        .setFontWeight("bold")
        .setFontSize(9);
    sheet
        .getRange(3, 1, 1, summary.length * 2)
        .setFontWeight("bold")
        .setFontSize(14);
    sheet
        .getRange(6, 1, 1, DASHBOARD_VIEW_HEADERS.length)
        .setValues([[...DASHBOARD_VIEW_HEADERS]])
        .setBackground("#24533f")
        .setFontColor("#ffffff")
        .setFontWeight("bold")
        .setWrap(true);
    sheet
        .getRange(7, 1, plants.length, DASHBOARD_VIEW_HEADERS.length)
        .setValues(
            plants.map((plant, index) =>
                dashboardViewRow_(spreadsheet, plant, index)
            )
        )
        .setVerticalAlignment("middle");
    sheet.getRange(7, 4, plants.length, 1).setNumberFormat("mmm d, yyyy");
    sheet.getRange(7, 6, plants.length, 1).setNumberFormat("0.000");
    sheet.getRange(7, 7, plants.length, 2).setNumberFormat("0.0");
    sheet
        .getRange(6, 9)
        .setBackground("#174a68")
        .setNote(WEIGHT_DIFFERENCE_NOTE);
    sheet
        .getRange(7, 9, plants.length, 1)
        .setNumberFormat("+0.0;-0.0;0.0")
        .setBackground("#edf5fb")
        .setFontColor("#174a68")
        .setFontWeight("bold");
    sheet.getRange(7, 10, plants.length, 1).setNumberFormat("mmm d, yyyy");
    sheet.getRange(7, 12, plants.length, 2).setNumberFormat("0.0#");
    sheet.getRange(7, 14, plants.length, 2).setNumberFormat("0");
    sheet.getRange(7, 25, plants.length, 1).setNumberFormat("0");
    sheet.getRange(7, 16, plants.length, 1).setNumberFormat('0.0 "days"');
    sheet.setFrozenRows(6);
    sheet.setFrozenColumns(3);
    sheet.setHiddenGridlines(true);
    sheet.setColumnWidths(1, DASHBOARD_VIEW_HEADERS.length, 115);
    sheet.setColumnWidth(3, 260);
    sheet.setColumnWidth(9, 165);
    sheet.setColumnWidth(11, 200);
    sheet.setColumnWidth(19, 180);
    sheet.setColumnWidth(21, 210);
    sheet.setColumnWidth(22, 240);
    formatWateringRecommendationColumns_(sheet, 6, 23, plants.length);
    refreshRecentWeightColumns_(sheet, 6, 26, "B", plants.length);
    sheet
        .getRange(6, 32, 1, 2)
        .setBackground("#174a68")
        .setNotes([
            [
                "Lowest active numeric measured weight for the current pot setup within the 90 days ending at Workbook calculations E2 (inclusive). Removed, future, estimated and other-setup readings are excluded. Blank means no eligible reading. This historical minimum is not proof of dry soil or a watering trigger.",
                "Latest measured weight minus the lowest eligible measured weight in the last 90 days for the current pot setup. Blank means either value is unavailable. Zero is retained. This comparison is not a soil-moisture measurement or a watering instruction.",
            ],
        ]);
    sheet
        .getRange(7, 32, plants.length, 2)
        .setBackground("#edf5fb")
        .setFontColor("#174a68")
        .setWrap(true);
    sheet.getRange(7, 32, plants.length, 1).setNumberFormat("0.0");
    sheet
        .getRange(7, 33, plants.length, 1)
        .setNumberFormat("+0.0;-0.0;0.0")
        .setFontWeight("bold");
    sheet.setColumnWidths(32, 2, 180);
}

/**
 * Preserve the existing dashboard columns and use keyed model lookups.
 * @param {GardenSheet} sheet @param {number} header @param {number} column
 * @param {string} plantColumn @param {number} count
 */
function refreshRecentWeightColumns_(
    sheet,
    header,
    column,
    plantColumn,
    count
) {
    ensureSheetColumnCapacity_(sheet, column + 5);
    const headings = DRY_DOWN_MODEL_HEADERS.slice(16);
    sheet
        .getRange(header, column, 1, 6)
        .setValues([headings])
        .setBackground("#174a68")
        .setFontColor("#ffffff")
        .setFontWeight("bold")
        .setWrap(true);
    sheet
        .getRange(header + 1, column, count, 6)
        .setValues(
            Array.from({ length: count }, (_, index) =>
                ["Q", "R", "S", "T", "U", "V"].map((source) => {
                    const plantReference = `$${plantColumn}${header + 1 + index}`;
                    const lookup = `IFNA(INDEX('Dry-down models'!${source}$2:${source}$${APP_SHEET_BULK_PLANTS.length + 1},MATCH(${plantReference},'Dry-down models'!$A$2:$A$${APP_SHEET_BULK_PLANTS.length + 1},0)),"")`;
                    return `=${guardedDryDownFormula_(lookup, plantReference)}`;
                })
            )
        )
        .setBackground("#edf5fb")
        .setFontColor("#174a68")
        .setWrap(true);
    [0, 3].forEach((offset) =>
        sheet
            .getRange(header + 1, column + offset, count, 1)
            .setNumberFormat("+0.0;-0.0;0.0")
    );
    [1, 2, 4].forEach((offset) =>
        sheet
            .getRange(header + 1, column + offset, count, 1)
            .setNumberFormat("0.00")
    );
    [0, 1, 2, 3, 4].forEach((offset) =>
        sheet.setColumnWidth(column + offset, 145)
    );
    sheet.setColumnWidth(column + 5, 230);
}

/** @param {string} plantId @returns {string} */
function plantPageHistoryFormula_(plantId) {
    const id = formulaString_(plantId);
    return `=IF(COUNTIFS(History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows},"${id}",History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},"<>")=0,"",IFNA(LET(plant,"${id}",rows,SORT(FILTER({History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows},History!$C$2:$C$${GARDEN_LOGGER.historyCapacityRows},History!$D$2:$D$${GARDEN_LOGGER.historyCapacityRows},History!$E$2:$E$${GARDEN_LOGGER.historyCapacityRows},History!$F$2:$F$${GARDEN_LOGGER.historyCapacityRows},History!$G$2:$G$${GARDEN_LOGGER.historyCapacityRows},History!$H$2:$H$${GARDEN_LOGGER.historyCapacityRows},History!$I$2:$I$${GARDEN_LOGGER.historyCapacityRows},History!$AC$2:$AC$${GARDEN_LOGGER.historyCapacityRows},History!$AI$2:$AI$${GARDEN_LOGGER.historyCapacityRows},History!$J$2:$J$${GARDEN_LOGGER.historyCapacityRows},History!$AJ$2:$AJ$${GARDEN_LOGGER.historyCapacityRows},History!$X$2:$X$${GARDEN_LOGGER.historyCapacityRows}},History!$B$2:$B$${GARDEN_LOGGER.historyCapacityRows}=plant,History!$A$2:$A$${GARDEN_LOGGER.historyCapacityRows}<>""),1,FALSE,11,FALSE),dates,CHOOSECOLS(rows,1),events,CHOOSECOLS(rows,2),recordedStates,CHOOSECOLS(rows,3),weights,CHOOSECOLS(rows,4),heights,CHOOSECOLS(rows,5),widths,CHOOSECOLS(rows,6),conditions,CHOOSECOLS(rows,7),notes,CHOOSECOLS(rows,8),qualities,CHOOSECOLS(rows,9),methods,CHOOSECOLS(rows,10),statuses,CHOOSECOLS(rows,12),states,MAP(events,weights,recordedStates,statuses,LAMBDA(event,w,recordedState,status,IF(status="Removed","Removed",IF(event<>"Weigh","",IF(w="","",IF(recordedState="","Routine",recordedState)))))),pounds,MAP(weights,LAMBDA(w,IF(w="","",w/453.59237))),quality,MAP(qualities,methods,LAMBDA(q,m,IF(q="",m,IF(m="",q,q&" · "&m)))),HSTACK(dates,events,states,pounds,weights,heights,widths,conditions,notes,quality,statuses,MAP(CHOOSECOLS(rows,13),LAMBDA(url,IF(url="","",HYPERLINK(url,"Open photo")))))),""))`;
}

/** @param {GardenSpreadsheet} spreadsheet @param {string} plantId @returns {GardenSheet} */
function plantPageSheet_(spreadsheet, plantId) {
    const normalizedId = cleanText_(plantId).toUpperCase();
    if (!/^P\d{2}$/u.test(normalizedId)) {
        throw new Error(`Invalid workbook plant ID: ${plantId}.`);
    }
    const exact = spreadsheet.getSheetByName(normalizedId);
    if (exact) return exact;
    const matches = spreadsheet
        .getSheets()
        .filter((sheet) =>
            new RegExp(String.raw`^${normalizedId}(?:\s|$)`, "u").test(
                sheet.getName()
            )
        );
    const match = matches[0];
    if (matches.length !== 1 || !match) {
        throw new Error(
            matches.length
                ? `More than one workbook page starts with ${normalizedId}.`
                : `Workbook page for ${normalizedId} is missing.`
        );
    }
    return match;
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {GardenWorkbookViewPlant[]} plants
 * @param {number} index
 * @param {GardenWorkbookViewPlant} plant
 * @returns {void}
 */
function refreshPlantPage_(spreadsheet, plants, index, plant) {
    const sheet = plantPageSheet_(spreadsheet, plant.id);
    ensureSheetColumnCapacity_(sheet, 18);
    const historyHeaderRow = 140;
    const historyStartRow = historyHeaderRow + 1;
    const history = requireSheet_(spreadsheet, GARDEN_LOGGER.historySheet);
    const plantRows = historyPlantIds_(history).filter(
        (id) => id === plant.id
    ).length;
    const contentRows = Math.max(
        5139,
        historyHeaderRow + plantRows,
        sheet.getMaxRows()
    );
    ensureSheetRowCapacity_(sheet, contentRows);
    sheet.getRange(1, 1, 12, 13).breakApart();
    const filter = sheet.getFilter();
    if (filter) filter.remove();
    // Preserve the analytics and chart-status area between the header and history.
    sheet
        .getRange(1, 1, 13, 13)
        .clearContent()
        .clearFormat()
        .setFontFamily("JetBrains Mono");
    sheet
        .getRange(historyHeaderRow, 1, contentRows - historyHeaderRow + 1, 12)
        .clearContent()
        .setFontFamily("JetBrains Mono");
    sheet.getRange(1, 1, 1, 10).merge();
    sheet
        .getRange(1, 1)
        .setValue(`${plant.id} · ${plant.name}`)
        .setBackground("#173c2b")
        .setFontColor("#ffffff")
        .setFontSize(18)
        .setFontWeight("bold");
    sheet.getRange(2, 1, 1, 10).merge();
    sheet
        .getRange(2, 1)
        .setValue(plant.scientificName || "Identification not recorded")
        .setBackground("#e8f1ea")
        .setFontColor("#24533f")
        .setFontStyle("italic");
    const dashboard = requireSheet_(spreadsheet, "Dashboard");
    const previous = plants[(index - 1 + plants.length) % plants.length];
    const next = plants[(index + 1) % plants.length];
    if (!previous || !next)
        throw new Error("Plant page navigation needs the current inventory.");
    /** @type {[number, number, string][]} */
    const navigation = [
        [1, 3, `=HYPERLINK("#gid=${dashboard.getSheetId()}","← Dashboard")`],
        [
            4,
            3,
            `=HYPERLINK("${formulaString_(plant.fieldGuideUrl)}","Open field guide ↗")`,
        ],
        [
            7,
            4,
            `=HYPERLINK("#gid=${plantPageSheet_(spreadsheet, next.id).getSheetId()}","Next · ${formulaString_(next.id)} →")`,
        ],
    ];
    navigation.forEach(([column, width, formula]) => {
        sheet.getRange(3, column, 1, width).merge().setFormula(formula);
    });
    sheet
        .getRange(3, 1, 1, 10)
        .setBackground("#f6f7f3")
        .setFontColor("#24533f")
        .setFontWeight("bold");
    /** @type {[number, number, string][]} */
    const sections = [
        [1, 3, "Current weight"],
        [4, 3, "Model estimates"],
        [7, 4, "Data quality"],
    ];
    sections.forEach(([column, width, label]) => {
        sheet
            .getRange(4, column, 1, width)
            .merge()
            .setValue(label)
            .setBackground("#24533f")
            .setFontColor("#ffffff")
            .setFontWeight("bold");
    });
    const baselineRow = index + 2;
    /** @type {[string, string, string, string, string, string][]} */
    const metricRows = [
        [
            "Latest weight (lb)",
            `=Baselines!D${baselineRow}`,
            "Last watered",
            `=Baselines!O${baselineRow}`,
            "Calibration",
            `=Baselines!H${baselineRow}`,
        ],
        [
            "Latest weight (g)",
            `=Baselines!C${baselineRow}`,
            "Days since water",
            `=IF('Plant tracker'!E${plant.trackerRow}="","",'Plant tracker'!E${plant.trackerRow})`,
            "Trend readiness",
            `=Baselines!I${baselineRow}`,
        ],
        [
            "Dry weight (g)",
            `=Baselines!W${baselineRow}`,
            "Model dry-check estimate",
            `=Baselines!AF${baselineRow}`,
            "Trend review",
            `=Baselines!J${baselineRow}`,
        ],
        [
            "Current weight difference (g)",
            currentWeightDifferenceFormula_("B6", "B7"),
            "Forecast confidence",
            `=Baselines!AG${baselineRow}`,
            "Remeasure",
            `=Baselines!K${baselineRow}`,
        ],
        [
            "Last weighed",
            `=Baselines!E${baselineRow}`,
            "Condition",
            `=Baselines!P${baselineRow}`,
            "Next dry check",
            `=Baselines!L${baselineRow}`,
        ],
        [
            "Pot / setup",
            `=Baselines!F${baselineRow}&" · setup "&Baselines!T${baselineRow}`,
            "Medium",
            `=Baselines!R${baselineRow}`,
            "",
            "",
        ],
    ];
    metricRows.forEach((values, metricIndex) => {
        const row = metricIndex + 5;
        /** @type {[number, number, string, string][]} */
        const metrics = [
            [1, 2, values[0], values[1]],
            [4, 2, values[2], values[3]],
            [7, 3, values[4], values[5]],
        ];
        metrics.forEach(([column, width, label, formula]) => {
            sheet
                .getRange(row, column)
                .setValue(label)
                .setFontWeight("bold")
                .setFontColor("#52655a");
            sheet
                .getRange(row, column + 1, 1, width)
                .merge()
                .setFormula(formula)
                .setWrap(true);
        });
    });
    sheet.getRange(5, 2, 1, 2).setNumberFormat("0.000");
    sheet.getRange(6, 2, 2, 2).setNumberFormat("0.0");
    sheet.getRange(9, 2, 1, 2).setNumberFormat("mmm d, yyyy h:mm am/pm");
    sheet.getRange(5, 5, 1, 2).setNumberFormat("mmm d, yyyy");
    sheet.getRange(6, 5, 1, 2).setNumberFormat("0").setFontWeight("bold");
    sheet.getRange(7, 5, 1, 2).setNumberFormat("mmm d, yyyy");
    sheet.getRange(11, 1, 1, 10).merge();
    sheet
        .getRange(11, 1)
        .setFormula(
            `=HYPERLINK("#gid=${sheet.getSheetId()}&range=A${historyHeaderRow}","Jump to complete history ↓")`
        )
        .setBackground("#dcebdd")
        .setFontColor("#173c2b")
        .setFontWeight("bold");
    sheet
        .getRange(historyHeaderRow - 1, 1)
        .setFormula(
            `=HYPERLINK("#gid=${sheet.getSheetId()}&range=A54","Back to charts ↑")`
        );
    sheet
        .getRange(12, 1, 1, 3)
        .merge()
        .setFormula(
            `=HYPERLINK("#gid=${sheet.getSheetId()}&range=A54","Jump to charts ↓")`
        );
    sheet.getRange(12, 4, 1, 3).merge().setValue("Calculated as of");
    sheet
        .getRange(12, 1, 1, 10)
        .setBackground("#24533f")
        .setFontColor("#ffffff")
        .setFontWeight("bold");
    sheet
        .getRange(12, 7, 1, 4)
        .merge()
        .setFormula("='Workbook calculations'!$E$2")
        .setFontSize(9)
        .setNumberFormat("mmm d, yyyy h:mm am/pm");
    const historyHeaders = [
        "Date",
        "Event",
        "Recorded state",
        "Weight (lb)",
        "Weight (g)",
        "Height (cm)",
        "Width (cm)",
        "Condition",
        "Notes",
        "Quality / method",
        "Record status",
        "Photo",
    ];
    sheet
        .getRange(historyHeaderRow, 1, 1, historyHeaders.length)
        .setValues([historyHeaders])
        .setBackground("#24533f")
        .setFontColor("#ffffff")
        .setFontWeight("bold")
        .setWrap(true);
    sheet
        .getRange(historyStartRow, 1)
        .setFormula(plantPageHistoryFormula_(plant.id));
    sheet
        .getRange(historyStartRow, 1, contentRows - historyHeaderRow, 1)
        .setNumberFormat("mmm d, yyyy h:mm am/pm");
    sheet
        .getRange(historyStartRow, 4, contentRows - historyHeaderRow, 1)
        .setNumberFormat("0.000");
    sheet
        .getRange(historyStartRow, 5, contentRows - historyHeaderRow, 3)
        .setNumberFormat("0.0");
    sheet.setFrozenRows(0);
    sheet.setFrozenColumns(0);
    sheet.setHiddenGridlines(true);
    sheet.setColumnWidth(1, 150);
    sheet.setColumnWidth(2, 115);
    sheet.setColumnWidth(3, 120);
    sheet.setColumnWidths(4, 4, 105);
    sheet.setColumnWidth(8, 180);
    sheet.setColumnWidth(9, 300);
    sheet.setColumnWidth(10, 190);
    sheet.setColumnWidth(11, 120);
    formatPlantPageHeader_(sheet);
    sheet.setRowHeights(9, 2, 66);
    sheet.setRowHeight(24, 54);
    sheet.setRowHeight(27, 66);
    sheet.setRowHeight(historyHeaderRow, 40);
    sheet.setColumnWidth(12, 150);
    const rules = sheet
        .getConditionalFormatRules()
        .filter(
            (rule) =>
                !rule
                    .getRanges()
                    .every(
                        (range) =>
                            range.getColumn() >= 1 &&
                            range.getLastColumn() <= 12 &&
                            (range.getRow() >= historyStartRow ||
                                range.getRow() === 13)
                    )
        );
    Object.entries(WORKBOOK_EVENT_COLORS).forEach(
        ([eventName, [background, foreground]]) => {
            rules.push(
                SpreadsheetApp.newConditionalFormatRule()
                    .whenTextEqualTo(eventName)
                    .setBackground(background)
                    .setFontColor(foreground)
                    .setBold(true)
                    .setRanges([
                        sheet.getRange(
                            historyStartRow,
                            2,
                            contentRows - historyHeaderRow,
                            1
                        ),
                    ])
                    .build()
            );
        }
    );
    /** @type {[string, string, string][]} */
    const stateColors = [
        ["Dry", "#d9eefc", "#174a68"],
        ["Wet", "#c8e6c9", "#1d5a3e"],
        ["Routine", "#eeede7", "#52635b"],
        ["Removed", "#f7d9d5", "#7b2e2e"],
    ];
    stateColors.forEach(([state, background, foreground]) => {
        rules.push(
            SpreadsheetApp.newConditionalFormatRule()
                .whenTextEqualTo(state)
                .setBackground(background)
                .setFontColor(foreground)
                .setBold(true)
                .setRanges([
                    sheet.getRange(
                        historyStartRow,
                        3,
                        contentRows - historyHeaderRow,
                        1
                    ),
                ])
                .build()
        );
    });
    sheet.setConditionalFormatRules(rules);
    sheet
        .getRange(3, 1)
        .setNote(`Previous page: ${previous.id} · ${previous.name}`);
}

/** @param {GardenSpreadsheet} spreadsheet @returns {void} */
function organizeWorkbookSheets_(spreadsheet) {
    const dashboard = requireSheet_(spreadsheet, "Dashboard");
    const quickLog = requireSheet_(spreadsheet, GARDEN_LOGGER.quickLogSheet);
    const history = requireSheet_(spreadsheet, GARDEN_LOGGER.historySheet);
    const historyView = requireSheet_(
        spreadsheet,
        GARDEN_LOGGER.historyViewSheet
    );
    quickLog.hideColumns(GARDEN_LOGGER.weightStateColumn);
    history.hideColumns(GARDEN_LOGGER.historyWeightStateColumn);
    historyView.hideColumns(GARDEN_LOGGER.historyWeightStateColumn);
    spreadsheet.setActiveSheet(dashboard);
    // The owner maintains tab order and visibility. Preserve those choices.
}

/** @param {GardenCell} value @returns {string} */
function formulaString_(value) {
    return String(value || "").replaceAll('"', '""');
}

/** @param {GardenSheet} sheet @param {number} requiredRows @returns {void} */
function ensureSheetRowCapacity_(sheet, requiredRows) {
    const currentRows = sheet.getMaxRows();
    if (currentRows < requiredRows) {
        sheet.insertRowsAfter(currentRows, requiredRows - currentRows);
    }
}

/** @returns {void} */
function openQuickLog() {
    activateSheet_(GARDEN_LOGGER.quickLogSheet, "D5");
}

/** @returns {void} */
function openHistory() {
    activateSheet_(GARDEN_LOGGER.historySheet, "A2");
}

/**
 * Read a saved observation for an individual correction. RPC DTOs contain ISO
 * strings and exact canonical cm, never Date objects or client row addresses.
 * See README.md, Saved-entry corrections, for the operator and retry contract.
 * @param {unknown} request
 * @returns {GardenCorrectionContext}
 */
/* exported getWebCorrectionEntry, previewWebObservationCorrection,
   saveWebObservationCorrection, getWebCorrectionStatus,
   removeSelectedHistoryObservations */
function getWebCorrectionEntry(request) {
    correctionObject_(request, ["observationId"]);
    const observationId = correctionIdentity_(request.observationId);
    return withCorrectionLock_(() => {
        const snapshot = correctionSnapshot_(getGardenSpreadsheet_());
        const original = correctionOriginal_(snapshot, observationId);
        return correctionEntryContext_(snapshot, original, false);
    });
}

/**
 * Preview a sparse patch without writing or reserving any History rows.
 * @param {unknown} request
 * @returns {GardenCorrectionPreview}
 */
function previewWebObservationCorrection(request) {
    const payload = correctionPayload_(request, false);
    return withCorrectionLock_(() => {
        const snapshot = correctionSnapshot_(getGardenSpreadsheet_());
        return correctionPreview_(snapshot, payload);
    });
}

/**
 * Commit one atomic replacement/retirement. Persist this entire immutable RPC
 * payload on the phone before calling; an exception may be a lost success reply.
 * @param {unknown} request
 * @returns {GardenCorrectionSaved}
 */
function saveWebObservationCorrection(request) {
    const payload = correctionPayload_(request, true);
    return withCorrectionLock_(() => {
        const snapshot = correctionSnapshot_(getGardenSpreadsheet_());
        const receipt = correctionReceipt_(snapshot, payload);
        if (receipt.status === "saved") return receipt;
        const operation = correctionStoredOperation_(payload);
        if (operation?.status === "rejected")
            throw new Error(`${operation.code}: ${operation.message}`);
        const { original, replacement, targetRow } =
            correctionCommitValidation_(snapshot, payload, operation);
        replacement[9] = new Date();
        replacement[15] = payload.requestId;
        replacement[26] = correctionReplacementId_(payload);
        replacement[27] = "Mobile correction";
        replacement[29] = original.values[29] || original.values[15];
        replacement[30] = payload.observationId;
        replacement[31] = payload.reason;
        replacement[35] = payload.action === "remove" ? "Removed" : "Active";
        ensurePlantHistoryWriteCapacity_(
            snapshot.spreadsheet,
            snapshot.history,
            [{ targetRow, storedRows: [replacement] }]
        );
        /** @type {GardenCorrectionSheetsRequest[]} */
        const requests = [];
        if (targetRow > snapshot.history.getMaxRows()) {
            requests.push({
                appendDimension: {
                    sheetId: snapshot.history.getSheetId(),
                    dimension: "ROWS",
                    length: targetRow - snapshot.history.getMaxRows(),
                },
            });
        }
        const cells = replacement.map((value, index) =>
            correctionFormulaColumn_(index)
                ? {}
                : correctionCell_(value, snapshot.timeZone)
        );
        historyHelperFormulas_(targetRow).forEach((formula, index) => {
            cells[index + 12] = { userEnteredValue: { formulaValue: formula } };
        });
        cells[37] = {
            userEnteredValue: {
                formulaValue: `=IF(F${targetRow}="","",F${targetRow}/2.54)`,
            },
        };
        cells[38] = {
            userEnteredValue: {
                formulaValue: `=IF(G${targetRow}="","",G${targetRow}/2.54)`,
            },
        };
        requests.push(
            correctionCellsRequest_(snapshot.history, targetRow, 1, cells)
        );
        // Formats/obsolete inch validations are changed only on the new row.
        for (const column of [1, 10]) {
            requests.push(
                correctionCellsRequest_(
                    snapshot.history,
                    targetRow,
                    column,
                    [
                        {
                            userEnteredFormat: {
                                numberFormat: {
                                    type: "DATE_TIME",
                                    pattern: "M/d/yyyy h:mm:ss am/pm",
                                },
                            },
                        },
                    ],
                    "userEnteredFormat.numberFormat"
                )
            );
        }
        requests.push(
            correctionCellsRequest_(
                snapshot.history,
                targetRow,
                38,
                [{}, {}],
                "dataValidation"
            ),
            correctionCellsRequest_(snapshot.history, original.rowNumber, 36, [
                { userEnteredValue: { stringValue: "Removed" } },
            ])
        );
        // Persist before entering the batch: even a thrown batch error can be
        // a lost success reply. Such a request must never become rejected later.
        if (!operation)
            correctionStoreOperation_({ ...receipt, status: "attempted" });
        correctionBatchUpdate_(snapshot.spreadsheet, requests);
        // The digest-bearing row is the receipt. Do not add fallible derived
        // writes here: formulas already consume the new active History pair.
        return correctionSavedReceipt_(payload);
    });
}

/**
 * A locked receipt lookup, including after later corrections or exclusion.
 * Missing means retry the SAME immutable payload; it never means mint a key.
 * @param {unknown} request
 * @returns {GardenCorrectionSaved | GardenCorrectionMissing | GardenCorrectionRejected}
 */
function getWebCorrectionStatus(request) {
    const payload = correctionPayload_(request, true);
    return withCorrectionLock_(() => {
        const receipt = correctionReceipt_(
            correctionSnapshot_(getGardenSpreadsheet_()),
            payload
        );
        if (receipt.status === "saved") return receipt;
        const operation = correctionStoredOperation_(payload);
        return operation?.status === "rejected" ? operation : receipt;
    });
}

/**
 * @param {`${GardenCorrectionRejectionCode}: ${string}`} message
 * @returns {GardenCorrectionValidationError}
 */
function correctionValidationError_(message) {
    const code = correctionTerminalCodes_().find((candidate) =>
        message.startsWith(`${candidate}: `)
    );
    if (!code) throw new TypeError("Unsupported correction validation code.");
    return Object.assign(new Error(message), {
        correctionValidationCode: code,
    });
}

/**
 * @param {GardenCorrectionSnapshot} snapshot
 * @param {GardenCorrectionSavePayload} payload
 * @param {GardenCorrectionOperation | null} operation
 * @returns {{original: GardenCorrectionOriginal, replacement: GardenCorrectionCanonicalRow, targetRow: number}}
 */
function correctionCommitValidation_(snapshot, payload, operation) {
    try {
        const original = correctionOriginal_(snapshot, payload.observationId);
        const actionRow = correctionActionRow_(snapshot, original, payload);
        const preview = correctionPreview_(snapshot, payload, actionRow);
        if (preview.previewToken !== payload.previewToken)
            throw correctionValidationError_(
                "STALE_PREVIEW: Related History changed. Reload the entry and review again."
            );
        const targetRow = snapshot.lastReservedRow + 1;
        if (targetRow > GARDEN_LOGGER.historyCapacityRows)
            throw correctionValidationError_(
                "HISTORY_CAPACITY: History is full. Extend the supported capacity before correcting."
            );
        return { original, replacement: actionRow.row, targetRow };
    } catch (error) {
        // Only our deterministic validation errors, before any possible batch
        // attempt for this request, can release a phone's immutable retry.
        if (
            !operation &&
            error instanceof Error &&
            "correctionValidationCode" in error &&
            correctionTerminalCode_(error.correctionValidationCode)
        )
            correctionStoreOperation_({
                status: "rejected",
                requestId: payload.requestId,
                observationId: payload.observationId,
                payloadDigest: payload.payloadDigest,
                operationDigest: payload.operationDigest,
                code: error.correctionValidationCode,
                message: error.message.slice(
                    error.correctionValidationCode.length + 2
                ),
            });
        throw error;
    }
}

/** @param {string} requestId @returns {string} */
function correctionOperationKey_(requestId) {
    return `gardenLoggerCorrectionOperationV1:${requestId}`;
}

/**
 * @param {GardenCorrectionSavePayload} payload
 * @returns {GardenCorrectionOperation | null}
 */
function correctionStoredOperation_(payload) {
    const stored = PropertiesService.getScriptProperties().getProperty(
        correctionOperationKey_(payload.requestId)
    );
    if (stored === null) return null;
    /** @type {unknown} */
    const operation = JSON.parse(stored);
    if (!correctionStoredOperationMatches_(operation, payload))
        throw new Error(
            "REQUEST_CONFLICT: This retry ID belongs to a different or damaged correction operation. Retain the pending payload."
        );
    return operation;
}

/**
 * @param {unknown} operation
 * @param {GardenCorrectionSavePayload} payload
 * @returns {operation is GardenCorrectionOperation}
 */
function correctionStoredOperationMatches_(operation, payload) {
    return (
        operation !== null &&
        typeof operation === "object" &&
        "status" in operation &&
        (operation.status === "attempted" || operation.status === "rejected") &&
        "requestId" in operation &&
        operation.requestId === payload.requestId &&
        "observationId" in operation &&
        operation.observationId === payload.observationId &&
        "payloadDigest" in operation &&
        operation.payloadDigest === payload.payloadDigest &&
        "operationDigest" in operation &&
        operation.operationDigest === payload.operationDigest &&
        (operation.status === "attempted" ||
            ("code" in operation &&
                correctionTerminalCode_(operation.code) &&
                "message" in operation &&
                typeof operation.message === "string" &&
                operation.message.length > 0))
    );
}

/** @param {unknown} value @returns {value is GardenCorrectionRejectionCode} */
function correctionTerminalCode_(value) {
    /** @type {readonly unknown[]} */
    const codes = correctionTerminalCodes_();
    return codes.includes(value);
}

/** @returns {GardenCorrectionRejectionCode[]} */
function correctionTerminalCodes_() {
    return [
        "STALE_PREVIEW",
        "NOT_FOUND",
        "REMOVED_ORIGINAL",
        "HISTORY_SCHEMA",
        "INVALID_CORRECTION",
        "SETUP_BOUNDARY",
        "HISTORY_CAPACITY",
    ];
}

/** @param {GardenCorrectionOperation} operation @returns {void} */
function correctionStoreOperation_(operation) {
    const properties = PropertiesService.getScriptProperties();
    const key = correctionOperationKey_(operation.requestId);
    const serialized = JSON.stringify(operation);
    properties.setProperty(key, serialized);
    if (properties.getProperty(key) !== serialized)
        throw new Error(
            "CORRECTION_STORAGE: Could not verify the durable correction operation. Retain this exact request and check status."
        );
    // Never expire, prune, or replace this binding, even if History is restored.
}

/** @template T @param {() => T} operation @returns {T} */
function withCorrectionLock_(operation) {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(GARDEN_LOGGER.lockTimeoutMs)) {
        throw new Error(
            "CORRECTION_BUSY: Another save is running. Retain this request and try again."
        );
    }
    try {
        return operation();
    } finally {
        lock.releaseLock();
    }
}

/**
 * @template {string} K
 * @param {unknown} value
 * @param {K[]} keys
 * @returns {asserts value is Partial<Record<K, unknown>>}
 */
function correctionObject_(value, keys) {
    /** @type {readonly string[]} */
    const allowedKeys = keys;
    if (
        !value ||
        typeof value !== "object" ||
        Array.isArray(value) ||
        ![Object.prototype, null].includes(Object.getPrototypeOf(value)) ||
        Object.keys(value).some((key) => !allowedKeys.includes(key))
    ) {
        throw new Error("INVALID_CORRECTION: Unsupported payload or field.");
    }
}

/** @param {unknown} value @returns {string} */
function correctionIdentity_(value) {
    if (
        typeof value !== "string" ||
        !value ||
        value.length > 300 ||
        !/^[A-Za-z0-9_:-]+$/.test(value)
    ) {
        throw new Error(
            "INVALID_CORRECTION: A saved Observation ID is required."
        );
    }
    return value;
}

/** @param {unknown} value @returns {string} */
function correctionDigest_(value) {
    /** @param {unknown} item @returns {unknown} */
    const canonical = (item) => {
        if (Array.isArray(item)) return item.map(canonical);
        if (item && typeof item === "object") {
            return Object.fromEntries(
                Object.entries(item)
                    // Canonical hashes require locale-independent UTF-16 order,
                    // matching the browser's key ordering exactly.
                    .sort(
                        ([left], [right]) =>
                            Number(left > right) - Number(left < right)
                    )
                    .map(([key, entry]) => [key, canonical(entry)])
            );
        }
        return item;
    };
    return Utilities.computeDigest(
        Utilities.DigestAlgorithm.SHA_256,
        JSON.stringify(canonical(value)),
        Utilities.Charset.UTF_8
    )
        .map((byte) => (byte & 255).toString(16).padStart(2, "0"))
        .join("");
}

/** @overload @param {unknown} request @param {true} saving @returns {GardenCorrectionSavePayload} */
/** @overload @param {unknown} request @param {false} saving @returns {GardenCorrectionPayload} */
/**
 * @param {unknown} request
 * @param {boolean} saving
 * @returns {GardenCorrectionPayload | GardenCorrectionSavePayload}
 */
function correctionPayload_(request, saving) {
    /** @type {GardenCorrectionRequestKey[]} */
    const keys = [
        "observationId",
        "baseRevision",
        "changes",
        "reason",
        "action",
        "destinationPlantId",
    ];
    if (saving) keys.push("requestId", "previewToken");
    correctionObject_(request, keys);
    correctionObject_(
        request.changes,
        correctionFieldDefinitions_().map((field) => field.key)
    );
    if (
        (request.action !== undefined &&
            (typeof request.action !== "string" ||
                !["edit", "move", "remove"].includes(request.action))) ||
        (request.action === "move" &&
            (typeof request.destinationPlantId !== "string" ||
                !/^P\d+$/.test(request.destinationPlantId))) ||
        (request.action !== "move" &&
            request.destinationPlantId !== undefined) ||
        (request.action === "remove" && Object.keys(request.changes).length > 0)
    )
        throw new Error(
            "INVALID_CORRECTION: Choose edit, move to an existing plant, or remove without a field patch."
        );
    if (
        typeof request.baseRevision !== "string" ||
        !/^[a-f0-9]{64}$/.test(request.baseRevision) ||
        typeof request.reason !== "string" ||
        !request.reason.trim() ||
        request.reason.length > 2000 ||
        (Object.keys(request.changes).length === 0 &&
            request.action !== "move" &&
            request.action !== "remove") ||
        !correctionChangeValues_(request.changes)
    ) {
        throw new Error(
            "INVALID_CORRECTION: Supply a revision, a nonempty patch, and a reason (up to 2000 characters)."
        );
    }
    /** @type {Omit<GardenCorrectionPayload, "payloadDigest">} */
    const payload = {
        observationId: correctionIdentity_(request.observationId),
        baseRevision: request.baseRevision,
        changes: { ...request.changes },
        reason: request.reason,
    };
    // Omitted action must retain the digest of already-pending legacy edits.
    if (
        request.action === "edit" ||
        request.action === "move" ||
        request.action === "remove"
    )
        payload.action = request.action;
    if (typeof request.destinationPlantId === "string")
        payload.destinationPlantId = request.destinationPlantId;
    const payloadDigest = correctionDigest_(payload);
    if (!saving) return { ...payload, payloadDigest };
    if (
        typeof request.requestId !== "string" ||
        !/^[A-Za-z0-9_-]{12,100}$/.test(request.requestId) ||
        typeof request.previewToken !== "string" ||
        !/^[a-f0-9]{64}$/.test(request.previewToken)
    ) {
        throw new Error(
            "INVALID_CORRECTION: Supply the saved retry ID and preview token."
        );
    }
    const operationDigest = correctionDigest_({
        requestId: request.requestId,
        payloadDigest,
        previewToken: request.previewToken,
    });
    return {
        ...payload,
        payloadDigest,
        requestId: request.requestId,
        previewToken: request.previewToken,
        operationDigest,
    };
}

/**
 * @param {Record<string, unknown>} changes
 * @returns {changes is GardenCorrectionChanges}
 */
function correctionChangeValues_(changes) {
    return Object.values(changes).every(
        (value) =>
            (typeof value === "string" && value.length <= 10000) ||
            (typeof value === "number" && Number.isFinite(value))
    );
}

/** @param {GardenSpreadsheet} spreadsheet @returns {GardenCorrectionSnapshot} */
function correctionSnapshot_(spreadsheet) {
    const history = requireSheet_(spreadsheet, GARDEN_LOGGER.historySheet);
    if (
        GARDEN_LOGGER.historyStoredColumns !== 69 ||
        history.getMaxColumns() < 69
    ) {
        throw new Error(
            "HISTORY_SCHEMA: Expected the installed 69-column History schema."
        );
    }
    const expected = [
        ...HISTORY_HEADERS,
        "Plant / planter",
        "Trend anchor",
        "Days after anchor",
        GARDEN_LOGGER.requestIdHeader,
        ...HISTORY_DETAIL_HEADERS,
        ...HISTORY_PROVENANCE_HEADERS,
        ...HISTORY_MEASUREMENT_HEADERS,
        ...HISTORY_ROTATION_HEADERS,
        ...HISTORY_WATER_HEADERS,
        ...HISTORY_HUMIDITY_HEADERS,
        ...HISTORY_LIGHT_HEADERS,
        ...HISTORY_CARE_HEADERS,
        ...HISTORY_ROTATION_FACING_HEADERS,
    ];
    /** @type {GardenHistoryRow | undefined} */
    const headers = history.getRange(1, 1, 1, 69).getValues()[0];
    const headerFormulas = history.getRange(1, 1, 1, 69).getFormulas()[0];
    if (
        !headers ||
        !headerFormulas ||
        expected.some(
            (header, index) =>
                headers[index] !== header || headerFormulas[index]
        )
    ) {
        throw new Error(
            "HISTORY_SCHEMA: History headers changed. Verify the installed schema before correcting."
        );
    }
    const rowCount = Math.max(0, history.getLastRow() - 1);
    const range = rowCount ? history.getRange(2, 1, rowCount, 69) : null;
    /** @type {GardenHistoryRow[]} */
    const values = range ? range.getValues() : [];
    const formulas = range ? range.getFormulas() : [];
    const rows = values
        .map((row, index) => {
            const rowFormulas = formulas[index];
            if (!rowFormulas)
                throw new Error("HISTORY_SCHEMA: Missing History formula row.");
            return { values: row, formulas: rowFormulas, rowNumber: index + 2 };
        })
        .filter(
            (row) =>
                row.values.some(
                    (value, index) =>
                        !correctionFormulaColumn_(index) && value !== ""
                ) ||
                row.formulas.some(
                    (formula, index) =>
                        !correctionFormulaColumn_(index) && formula
                )
        );
    /** @type {Set<GardenCell>} */
    const ids = new Set();
    rows.forEach(({ values: row }) => {
        if (!row[26]) return;
        if (ids.has(row[26]))
            throw new Error(
                "DUPLICATE_IDENTITY: Duplicate History Observation ID. Repair the duplicate first."
            );
        ids.add(row[26]);
    });
    return {
        spreadsheet,
        history,
        rows,
        timeZone: spreadsheet.getSpreadsheetTimeZone(),
        lastReservedRow: rows.at(-1)?.rowNumber ?? 1,
    };
}

/** @param {number} index @returns {boolean} */
function correctionFormulaColumn_(index) {
    return [12, 13, 14, 37, 38].includes(index);
}

/** @param {GardenCorrectionRowSnapshot} row @param {string} timeZone @returns {string} */
function correctionRevision_(row, timeZone) {
    const canonical = row.values.map((value, index) => {
        if (correctionFormulaColumn_(index)) return null;
        if (row.formulas[index])
            throw correctionValidationError_(
                "HISTORY_SCHEMA: Canonical observation cells must contain values, not formulas."
            );
        if (value instanceof Date) {
            if (!Number.isFinite(value.getTime()))
                throw correctionValidationError_(
                    "HISTORY_SCHEMA: Invalid saved date."
                );
            return ["date", value.toISOString()];
        }
        if (
            typeof value !== "string" &&
            !(typeof value === "number" && Number.isFinite(value))
        ) {
            throw correctionValidationError_(
                "HISTORY_SCHEMA: Unsupported canonical cell type."
            );
        }
        return [typeof value, value];
    });
    return correctionDigest_({ canonical, timeZone });
}

/**
 * @param {GardenCorrectionSnapshot} snapshot
 * @param {string} observationId
 * @returns {GardenCorrectionOriginal}
 */
function correctionOriginal_(snapshot, observationId) {
    const original = snapshot.rows.find(
        (row) => row.values[26] === observationId
    );
    if (!original)
        throw correctionValidationError_(
            "NOT_FOUND: This saved observation no longer exists."
        );
    correctionRevision_(original, snapshot.timeZone);
    const row = original.values;
    if (row[35] === "Removed")
        throw correctionValidationError_(
            "REMOVED_ORIGINAL: This observation was already corrected or excluded. Open its active replacement."
        );
    correctionCanonicalSnapshot_(original);
    return original;
}

/**
 * @param {GardenCorrectionRowSnapshot} row
 * @returns {asserts row is GardenCorrectionOriginal}
 */
function correctionCanonicalSnapshot_(row) {
    correctionCanonicalRow_(row.values);
    if (!(row.values[0] instanceof Date))
        throw correctionValidationError_(
            "HISTORY_SCHEMA: The saved observation has invalid canonical types, event, setup or status."
        );
}

/**
 * Validate stored canonical types before indexing or constructing a correction DTO.
 * @param {GardenHistoryRow} row
 * @returns {asserts row is GardenCorrectionDisplayRow}
 */
function correctionCanonicalRow_(row) {
    /** @type {readonly unknown[]} */
    const events = correctionEvents_();
    if (
        row.length !== GARDEN_LOGGER.historyStoredColumns ||
        (row[0] !== "" && !(row[0] instanceof Date)) ||
        !row[1] ||
        !events.includes(row[2]) ||
        (row[9] !== "" && !(row[9] instanceof Date)) ||
        (row[35] !== "" && row[35] !== "Active" && row[35] !== "Removed") ||
        [4, 5, 6, 10, 21, 39, 41, 42, 43, 44, 46, 50, 60, 62, 64, 65].some(
            (index) => row[index] !== "" && typeof row[index] !== "number"
        ) ||
        (row[10] !== "" &&
            (typeof row[10] !== "number" ||
                !Number.isInteger(row[10]) ||
                row[10] < 1)) ||
        row.some(
            (value, index) =>
                !correctionFormulaColumn_(index) &&
                ![
                    0, 4, 5, 6, 9, 10, 21, 39, 41, 42, 43, 44, 46, 50, 60, 62,
                    64, 65,
                ].includes(index) &&
                typeof value !== "string"
        )
    ) {
        throw correctionValidationError_(
            "HISTORY_SCHEMA: The saved observation has invalid canonical types, event, setup or status."
        );
    }
}

/** @returns {GardenCorrectionEvent[]} */
function correctionEvents_() {
    return [
        "Weigh",
        "Measure",
        "Humidity",
        "Check",
        "Water",
        "Repot",
        "Flower",
        "Photo",
        "Pest",
        "Rotation",
        "Note",
        "Other",
        "Prune",
        "Clean",
        "Inspect",
        "Light",
        "Mist",
        "Move",
        "Temperature",
        "Environment",
        "Propagate",
        "Support",
        "Leaf VPD",
    ];
}

/** @param {GardenCorrectionEvent} [event] @returns {GardenCorrectionFieldDefinition[]} */
function correctionFieldDefinitions_(event) {
    /** @type {GardenCorrectionFieldSpec[]} */
    const specifications = [
        [
            "leafTemperatureC",
            60,
            "Leaf temperature (°C)",
            "number",
            [],
            false,
            "",
            ["Leaf VPD"],
        ],
        [
            "leafTemperatureUnit",
            61,
            "Leaf temperature entry unit",
            "select",
            ["C", "F"],
            false,
            "",
            ["Leaf VPD"],
        ],
        [
            "leafAirTemperatureC",
            62,
            "Paired air temperature (°C)",
            "number",
            [],
            false,
            "",
            ["Leaf VPD"],
        ],
        [
            "leafAirTemperatureUnit",
            63,
            "Paired air temperature entry unit",
            "select",
            ["C", "F"],
            false,
            "",
            ["Leaf VPD"],
        ],
        [
            "leafHumidity",
            64,
            "Paired relative humidity (%)",
            "number",
            [],
            false,
            "",
            ["Leaf VPD"],
        ],
        [
            "leafVpd",
            65,
            "Leaf VPD (kPa)",
            "number",
            [],
            false,
            "",
            ["Leaf VPD"],
        ],
        [
            "leafVpdSource",
            66,
            "Leaf VPD source",
            "select",
            ["Device", "Calculated", "Not calculated"],
            false,
            "",
            ["Leaf VPD"],
        ],
        ["observationDate", 0, "Saved date", "datetime", [], true],
        ["notes", 8, "Notes"],
        ["weight", 4, "Weight", "number", [], true, "g", ["Weigh"]],
        ["mistTargets", 45, "Mist targets", "text", [], true, "", ["Mist"]],
        ["mistAmountMl", 46, "Mist amount", "number", [], false, "", ["Mist"]],
        ["mistDetails", 47, "Mist details", "text", [], false, "", ["Mist"]],
        ["moveFrom", 48, "Previous location", "text", [], false, "", ["Move"]],
        ["moveTo", 49, "New location", "text", [], true, "", ["Move"]],
        [
            "temperatureC",
            50,
            "Temperature (°C)",
            "number",
            [],
            true,
            "",
            ["Temperature"],
        ],
        [
            "temperatureTarget",
            51,
            "Temperature target",
            "select",
            TEMPERATURE_TARGET_OPTIONS,
            true,
            "",
            ["Temperature"],
        ],
        [
            "temperatureUnit",
            52,
            "Original temperature unit",
            "select",
            ["C", "F"],
            true,
            "",
            ["Temperature"],
        ],
        [
            "environmentAspect",
            53,
            "Environment aspect",
            "select",
            ENVIRONMENT_ASPECT_OPTIONS,
            true,
            "",
            ["Environment"],
        ],
        [
            "environmentFrom",
            54,
            "Previous setting",
            "text",
            [],
            false,
            "",
            ["Environment"],
        ],
        [
            "environmentTo",
            55,
            "New setting",
            "text",
            [],
            true,
            "",
            ["Environment"],
        ],
        [
            "propagationMethod",
            56,
            "Propagation method",
            "select",
            PROPAGATION_METHOD_OPTIONS,
            true,
            "",
            ["Propagate"],
        ],
        [
            "propagationDetails",
            57,
            "Propagation details",
            "text",
            [],
            true,
            "",
            ["Propagate"],
        ],
        [
            "supportAction",
            58,
            "Support action",
            "select",
            SUPPORT_ACTION_OPTIONS,
            true,
            "",
            ["Support"],
        ],
        [
            "supportDetails",
            59,
            "Support details",
            "text",
            [],
            true,
            "",
            ["Support"],
        ],
        [
            "ppfd",
            43,
            "App-estimated PPFD",
            "number",
            [],
            false,
            "µmol/m²/s",
            ["Light"],
        ],
        [
            "lux",
            44,
            "Measured illuminance",
            "number",
            [],
            false,
            "lux",
            ["Light"],
        ],
        [
            "relativeHumidity",
            42,
            "Relative humidity",
            "number",
            [],
            true,
            "%",
            ["Humidity"],
        ],
        ["heightCm", 5, "Height", "number", [], false, "cm", ["Measure"]],
        ["widthCm", 6, "Width", "number", [], false, "cm", ["Measure"]],
        [
            "measurementUnit",
            36,
            "Original measurement unit",
            "select",
            MEASUREMENT_UNIT_OPTIONS,
            true,
            "",
            ["Measure"],
        ],
        [
            "measurementQuality",
            28,
            "Measurement quality",
            "select",
            MEASUREMENT_QUALITY_OPTIONS,
            true,
            "",
            ["Weigh", "Measure"],
        ],
        [
            "measurementMethod",
            34,
            "Measurement method",
            "select",
            event === "Weigh"
                ? [
                      "Scale",
                      "Estimated visually",
                      "Estimated from photo",
                      "Other",
                      "Unspecified",
                  ]
                : MEASUREMENT_METHOD_OPTIONS,
            true,
            "",
            ["Weigh", "Measure"],
        ],
        [
            "condition",
            7,
            "Plant condition",
            "text",
            [],
            false,
            "",
            ["Check", "Inspect"],
        ],
        [
            "soilMoisture",
            32,
            "Soil moisture",
            "select",
            SOIL_MOISTURE_OPTIONS,
            false,
            "",
            ["Check"],
        ],
        [
            "nutrientsUsed",
            16,
            "Nutrients used",
            "select",
            NUTRIENT_OPTIONS,
            true,
            "",
            ["Water"],
        ],
        [
            "nutrientProduct",
            17,
            "Nutrient product",
            "text",
            NUTRIENT_PRODUCT_OPTIONS,
            false,
            "",
            ["Water"],
        ],
        [
            "nutrientAmount",
            18,
            "Nutrient amount",
            "text",
            [],
            false,
            "",
            ["Water"],
        ],
        [
            "wateringApplication",
            40,
            "Watering application",
            "select",
            WATERING_APPLICATION_OPTIONS,
            true,
            "",
            ["Water"],
        ],
        [
            "waterAmount",
            41,
            "Water amount",
            "number",
            [],
            false,
            "mL",
            ["Water"],
        ],
        [
            "previousPotSize",
            19,
            "Previous pot size",
            "text",
            [],
            false,
            "",
            ["Repot"],
        ],
        ["potSize", 20, "Pot size", "text", [], true, "", ["Repot"]],
        ["medium", 33, "Medium / substrate", "text", [], false, "", ["Repot"]],
        [
            "flowerCount",
            21,
            "Flower count",
            "number",
            [],
            false,
            "",
            ["Flower"],
        ],
        [
            "flowerDetails",
            22,
            "Flower details",
            "text",
            [],
            false,
            "",
            ["Flower"],
        ],
        [
            "photoUrl",
            23,
            "Photo share URL (Google Photos or Gyazo)",
            "url",
            [],
            true,
            "",
            ["Photo"],
        ],
        ["pestIssue", 24, "Pest / issue", "text", [], true, "", ["Pest"]],
        [
            "pestTreatment",
            25,
            "Treatment / action",
            "text",
            [],
            true,
            "",
            ["Pest"],
        ],
        [
            "rotationDegrees",
            39,
            "Rotation",
            "number",
            [],
            false,
            "°",
            ["Rotation"],
        ],
        [
            "rotationFromFacing",
            67,
            "Rotation from facing",
            "select",
            [...ROTATION_FACING_OPTIONS],
            false,
            "",
            ["Rotation"],
        ],
        [
            "rotationToFacing",
            68,
            "Rotation to facing",
            "select",
            [...ROTATION_FACING_OPTIONS],
            false,
            "",
            ["Rotation"],
        ],
    ];
    return specifications
        .map(
            ([
                key,
                column,
                label,
                type = "text",
                options = [],
                required = false,
                unit = "",
                events = [],
            ]) => ({
                key,
                column,
                label,
                type,
                options: [...options],
                required,
                unit,
                events,
            })
        )
        .filter(
            (definition) =>
                !event ||
                !definition.events.length ||
                definition.events.includes(event)
        );
}

/** @param {GardenHistoryRow} row @returns {GardenCorrectionEntry} */
function correctionDto_(row) {
    correctionCanonicalRow_(row);
    const values = Object.fromEntries(
        correctionFieldDefinitions_(row[2]).map(({ key, column }) => [
            key,
            row[column] instanceof Date
                ? row[column].toISOString()
                : row[column],
        ])
    );
    return {
        observationId: row[26],
        plantId: row[1],
        event: row[2],
        potSetup: row[10],
        label: row[11],
        observationDate: row[0] instanceof Date ? row[0].toISOString() : "",
        recordedAt: row[9] instanceof Date ? row[9].toISOString() : "",
        requestId: row[15],
        saveGroupId: row[29] || row[15],
        correctsObservationId: row[30],
        correctionReason: row[31],
        recordStatus: row[35],
        values,
    };
}

/**
 * @param {GardenCorrectionSnapshot} snapshot
 * @param {GardenCorrectionOriginal} original
 * @param {boolean} dateChanged
 * @returns {GardenCorrectionContext}
 */
function correctionEntryContext_(snapshot, original, dateChanged) {
    const row = original.values;
    const group = row[29] || row[15];
    const siblings = snapshot.rows.filter(
        (candidate) =>
            candidate !== original &&
            candidate.values[1] === row[1] &&
            group &&
            (candidate.values[29] || candidate.values[15]) === group
    );
    const related = snapshot.rows.filter(
        (candidate) =>
            candidate !== original &&
            candidate.values[1] === row[1] &&
            candidate.values[35] !== "Removed" &&
            (dateChanged || candidate.values[2] === "Repot")
    );
    const context = [...new Set([...siblings, ...related])]
        .map((candidate) => [
            candidate.values[26],
            correctionRevision_(candidate, snapshot.timeZone),
        ])
        .sort((left, right) =>
            JSON.stringify(left).localeCompare(JSON.stringify(right))
        );
    const notices = [
        "This corrects one saved event. Moving it updates its plant, label and timestamp-appropriate setup; removing it excludes it from active history while retaining an audit record.",
    ];
    if (siblings.length)
        notices.push(
            "Same-save siblings keep their own values and dates. The replacement retains the original save group; review Water/Weigh timing together."
        );
    if (dateChanged && siblings.length)
        notices.push(
            "Changing this date does not change sibling dates. Grouped events with different times can affect watering-cycle interpretation."
        );
    if (row[2] === "Repot")
        notices.push(
            "This is a correction to an existing Repot, not a new setup. Baselines will not be reset to this historical setup."
        );
    return {
        original: correctionDto_(row),
        baseRevision: correctionRevision_(original, snapshot.timeZone),
        contextDigest: correctionDigest_({
            context,
            timeZone: snapshot.timeZone,
        }),
        timeZone: snapshot.timeZone,
        siblings: siblings
            .map((candidate) => correctionDto_(candidate.values))
            .sort((left, right) =>
                left.observationId.localeCompare(right.observationId)
            ),
        fields: correctionFieldDefinitions_(row[2]).map(
            ({ key, label, type, options, required, unit }) => ({
                key,
                label,
                type,
                options,
                required,
                unit,
            })
        ),
        notices,
    };
}

/**
 * @param {GardenCorrectionSnapshot} snapshot
 * @param {GardenCorrectionPayload} payload
 * @param {{row: GardenCorrectionCanonicalRow, destinationDigest: string}} [actionRow]
 * @returns {GardenCorrectionPreview}
 */
function correctionPreview_(snapshot, payload, actionRow) {
    const original = correctionOriginal_(snapshot, payload.observationId);
    const context = correctionEntryContext_(
        snapshot,
        original,
        Object.hasOwn(payload.changes, "observationDate")
    );
    if (context.baseRevision !== payload.baseRevision) {
        throw correctionValidationError_(
            "STALE_PREVIEW: The original changed. Reload the entry and review again."
        );
    }
    const { row, destinationDigest } =
        actionRow || correctionActionRow_(snapshot, original, payload);
    if (payload.action !== "move")
        correctionDateBoundary_(snapshot, original, row);
    const replacement = correctionDto_(row);
    replacement.correctsObservationId = payload.observationId;
    replacement.correctionReason = payload.reason;
    const differences = context.fields
        .filter(
            ({ key }) =>
                context.original.values[key] !== replacement.values[key]
        )
        .map(({ key, label }) => ({
            key,
            label,
            before: context.original.values[key],
            after: replacement.values[key],
        }));
    /** @type {["plantId" | "label" | "potSetup" | "recordStatus", string][]} */
    const identityFields = [
        ["plantId", "Plant"],
        ["label", "Label"],
        ["potSetup", "Pot setup"],
        ["recordStatus", "Record status"],
    ];
    for (const [key, label] of identityFields) {
        const before = context.original[key];
        const after = replacement[key];
        if (before !== after) differences.push({ key, label, before, after });
    }
    if (!differences.length)
        throw correctionValidationError_(
            "INVALID_CORRECTION: Change at least one saved value before reviewing."
        );
    return {
        ...context,
        replacement,
        differences,
        payloadDigest: payload.payloadDigest,
        previewToken: correctionDigest_({
            payloadDigest: payload.payloadDigest,
            contextDigest: context.contextDigest,
            ...(destinationDigest ? { destinationDigest } : {}),
        }),
    };
}

/**
 * @param {GardenCorrectionCanonicalRow} original
 * @param {GardenCorrectionChanges} changes
 * @returns {GardenCorrectionCanonicalRow}
 */
function correctionPatchedRow_(original, changes) {
    /** @type {GardenCorrectionCanonicalRow} */
    const row = [...original];
    const definitions = correctionFieldDefinitions_(row[2]);
    for (const [key, input] of Object.entries(changes)) {
        const definition = definitions.find((field) => field.key === key);
        if (!definition)
            throw correctionValidationError_(
                `INVALID_CORRECTION: ${key} cannot be changed for ${row[2]}.`
            );
        correctionAssignField_(row, definition, input);
    }
    correctionValidateDependencies_(row, changes);
    return row;
}

/**
 * Build either a normal replacement or a removed audit receipt. Repot changes
 * need a coordinated Baselines migration and are deliberately not offered here.
 * @param {GardenCorrectionSnapshot} snapshot
 * @param {GardenCorrectionOriginal} original
 * @param {GardenCorrectionPayload} payload
 * @returns {{row: GardenCorrectionCanonicalRow, destinationDigest: string}}
 */
function correctionActionRow_(snapshot, original, payload) {
    const row = correctionPatchedRow_(original.values, payload.changes);
    if (payload.action !== "remove" && row[2] === "Inspect" && !row[7].trim()) {
        throw correctionValidationError_(
            "INVALID_CORRECTION: Keep plant condition for Inspect."
        );
    }
    if (
        payload.action !== "remove" &&
        row[2] === "Check" &&
        !row[7].trim() &&
        !row[32].trim()
    ) {
        throw correctionValidationError_(
            "INVALID_CORRECTION: Keep plant condition, soil moisture, or both for Check."
        );
    }
    if (payload.action !== "move" && payload.action !== "remove")
        return { row, destinationDigest: "" };
    if (row[2] === "Repot")
        throw correctionValidationError_(
            "SETUP_BOUNDARY: Moving or removing a Repot requires a coordinated setup and Baselines correction."
        );
    if (payload.action === "remove") {
        row[35] = "Removed";
        return { row, destinationDigest: "" };
    }
    const destination = payload.destinationPlantId || "";
    if (destination === row[1] || ARCHIVED_PLANT_IDS.includes(destination))
        throw correctionValidationError_(
            "INVALID_CORRECTION: Choose a different active destination plant."
        );
    const tracker = requireSheet_(
        snapshot.spreadsheet,
        GARDEN_LOGGER.plantTrackerSheet
    );
    const count = Math.max(0, tracker.getLastRow() - 1);
    const plants = count
        ? tracker
              .getRange(2, 1, count, GARDEN_LOGGER.currentLabelColumn)
              .getValues()
        : [];
    const matches = plants.filter((plant) => plant[0] === destination);
    const plant = matches[0];
    if (
        matches.length !== 1 ||
        !plant ||
        typeof plant[1] !== "string" ||
        !plant[1].trim()
    )
        throw correctionValidationError_(
            "INVALID_CORRECTION: Destination must be a unique active plant in Plant tracker."
        );
    const baselines = requireSheet_(
        snapshot.spreadsheet,
        GARDEN_LOGGER.baselinesSheet
    );
    const baseline = baselinePotSetupData_(baselines).rows.find(
        ([id]) => id === destination
    );
    const currentSetup = Number(baseline?.[1]);
    if (!Number.isSafeInteger(currentSetup) || currentSetup < 1)
        throw correctionValidationError_(
            "SETUP_BOUNDARY: Destination has no valid current Baselines setup."
        );
    const related = snapshot.rows.filter(
        (candidate) =>
            candidate.values[1] === destination &&
            candidate.values[35] !== "Removed"
    );
    const repots = related.filter(
        (candidate) => candidate.values[2] === "Repot"
    );
    if (currentSetup > repots.length + 1)
        throw correctionValidationError_(
            "SETUP_BOUNDARY: Destination setup history is incomplete. Review its Repot transitions first."
        );
    // Every transition after setup 1 must be explicit and chronological. Do not
    // infer historical setup from the latest Baselines number alone.
    /** @type {number[]} */
    const starts = [];
    let previous = -Infinity;
    for (let setup = 2; setup <= currentSetup; setup += 1) {
        const boundaries = repots.filter(
            (candidate) => Number(candidate.values[10]) === setup
        );
        const date = boundaries[0]?.values[0];
        if (
            boundaries.length !== 1 ||
            !(date instanceof Date) ||
            !Number.isFinite(date.getTime()) ||
            date.getTime() <= previous
        )
            throw correctionValidationError_(
                "SETUP_BOUNDARY: Destination setup history is incomplete or ambiguous. Review its Repot transitions first."
            );
        previous = date.getTime();
        starts.push(previous);
    }
    const observed = row[0].getTime();
    if (starts.includes(observed))
        throw correctionValidationError_(
            "SETUP_BOUNDARY: The observation is exactly at a destination Repot boundary. Review its setup manually."
        );
    const setupAt = (/** @type {number} */ timestamp) =>
        1 + starts.filter((start) => start <= timestamp).length;
    for (const candidate of related) {
        correctionCanonicalSnapshot_(candidate);
        const date = candidate.values[0];
        if (
            !(date instanceof Date) ||
            (Number(candidate.values[10]) || 1) !== setupAt(date.getTime())
        )
            throw correctionValidationError_(
                "SETUP_BOUNDARY: Destination observations conflict with its Repot timeline. Review its setup history first."
            );
    }
    const label = plant[GARDEN_LOGGER.currentLabelColumn - 1];
    if (typeof label !== "string")
        throw correctionValidationError_(
            "HISTORY_SCHEMA: Destination label is not text."
        );
    row[1] = destination;
    row[10] = setupAt(observed);
    row[11] = label;
    return {
        row,
        destinationDigest: correctionDigest_({
            plant: [destination, plant[1], label, currentSetup],
            history: related.map((candidate) =>
                correctionRevision_(candidate, snapshot.timeZone)
            ),
        }),
    };
}

/**
 * @param {GardenHistoryRow} row
 * @param {GardenCorrectionFieldDefinition} definition
 * @param {GardenCorrectionScalar} input
 * @returns {void}
 */
function correctionAssignField_(row, definition, input) {
    const value =
        definition.type === "number"
            ? correctionNumericValue_(definition, input)
            : correctionTextValue_(definition, input);
    if (
        definition.required &&
        (value === "" || (typeof value === "string" && !value.trim()))
    ) {
        throw correctionValidationError_(
            `INVALID_CORRECTION: ${definition.label} cannot be cleared.`
        );
    }
    row[definition.column] = value;
}

/**
 * @param {GardenCorrectionFieldDefinition} definition
 * @param {GardenCorrectionScalar} input
 * @returns {GardenOptionalNumber}
 */
function correctionNumericValue_(definition, input) {
    const { key } = definition;
    if (
        typeof input === "string" &&
        input !== "" &&
        !(
            [
                "temperatureC",
                "leafTemperatureC",
                "leafAirTemperatureC",
                "leafVpd",
            ].includes(key)
                ? /^-?\d+(?:\.\d+)?$/
                : /^\d+(?:\.\d+)?$/
        ).test(input)
    ) {
        throw correctionValidationError_(
            `INVALID_CORRECTION: ${definition.label} must be a positive number or blank.`
        );
    }
    const value = input === "" ? "" : Number(input);
    if (
        (value !== "" &&
            (!Number.isFinite(value) ||
                (value < 0 &&
                    ![
                        "temperatureC",
                        "leafTemperatureC",
                        "leafAirTemperatureC",
                        "leafVpd",
                    ].includes(key)) ||
                (value === 0 &&
                    ![
                        "relativeHumidity",
                        "ppfd",
                        "lux",
                        "temperatureC",
                        "leafTemperatureC",
                        "leafAirTemperatureC",
                        "leafVpd",
                        "leafHumidity",
                        "rotationDegrees",
                    ].includes(key)))) ||
        (key === "temperatureC" && value !== "" && value < -273.15) ||
        (key === "relativeHumidity" && value !== "" && value > 100) ||
        (key === "flowerCount" && value !== "" && !Number.isInteger(value)) ||
        (key === "rotationDegrees" && value !== "" && value > 360)
    ) {
        throw correctionValidationError_(
            `INVALID_CORRECTION: ${definition.label} is outside its supported range.`
        );
    }

    return value;
}

/**
 * @param {GardenCorrectionFieldDefinition} definition
 * @param {GardenCorrectionScalar} input
 * @returns {string | Date}
 */
function correctionTextValue_(definition, input) {
    const value = input;
    if (typeof value !== "string")
        throw correctionValidationError_(
            `INVALID_CORRECTION: ${definition.label} must be text.`
        );
    if (
        definition.type === "select" &&
        value !== "" &&
        !definition.options.includes(value)
    ) {
        throw correctionValidationError_(
            `INVALID_CORRECTION: Choose a listed ${definition.label.toLowerCase()}.`
        );
    }
    if (definition.type === "datetime") return correctionDate_(value);
    if (definition.type === "url" && !isPhotoShareUrl_(value)) {
        throw correctionValidationError_(
            "INVALID_CORRECTION: Photo needs a valid HTTPS Google Photos share link or Gyazo capture link."
        );
    }

    return value;
}

/**
 * @param {GardenCorrectionCanonicalRow} row
 * @param {GardenCorrectionChanges} changes
 * @returns {void}
 */
function correctionValidateDependencies_(row, changes) {
    /** @param {...string} keys @returns {boolean} */
    const changed = (...keys) =>
        keys.some((key) => Object.hasOwn(changes, key));
    correctionValidateRotation_(row, changes);
    if (row[2] === "Leaf VPD" && changed("leafVpd") && row[66] !== "Device")
        throw correctionValidationError_(
            "INVALID_CORRECTION: Calculated Leaf VPD must be recomputed from leaf temperature and paired air/RH."
        );
    correctionValidateCareDetails_(row);
    if (row[2] === "Light") {
        if (row[43] === "" && row[44] === "") {
            throw correctionValidationError_(
                "INVALID_CORRECTION: Keep PPFD, illuminance, or both for Light."
            );
        }
        const provenance = lightReadingProvenance_(row[43]);
        row[28] = provenance.quality;
        row[34] = provenance.method;
    }
    if (
        row[2] === "Measure" &&
        changed("heightCm", "widthCm") &&
        row[5] === "" &&
        row[6] === ""
    ) {
        throw correctionValidationError_(
            "INVALID_CORRECTION: Keep at least one dimension for Measure."
        );
    }
    if (changed("measurementQuality", "measurementMethod")) {
        correctionValidateMeasurementEvidence_(row);
    }
    if (
        row[2] === "Water" &&
        changed("nutrientsUsed", "nutrientProduct", "nutrientAmount")
    ) {
        correctionValidateNutrients_(row);
    }
    if (
        row[2] === "Flower" &&
        changed("flowerCount", "flowerDetails") &&
        row[21] === "" &&
        !row[22].trim()
    ) {
        throw correctionValidationError_(
            "INVALID_CORRECTION: Keep a flower count or details."
        );
    }
}

/** @param {GardenCorrectionCanonicalRow} row @param {GardenCorrectionChanges} changes @returns {void} */
function correctionValidateRotation_(row, changes) {
    if (row[2] !== "Rotation") return;
    const degreesChanged = Object.hasOwn(changes, "rotationDegrees");
    const cardinal =
        Boolean(row[67] || row[68]) ||
        Object.hasOwn(changes, "rotationFromFacing") ||
        Object.hasOwn(changes, "rotationToFacing");
    if (!cardinal) {
        if (degreesChanged && (row[39] === "" || row[39] <= 0))
            throw correctionValidationError_(
                "INVALID_CORRECTION: Legacy rotation degrees must be more than 0 and at most 360."
            );
        return;
    }
    /** @type {GardenObservationDetails} */
    const details = {};
    try {
        addRotationDetails_(
            details,
            {
                rotationFromFacing: row[67],
                rotationToFacing: row[68],
                ...(degreesChanged ? { rotationDegrees: row[39] } : {}),
            },
            ["Rotation"]
        );
    } catch (error) {
        throw correctionValidationError_(
            `INVALID_CORRECTION: ${error instanceof Error ? error.message : String(error)}`
        );
    }
    row[39] = details.rotationDegrees ?? "";
    row[67] = details.rotationFromFacing || "";
    row[68] = details.rotationToFacing || "";
}

/** @param {GardenCorrectionCanonicalRow} row @returns {void} */
function correctionValidateCareDetails_(row) {
    if (row[2] === "Leaf VPD") {
        /** @type {GardenObservationDetails} */
        const details = {};
        addLeafVpdDetails_(details, {
            leafTemperature: row[60],
            leafTemperatureUnit: "C",
            leafAirTemperature: row[62],
            leafAirTemperatureUnit: "C",
            leafHumidity: row[64],
            leafVpd: row[66] === "Device" ? row[65] : "",
            leafVpdSource:
                row[66] === "Not calculated" ? "Calculated" : row[66],
        });
        if (
            (row[60] !== "" && !["C", "F"].includes(row[61])) ||
            (row[62] !== "" && !["C", "F"].includes(row[63]))
        )
            throw correctionValidationError_(
                "INVALID_CORRECTION: Leaf and air entry units must be C or F for supplied temperatures."
            );
        row[65] = details.leafVpd ?? "";
        row[66] = details.leafVpdSource ?? "";
        const provenance = leafReadingProvenance_(details.leafVpdSource);
        row[28] = provenance.quality;
        row[34] = provenance.method;
    }
    if (
        [
            "Mist",
            "Move",
            "Temperature",
            "Environment",
            "Propagate",
            "Support",
        ].includes(row[2])
    ) {
        const payload = Object.fromEntries(
            HISTORY_CARE_FIELDS.map((field, index) => [field, row[45 + index]])
        );
        payload["temperature"] = row[50];
        payload["temperatureUnit"] = "C";
        const validated = eventDetailsFromPayload_(payload, [row[2]], null);
        if (row[2] === "Mist") row[45] = cleanText_(validated.mistTargets);
        if (row[2] === "Temperature") {
            if (!["C", "F"].includes(row[52]))
                throw correctionValidationError_(
                    "INVALID_CORRECTION: Temperature entry unit must be C or F."
                );
            row[28] = "Measured";
            row[34] = "Thermometer";
        }
    }
}

/** @param {GardenCorrectionCanonicalRow} row @returns {void} */
function correctionValidateMeasurementEvidence_(row) {
    const quality = row[28];
    const method = row[34];
    if (
        (/Estimated/i.test(method) && quality !== "Estimated") ||
        (["Scale", "Ruler"].includes(method) &&
            !["Measured", "Corrected"].includes(quality)) ||
        (quality === "Measured" && !["Scale", "Ruler"].includes(method))
    ) {
        throw correctionValidationError_(
            "INVALID_CORRECTION: Measurement quality and method must describe the same evidence."
        );
    }
}

/** @param {GardenCorrectionCanonicalRow} row @returns {void} */
function correctionValidateNutrients_(row) {
    if (
        (row[16] === "Yes" && (!row[17].trim() || !row[18].trim())) ||
        (row[16] === "No" && (row[17] || row[18])) ||
        !NUTRIENT_OPTIONS.includes(row[16])
    ) {
        throw correctionValidationError_(
            "INVALID_CORRECTION: Nutrients Yes needs product and amount; No needs both explicitly cleared."
        );
    }
}

/** @param {string} value @returns {Date} */
function correctionDate_(value) {
    const match =
        /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}:\d{2})(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.exec(
            value
        );
    const date = new Date(value);
    if (!match || !Number.isFinite(date.getTime()))
        throw correctionValidationError_(
            "INVALID_CORRECTION: Date needs a complete ISO timestamp with timezone."
        );
    const local = new Date(`${match[1]}T${match[2]}${match[3] || ""}Z`);
    if (local.toISOString().slice(0, 19) !== `${match[1]}T${match[2]}`) {
        throw correctionValidationError_(
            "INVALID_CORRECTION: Date contains an invalid calendar day or time."
        );
    }
    return date;
}

/**
 * @param {GardenCorrectionSnapshot} snapshot
 * @param {GardenCorrectionOriginal} original
 * @param {GardenCorrectionCanonicalRow} replacement
 * @returns {void}
 */
function correctionDateBoundary_(snapshot, original, replacement) {
    const oldDate = original.values[0].getTime();
    const newDate = replacement[0].getTime();
    if (oldDate === newDate) return;
    const setup = replacement[10] || 1;
    const crossed = snapshot.rows.some((candidate) => {
        const row = candidate.values;
        if (
            candidate === original ||
            row[1] !== replacement[1] ||
            row[35] === "Removed"
        )
            return false;
        if (!(row[0] instanceof Date) || !Number.isFinite(row[0].getTime())) {
            throw correctionValidationError_(
                "HISTORY_SCHEMA: A related observation has an invalid date. Repair it before moving dates."
            );
        }
        const date = row[0].getTime();
        const candidateSetup = row[10] ? Number(row[10]) : 1;
        if (candidateSetup < setup && newDate <= date) return true;
        if (candidateSetup > setup && newDate >= date) return true;
        if (candidateSetup === setup && row[2] === "Repot" && newDate < date)
            return true;
        // A Repot is the start of its setup; moving it cannot move across a
        // reading (including a same-time sibling) or another Repot boundary.
        return (
            replacement[2] === "Repot" &&
            candidateSetup === setup &&
            ((oldDate <= date && newDate > date) ||
                (oldDate >= date && newDate < date))
        );
    });
    if (crossed)
        throw correctionValidationError_(
            "SETUP_BOUNDARY: This date move crosses a setup boundary or a Repot-dependent reading. Keep the date within this setup, or coordinate corrections to the dependent observations."
        );
}

/** @param {GardenCorrectionSavePayload} payload @returns {string} */
function correctionReplacementId_(payload) {
    return `correction:${payload.requestId}:${payload.operationDigest}`;
}

/** @param {GardenCorrectionSavePayload} payload @returns {GardenCorrectionSaved} */
function correctionSavedReceipt_(payload) {
    return {
        status: "saved",
        requestId: payload.requestId,
        observationId: payload.observationId,
        originalObservationId: payload.observationId,
        replacementObservationId: correctionReplacementId_(payload),
        payloadDigest: payload.payloadDigest,
        operationDigest: payload.operationDigest,
    };
}

/**
 * @param {GardenCorrectionSnapshot} snapshot
 * @param {GardenCorrectionSavePayload} payload
 * @returns {GardenCorrectionMissing | GardenCorrectionSaved}
 */
function correctionReceipt_(snapshot, payload) {
    const matches = snapshot.rows.filter(
        (row) => row.values[15] === payload.requestId
    );
    const replacementId = correctionReplacementId_(payload);
    if (!matches.length) {
        if (snapshot.rows.some((row) => row.values[26] === replacementId)) {
            throw new Error(
                "CORRECTION_RECEIPT_INVALID: The stored receipt has a changed retry identity."
            );
        }
        return {
            status: "missing",
            requestId: payload.requestId,
            observationId: payload.observationId,
            payloadDigest: payload.payloadDigest,
            operationDigest: payload.operationDigest,
        };
    }
    const match = matches[0];
    if (
        matches.length !== 1 ||
        match?.values[26] !== replacementId ||
        match.values[30] !== payload.observationId
    ) {
        throw new Error(
            "REQUEST_CONFLICT: This retry ID already belongs to a different payload or namespace. Retain the pending payload and inspect its receipt."
        );
    }
    const original = snapshot.rows.find(
        (row) => row.values[26] === payload.observationId
    );
    if (original?.values[35] !== "Removed") {
        throw new Error(
            "CORRECTION_RECEIPT_INVALID: The original retirement is missing. Inspect History before retrying."
        );
    }
    if (payload.action === "remove" && match.values[35] !== "Removed")
        throw new Error(
            "CORRECTION_RECEIPT_INVALID: The removal audit row is active. Inspect History before retrying."
        );
    // AF may gain a menu exclusion timestamp later, and AJ may be Removed.
    // Neither changes this already completed operation's durable identity.
    correctionRevision_(match, snapshot.timeZone);
    return correctionSavedReceipt_(payload);
}

/** @param {GardenCell} value @param {string} timeZone @returns {GardenCorrectionCellData} */
function correctionCell_(value, timeZone) {
    // Omit the value to clear a native cell. A stored empty string still
    // counts as populated in Sheets COUNTIFS and is not a genuine blank.
    if (value === "") return {};
    if (value instanceof Date) {
        // Sheets serials are local wall-clock days, not UTC days. Formatting in
        // the workbook zone handles both sides of DST and non-whole-hour zones.
        const wallClock = Utilities.formatDate(
            value,
            timeZone,
            "yyyy-MM-dd'T'HH:mm:ss.SSS"
        );
        return {
            userEnteredValue: {
                numberValue: Date.parse(`${wallClock}Z`) / 86400000 + 25569,
            },
        };
    }
    if (typeof value !== "number" && typeof value !== "string") {
        throw correctionValidationError_(
            "HISTORY_SCHEMA: Unsupported correction cell type."
        );
    }
    return {
        userEnteredValue:
            typeof value === "number"
                ? { numberValue: value }
                : { stringValue: value },
    };
}

/**
 * @param {GardenSheet} history
 * @param {number} row
 * @param {number} column
 * @param {GardenCorrectionCellData[]} values
 * @param {string} [fields]
 * @returns {GardenCorrectionSheetsRequest}
 */
function correctionCellsRequest_(
    history,
    row,
    column,
    values,
    fields = "userEnteredValue"
) {
    return {
        updateCells: {
            start: {
                sheetId: history.getSheetId(),
                rowIndex: row - 1,
                columnIndex: column - 1,
            },
            rows: [{ values }],
            fields,
        },
    };
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {GardenCorrectionSheetsRequest[]} requests
 * @returns {void}
 */
function correctionBatchUpdate_(spreadsheet, requests) {
    if (
        typeof Sheets === "undefined" ||
        typeof Sheets.Spreadsheets?.batchUpdate !== "function"
    ) {
        throw new TypeError(
            "CORRECTION_API_UNAVAILABLE: Enable the Advanced Sheets v4 service and verify its API grant before correcting."
        );
    }
    Sheets.Spreadsheets.batchUpdate({ requests }, spreadsheet.getId());
}

/**
 * Excludes selected observations from analysis without destroying their audit
 * trail. The source values, retry key, event details, and formulas stay intact.
 * @returns {void}
 */
function removeSelectedHistoryObservations() {
    const spreadsheet = SpreadsheetApp.getActive();
    if (!spreadsheet)
        throw new Error(
            "Open the Garden workbook before removing observations."
        );
    const history = requireSheet_(spreadsheet, GARDEN_LOGGER.historySheet);
    const activeSheet = spreadsheet.getActiveSheet();
    const selection = spreadsheet.getActiveRange();
    if (!selection || activeSheet.getName() !== GARDEN_LOGGER.historySheet) {
        spreadsheet.toast(
            "Select one or more observation rows on History first.",
            "Nothing removed",
            6
        );
        return;
    }

    const firstRow = Math.max(2, selection.getRow());
    const lastRow = selection.getLastRow();
    if (firstRow > lastRow) {
        spreadsheet.toast(
            "The History header cannot be removed.",
            "Nothing removed",
            6
        );
        return;
    }
    /* Both large selections and ordinary selections are covered. */
    /* istanbul ignore else */
    if (lastRow - firstRow + 1 > 100) {
        throw new Error("Remove no more than 100 History rows at once.");
    }

    const initialSnapshot = correctionSnapshot_(spreadsheet);
    const observations = initialSnapshot.rows
        .filter(
            (row) =>
                row.rowNumber >= firstRow &&
                row.rowNumber <= lastRow &&
                row.values[35] !== "Removed" &&
                row.values.slice(0, 12).some(cleanText_)
        )
        .map((row) => ({
            ...row,
            observationId: correctionIdentity_(row.values[26]),
            revision: correctionRevision_(row, initialSnapshot.timeZone),
        }));
    if (!observations.length) {
        spreadsheet.toast(
            "The selected History rows do not contain observations.",
            "Nothing removed",
            6
        );
        return;
    }

    const preview = observations
        .slice(0, 8)
        .map(
            ({ rowNumber, values: row }) =>
                `Row ${rowNumber}: ${[
                    row[0],
                    row[1],
                    row[2],
                    row[4] && `${row[4]} g`,
                ]
                    .filter(Boolean)
                    .join(" · ")}`
        )
        .join("\n");
    const overflow =
        observations.length > 8
            ? `\n…and ${observations.length - 8} more selected observation(s).`
            : "";
    const ui = SpreadsheetApp.getUi();
    const response = ui.alert(
        `Exclude ${observations.length} History observation${observations.length === 1 ? "" : "s"} from analysis?`,
        `${preview}${overflow}\n\nThe original record will be preserved. Its status will become Removed and the correction reason will be timestamped for auditability.`,
        ui.ButtonSet.YES_NO
    );
    /* Confirmation and cancellation are both covered. */
    /* istanbul ignore else */
    if (response !== ui.Button.YES) return;

    // Apps Script releases locks during UI alerts. Capture identity/revision
    // first and acquire the shared writer lock only after confirmation.
    withCorrectionLock_(() => {
        const snapshot = correctionSnapshot_(spreadsheet);
        const current = observations.map((observation) => {
            const row = snapshot.rows.find(
                (candidate) =>
                    candidate.values[26] === observation.observationId
            );
            if (
                !row ||
                correctionRevision_(row, snapshot.timeZone) !==
                    observation.revision
            ) {
                throw new Error(
                    "STALE_PREVIEW: A selected observation changed while confirmation was open. Select it again and review."
                );
            }
            return row;
        });
        const removedAt = Utilities.formatDate(
            new Date(),
            snapshot.timeZone,
            "yyyy-MM-dd HH:mm:ss z"
        );
        const requests = current.flatMap((row) => {
            const addedReason = `Excluded from active analysis through the Garden logger menu on ${removedAt}.`;
            const reason = row.values[31]
                ? `${row.values[31]}\n${addedReason}`
                : addedReason;
            return [
                correctionCellsRequest_(history, row.rowNumber, 32, [
                    { userEnteredValue: { stringValue: reason } },
                ]),
                correctionCellsRequest_(history, row.rowNumber, 36, [
                    { userEnteredValue: { stringValue: "Removed" } },
                ]),
            ];
        });
        correctionBatchUpdate_(spreadsheet, requests);
    });
    spreadsheet.toast(
        `${observations.length} observation${observations.length === 1 ? "" : "s"} excluded with its audit trail preserved. Derived views will recalculate.`,
        "History corrected",
        7
    );
}

/**
 * @param {GardenSheet} quickLog
 * @param {number} rowNumber
 */
function archiveQuickLogRow_(quickLog, rowNumber) {
    const spreadsheet = quickLog.getParent();

    const rowRange = quickLog.getRange(
        rowNumber,
        1,
        1,
        QUICK_LOG_HEADERS.length
    );
    const values = rowRange.getValues()[0] || [];
    const [
        labelId,
        ,
        ,
        dateInput,
        eventInput,
        weightStateInput,
        weightInput,
        heightInput,
        widthInput,
        conditionInput,
        notesInput,
        potSetupInput,
        measurementUnitInput,
        wateringApplicationInput,
        waterAmountInput,
    ] = values;

    const id = cleanText_(labelId);
    if (!id) throw new Error("This row has no Plant ID.");

    const weight = optionalPositiveNumber_(weightInput, "Weight");
    const heightEntered = optionalPositiveNumber_(heightInput, "Height");
    const widthEntered = optionalPositiveNumber_(widthInput, "Width");
    const condition = cleanText_(conditionInput);
    const notes = cleanText_(notesInput);
    const selectedEvent = cleanText_(eventInput);
    if (selectedEvent === "Light") {
        throw new Error("Use the detailed form to save a Light reading.");
    }
    const weightState = normalizeWeightState_(weightStateInput, weight);

    if (selectedEvent && !WEB_EVENT_OPTIONS.includes(selectedEvent)) {
        throw new Error(
            `Event must be one of: ${WEB_EVENT_OPTIONS.join(", ")}.`
        );
    }
    if (selectedEvent === "Weigh" && weight === "") {
        throw new Error("Weigh was selected, but no weight was entered.");
    }
    if (
        selectedEvent === "Measure" &&
        heightEntered === "" &&
        widthEntered === ""
    ) {
        throw new Error(
            "Measure was selected, but no height or width was entered."
        );
    }

    const eventNames = buildEventNames_(
        selectedEvent,
        weightState,
        weight,
        heightEntered,
        widthEntered,
        condition,
        notes
    );
    const includesWater = eventNames.includes("Water");
    if (
        !includesWater &&
        (cleanText_(wateringApplicationInput) || cleanText_(waterAmountInput))
    ) {
        throw new Error(
            "Watering application and amount can be entered only for a Water event."
        );
    }
    const details = {
        wateringApplication: includesWater
            ? normalizeWateringApplication_(wateringApplicationInput)
            : "",
        waterAmount: includesWater
            ? optionalPositiveNumber_(waterAmountInput, "Water amount")
            : "",
    };
    const measurementUnit = normalizeMeasurementUnit_(
        measurementUnitInput,
        eventNames,
        "in"
    );
    const height = measurementToCentimeters_(heightEntered, measurementUnit);
    const width = measurementToCentimeters_(widthEntered, measurementUnit);
    const potSetup = positiveInteger_(potSetupInput || 1, "Pot setup");
    const observationDate = normalizeDate_(dateInput);
    const currentLabel = currentLabelForPlant_(spreadsheet, id);
    const result = appendObservation_(spreadsheet, {
        plantId: id,
        eventNames,
        observationDate,
        weightState,
        weight,
        height,
        width,
        condition,
        soilMoisture: "",
        medium: "",
        notes,
        potSetup,
        currentLabel,
        requestId: Utilities.getUuid(),
        entrySource: "Quick log",
        measurementQuality: eventNames.includes("Measure") ? "Estimated" : "",
        measurementMethod: eventNames.includes("Measure") ? "Unspecified" : "",
        measurementUnit,
        details,
    });

    quickLog.getRange(rowNumber, 4, 1, 8).clearContent();
    quickLog.getRange(rowNumber, 14, 1, 2).clearContent();
    const saveCell = quickLog.getRange(rowNumber, GARDEN_LOGGER.saveColumn);
    saveCell.setValue(false);
    saveCell.setBackground("#dcebdd");

    const eventSummary = eventNames.join(" + ");
    saveCell.setNote(
        `Saved ${eventSummary} for ${id} at ${Utilities.formatDate(
            result.recordedAt,
            spreadsheet.getSpreadsheetTimeZone(),
            "M/d/yyyy h:mm:ss a"
        )}.`
    );

    spreadsheet.toast(
        `${eventSummary} saved for ${id}. ${result.historyRows} History row${
            result.historyRows === 1 ? "" : "s"
        } added.`,
        "Observation archived",
        6
    );
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {GardenStoredObservationInput} input
 */
function appendObservation_(spreadsheet, input) {
    const history = requireSheet_(spreadsheet, GARDEN_LOGGER.historySheet);
    assertHeaders_(history, HISTORY_HEADERS, 1);

    const requestId = normalizeRequestId_(input.requestId);
    const existingRequestRows = historyRowsForRequest_(history, requestId);
    const firstExistingRow = existingRequestRows[0];
    if (firstExistingRow !== undefined) {
        const existingValues = history
            .getRange(
                firstExistingRow,
                1,
                existingRequestRows.length,
                Math.min(
                    GARDEN_LOGGER.historyStoredColumns,
                    history.getMaxColumns()
                )
            )
            .getValues();
        const existingResult = existingObservationResult_(
            input,
            requestId,
            existingRequestRows,
            existingValues
        );
        if (existingResult) return existingResult;
    }

    // Historical completed requests remain replayable; new or incomplete ones
    // must satisfy the same structured-detail rule as the Integrity check.
    validateCheckDetails_(
        input.eventNames,
        input.condition,
        input.soilMoisture
    );
    const targetRow =
        firstExistingRow ?? Math.max(lastHistoryReservedRow_(history) + 1, 2);
    const recordedAt = new Date();
    const storedRows = storedObservationRows_(
        input,
        requestId,
        targetRow,
        recordedAt
    );
    assertHistoryWriteCapacity_(targetRow, storedRows.length);
    ensurePlantHistoryWriteCapacity_(spreadsheet, history, [
        { targetRow, storedRows },
    ]);
    prepareHistoryForObservationWrites_(history);
    writeStoredObservationRows_(history, targetRow, storedRows);
    return observationWriteResult_(
        input,
        requestId,
        targetRow,
        recordedAt,
        false
    );
}

/** @returns {Error} */
function historyCapacityError_() {
    return new Error(
        `HISTORY_CAPACITY: This save exceeds supported History row ${GARDEN_LOGGER.historyCapacityRows}. Extend the workbook formulas and validated capacity before saving more observations.`
    );
}

/** @param {number} targetRow @param {number} rowCount @returns {void} */
function assertHistoryWriteCapacity_(targetRow, rowCount) {
    if (targetRow + rowCount - 1 > GARDEN_LOGGER.historyCapacityRows)
        throw historyCapacityError_();
}

/** @param {GardenHistoryRow[]} historyRows */
function historyCapacityStatus_(historyRows) {
    const lastReservedRow = historyRows.length + 1;
    return {
        supportedLastRow: GARDEN_LOGGER.historyCapacityRows,
        supportedObservationRows: GARDEN_LOGGER.historyCapacityRows - 1,
        usedRows: Math.max(0, lastReservedRow - 1),
        remainingRows: Math.max(
            0,
            GARDEN_LOGGER.historyCapacityRows - lastReservedRow
        ),
    };
}

/** @param {GardenSheet} history @returns {string[]} */
function historyPlantIds_(history) {
    const rowCount = Math.max(0, history.getLastRow() - 1);
    return rowCount
        ? history
              .getRange(2, 2, rowCount, 1)
              .getValues()
              .map((row) => cleanText_(row[0]))
        : [];
}

/**
 * Reserve per-plant spill space before committing canonical observations. Removed
 * and incomplete rows still occupy space. Repairs replace existing reservations.
 * The installed 5139-row pages cover small ledgers without another History read.
 * @param {GardenSpreadsheet} spreadsheet
 * @param {GardenSheet} history
 * @param {{targetRow: number; storedRows: GardenHistoryRow[]}[]} writes
 * @returns {void}
 */
function ensurePlantHistoryWriteCapacity_(spreadsheet, history, writes) {
    const lastRow = Math.max(
        history.getLastRow(),
        ...writes.map(
            ({ targetRow, storedRows }) => targetRow + storedRows.length - 1
        )
    );
    if (lastRow <= 5000) return;
    const plantIds = historyPlantIds_(history);
    const affected = new Set();
    writes.forEach(({ targetRow, storedRows }) => {
        storedRows.forEach((row, index) => {
            const plantId = cleanText_(row[1]);
            plantIds[targetRow + index - 2] = plantId;
            affected.add(plantId);
        });
    });
    /** @type {Map<string, number>} */
    const counts = new Map();
    plantIds.forEach((plantId) => {
        if (affected.has(plantId))
            counts.set(plantId, (counts.get(plantId) || 0) + 1);
    });
    counts.forEach((count, plantId) => {
        if (count > 4999)
            ensureSheetRowCapacity_(
                plantPageSheet_(spreadsheet, plantId),
                140 + count
            );
    });
}

/**
 * @param {GardenSheet} history
 */
function prepareHistoryForObservationWrites_(history) {
    assertHeaders_(history, HISTORY_HEADERS, 1);
    ensureHistoryGrid_(history);
    ensureHistoryRequestIdColumn_(history);
    ensureHistoryDetailColumns_(history);
    ensureHistoryProvenanceColumns_(history);
    ensureHistoryMeasurementColumns_(history);
    ensureHistoryRotationColumns_(history);
    ensureHistoryWaterColumns_(history);
    ensureHistoryHumidityColumn_(history);
    ensureHistoryLightColumns_(history);
    ensureHistoryCareColumns_(history);
    ensureHistoryRotationFacingColumns_(history);
}

/**
 * @param {GardenStoredObservationInput} originalInput
 * @param {string} requestId
 * @param {number[]} existingRequestRows
 * @param {GardenHistoryRow[]} existingValues
 */
function existingObservationResult_(
    originalInput,
    requestId,
    existingRequestRows,
    existingValues
) {
    let input = originalInput;
    // Completed historical Check requests may contain condition text. Compare
    // their original event shape without making that legacy shape writable.
    const legacyCondition =
        cleanText_(input.condition) &&
        !existingValues.some((row) => row[2] === "Inspect") &&
        existingValues.some((row) => row[2] === "Check" && cleanText_(row[7]));
    const legacyAppSheetCheck =
        ["AppSheet", "AppSheet bulk"].includes(cleanText_(input.entrySource)) &&
        cleanText_(input.soilMoisture) &&
        existingValues.some((row) => row[2] === "Check") &&
        !input.eventNames.includes("Check");
    if (legacyCondition || legacyAppSheetCheck) {
        const legacyEvents = legacyCondition
            ? input.eventNames.filter((event) => event !== "Inspect")
            : [...input.eventNames];
        if (!legacyEvents.includes("Check")) legacyEvents.push("Check");
        input = { ...input, eventNames: legacyEvents };
    }
    const expectedRows = input.eventNames.length;
    const firstRow = existingRequestRows[0];
    if (
        firstRow === undefined ||
        existingRequestRows.length !== expectedRows ||
        existingRequestRows.some(
            (rowNumber, index) => rowNumber !== firstRow + index
        )
    ) {
        throw new Error(
            "This saved request has an unexpected History shape. Open History and check the newest rows before retrying."
        );
    }

    const complete = existingValues.every(
        (row) =>
            row[0] instanceof Date && cleanText_(row[1]) && cleanText_(row[2])
    );
    if (!complete) return null;

    const firstValues = existingValues[0];
    const observationDate = firstValues?.[0];
    if (!firstValues || !(observationDate instanceof Date)) return null;
    const recordedAt =
        firstValues[9] instanceof Date ? firstValues[9] : new Date();
    const expectedValues = storedObservationRows_(
        input,
        requestId,
        firstRow,
        recordedAt
    );
    if (legacyCondition) {
        expectedValues.forEach((row) => {
            if (row[2] === "Check") row[7] = safeSheetText_(input.condition);
        });
    }
    const sameRequest = existingValues.every((row, index) => {
        const expected = expectedValues[index];
        return (
            expected !== undefined &&
            sameCanonicalObservationRow_(row, expected)
        );
    });
    if (!sameRequest) {
        throw new Error(
            "This retry no longer matches the entry that was already saved. Refresh to restore the pending entry."
        );
    }
    return observationWriteResult_(
        input,
        requestId,
        firstRow,
        recordedAt,
        true,
        observationDate,
        positiveInteger_(firstValues[10] || input.potSetup || 1, "Pot setup")
    );
}

/**
 * @param {GardenHistoryRow} actual
 * @param {GardenHistoryRow} expected
 */
function sameCanonicalObservationRow_(actual, expected) {
    // Formula helpers, recorded-at timestamps, mutable plant metadata, the
    // derived previous-pot value, record status, and inch formulas are not
    // part of the browser request. Everything else below is canonical user
    // input or request provenance and must still match for an idempotent retry.
    const comparableColumns = [
        0,
        1,
        2,
        4,
        5,
        6,
        7,
        8,
        15,
        16,
        17,
        18,
        20,
        21,
        22,
        23,
        24,
        25,
        26,
        27,
        28,
        29,
        30,
        31,
        32,
        33,
        34,
        36,
        39,
        40,
        41,
        42,
        43,
        44,
        ...Array.from(
            { length: HISTORY_CARE_FIELDS.length },
            (_, index) => 45 + index
        ),
        67,
        68,
    ];
    return comparableColumns.every(
        (index) =>
            comparableHistoryValue_(actual[index]) ===
            comparableHistoryValue_(expected[index])
    );
}

/**
 * Normalize cell values for retry comparison while keeping dates distinct from
 * text that happens to contain the same timestamp.
 * @param {unknown} value - Canonical cell value.
 * @returns {number | string} A date timestamp or trimmed scalar text.
 */
function comparableHistoryValue_(value) {
    if (value instanceof Date) return value.getTime();
    return value === null || value === undefined ? "" : String(value).trim();
}

/**
 * @param {GardenStoredObservationInput} input
 * @param {string} requestId
 * @param {number} targetRow
 * @param {Date} recordedAt
 * @returns {GardenHistoryRow[]}
 */
function storedObservationRows_(input, requestId, targetRow, recordedAt) {
    const safeCondition = safeSheetText_(input.condition);
    const safeNotes = safeSheetText_(input.notes);
    const safeCurrentLabel = safeSheetText_(input.currentLabel);
    const details = input.details || {};
    return input.eventNames.map((eventName, index) => {
        const rowNumber = targetRow + index;
        const primaryEvent = index === 0;
        const core = [
            input.observationDate,
            input.plantId,
            eventName,
            eventName === "Weigh" ? input.weightState : "",
            eventName === "Weigh" ? input.weight : "",
            eventName === "Measure" ? input.height : "",
            eventName === "Measure" ? input.width : "",
            eventName === "Inspect" ? safeCondition : "",
            primaryEvent ? safeNotes : "",
            recordedAt,
            input.potSetup,
            safeCurrentLabel,
        ];
        return [
            ...core,
            ...historyHelperFormulas_(rowNumber),
            requestId,
            ...historyDetailRow_(details, eventName),
            ...historyProvenanceRow_(input, requestId, eventName, index),
            ...historyMeasurementRow_(input, eventName, rowNumber),
            ...historyRotationRow_(input, eventName),
            eventName === "Water"
                ? safeSheetText_(details.wateringApplication)
                : "",
            eventName === "Water" ? details.waterAmount : "",
            eventName === "Humidity" ? details.relativeHumidity : "",
            eventName === "Light" ? details.ppfd : "",
            eventName === "Light" ? details.lux : "",
            ...historyCareRow_(details, eventName),
            eventName === "Rotation" ? details.rotationFromFacing || "" : "",
            eventName === "Rotation" ? details.rotationToFacing || "" : "",
        ];
    });
}

/**
 * @param {GardenObservationDetails} details
 * @param {string} eventName
 */
function historyDetailRow_(details, eventName) {
    return [
        eventName === "Water" ? safeSheetText_(details.nutrientsUsed) : "",
        eventName === "Water" ? safeSheetText_(details.nutrientProduct) : "",
        eventName === "Water" ? safeSheetText_(details.nutrientAmount) : "",
        eventName === "Repot" ? safeSheetText_(details.previousPotSize) : "",
        eventName === "Repot" ? safeSheetText_(details.potSize) : "",
        eventName === "Flower" ? details.flowerCount : "",
        eventName === "Flower" ? safeSheetText_(details.flowerDetails) : "",
        eventName === "Photo" ? safeSheetText_(details.photoUrl) : "",
        eventName === "Pest" ? safeSheetText_(details.pestIssue) : "",
        eventName === "Pest" ? safeSheetText_(details.pestTreatment) : "",
    ];
}

/**
 * @param {GardenSheet} history
 * @param {number} targetRow
 * @param {GardenHistoryRow[]} storedRows
 */
function writeStoredObservationRows_(history, targetRow, storedRows) {
    assertHistoryWriteCapacity_(targetRow, storedRows.length);
    const requiredLastRow = targetRow + storedRows.length - 1;
    if (requiredLastRow > history.getMaxRows()) {
        history.insertRowsAfter(
            history.getMaxRows(),
            requiredLastRow - history.getMaxRows()
        );
    }
    const validationStartedAt = Date.now();
    const validationRowsCleared = clearUnexpectedMeasurementValidations_(
        history,
        targetRow,
        storedRows.length
    )
        ? storedRows.length
        : 0;
    const validationCompletedAt = Date.now();
    history
        .getRange(
            targetRow,
            1,
            storedRows.length,
            GARDEN_LOGGER.historyStoredColumns
        )
        .setValues(storedRows);
    history
        .getRange(targetRow, 1, storedRows.length, 1)
        .setNumberFormat("M/d/yyyy h:mm am/pm");
    history
        .getRange(targetRow, 10, storedRows.length, 1)
        .setNumberFormat("M/d/yyyy h:mm:ss am/pm");
    history
        .getRange(
            targetRow,
            GARDEN_LOGGER.historyWaterStartColumn + 1,
            storedRows.length,
            1
        )
        .setNumberFormat("0.##");
    return {
        validationCleanupMs: validationCompletedAt - validationStartedAt,
        validationRowsCleared,
        historyWriteMs: Date.now() - validationCompletedAt,
    };
}

/**
 * @param {GardenSheet} history
 * @param {number} targetRow
 * @param {number} rowCount
 */
function clearUnexpectedMeasurementValidations_(history, targetRow, rowCount) {
    const range = history.getRange(
        targetRow,
        GARDEN_LOGGER.historyMeasurementStartColumn + 1,
        rowCount,
        2
    );
    const validations = range.getDataValidations();
    const unexpected = validations.some((row) => row.some(Boolean));
    if (unexpected) range.clearDataValidations();
    return unexpected;
}

/**
 * @param {GardenStoredObservationInput} input
 * @param {string} requestId
 * @param {number} targetRow
 * @param {Date} recordedAt
 * @param {boolean} duplicate
 */
function observationWriteResult_(
    input,
    requestId,
    targetRow,
    recordedAt,
    duplicate,
    observationDate = input.observationDate,
    potSetup = input.potSetup
) {
    return {
        duplicate,
        requestId,
        eventNames: [...input.eventNames],
        historyRows: input.eventNames.length,
        observationDate,
        potSetup,
        recordedAt,
        targetRow,
    };
}

/**
 * @param {number} rowNumber
 */
function historyHelperFormulas_(rowNumber) {
    return [
        `=IF(B${rowNumber}="","",IFNA(XLOOKUP(B${rowNumber},'Plant tracker'!$A$2:$A$100,'Plant tracker'!$B$2:$B$100)&IF(L${rowNumber}<>""," · "&L${rowNumber},""),B${rowNumber}))`,
        historyAnchorFormula_(rowNumber),
        `=IF(OR(A${rowNumber}="",N${rowNumber}=""),"",A${rowNumber}-N${rowNumber})`,
    ];
}

/** The original raw-history semantics remain the fallback for atypical cells.
 * @param {number} rowNumber @returns {string}
 */
function historyAnchorOriginalFormula_(rowNumber) {
    const lastRow = GARDEN_LOGGER.historyCapacityRows;
    return `=IF(OR(B${rowNumber}="",E${rowNumber}="",K${rowNumber}=""),"",LET(anchor,IFNA(MAX(FILTER($A$2:$A$${lastRow},$B$2:$B$${lastRow}=B${rowNumber},$K$2:$K$${lastRow}=K${rowNumber},$A$2:$A$${lastRow}<=A${rowNumber},REGEXMATCH($C$2:$C$${lastRow},"^(Water|Repot)$"),$AJ$2:$AJ$${lastRow}<>"Removed")),0),IF(anchor=0,"",anchor)))`;
}

/** Binary searches are safe only under the shared canonical-type guard.
 * @param {number} rowNumber @returns {string}
 */
function historyAnchorFormula_(rowNumber) {
    const prefix = `'${GARDEN_LOGGER.historyAnchorsSheet}'!`;
    const last = GARDEN_LOGGER.historyCapacityRows + 1;
    const bounded = (/** @type {string} */ column) =>
        `${prefix}$${column}$3:INDEX(${prefix}$${column}$3:$${column}$${last},MAX(1,${prefix}$D$4))`;
    const dates = `${prefix}$F$3:$F$${last}`;
    const boundedDates = `INDEX(${dates},firstAnchor):INDEX(${dates},lastAnchor)`;
    const lookup = `LET(groupKey,B${rowNumber}&"|"&TEXT(K${rowNumber},"0"),firstAnchor,XLOOKUP(groupKey,${bounded("G")},${bounded("H")},0,0,2),lastAnchor,XLOOKUP(groupKey,${bounded("G")},${bounded("I")},0,0,2),anchor,IF(firstAnchor=0,0,XLOOKUP(A${rowNumber},${boundedDates},${boundedDates},0,-1,2)),IF(anchor=0,"",anchor))`;
    const fast = `IF(OR(B${rowNumber}="",E${rowNumber}="",K${rowNumber}=""),"",IF(${prefix}$D$3=0,"",${lookup}))`;
    return `=IF(${prefix}$D$2,${fast},${historyAnchorOriginalFormula_(rowNumber).slice(1)})`;
}

/** Shared raw anchors, sorted dates, and group directory; no correction-model filtering.
 * @returns {Record<string, string>}
 */
function historyAnchorSheetFormulas_() {
    const source = (/** @type {string} */ column) =>
        `History!$${column}$2:$${column}$${GARDEN_LOGGER.historyCapacityRows}`;
    const empty = ["A", "B", "C", "E", "K", "AJ"]
        .map((column) => `(${source(column)}="")`)
        .join("*");
    const valid = [
        `ISNUMBER(${source("A")})`,
        `ISTEXT(${source("B")})`,
        `(${source("B")}<>"")`,
        `ISTEXT(${source("C")})`,
        `(${source("C")}<>"")`,
        `ISNUMBER(${source("K")})`,
        `(ISNUMBER(${source("E")})+(${source("E")}=""))`,
        `(ISTEXT(${source("AJ")})+(${source("AJ")}=""))`,
    ].join("*");
    const canonical = `REGEXMATCH(${source("B")},"^P[0-9]{2}$")*ISNUMBER(${source("K")})*(${source("K")}>=1)*(${source("K")}<=999999999)*(${source("K")}=INT(${source("K")}))`;
    const bounded = (/** @type {string} */ column) =>
        `$${column}$3:INDEX($${column}$3:$${column}$${GARDEN_LOGGER.historyCapacityRows + 1},MAX(1,$D$3))`;
    const keys = bounded("E");
    return {
        D1: `=IFERROR(SUMPRODUCT(N(((${empty})+(${valid}))>0))=ROWS(${source("A")}),FALSE)`,
        D2: `=IF($D$1,IFERROR(SUMPRODUCT(N(((${empty})+(${canonical}))>0))=ROWS(${source("A")}),FALSE),FALSE)`,
        D3: `=IF($D$2,SUMPRODUCT(N(REGEXMATCH(${source("C")},"^(Water|Repot)$"))*N(${source("AJ")}<>"Removed")),0)`,
        D4: `=IF(AND($D$2,$D$3>0),COUNTUNIQUE(${keys}),0)`,
        A3: `=IF($D$2,IFNA(FILTER({${source("A")},${source("B")},${source("K")}},REGEXMATCH(${source("C")},"^(Water|Repot)$"),${source("AJ")}<>"Removed"),{"","",""}),{"","",""})`,
        E3: `=IF(AND($D$2,$D$3>0),SORT(ARRAYFORMULA({${bounded("B")}&"|"&TEXT(${bounded("C")},"0"),${bounded("A")}}),1,TRUE,2,TRUE),{"",""})`,
        G2: `=IF(AND($D$2,$D$3>0),QUERY({${keys},SEQUENCE($D$3)},"select Col1,min(Col2),max(Col2) where Col1 is not null group by Col1 order by Col1 label Col1 'Key',min(Col2) 'First',max(Col2) 'Last'",0),{"Key","First","Last"})`,
    };
}

/** Installs or repairs only the marked derived helper; never fills History N.
 * @param {GardenSpreadsheet} spreadsheet @returns {void}
 */
function ensureHistoryAnchors_(spreadsheet) {
    const title = GARDEN_LOGGER.historyAnchorsSheet;
    const existing = spreadsheet.getSheetByName(title);
    const sheetId =
        existing?.getSheetId() ?? GARDEN_LOGGER.historyAnchorsSheetId;
    if (
        existing &&
        existing.getRange("A1").getValue() !==
            GARDEN_LOGGER.historyAnchorsMarker
    )
        throw new Error("History anchors has an unexpected ownership marker.");
    const sheets = spreadsheet.getSheets();
    if (!existing && sheets.some((sheet) => sheet.getSheetId() === sheetId))
        throw new Error("History anchors sheet ID is already in use.");
    const rows = GARDEN_LOGGER.historyCapacityRows + 1;
    if (
        existing &&
        (existing.getMaxColumns() !== 9 || existing.getMaxRows() > rows)
    )
        throw new Error("History anchors has unexpected grid dimensions.");
    const allocated = sheets.reduce(
        (sum, sheet) => sum + sheet.getMaxRows() * sheet.getMaxColumns(),
        0
    );
    const added = (rows - (existing?.getMaxRows() ?? 0)) * 9;
    if (allocated + added > 20000000)
        throw new Error(
            "History anchors would exceed the workbook cell limit."
        );
    /** @type {GardenCorrectionSheetsRequest[]} */
    const requests = [];
    const properties = {
        sheetId,
        title,
        hidden: true,
        gridProperties: { rowCount: rows, columnCount: 9 },
    };
    if (existing)
        requests.push({
            updateSheetProperties: {
                properties,
                fields: "hidden,gridProperties.rowCount",
            },
        });
    else
        requests.push(
            { addSheet: { properties } },
            {
                addProtectedRange: {
                    protectedRange: {
                        range: { sheetId },
                        description: "Read-only raw History anchor index",
                        warningOnly: true,
                    },
                },
            }
        );
    requests.push({
        updateCells: {
            range: {
                sheetId,
                startRowIndex: 0,
                endRowIndex: rows,
                startColumnIndex: 0,
                endColumnIndex: 9,
            },
            fields: "userEnteredValue",
        },
    });
    const values = {
        A1: GARDEN_LOGGER.historyAnchorsMarker,
        A2: "Raw timestamp",
        B2: "Raw plant",
        C2: "Raw setup",
        ...historyAnchorSheetFormulas_(),
    };
    Object.entries(values).forEach(([address, value]) => {
        requests.push({
            updateCells: {
                start: {
                    sheetId,
                    rowIndex: Number(address.slice(1)) - 1,
                    columnIndex: address.charCodeAt(0) - 65,
                },
                rows: [
                    {
                        values: [
                            {
                                userEnteredValue: value.startsWith("=")
                                    ? { formulaValue: value }
                                    : { stringValue: value },
                            },
                        ],
                    },
                ],
                fields: "userEnteredValue",
            },
        });
    });
    correctionBatchUpdate_(spreadsheet, requests);
}

/**
 * One spill publishes the contract, count, records and terminal marker together.
 * Preserve canonical row order and all Water/Move records: consumers still apply
 * removed/future/date rules. Source errors must never become a Ready empty feed.
 * @returns {string}
 */
function wateringMapFeedFormula_() {
    const end = GARDEN_LOGGER.historyCapacityRows;
    const source = `{History!A2:C${end},History!AJ2:AJ${end},History!AX2:AX${end},History!Q2:Q${end},History!K2:K${end},History!AA2:AA${end},History!AE2:AE${end}}`;
    const headers =
        '{"Date","Plant ID","Event","Record status","New location","Nutrients used","Pot setup","Observation ID","Corrects observation ID","Feed version","Feed status","Record count"}';
    const ready = '{"","","","","","","","","",2,"Ready",recordCount}';
    const footer = '{"","","","","","","","","",2,"End",recordCount}';
    return `=LET(wanted,ARRAYFORMULA(REGEXMATCH(LOWER(TRIM(History!C2:C${end})),"^(water|move)$")),recordCount,SUM(ARRAYFORMULA(N(wanted))),records,IF(recordCount>0,FILTER(${source},wanted),{"","","","","","","","",""}),invalid,SUM(ARRAYFORMULA(N(ISERROR(records)))),IF(invalid>0,NA(),IF(recordCount>0,{${headers};${ready};records,ARRAYFORMULA(IF(SEQUENCE(MAX(1,recordCount),3)>0,"",""));${footer}},{${headers};${ready};${footer}})))`;
}

/**
 * Maintain only the dedicated derived projection. Never clear canonical data or
 * unknown cells in an occupied helper, and never expand an existing wider grid.
 * @param {GardenSpreadsheet} spreadsheet
 * @returns {void}
 */
function ensureWateringMapFeed_(spreadsheet) {
    const history = requireSheet_(spreadsheet, GARDEN_LOGGER.historySheet);
    const headers = firstDisplayRow_(history.getRange(1, 1, 1, 50));
    const expected = new Map([
        [0, "Date"],
        [1, "Plant ID"],
        [2, "Event"],
        [10, "Pot setup"],
        [16, "Nutrients used"],
        [26, "Observation ID"],
        [30, "Corrects observation ID"],
        [35, "Record status"],
        [49, "New location"],
    ]);
    expected.forEach((header, column) => {
        if (headers[column] !== header)
            throw new Error(
                "Watering map source headers do not match History."
            );
    });
    const title = GARDEN_LOGGER.wateringMapSheet;
    const sheetId = GARDEN_LOGGER.wateringMapSheetId;
    const existing = spreadsheet.getSheetByName(title);
    const formula = wateringMapFeedFormula_();
    const rowCount = GARDEN_LOGGER.historyCapacityRows + 2;
    if (
        existing &&
        (existing.getSheetId() !== sheetId ||
            existing.getRange("A1").getFormula() !== formula)
    )
        throw new Error(
            "Watering map has an unexpected ownership formula or sheet ID."
        );
    if (
        existing &&
        (existing.getMaxColumns() !== 12 || existing.getMaxRows() > rowCount)
    )
        throw new Error("Watering map has unexpected grid dimensions.");
    const sheets = spreadsheet.getSheets();
    if (!existing && sheets.some((sheet) => sheet.getSheetId() === sheetId))
        throw new Error("Watering map sheet ID is already in use.");
    const allocated = sheets.reduce(
        (sum, sheet) => sum + sheet.getMaxRows() * sheet.getMaxColumns(),
        0
    );
    if (allocated + (rowCount - (existing?.getMaxRows() ?? 0)) * 12 > 20000000)
        throw new Error("Watering map would exceed the workbook cell limit.");
    const properties = {
        sheetId,
        title,
        hidden: true,
        gridProperties: { rowCount, columnCount: 12 },
    };
    /** @type {GardenCorrectionSheetsRequest[]} */
    const requests = existing
        ? [
              {
                  updateSheetProperties: {
                      properties,
                      fields: "hidden,gridProperties.rowCount",
                  },
              },
          ]
        : [
              { addSheet: { properties } },
              {
                  addProtectedRange: {
                      protectedRange: {
                          range: { sheetId },
                          description: "Read-only watering map projection",
                          warningOnly: true,
                      },
                  },
              },
          ];
    requests.push(
        {
            updateCells: {
                start: { sheetId, rowIndex: 0, columnIndex: 0 },
                rows: [
                    {
                        values: [
                            { userEnteredValue: { formulaValue: formula } },
                        ],
                    },
                ],
                fields: "userEnteredValue",
            },
        },
        {
            repeatCell: {
                range: {
                    sheetId,
                    startRowIndex: 2,
                    endRowIndex: rowCount,
                    startColumnIndex: 0,
                    endColumnIndex: 1,
                },
                cell: {
                    userEnteredFormat: {
                        numberFormat: {
                            type: "DATE_TIME",
                            pattern: 'yyyy-mm-dd"T"hh:mm:ss.000',
                        },
                    },
                },
                fields: "userEnteredFormat.numberFormat",
            },
        }
    );
    correctionBatchUpdate_(spreadsheet, requests);
}

/**
 * @param {GardenStoredObservationInput} input
 * @param {string} requestId
 * @param {string} eventName
 * @param {number} eventIndex
 */
function historyProvenanceRow_(input, requestId, eventName, eventIndex) {
    const measurementQuality = cleanText_(input.measurementQuality);
    const measurementMethod = cleanText_(input.measurementMethod);
    const correctionReason = safeSheetText_(input.correctionReason);
    const correctedObservationId = safeSheetText_(input.correctedObservationId);
    let quality = "Observed";
    let method = "Observed";
    if (correctionReason) {
        quality = "Corrected";
    } else if (eventName === "Weigh") {
        quality = "Measured";
        method = "Scale";
    } else if (eventName === "Temperature") {
        quality = "Measured";
        method = "Thermometer";
    } else if (eventName === "Leaf VPD") {
        const provenance = leafReadingProvenance_(input.details?.leafVpdSource);
        quality = provenance.quality;
        method = provenance.method;
    } else if (eventName === "Humidity") {
        quality = "Measured";
        method = "Hygrometer";
    } else if (eventName === "Light") {
        const provenance = lightReadingProvenance_(input.details?.ppfd);
        quality = provenance.quality;
        method = provenance.method;
    } else if (eventName === "Measure") {
        quality = measurementQuality || "Estimated";
        method = measurementMethod || "Unspecified";
    }

    return [
        `${requestId}:${eventIndex + 1}:${eventName.toLowerCase().replace(/ /g, "-")}`,
        safeSheetText_(input.entrySource || "Apps Script"),
        quality,
        requestId,
        correctedObservationId,
        correctionReason,
        eventName === "Check" ? safeSheetText_(input.soilMoisture) : "",
        eventName === "Repot" ? safeSheetText_(input.medium) : "",
        method,
        "Active",
    ];
}

/**
 * @param {GardenStoredObservationInput} input
 * @param {string} eventName
 * @param {number} rowNumber
 */
function historyMeasurementRow_(input, eventName, rowNumber) {
    return [
        eventName === "Measure"
            ? cleanText_(input.measurementUnit) || "cm"
            : "",
        `=IF(F${rowNumber}="","",F${rowNumber}/2.54)`,
        `=IF(G${rowNumber}="","",G${rowNumber}/2.54)`,
    ];
}

/**
 * @param {GardenStoredObservationInput} input
 * @param {string} eventName
 */
function historyRotationRow_(input, eventName) {
    if (eventName !== "Rotation") return [""];
    if (input.details?.rotationToFacing)
        return [input.details.rotationDegrees ?? ""];
    return [Number(input.details?.rotationDegrees) || 90];
}

/**
 * @param {string[]} requestedEvents
 * @param {string} _weightState - Retained for legacy callers; states are inferred.
 * @param {GardenOptionalNumber} weight
 * @param {GardenOptionalNumber} height
 * @param {GardenOptionalNumber} width
 * @param {string} condition
 * @param {string} notes
 * @param {string} [soilMoisture]
 */
function buildEventNamesFromList_(
    requestedEvents,
    _weightState,
    weight,
    height,
    width,
    condition,
    notes,
    soilMoisture = ""
) {
    /** @type {string[]} */
    const eventNames = [];
    /** @param {string} eventName */
    const addUnique = (eventName) => {
        if (eventName && !eventNames.includes(eventName))
            eventNames.push(eventName);
    };

    requestedEvents.forEach(addUnique);
    /* Observations with and without a weight are both tested; V8 reports a synthetic alternate branch. */
    if (weight !== "") addUnique("Weigh");
    if (height !== "" || width !== "") addUnique("Measure");
    /* Both outcomes have tests; V8 reports a synthetic alternate branch for this one-sided guard. */
    if (soilMoisture) addUnique("Check");
    if (condition) addUnique("Inspect");
    /* Both outcomes have tests; V8 reports a synthetic alternate branch for this one-sided guard. */
    if (eventNames.length === 0 && notes) addUnique("Note");

    const waterIndex = eventNames.indexOf("Water");
    const weighIndex = eventNames.indexOf("Weigh");
    if (waterIndex >= 0 && weighIndex >= 0 && waterIndex < weighIndex) {
        eventNames.splice(waterIndex, 1);
        eventNames.splice(eventNames.indexOf("Weigh") + 1, 0, "Water");
    }

    /* Both outcomes have tests; V8 reports a synthetic alternate branch for this one-sided guard. */
    if (eventNames.length === 0) {
        throw new Error(
            "Choose an event or enter a measurement, condition, or note."
        );
    }
    return eventNames;
}

/** @param {GardenEventDetailPayload | null | undefined} payload @param {string[]} eventNames @param {GardenPlantData | null} plant */
function eventDetailsFromPayload_(payload, eventNames, plant) {
    /** @type {GardenObservationDetails} */
    const details = {
        nutrientsUsed: "",
        nutrientProduct: "",
        nutrientAmount: "",
        previousPotSize: "",
        potSize: "",
        flowerCount: "",
        flowerDetails: "",
        photoUrl: "",
        pestIssue: "",
        pestTreatment: "",
        rotationDegrees: "",
        wateringApplication: "",
        waterAmount: "",
        relativeHumidity: "",
        ppfd: "",
        lux: "",
    };

    addWaterDetails_(details, payload, eventNames);
    addRepotDetails_(details, payload, eventNames, plant);
    addFlowerDetails_(details, payload, eventNames);
    addPhotoDetails_(details, payload, eventNames);
    addPestDetails_(details, payload, eventNames);
    addRotationDetails_(details, payload, eventNames);
    addCareDetails_(details, payload, eventNames);
    if (eventNames.includes("Humidity")) {
        const raw = payload?.relativeHumidity;
        if (
            (typeof raw !== "number" && typeof raw !== "string") ||
            String(raw).trim() === "" ||
            !Number.isFinite(Number(raw)) ||
            Number(raw) < 0 ||
            Number(raw) > 100
        ) {
            throw new Error(
                "Relative humidity must be a measured number from 0 to 100 percent."
            );
        }
        details.relativeHumidity = Number(raw);
    }
    if (eventNames.includes("Light")) {
        details.ppfd = optionalLightReading_(payload?.ppfd, "PPFD");
        details.lux = optionalLightReading_(payload?.lux, "Illuminance");
        if (details.ppfd === "" && details.lux === "") {
            throw new Error(
                "Enter PPFD, illuminance, or both for the Light event."
            );
        }
    }

    return details;
}

/** @param {unknown} value @param {string} label @returns {GardenOptionalNumber} */
function optionalLightReading_(value, label) {
    if (value === undefined || value === null || value === "") return "";
    if (
        (typeof value !== "number" && typeof value !== "string") ||
        String(value).trim() === "" ||
        !Number.isFinite(Number(value)) ||
        Number(value) < 0
    ) {
        throw new Error(`${label} must be a finite number of zero or greater.`);
    }
    return Number(value);
}

/** @param {GardenOptionalNumber} [ppfd] */
function lightReadingProvenance_(ppfd = "") {
    if (ppfd !== "") return { quality: "Estimated", method: "Light app" };
    return { quality: "Measured", method: "Lux meter" };
}

/** @param {GardenObservationDetails} details @param {GardenEventDetailPayload | null | undefined} payload @param {string[]} eventNames */
function addRotationDetails_(details, payload, eventNames) {
    if (!eventNames.includes("Rotation")) {
        return;
    }
    if (
        payload &&
        (Object.hasOwn(payload, "rotationFromFacing") ||
            Object.hasOwn(payload, "rotationToFacing"))
    ) {
        const from = rotationFacing_(payload.rotationFromFacing);
        const to = rotationFacing_(payload.rotationToFacing, true);
        const degrees = from
            ? ((ROTATION_FACING_OPTIONS.indexOf(to) -
                  ROTATION_FACING_OPTIONS.indexOf(from) +
                  4) %
                  4) *
              90
            : "";
        if (
            payload.rotationDegrees !== undefined &&
            (degrees === ""
                ? cleanText_(payload.rotationDegrees) !== ""
                : cleanText_(payload.rotationDegrees) === "" ||
                  Number(payload.rotationDegrees) !== degrees)
        )
            throw new Error(
                "Rotation degrees must match the recorded from/to facings; leave degrees blank when the previous facing is unknown."
            );
        details.rotationFromFacing = from;
        details.rotationToFacing = to;
        details.rotationDegrees = degrees;
        return;
    }
    const raw = cleanText_(payload?.rotationDegrees) || "90";
    const rotationDegrees = Number(raw);
    if (
        !Number.isFinite(rotationDegrees) ||
        rotationDegrees <= 0 ||
        rotationDegrees > 360
    ) {
        throw new Error(
            "Rotation must be more than 0 and at most 360 degrees."
        );
    }
    details.rotationDegrees = rotationDegrees;
}

/** @param {unknown} value @param {boolean} [required] @returns {string} */
function rotationFacing_(value, required = false) {
    const facing = cleanText_(value).toUpperCase();
    if (
        (!facing && required) ||
        (facing && !ROTATION_FACING_OPTIONS.includes(facing))
    )
        throw new Error(
            "Choose North, East, South or West for the rotation facing."
        );
    return facing;
}

/**
 * The phone freezes each pot's endpoints before saving the bulk round. Never
 * calculate a retry from a newer bootstrap or another pot's facing.
 * @param {unknown} value
 * @param {string[]} plantIds
 * @returns {Map<string, GardenObservationDetails>}
 */
function rotationByPlantDetails_(value, plantIds) {
    if (!value || typeof value !== "object" || Array.isArray(value))
        throw new Error(
            "Keep a separate rotation facing for every selected plant."
        );
    const entries = Object.entries(value);
    if (
        entries.length !== plantIds.length ||
        entries.some(([id]) => !plantIds.includes(id))
    )
        throw new Error(
            "Rotation facings must match the selected plants exactly."
        );
    /** @type {Map<string, GardenObservationDetails>} */
    const rotations = new Map();
    for (const [plantId, entry] of entries) {
        if (
            !entry ||
            typeof entry !== "object" ||
            Array.isArray(entry) ||
            !Object.hasOwn(entry, "rotationToFacing") ||
            Object.keys(entry).some(
                (key) =>
                    ![
                        "rotationFromFacing",
                        "rotationToFacing",
                        "rotationDegrees",
                    ].includes(key)
            )
        )
            throw new Error(
                "Each selected plant needs its own from/to rotation facings."
            );
        /** @type {GardenObservationDetails} */
        const details = {};
        addRotationDetails_(details, entry, ["Rotation"]);
        rotations.set(plantId, details);
    }
    return rotations;
}

/** @param {GardenObservationDetails} details @param {GardenEventDetailPayload | null | undefined} payload @param {string[]} eventNames */
function addWaterDetails_(details, payload, eventNames) {
    if (!eventNames.includes("Water")) {
        return;
    }

    details.wateringApplication = normalizeWateringApplication_(
        payload?.wateringApplication
    );
    details.waterAmount = optionalPositiveNumber_(
        payload?.waterAmount,
        "Water amount"
    );
    const nutrientsUsed = cleanText_(payload?.nutrientsUsed);
    const nutrientProduct = cleanText_(payload?.nutrientProduct);
    const nutrientAmount = cleanText_(payload?.nutrientAmount);
    if (!NUTRIENT_OPTIONS.includes(nutrientsUsed)) {
        throw new Error("For Water, choose whether nutrients were used.");
    }
    if (nutrientsUsed === "Yes" && (!nutrientProduct || !nutrientAmount)) {
        throw new Error(
            "Enter both the nutrient product and amount used with this watering."
        );
    }

    details.nutrientsUsed = nutrientsUsed;
    if (nutrientsUsed === "Yes") {
        details.nutrientProduct = nutrientProduct;
        details.nutrientAmount = nutrientAmount;
    }
}

/** @param {unknown} value */
function normalizeWateringApplication_(value) {
    const application = cleanText_(value) || WATERING_APPLICATION_OPTIONS[0];
    if (!application || !WATERING_APPLICATION_OPTIONS.includes(application)) {
        throw new Error(
            `Watering application must be one of: ${WATERING_APPLICATION_OPTIONS.join(", ")}.`
        );
    }
    return application;
}

/** @param {GardenObservationDetails} details @param {GardenEventDetailPayload | null | undefined} payload @param {string[]} eventNames @param {GardenPlantData | null} plant */
function addRepotDetails_(details, payload, eventNames, plant) {
    if (!eventNames.includes("Repot")) {
        return;
    }

    const potSize = cleanText_(payload?.potSize);
    if (!potSize) {
        throw new Error("Enter the new pot size for the Repot event.");
    }

    details.previousPotSize = cleanText_(plant?.currentPotSize);
    details.potSize = potSize;
}

/** @param {GardenObservationDetails} details @param {GardenEventDetailPayload | null | undefined} payload @param {string[]} eventNames */
function addFlowerDetails_(details, payload, eventNames) {
    if (!eventNames.includes("Flower")) return;

    const flowerCount = optionalPositiveInteger_(
        payload?.flowerCount,
        "Flower count"
    );
    const flowerDetails = cleanText_(payload?.flowerDetails);
    if (flowerCount === "" && !flowerDetails) {
        throw new Error(
            "Enter a flower count, a description, or both for the Flower event."
        );
    }

    details.flowerCount = flowerCount;
    details.flowerDetails = flowerDetails;
}

/** @param {GardenObservationDetails} details @param {GardenEventDetailPayload | null | undefined} payload @param {string[]} eventNames */
function addPhotoDetails_(details, payload, eventNames) {
    if (!eventNames.includes("Photo")) return;

    const photoUrl = cleanText_(payload?.photoUrl);
    if (!isPhotoShareUrl_(photoUrl)) {
        throw new Error(
            "Photo needs an HTTPS Google Photos share link or Gyazo capture link."
        );
    }

    details.photoUrl = photoUrl;
}

/** @param {GardenObservationDetails} details @param {GardenEventDetailPayload | null | undefined} payload @param {string[]} eventNames */
function addPestDetails_(details, payload, eventNames) {
    if (!eventNames.includes("Pest")) return;

    const pestIssue = cleanText_(payload?.pestIssue);
    const pestTreatment = cleanText_(payload?.pestTreatment);
    if (!pestIssue || !pestTreatment) {
        throw new Error(
            "Describe both the pest or issue and the treatment or action taken."
        );
    }

    details.pestIssue = pestIssue;
    details.pestTreatment = pestTreatment;
}

/**
 * @param {unknown} value
 */
function isPhotoShareUrl_(value) {
    const url = cleanText_(value);
    return (
        /^https:\/\/gyazo\.com\/[a-f0-9]{32}$/.test(url) ||
        /^https:\/\/(?:photos\.google\.com|photos\.app\.goo\.gl)\/[^\s\\<>"']+$/i.test(
            url
        )
    );
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {string} plantId
 * @param {boolean} [includePotHistory]
 */
function plantRecordForId_(spreadsheet, plantId, includePotHistory = true) {
    if (!plantId) return null;
    return (
        plantRecordsById_(spreadsheet, includePotHistory).get(plantId) || null
    );
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {boolean} [includePotHistory]
 * @returns {Map<string, GardenPlantData>}
 */
function plantRecordsById_(spreadsheet, includePotHistory = true) {
    const tracker = requireSheet_(spreadsheet, GARDEN_LOGGER.plantTrackerSheet);
    const rowCount = Math.max(0, tracker.getLastRow() - 1);
    if (rowCount === 0) return new Map();
    const currentPotSizeColumn = optionalColumnForHeader_(
        tracker,
        GARDEN_LOGGER.currentPotSizeHeader
    );
    const trackerColumnCount = Math.max(
        GARDEN_LOGGER.currentLabelColumn,
        currentPotSizeColumn
    );
    const trackerRange = tracker.getRange(2, 1, rowCount, trackerColumnCount);
    const rows = trackerRange.getValues();
    const formulas = trackerRange.getFormulas();
    const baselines = requireSheet_(spreadsheet, GARDEN_LOGGER.baselinesSheet);
    const baselineRows = baselinePotSetupData_(baselines).rows;
    const potSetupByPlant = new Map(
        baselineRows.map(([candidateId, potSetup]) => [
            cleanText_(candidateId),
            potSetup || 1,
        ])
    );
    // Save preparation needs the prior pot only for Repot. Other events and
    // bulk care retain their existing reads outside the canonical writer lock.
    const potSizes = includePotHistory
        ? latestPotSizesByPlant_(spreadsheet, potSetupByPlant)
        : new Map();
    /** @type {Map<string, GardenPlantData>} */
    const records = new Map();
    rows.forEach((row, index) => {
        const plantId = cleanText_(row[0]);
        if (!plantId || ARCHIVED_PLANT_IDS.includes(plantId)) return;
        if (records.has(plantId)) {
            throw new Error(
                `Plant ID ${plantId} appears more than once in Plant tracker.`
            );
        }
        records.set(plantId, {
            id: plantId,
            name: cleanText_(row[1]),
            scientificName: cleanText_(row[2]),
            label: cleanText_(row[GARDEN_LOGGER.currentLabelColumn - 1]),
            currentPotSize:
                potSizes.get(plantId) ||
                cleanText_(row[currentPotSizeColumn - 1]) ||
                (Number(potSetupByPlant.get(plantId) || 1) === 1
                    ? INITIAL_POT_SIZE_BY_PLANT[plantId]
                    : "") ||
                "Not logged",
            fieldGuideUrl: fieldGuideUrlForRow_(formulas[index]),
            potSetup: positiveInteger_(
                potSetupByPlant.get(plantId) || 1,
                "Pot setup"
            ),
        });
    });
    return records;
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {Map<string, GardenCell>} [potSetupByPlant]
 */
function latestPotSizesByPlant_(spreadsheet, potSetupByPlant = new Map()) {
    return latestPotSizesFromRows_(
        readHistorySnapshot_(spreadsheet),
        potSetupByPlant
    );
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @returns {GardenHistoryRow[]}
 */
function readHistorySnapshot_(spreadsheet) {
    const history = requireSheet_(spreadsheet, GARDEN_LOGGER.historySheet);
    const rowCount = Math.max(0, history.getLastRow() - 1);
    if (!rowCount) return [];

    const columnCount = Math.min(
        GARDEN_LOGGER.historyStoredColumns,
        history.getMaxColumns()
    );
    const rows = history.getRange(2, 1, rowCount, columnCount).getValues();
    let lastDataIndex = rows.length - 1;
    while (
        lastDataIndex >= 0 &&
        !cleanText_(rows[lastDataIndex]?.[0]) &&
        !cleanText_(rows[lastDataIndex]?.[1]) &&
        !cleanText_(rows[lastDataIndex]?.[GARDEN_LOGGER.requestIdColumn - 1])
    ) {
        lastDataIndex -= 1;
    }
    return rows.slice(0, lastDataIndex + 1);
}

/**
 * @param {GardenHistoryRow[]} historyRows
 * @param {Map<string, GardenCell>} [potSetupByPlant]
 */
function latestPotSizesFromRows_(historyRows, potSetupByPlant = new Map()) {
    const corrections = historyCorrectionContext_(historyRows);
    const setups = new Map([
        ...currentPotSetupsFromRows_(historyRows),
        ...potSetupByPlant,
    ]);
    /** @type {Map<string, string>} */
    const result = new Map();
    historyRows
        .map((row, index) => ({ row, index }))
        .filter(
            ({ row }) =>
                cleanText_(row[2]) === "Repot" &&
                activeHistoryRow_(row) &&
                positiveIntegerOrDefault_(row[10], 1) ===
                    Number(setups.get(cleanText_(row[1])) || 1)
        )
        .sort((left, right) => {
            const leftDate = dateSortValue_(left.row[0]);
            const rightDate = dateSortValue_(right.row[0]);
            return (
                leftDate - rightDate ||
                (corrections.order[left.index] ?? left.index) -
                    (corrections.order[right.index] ?? right.index)
            );
        })
        .forEach(({ row }) => {
            const plantId = cleanText_(row[1]);
            const potSize = cleanText_(
                row[GARDEN_LOGGER.historyDetailStartColumn + 3]
            );
            if (plantId && potSize) result.set(plantId, potSize);
        });
    return result;
}

/**
 * @param {GardenHistoryRow[]} historyRows
 * @returns {Map<string, GardenPreviousDry>}
 */
function dryOrLowestWeightsFromRows_(historyRows) {
    const inferredStates = inferredWeightStatesByRow_(historyRows);
    /** @type {Map<string, GardenPreviousDry>} */
    const result = new Map();
    currentSetupWeightRecordsByPlant_(historyRows).forEach(
        (records, plantId) => {
            const selected = records
                .filter(
                    (record) => inferredStates.get(record.rowIndex) === "Dry"
                )
                .sort(compareHistoryRecords_)
                .at(-1);
            if (!selected) return;
            result.set(plantId, {
                weight: selected.weight,
                observedAt: selected.observedAt,
                basis: "Completed cycle",
            });
        }
    );
    return result;
}

/**
 * A measured weight must be a numeric Sheets cell. Numeric-looking text,
 * booleans, estimates, and non-Weigh companion rows are not scale readings.
 * Legacy blank quality/method remains eligible, as in the dry-down model.
 */
/**
 * @param {GardenHistoryRow} row
 * @returns {row is GardenHistoryRow & {4: number}}
 */
function measuredHistoryWeight_(row) {
    return (
        cleanText_(row[2]) === "Weigh" &&
        typeof row[4] === "number" &&
        Number.isFinite(row[4]) &&
        row[4] > 0 &&
        !/estimat/i.test(cleanText_(row[28]) + " " + cleanText_(row[34]))
    );
}

/**
 * All-history activity totals and descriptive current-cycle loss, independent
 * of forecast training. Elapsed days use actual timestamps (including DST).
 */
/**
 * @param {GardenHistoryRow[]} historyRows
 * @param {string} plantId
 * @param {number} potSetup
 * @param {Map<GardenHistoryRow, number | undefined>} [orderByRow]
 */
function plantActivitySummary_(
    historyRows,
    plantId,
    potSetup,
    orderByRow = historyOrderByRow_(historyRows)
) {
    const rows = historyRows.filter(
        (row) => activeHistoryRow_(row) && cleanText_(row[1]) === plantId
    );
    /** @type {{totalWaterings: number, totalMeasurements: number, totalWeights: number,
     * averageWaterIntervalDays: number | "", waterIntervalCount: number,
     * averageDryDownGramsPerDay: number | "", dryDownDays: number | "",
     * dryDownReadingCount: number, recentDryDownGramsPerDay: number | "",
     * recentDryDownDays: number | ""}} */
    const summary = {
        totalWaterings: rows.filter((row) => cleanText_(row[2]) === "Water")
            .length,
        totalMeasurements: rows.filter(
            (row) => cleanText_(row[2]) === "Measure"
        ).length,
        totalWeights: rows.filter(measuredHistoryWeight_).length,
        averageWaterIntervalDays: "",
        waterIntervalCount: 0,
        averageDryDownGramsPerDay: "",
        dryDownDays: "",
        dryDownReadingCount: 0,
        recentDryDownGramsPerDay: "",
        recentDryDownDays: "",
    };
    const records = rows.map((row, index) => {
        const timestamp =
            row[0] instanceof Date || typeof row[0] === "string"
                ? dateSortValue_(row[0])
                : 0;
        return {
            index: orderByRow.get(row) ?? index,
            date: timestamp > 0 ? timestamp / 86400000 + 25569 : 0,
            setup: positiveIntegerOrDefault_(row[10], 1),
            event: cleanText_(row[2]),
            weight: measuredHistoryWeight_(row) ? row[4] : 0,
            save: cleanText_(row[29] || row[15]),
            application: cleanText_(row[40]),
            estimated: !measuredHistoryWeight_(row),
        };
    });
    const dates = records
        .filter((r) => r.event === "Water" && r.date > 0)
        .map((r) => r.date)
        .sort((a, b) => a - b);
    summary.waterIntervalCount = Math.max(0, dates.length - 1);
    const elapsedDays = (dates.at(-1) ?? 0) - (dates[0] ?? 0);
    if (summary.waterIntervalCount) {
        summary.averageWaterIntervalDays =
            elapsedDays / summary.waterIntervalCount;
    }
    const setup = Math.max(potSetup, ...records.map((r) => r.setup));
    const currentRecords = records.filter((r) => r.setup === setup);
    // An undated boundary cannot be safely placed before or after these weights.
    if (
        currentRecords.some(
            (r) => ["Water", "Repot"].includes(r.event) && !r.date
        )
    )
        return summary;
    const current = dryDownCycles_(currentRecords).at(-1);
    if (
        !current ||
        !fullWateringForForecast_(current.water) ||
        currentRecords.some(
            (r) =>
                r.event === "Repot" &&
                r.date >= current.water.date &&
                !dryDownRecordsShareSave_(r, current.water)
        )
    )
        return summary;
    // Descriptive loss needs an observed span, not the forecast's prompt Wet
    // anchor. Same-save identity includes a Weigh row ordered before Water.
    const water = current.water;
    const points = currentRecords
        .filter(
            (r) =>
                r.event === "Weigh" &&
                !r.estimated &&
                (r.date > water.date ||
                    (r.date === water.date &&
                        (r.index > water.index ||
                            dryDownRecordsShareSave_(r, water))))
        )
        .sort((a, b) => a.date - b.date || a.index - b.index);
    return { ...summary, ...observedDryDownSummary_(points) };
}

/**
 * Keep one global correction order while grouping activity work by plant.
 * Recomputing the complete lineage for every picker item scales with both the
 * ledger and the roster, even though each activity summary consumes one plant.
 * @param {GardenHistoryRow[]} historyRows
 * @param {Map<string, GardenCell>} potSetupByPlant
 * @param {string[]} plantIds
 */
function plantActivitySummariesFromRows_(
    historyRows,
    potSetupByPlant,
    plantIds
) {
    const orderByRow = historyOrderByRow_(historyRows);
    /** @type {Map<string, GardenHistoryRow[]>} */
    const rowsByPlant = new Map();
    historyRows.forEach((row) => {
        const plantId = cleanText_(row[1]);
        const rows = rowsByPlant.get(plantId) || [];
        rows.push(row);
        rowsByPlant.set(plantId, rows);
    });
    return new Map(
        plantIds.map((plantId) => [
            plantId,
            plantActivitySummary_(
                rowsByPlant.get(plantId) || [],
                plantId,
                positiveInteger_(
                    potSetupByPlant.get(plantId) || 1,
                    "Pot setup"
                ),
                orderByRow
            ),
        ])
    );
}

/** @param {GardenHistoryRow[]} historyRows */
function historyOrderByRow_(historyRows) {
    const correctionOrder = historyCorrectionContext_(historyRows).order;
    return new Map(
        historyRows.map((row, index) => [row, correctionOrder[index]])
    );
}

/**
 * Endpoint loss / actual elapsed days, never a fixed future drying rate.
 * Require a day of observation, collapse equal timestamps to the last reading,
 * and withhold rates after a gain exceeding 2 g above any prior cycle low.
 * The small noise allowance does not change forecast/model tolerance rules.
 * @param {DryDownRecord[]} points
 */
function observedDryDownSummary_(points) {
    const unique = [
        ...new Map(points.map((point) => [point.date, point])).values(),
    ];
    const first = unique[0];
    const last = unique.at(-1);
    const previous = unique.at(-2);
    /** @type {{averageDryDownGramsPerDay: number | "", dryDownDays: number | "",
     * dryDownReadingCount: number, recentDryDownGramsPerDay: number | "", recentDryDownDays: number | ""}} */
    const summary = {
        averageDryDownGramsPerDay: "",
        dryDownDays: "",
        dryDownReadingCount: unique.length,
        recentDryDownGramsPerDay: "",
        recentDryDownDays: "",
    };
    if (!first || !last || !previous || last.date - first.date < 1)
        return summary;
    summary.dryDownDays = last.date - first.date;
    let lowest = first.weight;
    const gain = points.some((point) => {
        lowest = Math.min(lowest, point.weight);
        return point.weight - lowest > 2;
    });
    if (gain || first.weight <= last.weight) return summary;
    summary.averageDryDownGramsPerDay =
        (first.weight - last.weight) / summary.dryDownDays;
    const recentDays = last.date - previous.date;
    if (recentDays >= 1 && previous.weight >= last.weight) {
        summary.recentDryDownDays = recentDays;
        summary.recentDryDownGramsPerDay =
            (previous.weight - last.weight) / recentDays;
    }
    return summary;
}

/**
 * @param {GardenHistoryRow[]} historyRows
 * @returns {Map<string, number>}
 */
function currentPotSetupsFromRows_(historyRows) {
    /** @type {Map<string, number>} */
    const currentSetupByPlant = new Map();
    historyRows.forEach((row) => {
        if (!activeHistoryRow_(row)) return;
        const plantId = cleanText_(row[1]);
        if (!plantId) return;
        const potSetup = positiveIntegerOrDefault_(row[10], 1);
        currentSetupByPlant.set(
            plantId,
            Math.max(currentSetupByPlant.get(plantId) || 1, potSetup)
        );
    });
    return currentSetupByPlant;
}

/**
 * @param {GardenHistoryRow[]} historyRows
 * @returns {Map<string, GardenWeightRecord[]>}
 */
function currentSetupWeightRecordsByPlant_(historyRows) {
    const currentSetupByPlant = currentPotSetupsFromRows_(historyRows);
    const correctionOrder = historyCorrectionContext_(historyRows).order;

    /** @type {Map<string, GardenWeightRecord[]>} */
    const recordsByPlant = new Map();
    historyRows.forEach((row, rowIndex) => {
        if (!activeHistoryRow_(row) || cleanText_(row[2]) !== "Weigh") return;
        const plantId = cleanText_(row[1]);
        const potSetup = positiveIntegerOrDefault_(row[10], 1);
        const weight = Number(row[GARDEN_LOGGER.historyWeightColumn - 1]);
        if (
            !plantId ||
            potSetup !== currentSetupByPlant.get(plantId) ||
            !Number.isFinite(weight) ||
            weight <= 0
        ) {
            return;
        }
        const timestamp = dateSortValue_(row[0]);
        const records = recordsByPlant.get(plantId) || [];
        records.push({
            plantId,
            potSetup,
            weight,
            observedAt: row[0],
            timestamp,
            rowIndex,
            orderIndex: correctionOrder[rowIndex],
            saveGroup: cleanText_(row[29]),
        });
        recordsByPlant.set(plantId, records);
    });
    return recordsByPlant;
}

/**
 * @param {GardenHistoryRow[]} historyRows
 * @returns {Map<string, GardenWaterRecord[]>}
 */
function currentSetupWaterRecordsByPlant_(historyRows) {
    const currentSetupByPlant = currentPotSetupsFromRows_(historyRows);
    const correctionOrder = historyCorrectionContext_(historyRows).order;
    /** @type {Map<string, GardenWaterRecord[]>} */
    const recordsByPlant = new Map();
    historyRows.forEach((row, rowIndex) => {
        if (!activeHistoryRow_(row) || cleanText_(row[2]) !== "Water") return;
        const plantId = cleanText_(row[1]);
        const potSetup = positiveIntegerOrDefault_(row[10], 1);
        if (!plantId || potSetup !== currentSetupByPlant.get(plantId)) return;
        const records = recordsByPlant.get(plantId) || [];
        records.push({
            plantId,
            potSetup,
            observedAt: row[0],
            timestamp: dateSortValue_(row[0]),
            rowIndex,
            orderIndex: correctionOrder[rowIndex],
            saveGroup: cleanText_(row[29]),
        });
        recordsByPlant.set(plantId, records);
    });
    return recordsByPlant;
}

/**
 * @param {GardenHistoryRow[]} historyRows
 * @returns {Map<number, string>}
 */
function inferredWeightStatesByRow_(historyRows) {
    /** @type {Map<number, string>} */
    const inferred = new Map();
    const waterRecordsByPlant = currentSetupWaterRecordsByPlant_(historyRows);
    currentSetupWeightRecordsByPlant_(historyRows).forEach(
        (unsortedRecords, plantId) => {
            const records = [...unsortedRecords].sort(compareHistoryRecords_);
            const waterRecords = [
                ...(waterRecordsByPlant.get(plantId) || []),
            ].sort(compareHistoryRecords_);
            records.forEach((record) => {
                inferred.set(record.rowIndex, "Routine");
            });

            waterRecords.forEach((waterRecord, waterIndex) => {
                const nextWaterRecord = waterRecords[waterIndex + 1];
                const sameSaveRecord = records.findLast((record) =>
                    historyRecordsShareSave_(record, waterRecord)
                );
                const firstPromptRecord = sameSaveRecord
                    ? null
                    : records.find((record) => {
                          const elapsed =
                              record.timestamp - waterRecord.timestamp;
                          return (
                              compareHistoryRecords_(record, waterRecord) > 0 &&
                              (!nextWaterRecord ||
                                  compareHistoryRecords_(
                                      record,
                                      nextWaterRecord
                                  ) < 0) &&
                              elapsed >= 0 &&
                              elapsed <= WET_WEIGHT_WINDOW_MS
                          );
                      });
                const wetRecord = sameSaveRecord || firstPromptRecord;
                if (wetRecord) {
                    inferred.set(wetRecord.rowIndex, "Wet");
                }
            });

            /** @type {GardenWaterRecord | null} */
            let previousWaterRecord = null;
            waterRecords.forEach((waterRecord) => {
                const selected = records.findLast(
                    (record) =>
                        (!previousWaterRecord ||
                            compareHistoryRecords_(
                                record,
                                previousWaterRecord
                            ) > 0) &&
                        compareHistoryRecords_(record, waterRecord) < 0 &&
                        inferred.get(record.rowIndex) !== "Wet" &&
                        !historyRecordsShareSave_(record, waterRecord)
                );
                if (selected) {
                    inferred.set(selected.rowIndex, "Dry");
                }
                previousWaterRecord = waterRecord;
            });
        }
    );
    return inferred;
}

/**
 * @param {GardenHistoryOrder} left
 * @param {GardenHistoryOrder} right
 */
function compareHistoryRecords_(left, right) {
    return (
        left.timestamp - right.timestamp ||
        (left.orderIndex ?? left.rowIndex) -
            (right.orderIndex ?? right.rowIndex) ||
        left.rowIndex - right.rowIndex
    );
}

/**
 * Corrections keep the original observation's equal-time order. An active
 * replacement also explains its removed ancestors, which are audit evidence
 * rather than missing chart measurements. Invalid lineage keeps physical order.
 */
/**
 * @param {GardenHistoryRow[]} historyRows
 */
function historyCorrectionContext_(historyRows) {
    return correctionRecordContext_(
        historyRows.map((row, index) => ({
            index,
            id: cleanText_(row[26]),
            corrects: cleanText_(row[30]),
            plant: cleanText_(row[1]),
            event: cleanText_(row[2]),
            setup: positiveIntegerOrDefault_(row[10], 1),
            active: activeHistoryRow_(row),
        }))
    );
}

/**
 * @param {GardenCorrectionLineage[]} records
 */
function correctionRecordContext_(records) {
    /** @type {Map<string, GardenCorrectionLineage | null>} */
    const byId = new Map();
    records.forEach((record) => {
        if (record.id) byId.set(record.id, byId.has(record.id) ? null : record);
    });
    // Null means an invalid lineage, not a root: every affected caller must
    // retain its own index. Memoize objects so duplicate IDs stay ambiguous.
    /** @type {Map<GardenCorrectionLineage, number | null>} */
    const roots = new Map();
    const order = records.map((record) => {
        /** @type {GardenCorrectionLineage[]} */
        const path = [];
        const visited = new Set();
        let original = record;
        /** @type {number | null} */
        let root = null;
        while (true) {
            if (roots.has(original)) {
                root = roots.get(original) ?? null;
                break;
            }
            if (visited.has(original)) break;
            visited.add(original);
            path.push(original);
            if (!original.corrects) {
                root = original.index;
                break;
            }
            const previous = byId.get(original.corrects);
            if (
                !previous ||
                previous.active ||
                previous.plant !== record.plant ||
                previous.event !== record.event ||
                previous.setup !== record.setup
            )
                break;
            original = previous;
        }
        path.forEach((ancestor) => roots.set(ancestor, root));
        return root ?? record.index;
    });
    /** @type {Set<number>} */
    const superseded = new Set();
    const expanded = new Set();
    records.forEach((record) => {
        if (!record.active || roots.get(record) === null) return;
        let original = record;
        while (original.corrects) {
            const previous = byId.get(original.corrects);
            if (!previous) break;
            superseded.add(previous.index);
            // This valid ancestor's remaining chain was already marked by
            // another active correction. Shared tails need only one walk.
            if (expanded.has(previous)) break;
            expanded.add(previous);
            original = previous;
        }
    });
    return { order, superseded };
}

/**
 * @param {GardenHistorySaveIdentity} left
 * @param {GardenHistorySaveIdentity} right
 */
function historyRecordsShareSave_(left, right) {
    if (left.saveGroup && right.saveGroup) {
        return left.saveGroup === right.saveGroup;
    }
    if (left.timestamp && left.timestamp === right.timestamp) return true;
    const leftObservedAt = cleanText_(left.observedAt);
    return (
        Boolean(leftObservedAt) &&
        leftObservedAt === cleanText_(right.observedAt)
    );
}

/**
 * @param {GardenHistoryRow} row
 */
function activeHistoryRow_(row) {
    return (
        cleanText_(
            row[
                GARDEN_LOGGER.historyProvenanceStartColumn +
                    GARDEN_LOGGER.historyProvenanceColumns -
                    2
            ]
        ) !== "Removed"
    );
}

/**
 * @param {unknown} value
 * @param {number} fallback
 */
function positiveIntegerOrDefault_(value, fallback) {
    const number = Number(value);
    return Number.isInteger(number) && number > 0 ? number : fallback;
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {string} plantId
 * @param {number} potSetup
 */
function updateBaselinePotSetup_(spreadsheet, plantId, potSetup) {
    const baselines = requireSheet_(spreadsheet, GARDEN_LOGGER.baselinesSheet);
    const baselineData = baselinePotSetupData_(baselines);
    const index = baselineData.rows.findIndex(
        ([candidateId]) => cleanText_(candidateId) === plantId
    );
    if (index < 0) {
        throw new Error(`Plant ID ${plantId} is missing from Baselines.`);
    }
    baselines
        .getRange(index + 2, baselineData.potSetupColumn)
        .setValue(potSetup);
}

/**
 * @param {GardenSheet} baselines
 */
function baselinePotSetupData_(baselines) {
    const rowCount = Math.max(0, baselines.getLastRow() - 1);
    if (!rowCount) return { potSetupColumn: 0, rows: [] };

    const headers = firstDisplayRow_(
        baselines.getRange(1, 1, 1, baselines.getLastColumn())
    ).map(cleanText_);
    const plantIdColumn = requiredColumnForHeader_(
        baselines,
        "Plant ID",
        headers
    );
    const potSetupColumn = requiredColumnForHeader_(
        baselines,
        "Pot setup",
        headers
    );
    const width = Math.max(plantIdColumn, potSetupColumn);
    const sourceRows = baselines.getRange(2, 1, rowCount, width).getValues();
    const rows = sourceRows.map((row) => [
        row[plantIdColumn - 1],
        row[potSetupColumn - 1],
    ]);
    assertUniqueIdsInRows_(rows, GARDEN_LOGGER.baselinesSheet);
    return { potSetupColumn, rows };
}

/** @param {GardenRange} range @returns {string[]} */
function firstDisplayRow_(range) {
    const row = range.getDisplayValues()[0];
    if (!row)
        throw new Error(
            "The spreadsheet returned no values for the requested row."
        );
    return row;
}

/** @param {GardenSheet} sheet @param {string} expectedHeader @param {string[]} [readHeaders] */
function optionalColumnForHeader_(sheet, expectedHeader, readHeaders) {
    const columnCount = readHeaders
        ? readHeaders.length
        : sheet.getLastColumn();
    if (!columnCount) return 0;
    const headers =
        readHeaders ||
        firstDisplayRow_(sheet.getRange(1, 1, 1, columnCount)).map(cleanText_);
    const matches = headers.flatMap((header, index) =>
        header === expectedHeader ? [index + 1] : []
    );
    if (matches.length > 1) {
        throw new Error(
            `${sheet.getName()} has more than one "${expectedHeader}" header.`
        );
    }
    return matches[0] || 0;
}

/**
 * @param {GardenSheet} sheet
 * @param {string} expectedHeader
 * @param {string[]} [readHeaders]
 */
function requiredColumnForHeader_(sheet, expectedHeader, readHeaders) {
    const column = optionalColumnForHeader_(sheet, expectedHeader, readHeaders);
    if (!column) {
        throw new Error(
            `${sheet.getName()} is missing the "${expectedHeader}" header.`
        );
    }
    return column;
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {number} limit
 * @param {Map<string, string>} plantNames
 * @param {string} timeZone
 */
function getRecentObservations_(
    spreadsheet,
    timeZone,
    limit,
    plantNames = plantNamesById_(spreadsheet),
    filters = {}
) {
    return recentObservationsFromRows_(
        readHistorySnapshot_(spreadsheet),
        timeZone,
        limit,
        plantNames,
        filters
    );
}

/** Only dated observations can support a current read model. */
/**
 * @param {unknown} value
 */
function webHistoryTimestamp_(value) {
    if (
        !(value instanceof Date) &&
        (typeof value !== "string" ||
            !value.trim() ||
            Number.isFinite(Number(value)))
    )
        return 0;
    const timestamp = dateSortValue_(value);
    return Math.max(timestamp, 0);
}

/**
 * Watering age and nutrient use describe the same latest Water across setups.
 * Count consecutive Water records with that explicit nutrient choice; unknown
 * choices end the run, while unrelated events and setup changes do not.
 * Calendar midnight is independent of the 4 a.m. weighing day; corrections
 * retain their original equal-time position in the observation ledger.
 * @param {GardenHistoryRow[]} historyRows
 * @param {Date} now
 * @param {string} timeZone
 * @returns {Map<string, GardenWebWateringReadModel>}
 */
function webWateringReadModelsFromRows_(historyRows, now, timeZone) {
    /** @type {Map<string, (GardenHistoryOrder & { nutrientsUsed: "" | "No" | "Yes" })[]>} */
    const recordsByPlant = new Map();
    const nowMs = now.getTime();
    const correctionOrder = historyCorrectionContext_(historyRows).order;
    historyRows.forEach((row, rowIndex) => {
        if (
            cleanText_(row[2]).toLowerCase() !== "water" ||
            cleanText_(row[35]).toLowerCase() === "removed"
        )
            return;
        const plantId = cleanText_(row[1]);
        const timestamp = webHistoryTimestamp_(row[0]);
        if (!plantId || !timestamp || timestamp > nowMs) return;
        const nutrients = cleanText_(row[16]).toLowerCase();
        /** @type {GardenHistoryOrder & { nutrientsUsed: "" | "No" | "Yes" }} */
        const record = {
            timestamp,
            rowIndex,
            orderIndex: correctionOrder[rowIndex],
            nutrientsUsed:
                nutrients === "yes" ? "Yes" : nutrients === "no" ? "No" : "",
        };
        const records = recordsByPlant.get(plantId) || [];
        records.push(record);
        recordsByPlant.set(plantId, records);
    });
    /** @type {Map<string, GardenWebWateringReadModel>} */
    const reads = new Map();
    for (const [plantId, records] of recordsByPlant) {
        records.sort((left, right) => compareHistoryRecords_(right, left));
        const record = records[0];
        if (!record) continue;
        let nutrientStreakCount = 0;
        if (record.nutrientsUsed) {
            for (const previous of records) {
                if (previous.nutrientsUsed !== record.nutrientsUsed) break;
                nutrientStreakCount += 1;
            }
        }
        reads.set(plantId, {
            dayKey: Utilities.formatDate(
                new Date(record.timestamp),
                timeZone,
                "yyyy-MM-dd"
            ),
            nutrientsUsed: record.nutrientsUsed,
            nutrientStreakCount,
        });
    }
    return reads;
}

/**
 * Absolute facing is evidence from the current setup's latest eligible Rotation.
 * A subsequent legacy degree-only turn invalidates an older cardinal anchor;
 * a missing direction is never a North default or an accumulated assumption.
 * Keep the latest actual turn separately so a confirmation or new baseline
 * can update the facing without resetting the time since the pot was turned.
 * @param {GardenHistoryRow[]} historyRows
 * @param {Map<string, GardenCell>} baselineSetups
 * @param {Date} now
 * @returns {Map<string, GardenWebRotationReadModel>}
 */
function webRotationReadModelsFromRows_(historyRows, baselineSetups, now) {
    /** @type {Map<string, GardenWebRotationReadModel>} */
    const reads = new Map(
        [...baselineSetups].map(([id, setup]) => [
            id,
            {
                facing: "",
                observedAt: "",
                observationId: "",
                potSetup: positiveIntegerOrDefault_(setup, 1),
            },
        ])
    );
    /** @type {Map<string, GardenHistoryOrder>} */
    const latest = new Map();
    /** @type {Map<string, {order: GardenHistoryOrder, turn: GardenWebRotationTurn}>} */
    const turns = new Map();
    const corrections = historyCorrectionContext_(historyRows);
    historyRows.forEach((row, rowIndex) => {
        const id = cleanText_(row[1]);
        const read = reads.get(id);
        const timestamp = webHistoryTimestamp_(row[0]);
        if (
            !read ||
            cleanText_(row[2]).toLowerCase() !== "rotation" ||
            cleanText_(row[35]).toLowerCase() === "removed" ||
            corrections.superseded.has(rowIndex) ||
            !timestamp ||
            timestamp > now.getTime() ||
            positiveIntegerOrDefault_(row[10], 1) !== read.potSetup
        )
            return;
        const order = {
            timestamp,
            rowIndex,
            orderIndex: corrections.order[rowIndex],
        };
        const from = cleanText_(row[67]).toUpperCase();
        const to = cleanText_(row[68]).toUpperCase();
        const facing = ROTATION_FACING_OPTIONS.includes(to) ? to : "";
        const fromFacing = ROTATION_FACING_OPTIONS.includes(from) ? from : "";
        const degrees = row[39];
        const validDegrees =
            typeof degrees === "number" && degrees >= 0 && degrees <= 360;
        const observedAt = new Date(timestamp).toISOString();
        const previous = latest.get(id);
        if (!previous || compareHistoryRecords_(order, previous) > 0) {
            latest.set(id, order);
            reads.set(id, {
                facing,
                ...(fromFacing ? { fromFacing } : {}),
                ...(validDegrees ? { degrees } : {}),
                observedAt,
                observationId: cleanText_(row[26]),
                potSetup: read.potSetup,
            });
        }
        const priorTurn = turns.get(id);
        if (
            validDegrees &&
            degrees > 0 &&
            ((!from && !to) ||
                (fromFacing && facing && fromFacing !== facing)) &&
            (!priorTurn || compareHistoryRecords_(order, priorTurn.order) > 0)
        )
            turns.set(id, {
                order,
                turn: { fromFacing, facing, degrees, observedAt },
            });
    });
    for (const [id, { order, turn }] of turns) {
        const read = reads.get(id);
        if (read && order !== latest.get(id)) read.lastTurn = turn;
    }
    return reads;
}

/**
 * Dated action hints reuse the full bootstrap snapshot; they never populate new
 * observations or combine separate sensor records into a paired measurement.
 * Height and width keep independent dates and provenance within the current setup.
 * @param {GardenHistoryRow[]} historyRows
 * @param {Map<string, GardenCell>} baselineSetups
 * @param {Date} now
 * @returns {Map<string, Record<string, GardenWebActionContext>>}
 */
function webActionContextsFromRows_(historyRows, baselineSetups, now) {
    const events = new Set([
        "Water",
        "Measure",
        "Check",
        "Inspect",
        "Move",
        "Repot",
        "Leaf VPD",
        "Mist",
        "Prune",
        "Clean",
        "Pest",
        "Flower",
        "Propagate",
        "Photo",
        "Environment",
    ]);
    const corrections = historyCorrectionContext_(historyRows);
    /** @type {Map<string, Record<string, GardenWebActionContext>>} */
    const contexts = new Map();
    const records = historyRows
        .map((row, rowIndex) => ({
            row,
            rowIndex,
            orderIndex: corrections.order[rowIndex],
            timestamp: webHistoryTimestamp_(row[0]),
        }))
        .filter(
            ({ row, rowIndex, timestamp }) =>
                baselineSetups.has(cleanText_(row[1])) &&
                events.has(cleanText_(row[2])) &&
                cleanText_(row[35]).toLowerCase() !== "removed" &&
                !corrections.superseded.has(rowIndex) &&
                timestamp > 0 &&
                timestamp <= now.getTime()
        )
        .sort(compareHistoryRecords_);
    for (const { row, timestamp } of records) {
        const id = cleanText_(row[1]);
        const event = cleanText_(row[2]);
        const setup = positiveIntegerOrDefault_(row[10], 1);
        if (
            (event === "Measure" || event === "Repot") &&
            setup !== positiveIntegerOrDefault_(baselineSetups.get(id), 1)
        )
            continue;
        if (
            (event === "Check" && !cleanText_(row[32])) ||
            (event === "Inspect" && !cleanText_(row[7])) ||
            (event === "Move" && !cleanText_(row[49]))
        )
            continue;
        const byEvent = contexts.get(id) || {};
        /** @type {GardenWebActionContext} */
        const context = {
            observedAt: new Date(timestamp).toISOString(),
            observationId: cleanText_(row[26]),
            potSetup: setup,
            quality: cleanText_(row[28]),
            method: cleanText_(row[34]),
            details: webHistoryDetails_(row),
        };
        if (event === "Measure") {
            webActionMeasurementContext_(row, context, byEvent["Measure"]);
        }
        byEvent[event] = context;
        contexts.set(id, byEvent);
    }
    return contexts;
}

/**
 * @param {GardenHistoryRow} row
 * @param {GardenWebActionContext} context
 * @param {GardenWebActionContext | undefined} previous
 * @returns {void}
 */
function webActionMeasurementContext_(row, context, previous) {
    if (previous?.height) context.height = previous.height;
    if (previous?.width) context.width = previous.width;
    /** @type {readonly ["height" | "width", number][]} */
    const dimensions = [
        ["height", 5],
        ["width", 6],
    ];
    for (const [dimension, column] of dimensions) {
        const value = row[column];
        if (typeof value === "number" && Number.isFinite(value) && value > 0)
            context[dimension] = {
                valueCm: value,
                observedAt: context.observedAt,
                quality: context.quality,
                method: context.method,
                entryUnit: cleanText_(row[36]) || "cm",
            };
    }
}

/**
 * Latest independent environment measurements from the same bootstrap snapshot.
 * Keep each metric's timestamp: a lux-only reading does not redate older PPFD.
 * @param {GardenHistoryRow[]} historyRows
 * @param {Date} now
 * @returns {Map<string, GardenWebEnvironmentReadModel>}
 */
function webEnvironmentReadModelsFromRows_(historyRows, now) {
    const rows = environmentRows_(historyRows, now, {
        corrections: historyCorrectionContext_,
        active: activeHistoryRow_,
        timestamp: webHistoryTimestamp_,
    });
    /** @type {Map<string, GardenWebEnvironmentReadModel>} */
    const byPlant = new Map();
    rows.slice(1).forEach((row) => {
        const plantId = cleanText_(row[1]);
        const current = byPlant.get(plantId) || {
            latestAirTemperature: "",
            latestAirTemperatureAt: "",
            latestSoilTemperature: "",
            latestSoilTemperatureAt: "",
            latestRelativeHumidity: "",
            latestRelativeHumidityAt: "",
            latestPpfd: "",
            latestPpfdAt: "",
            latestLux: "",
            latestLuxAt: "",
            latestLightAt: "",
        };
        const observedAt = new Date(webHistoryTimestamp_(row[0])).toISOString();
        if (typeof row[3] === "number") {
            current.latestPpfd = row[3];
            current.latestPpfdAt = observedAt;
            current.latestLightAt = observedAt;
        }
        if (typeof row[4] === "number") {
            current.latestLux = row[4];
            current.latestLuxAt = observedAt;
            current.latestLightAt = observedAt;
        }
        if (typeof row[5] === "number") {
            current.latestRelativeHumidity = row[5];
            current.latestRelativeHumidityAt = observedAt;
        }
        if (typeof row[10] === "number") {
            current.latestAirTemperature = row[10];
            current.latestAirTemperatureAt = observedAt;
        }
        if (typeof row[11] === "number") {
            current.latestSoilTemperature = row[11];
            current.latestSoilTemperatureAt = observedAt;
        }
        byPlant.set(plantId, current);
    });
    return byPlant;
}

/**
 * Use the workbook's wall-clock hour, then move the calendar date back before
 * 4 a.m. Subtracting four elapsed hours instead would move the cutoff on DST days.
 * @param {Date} date
 * @param {string} timeZone
 * @returns {string}
 */
function webWeighingDay_(date, timeZone) {
    const local = Utilities.formatDate(date, timeZone, "yyyy-MM-dd HH");
    const calendarDay = local.slice(0, 10);
    if (Number(local.slice(11)) >= GARDEN_LOGGER.dayStartHour)
        return calendarDay;
    return new Date(Date.parse(`${calendarDay}T00:00:00Z`) - 86400000)
        .toISOString()
        .slice(0, 10);
}

/** Derive all plant reads from the bootstrap's one History snapshot. */
/**
 * @param {GardenHistoryRow[]} historyRows
 * @param {Map<string, GardenCell>} baselineSetups
 * @param {Date} now
 * @param {string} timeZone
 */
function webWeightReadModelsFromRows_(
    historyRows,
    baselineSetups,
    now,
    timeZone
) {
    const nowMs = now.getTime();
    const dayKey = webWeighingDay_(now, timeZone);
    /** @type {Set<string>} */
    const weighedToday = new Set();
    /** @type {Map<string, GardenWebWeightRecord[]>} */
    const recordsByPlant = new Map();
    const correctionContext = historyCorrectionContext_(historyRows);
    // Preserve row indexes for inferred Dry ordering while withholding invalid
    // and future evidence. Request ID supplies same-save identity on old rows.
    const eligibleRows = historyRows.map((row, rowIndex) => {
        const plantId = cleanText_(row[1]);
        const timestamp = webHistoryTimestamp_(row[0]);
        const measured = measuredHistoryWeight_(row);
        const active = activeHistoryRow_(row);
        const saveGroup = cleanText_(row[29]) || cleanText_(row[15]);
        if (plantId) {
            const records = recordsByPlant.get(plantId) || [];
            records.push({
                row,
                rowIndex,
                orderIndex: correctionContext.order[rowIndex],
                superseded: correctionContext.superseded.has(rowIndex),
                timestamp,
                measured,
                active,
                saveGroup,
                observedAt: row[0],
                potSetup: positiveIntegerOrDefault_(row[10], 1),
                event: cleanText_(row[2]),
            });
            recordsByPlant.set(plantId, records);
        }
        if (!active || !timestamp || timestamp > nowMs) {
            const excluded = [...row];
            excluded[35] = "Removed";
            return excluded;
        }
        if (
            measured &&
            plantId &&
            webWeighingDay_(new Date(timestamp), timeZone) === dayKey
        ) {
            weighedToday.add(plantId);
        }
        const eligible = [...row];
        if (cleanText_(row[2]) === "Weigh" && !measured) eligible[4] = "";
        eligible[29] = saveGroup;
        return eligible;
    });
    const setups = currentPotSetupsFromRows_(eligibleRows);
    const historySetups = new Map(setups);
    baselineSetups.forEach((setup, plantId) => {
        setups.set(
            plantId,
            Math.max(
                setups.get(plantId) || 1,
                positiveInteger_(setup || 1, "Pot setup")
            )
        );
    });
    const dryByPlant = dryOrLowestWeightsFromRows_(eligibleRows);
    const byPlant = new Map();
    setups.forEach((potSetup, plantId) => {
        const records = (recordsByPlant.get(plantId) || []).filter(
            (record) => record.potSetup === potSetup
        );
        // The dry helper chooses History's newest setup; Baselines can already
        // be ahead of it, in which case that old reference must stay absent.
        byPlant.set(
            plantId,
            webPlantWeightReadModel_(
                records,
                potSetup,
                nowMs,
                !["P38", "P39", "P40", "P41"].includes(plantId) &&
                    historySetups.get(plantId) === potSetup
                    ? dryByPlant.get(plantId) || null
                    : null
            )
        );
    });
    return {
        dayKey,
        weighedTodayPlantIds: [...weighedToday].sort((left, right) =>
            left.localeCompare(right)
        ),
        byPlant,
    };
}

/** A chart is measured history, independent of the watering forecast model. */
/**
 * @param {GardenWebWeightRecord[]} records
 * @param {number} potSetup
 * @param {number} nowMs
 * @param {GardenPreviousDry | null} previousDry
 */
function webPlantWeightReadModel_(records, potSetup, nowMs, previousDry) {
    const dated = records
        .filter((record) => record.timestamp && record.timestamp <= nowMs)
        .sort(compareHistoryRecords_);
    const repot = dated.findLast(
        (record) => record.active && record.event === "Repot"
    );
    /** @param {GardenWebWeightRecord} record @param {GardenWebWeightRecord | undefined} boundary */
    const afterBoundary = (record, boundary) =>
        !boundary ||
        compareHistoryRecords_(record, boundary) >= 0 ||
        (record.timestamp === boundary.timestamp &&
            historyRecordsShareSave_(record, boundary));
    const inSetup = dated.filter((record) => afterBoundary(record, repot));
    const measured = inSetup.filter(
        (record) => record.active && record.measured
    );
    const latest = measured.at(-1);
    const water = inSetup.findLast(
        (record) => record.active && record.event === "Water"
    );
    const start = water || repot || measured[0];
    let startKind = start ? "First reading" : "";
    if (repot) startKind = "Repot";
    if (water) startKind = "Water";
    /** @param {GardenWebWeightRecord | undefined} record */
    const iso = (record) =>
        record ? new Date(record.timestamp).toISOString() : "";
    const span = inSetup.filter((record) => afterBoundary(record, start));
    const undated = records.filter(
        (record) =>
            record.event === "Weigh" && !record.timestamp && !record.superseded
    );
    const future = records.filter(
        (record) =>
            record.event === "Weigh" &&
            record.timestamp > nowMs &&
            !record.superseded
    );
    let excludedCount = undated.length + future.length;
    let interrupted = undated.length > 0;
    /** @type {GardenWeightPoint[]} */
    const points = [];
    span.forEach((record) => {
        if (record.event !== "Weigh" || record.superseded) return;
        if (
            !record.active ||
            !record.measured ||
            typeof record.row[4] !== "number"
        ) {
            excludedCount += 1;
            interrupted = true;
            return;
        }
        const previous = points.at(-1);
        points.push({
            observedAt: iso(record),
            weight: record.row[4],
            observationId: cleanText_(record.row[26]),
            breakBefore: Boolean(
                previous &&
                (interrupted ||
                    record.timestamp -
                        webHistoryTimestamp_(previous.observedAt) >
                        48 * 60 * 60 * 1000)
            ),
        });
        // An undated exclusion cannot be located on either side of a point.
        interrupted = undated.length > 0;
    });
    const dryAt = previousDry
        ? webHistoryTimestamp_(previousDry.observedAt)
        : 0;
    return {
        latestWeight:
            latest && typeof latest.row[4] === "number" ? latest.row[4] : "",
        latestWeightAt: iso(latest),
        weightSeries: {
            potSetup,
            setupStartedAt: iso(repot),
            startedAt: iso(start),
            startKind,
            points,
            waterings: span
                .filter((record) => record.active && record.event === "Water")
                .map((record) => ({
                    observedAt: iso(record),
                    application: cleanText_(record.row[40]),
                })),
            previousDry:
                previousDry && dryAt && (!repot || dryAt >= repot.timestamp)
                    ? {
                          observedAt: new Date(dryAt).toISOString(),
                          weight: previousDry.weight,
                      }
                    : null,
            excludedCount,
        },
    };
}

/**
 * @param {unknown} filters
 * @param {Map<string, string>} plantNames
 */
function normalizeWebHistoryFilters_(filters, plantNames) {
    if (
        !filters ||
        typeof filters !== "object" ||
        Array.isArray(filters) ||
        Object.prototype.toString.call(filters) !== "[object Object]" ||
        Object.keys(filters).some((key) => !["plantId", "event"].includes(key))
    ) {
        throw new Error("History filters must contain only plantId and event.");
    }
    const selected = {
        plantId: "plantId" in filters ? filters.plantId : undefined,
        event: "event" in filters ? filters.event : undefined,
    };
    for (const [key, value] of Object.entries(selected)) {
        if (value !== undefined && typeof value !== "string") {
            throw new Error(`History ${key} filter must be text.`);
        }
    }
    const plantId = cleanText_(selected.plantId);
    const event = cleanText_(selected.event);
    if (plantId && !plantNames.has(plantId))
        throw new Error("Unknown History plant ID.");
    if (event && !STORED_EVENT_OPTIONS.includes(event))
        throw new Error("Unknown History event.");
    return { plantId, event };
}

/**
 * Whitelist JSON scalar cell values; retain numbers and booleans for the DTO.
 * @param {unknown} value
 * @returns {string | number | boolean} A valid scalar, or an empty string.
 */
function webHistoryDetailValue_(value) {
    let scalar = value;
    if (value instanceof Date) {
        scalar = Number.isNaN(value.getTime()) ? "" : value.toISOString();
    }
    return typeof scalar === "string" ||
        typeof scalar === "boolean" ||
        (typeof scalar === "number" && Number.isFinite(scalar))
        ? scalar
        : "";
}

/**
 * @param {GardenHistoryRow} row
 */
function webHistoryDetails_(row) {
    const event = cleanText_(row[2]);
    const fields = {
        notes: 8,
        potSetup: 10,
        potLabel: 11,
        recordedAtIso: 9,
        entrySource: 27,
        observationQuality: 28,
        saveGroup: 29,
        correctsObservationId: 30,
        correctionReason: 31,
        recordStatus: 35,
    };
    /** @type {Record<string, Record<string, number>>} */
    const eventFields = {
        Water: {
            nutrientsUsed: 16,
            nutrientProduct: 17,
            nutrientAmount: 18,
            wateringApplication: 40,
            waterAmount: 41,
        },
        Weigh: { measurementMethod: 34 },
        Humidity: { relativeHumidity: 42, measurementMethod: 34 },
        Light: { ppfd: 43, lux: 44, measurementMethod: 34 },
        Mist: { mistTargets: 45, mistAmountMl: 46, mistDetails: 47 },
        Move: { moveFrom: 48, moveTo: 49 },
        Temperature: {
            measurementMethod: 34,
            temperatureC: 50,
            temperatureTarget: 51,
            temperatureUnit: 52,
        },
        Environment: {
            environmentAspect: 53,
            environmentFrom: 54,
            environmentTo: 55,
        },
        Propagate: { propagationMethod: 56, propagationDetails: 57 },
        Support: { supportAction: 58, supportDetails: 59 },
        "Leaf VPD": {
            leafTemperatureC: 60,
            leafTemperatureUnit: 61,
            leafAirTemperatureC: 62,
            leafAirTemperatureUnit: 63,
            leafHumidity: 64,
            leafVpd: 65,
            leafVpdSource: 66,
            measurementMethod: 34,
        },
        Measure: {
            heightCm: 5,
            widthCm: 6,
            measurementMethod: 34,
            measurementUnit: 36,
        },
        Check: { condition: 7, soilMoisture: 32 },
        Inspect: { condition: 7, measurementMethod: 34 },
        Repot: { previousPotSize: 19, potSize: 20, medium: 33 },
        Flower: { flowerCount: 21, flowerDetails: 22 },
        Photo: { photoUrl: 23 },
        Pest: { pestIssue: 24, pestTreatment: 25 },
        Rotation: {
            rotationDegrees: 39,
            rotationFromFacing: 67,
            rotationToFacing: 68,
        },
    };
    /** @type {GardenWebHistoryDetails} */
    const details = {};
    Object.entries({ ...fields, ...eventFields[event] }).forEach(
        ([key, index]) => {
            let value;
            if (key === "recordedAtIso") {
                const timestamp = webHistoryTimestamp_(row[index]);
                value = timestamp ? new Date(timestamp).toISOString() : "";
            } else value = webHistoryDetailValue_(row[index]);
            if (value !== "") details[key] = value;
        }
    );
    if (event === "Measure") {
        const unit = cleanText_(row[36]) || "cm";
        details["measurementUnit"] = unit;
        /** @type {[string, number][]} */
        const dimensions = [
            ["height", 5],
            ["width", 6],
        ];
        for (const [key, index] of dimensions) {
            const value = row[index];
            if (
                typeof value !== "number" ||
                !Number.isFinite(value) ||
                value <= 0
            )
                continue;
            details[`${key}In`] = value / 2.54;
            if (unit === "in" || unit === "cm")
                details[key] = unit === "in" ? value / 2.54 : value;
        }
    }
    return details;
}

/**
 * @param {GardenHistoryRow[]} historyRows
 * @param {string} timeZone
 * @param {number} limit
 * @param {Map<string, string>} plantNames
 */
function recentObservationsFromRows_(
    historyRows,
    timeZone,
    limit,
    plantNames,
    filters = {}
) {
    const { plantId: selectedPlant, event: selectedEvent } =
        normalizeWebHistoryFilters_(filters, plantNames);
    const inferredWeightStates = inferredWeightStatesByRow_(historyRows);
    return historyRows
        .map((row, index) => ({ row, index }))
        .filter(
            ({ row }) =>
                cleanText_(row[1]) &&
                cleanText_(row[2]) &&
                (!selectedPlant || cleanText_(row[1]) === selectedPlant) &&
                (!selectedEvent || cleanText_(row[2]) === selectedEvent) &&
                cleanText_(
                    row[
                        GARDEN_LOGGER.historyProvenanceStartColumn +
                            GARDEN_LOGGER.historyProvenanceColumns -
                            2
                    ]
                ) !== "Removed"
        )
        .sort((left, right) => {
            const observedDifference =
                dateSortValue_(right.row[0]) - dateSortValue_(left.row[0]);
            if (observedDifference) return observedDifference;
            const recordedDifference =
                dateSortValue_(right.row[9]) - dateSortValue_(left.row[9]);
            return recordedDifference || right.index - left.index;
        })
        .slice(0, limit)
        .map(({ row, index }) => {
            const plantId = cleanText_(row[1]);
            return {
                observationId: cleanText_(row[26]),
                observedAtIso: webHistoryTimestamp_(row[0])
                    ? new Date(webHistoryTimestamp_(row[0])).toISOString()
                    : "",
                details: webHistoryDetails_(row),
                observedAt: formatClientDate_(
                    row[0],
                    timeZone,
                    "MMM d, h:mm a"
                ),
                plantId,
                event: cleanText_(row[2]),
                weightState:
                    cleanText_(row[2]) === "Weigh"
                        ? inferredWeightStates.get(index) || "Routine"
                        : "",
                weight:
                    row[4] === "" ||
                    row[4] === null ||
                    row[4] === undefined ||
                    !Number.isFinite(Number(row[4]))
                        ? ""
                        : Number(row[4]),
                name: plantNames.get(plantId) || plantId,
            };
        });
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @returns {Map<string, string>}
 */
function plantNamesById_(spreadsheet) {
    const tracker = requireSheet_(spreadsheet, GARDEN_LOGGER.plantTrackerSheet);
    const rowCount = Math.max(0, tracker.getLastRow() - 1);
    if (!rowCount) return new Map();
    return new Map(
        tracker
            .getRange(2, 1, rowCount, 2)
            .getDisplayValues()
            .map(
                /** @returns {[string, string]} */ ([plantId, name]) => [
                    cleanText_(plantId),
                    cleanText_(name),
                ]
            )
            .filter(([plantId]) => plantId)
    );
}

/**
 * @param {unknown} value
 */
function dateSortValue_(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        return value.getTime();
    }
    const candidate =
        value instanceof Date || typeof value === "string"
            ? value
            : Number(value);
    const parsed = new Date(candidate).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
}

/**
 * @param {GoogleAppsScript.Lock.Lock} lock
 */
function flushAndReleaseLock_(lock) {
    try {
        SpreadsheetApp.flush();
    } finally {
        lock.releaseLock();
    }
}

/**
 * @param {GardenSheet} history
 */
function lastHistoryDataRow_(history) {
    const rowCount = Math.max(0, history.getLastRow() - 1);
    if (rowCount === 0) return 1;
    const identityColumns = history
        .getRange(2, 1, rowCount, 2)
        .getDisplayValues();
    for (let index = identityColumns.length - 1; index >= 0; index -= 1) {
        if (identityColumns[index]?.[0] || identityColumns[index]?.[1])
            return index + 2;
    }
    return 1;
}

/**
 * @param {GardenSheet} history
 */
function lastHistoryReservedRow_(history) {
    const lastObservationRow = lastHistoryDataRow_(history);
    const rowCount = Math.max(0, history.getLastRow() - 1);
    if (
        rowCount === 0 ||
        history.getMaxColumns() < GARDEN_LOGGER.requestIdColumn
    )
        return lastObservationRow;
    const requestIds = history
        .getRange(2, GARDEN_LOGGER.requestIdColumn, rowCount, 1)
        .getDisplayValues();
    for (let index = requestIds.length - 1; index >= 0; index -= 1) {
        if (requestIds[index]?.[0])
            return Math.max(lastObservationRow, index + 2);
    }
    return lastObservationRow;
}

/**
 * @param {GardenSheet} history
 * @param {string} requestId
 */
function historyRowsForRequest_(history, requestId) {
    const rowCount = Math.max(0, history.getLastRow() - 1);
    if (
        rowCount === 0 ||
        history.getMaxColumns() < GARDEN_LOGGER.requestIdColumn
    )
        return [];
    return history
        .getRange(2, GARDEN_LOGGER.requestIdColumn, rowCount, 1)
        .createTextFinder(requestId)
        .matchEntireCell(true)
        .findAll()
        .map((range) => range.getRow())
        .sort((left, right) => left - right);
}

/**
 * @param {GardenSheet} history
 * @param {string} requestId
 */
function savedRequestStatus_(history, requestId) {
    const rowNumbers = historyRowsForRequest_(history, requestId);
    const firstRow = rowNumbers[0];
    if (firstRow === undefined) return { state: "missing", requestId };
    const contiguous = rowNumbers.every(
        (rowNumber, index) => rowNumber === firstRow + index
    );
    if (!contiguous) return { state: "incomplete", requestId };

    const values = history
        .getRange(firstRow, 1, rowNumbers.length, GARDEN_LOGGER.historyColumns)
        .getValues();
    const complete = values.every(
        (row) =>
            row[0] instanceof Date && cleanText_(row[1]) && cleanText_(row[2])
    );

    return {
        state: complete ? "saved" : "incomplete",
        requestId,
    };
}

/**
 * @param {GardenSheet} history
 */
function ensureHistoryRequestIdColumn_(history) {
    const cell = history.getRange(1, GARDEN_LOGGER.requestIdColumn);
    const current = cleanText_(cell.getDisplayValue());
    if (!current) {
        cell.setValue(GARDEN_LOGGER.requestIdHeader).setNote(
            "Internal retry key used by the mobile logger to prevent duplicate History rows. Keep this column hidden."
        );
        return;
    }
    if (current !== GARDEN_LOGGER.requestIdHeader) {
        throw new Error(
            `History!${columnName_(GARDEN_LOGGER.requestIdColumn)}1 must be "${GARDEN_LOGGER.requestIdHeader}".`
        );
    }
}

/**
 * @param {GardenSheet} history
 */
function ensureHistoryDetailColumns_(history) {
    const range = history.getRange(
        1,
        GARDEN_LOGGER.historyDetailStartColumn,
        1,
        GARDEN_LOGGER.historyDetailColumns
    );
    const current = firstDisplayRow_(range).map(cleanText_);
    const empty = current.every((value) => !value);
    if (empty) {
        range.setValues([[...HISTORY_DETAIL_HEADERS]]);
        range.setNotes([
            HISTORY_DETAIL_HEADERS.map(
                (header) =>
                    `${header}: structured mobile logger data. Leave the header unchanged so public history pages can read it.`
            ),
        ]);
        return;
    }
    HISTORY_DETAIL_HEADERS.forEach((header, index) => {
        if (current[index] !== header) {
            throw new Error(
                `History!${columnName_(GARDEN_LOGGER.historyDetailStartColumn + index)}1 must be "${header}".`
            );
        }
    });
}

/**
 * @param {GardenSheet} history
 */
function ensureHistoryProvenanceColumns_(history) {
    ensureHistoryGrid_(history);
    const range = history.getRange(
        1,
        GARDEN_LOGGER.historyProvenanceStartColumn,
        1,
        GARDEN_LOGGER.historyProvenanceColumns
    );
    const current = firstDisplayRow_(range).map(cleanText_);
    const empty = current.every((value) => !value);
    if (empty) {
        range.setValues([[...HISTORY_PROVENANCE_HEADERS]]);
        range.setNotes([
            HISTORY_PROVENANCE_HEADERS.map(
                (header) =>
                    `${header}: durable provenance used for uncertainty, corrections, retry safety, and integrity checks.`
            ),
        ]);
        return;
    }
    HISTORY_PROVENANCE_HEADERS.forEach((header, index) => {
        if (current[index] !== header) {
            throw new Error(
                `History!${columnName_(GARDEN_LOGGER.historyProvenanceStartColumn + index)}1 must be "${header}".`
            );
        }
    });
}

/**
 * @param {GardenSheet} history
 */
function ensureHistoryMeasurementColumns_(history, configureColumn = false) {
    ensureHistoryGrid_(history);
    const range = history.getRange(
        1,
        GARDEN_LOGGER.historyMeasurementStartColumn,
        1,
        GARDEN_LOGGER.historyMeasurementColumns
    );
    const current = firstDisplayRow_(range).map(cleanText_);
    const empty = current.every((value) => !value);
    if (empty) {
        range.setValues([[...HISTORY_MEASUREMENT_HEADERS]]);
        range.setNotes([
            [
                "Original unit used for Height and Width. New mobile entries default to inches; canonical History dimensions remain normalized to centimeters.",
                "Automatic conversion of Height (cm) to inches.",
                "Automatic conversion of Width (cm) to inches.",
            ],
        ]);
    } else {
        HISTORY_MEASUREMENT_HEADERS.forEach((header, index) => {
            if (current[index] !== header) {
                throw new Error(
                    `History!${columnName_(GARDEN_LOGGER.historyMeasurementStartColumn + index)}1 must be "${header}".`
                );
            }
        });
    }

    if (!configureColumn) return;
    const dataRows = Math.max(1, history.getMaxRows() - 1);
    const unitRule = SpreadsheetApp.newDataValidation()
        .requireValueInList([...MEASUREMENT_UNIT_OPTIONS], true)
        .setAllowInvalid(false)
        .build();
    history
        .getRange(2, GARDEN_LOGGER.historyMeasurementStartColumn, dataRows, 1)
        .setDataValidation(unitRule);
    history
        .getRange(
            2,
            GARDEN_LOGGER.historyMeasurementStartColumn + 1,
            dataRows,
            2
        )
        .clearDataValidations()
        .setNumberFormat("0.##");
}

/**
 * @param {GardenSheet} history
 */
function ensureHistoryRotationColumns_(history, configureColumn = false) {
    ensureHistoryGrid_(history);
    const range = history.getRange(
        1,
        GARDEN_LOGGER.historyRotationStartColumn,
        1,
        GARDEN_LOGGER.historyRotationColumns
    );
    const current = firstDisplayRow_(range).map(cleanText_);
    const empty = current.every((value) => !value);
    if (empty) {
        range.setValues([[...HISTORY_ROTATION_HEADERS]]);
        range.setNotes([
            [
                "Clockwise-equivalent degrees. Cardinal endpoints determine this value; an unknown origin leaves it blank and matching endpoints record 0. Legacy degree-only entries default to 90°.",
            ],
        ]);
    } else if (current[0] !== HISTORY_ROTATION_HEADERS[0]) {
        throw new Error(
            `History!${columnName_(GARDEN_LOGGER.historyRotationStartColumn)}1 must be "${HISTORY_ROTATION_HEADERS[0]}".`
        );
    }

    if (!configureColumn) return;
    const dataRows = Math.max(1, history.getMaxRows() - 1);
    const rotationRule = SpreadsheetApp.newDataValidation()
        .requireNumberBetween(0, 360)
        .setAllowInvalid(false)
        .build();
    history
        .getRange(2, GARDEN_LOGGER.historyRotationStartColumn, dataRows, 1)
        .setDataValidation(rotationRule)
        .setNumberFormat("0.##");
}

/** @param {GardenSheet} history @param {boolean} [configureColumn] */
function ensureHistoryRotationFacingColumns_(history, configureColumn = false) {
    ensureHistoryGrid_(history);
    const range = history.getRange(
        1,
        GARDEN_LOGGER.historyRotationFacingStartColumn,
        1,
        HISTORY_ROTATION_FACING_HEADERS.length
    );
    const current = firstDisplayRow_(range).map(cleanText_);
    HISTORY_ROTATION_FACING_HEADERS.forEach((header, index) => {
        if (current[index] === header) return;
        const column = GARDEN_LOGGER.historyRotationFacingStartColumn + index;
        if (!isReplaceableGeneratedHeader_(current[index], column))
            throw new Error(
                `History!${columnName_(column)}1 must be "${header}".`
            );
        const destination = history.getRange(
            2,
            column,
            Math.max(1, history.getLastRow() - 1),
            1
        );
        if (
            destination.getValues().some((row) => row[0] !== "") ||
            destination.getFormulas().some((row) => row[0])
        )
            throw new Error(
                `History!${columnName_(column)} contains existing data; review before adding rotation facings.`
            );
    });
    const changed = HISTORY_ROTATION_FACING_HEADERS.some(
        (header, index) => current[index] !== header
    );
    if (changed) range.setValues([[...HISTORY_ROTATION_FACING_HEADERS]]);
    if (changed || configureColumn)
        configureRotationFacingColumns_(history, [
            ...Array.from({ length: 67 }, () => ""),
            ...HISTORY_ROTATION_FACING_HEADERS,
        ]);
}

/** @param {GardenSheet} sheet @param {readonly string[]} headers */
function configureRotationFacingColumns_(sheet, headers) {
    const rows = Math.max(1, sheet.getMaxRows() - 1);
    const validation = SpreadsheetApp.newDataValidation()
        .requireValueInList([...ROTATION_FACING_OPTIONS], true)
        .setAllowInvalid(false)
        .build();
    HISTORY_ROTATION_FACING_HEADERS.forEach((header) => {
        const column = headers.indexOf(header) + 1;
        if (column)
            sheet
                .getRange(2, column, rows, 1)
                .setDataValidation(validation)
                .setNumberFormat("@");
    });
    const snapshotColumn = headers.indexOf("Rotation facing snapshot") + 1;
    if (snapshotColumn)
        sheet
            .getRange(2, snapshotColumn, rows, 1)
            .clearDataValidations()
            .setNumberFormat("@");
}

/**
 * @param {GardenSheet} history
 */
function ensureHistoryWaterColumns_(history, configureColumn = false) {
    ensureHistoryGrid_(history);
    const range = history.getRange(
        1,
        GARDEN_LOGGER.historyWaterStartColumn,
        1,
        GARDEN_LOGGER.historyWaterColumns
    );
    const current = firstDisplayRow_(range).map(cleanText_);
    current.forEach((header, index) => {
        if (
            header !== HISTORY_WATER_HEADERS[index] &&
            !isReplaceableGeneratedHeader_(
                header,
                GARDEN_LOGGER.historyWaterStartColumn + index
            )
        ) {
            throw new Error(
                `History!${columnName_(GARDEN_LOGGER.historyWaterStartColumn + index)}1 must be "${HISTORY_WATER_HEADERS[index]}".`
            );
        }
    });
    const changed = current.some(
        (header, index) => header !== HISTORY_WATER_HEADERS[index]
    );
    if (changed) {
        range.setValues([[...HISTORY_WATER_HEADERS]]);
        range.setNotes([
            [
                "How water was applied. Flood / soak-through means evenly saturating the root zone until water drains freely.",
                "Optional measured water volume in milliliters. Leave blank when volume was not measured.",
            ],
        ]);
    }

    if (!configureColumn) return;
    const dataRows = Math.max(1, history.getMaxRows() - 1);
    const applicationRule = SpreadsheetApp.newDataValidation()
        .requireValueInList([...WATERING_APPLICATION_OPTIONS], true)
        .setAllowInvalid(false)
        .build();
    const amountRule = SpreadsheetApp.newDataValidation()
        .requireNumberGreaterThan(0)
        .setAllowInvalid(false)
        .build();
    history
        .getRange(2, GARDEN_LOGGER.historyWaterStartColumn, dataRows, 1)
        .setDataValidation(applicationRule);
    history
        .getRange(2, GARDEN_LOGGER.historyWaterStartColumn + 1, dataRows, 1)
        .setDataValidation(amountRule)
        .setNumberFormat("0.##");
}

/** @param {GardenSheet} history @param {boolean} [configureColumn] */
function ensureHistoryHumidityColumn_(history, configureColumn = false) {
    ensureHistoryGrid_(history);
    const range = history.getRange(
        1,
        GARDEN_LOGGER.historyHumidityColumn,
        1,
        1
    );
    const current = cleanText_(firstDisplayRow_(range)[0]);
    const expected = HISTORY_HUMIDITY_HEADERS[0];
    if (current !== expected) {
        if (
            !isReplaceableGeneratedHeader_(
                current,
                GARDEN_LOGGER.historyHumidityColumn
            )
        ) {
            throw new Error(`History!AQ1 must be "${expected}".`);
        }
        const rows = Math.max(1, history.getLastRow() - 1);
        const destination = history.getRange(
            2,
            GARDEN_LOGGER.historyHumidityColumn,
            rows,
            1
        );
        if (
            destination.getValues().some((row) => row[0] !== "") ||
            destination.getFormulas().some((row) => row[0])
        ) {
            throw new Error(
                "History!AQ contains existing data; review before adding humidity."
            );
        }
        range.setValues([[expected]]);
    }
    if (!configureColumn) return;
    const methodRule = SpreadsheetApp.newDataValidation()
        .requireValueInList([...HISTORY_MEASUREMENT_METHOD_OPTIONS], true)
        .setAllowInvalid(false)
        .build();
    history
        .getRange(2, 35, Math.max(1, history.getMaxRows() - 1), 1)
        .setDataValidation(methodRule);
    const rule = SpreadsheetApp.newDataValidation()
        .requireNumberBetween(0, 100)
        .setAllowInvalid(false)
        .build();
    history
        .getRange(
            2,
            GARDEN_LOGGER.historyHumidityColumn,
            Math.max(1, history.getMaxRows() - 1),
            1
        )
        .setDataValidation(rule)
        .setNumberFormat("0.##");
}

/** @returns {GoogleAppsScript.Spreadsheet.DataValidation} */
function lightReadingValidation_() {
    return SpreadsheetApp.newDataValidation()
        .requireNumberGreaterThanOrEqualTo(0)
        .setAllowInvalid(false)
        .build();
}

/** @param {GardenSheet} history @param {boolean} [configureColumn] */
function ensureHistoryLightColumns_(history, configureColumn = false) {
    ensureHistoryGrid_(history);
    const start = GARDEN_LOGGER.historyLightStartColumn;
    const range = history.getRange(
        1,
        start,
        1,
        GARDEN_LOGGER.historyLightColumns
    );
    const current = firstDisplayRow_(range).map(cleanText_);
    HISTORY_LIGHT_HEADERS.forEach((header, index) => {
        if (current[index] === header) return;
        const column = start + index;
        if (!isReplaceableGeneratedHeader_(current[index], column)) {
            throw new Error(
                `History!${columnName_(column)}1 must be "${header}".`
            );
        }
        const destination = history.getRange(
            2,
            column,
            Math.max(1, history.getLastRow() - 1),
            1
        );
        if (
            destination.getValues().some((row) => row[0] !== "") ||
            destination.getFormulas().some((row) => row[0])
        ) {
            throw new Error(
                `History!${columnName_(column)} contains existing data; review before adding light readings.`
            );
        }
    });
    if (
        HISTORY_LIGHT_HEADERS.some((header, index) => current[index] !== header)
    ) {
        range.setValues([[...HISTORY_LIGHT_HEADERS]]);
    }
    if (configureColumn) {
        history
            .getRange(
                2,
                start,
                Math.max(1, history.getMaxRows() - 1),
                GARDEN_LOGGER.historyLightColumns
            )
            .setDataValidation(lightReadingValidation_())
            .setNumberFormat("0.##");
    }
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 */
function ensureHistoryView_(spreadsheet) {
    const historyView = requireSheet_(
        spreadsheet,
        GARDEN_LOGGER.historyViewSheet
    );
    ensureSheetColumnCapacity_(historyView, GARDEN_LOGGER.historyStoredColumns);
    ensureSheetRowCapacity_(historyView, GARDEN_LOGGER.historyCapacityRows);
    const lastColumn = columnName_(GARDEN_LOGGER.historyStoredColumns);
    const remainingColumns = GARDEN_LOGGER.historyStoredColumns - 1;
    const lastRow = GARDEN_LOGGER.historyCapacityRows;
    const expectedFormula = `=LET(rows,SORT(FILTER(${GARDEN_LOGGER.historySheet}!A2:${lastColumn}${lastRow},${GARDEN_LOGGER.historySheet}!A2:A${lastRow}<>""),1,FALSE,10,FALSE),fmt,LAMBDA(d,IF(d="","",IF(MOD(d,1)=0,TEXT(d,"M/d/yyyy"),TEXT(d,"M/d/yyyy h:mm AM/PM")))),VSTACK(${GARDEN_LOGGER.historySheet}!A1:${lastColumn}1,HSTACK(MAP(CHOOSECOLS(rows,1),fmt),CHOOSECOLS(rows,SEQUENCE(1,${remainingColumns},2,1)))))`;
    const formulaCell = historyView.getRange(1, 1);
    const changed = formulaCell.getFormula() !== expectedFormula;
    if (changed) {
        formulaCell
            .setFormula(expectedFormula)
            .setNote(
                "Read-only newest-first view of canonical History. Add or correct observations through the normal entry surfaces or canonical History; do not type into this formula-driven view."
            );
    }
    return changed;
}

/**
 * @param {GardenSheet} history
 */
function ensureHistoryGrid_(history) {
    const currentColumns = history.getMaxColumns();
    if (currentColumns < GARDEN_LOGGER.historyStoredColumns) {
        history.insertColumnsAfter(
            currentColumns,
            GARDEN_LOGGER.historyStoredColumns - currentColumns
        );
    }
    const currentRows = history.getMaxRows();
    if (currentRows < GARDEN_LOGGER.historyCapacityRows) {
        history.insertRowsAfter(
            currentRows,
            GARDEN_LOGGER.historyCapacityRows - currentRows
        );
    }
}

/**
 * @param {GardenSheet} quickLog
 */
function ensureQuickLogWaterColumns_(quickLog, configureColumns = false) {
    ensureSheetColumnCapacity_(quickLog, QUICK_LOG_HEADERS.length);
    const startColumn = 14;
    const expected = QUICK_LOG_HEADERS.slice(startColumn - 1);
    const range = quickLog.getRange(
        GARDEN_LOGGER.headerRow,
        startColumn,
        1,
        expected.length
    );
    const current = firstDisplayRow_(range).map(cleanText_);
    current.forEach((header, index) => {
        if (
            header !== expected[index] &&
            !isReplaceableGeneratedHeader_(header, startColumn + index)
        ) {
            throw new Error(
                `Quick log!${columnName_(startColumn + index)}${GARDEN_LOGGER.headerRow} must be "${expected[index]}".`
            );
        }
    });
    const changed = expected.some((header, index) => current[index] !== header);
    if (changed) range.setValues([[...expected]]);

    if (!configureColumns) return changed;
    const dataRows = Math.max(
        1,
        quickLog.getMaxRows() - GARDEN_LOGGER.firstInputRow + 1
    );
    const applicationRule = SpreadsheetApp.newDataValidation()
        .requireValueInList([...WATERING_APPLICATION_OPTIONS], true)
        .setAllowInvalid(false)
        .build();
    const amountRule = SpreadsheetApp.newDataValidation()
        .requireNumberGreaterThan(0)
        .setAllowInvalid(false)
        .build();
    quickLog
        .getRange(GARDEN_LOGGER.firstInputRow, startColumn, dataRows, 1)
        .setDataValidation(applicationRule);
    quickLog
        .getRange(GARDEN_LOGGER.firstInputRow, startColumn + 1, dataRows, 1)
        .setDataValidation(amountRule)
        .setNumberFormat("0.##");
    range
        .setBackground("#24533f")
        .setFontColor("#ffffff")
        .setFontWeight("bold");
    quickLog.setColumnWidth(startColumn, 180);
    quickLog.setColumnWidth(startColumn + 1, 130);
    quickLog
        .getRange(GARDEN_LOGGER.headerRow, startColumn)
        .setNote(
            "Optional for Water. Blank defaults to Flood / soak-through when saved."
        );
    quickLog
        .getRange(GARDEN_LOGGER.headerRow, startColumn + 1)
        .setNote("Optional measured water volume in milliliters.");
    return changed;
}

/**
 * @param {GardenSheet} quickLog
 */
function ensureQuickLogValidations_(quickLog) {
    /** @param {readonly string[]} values */
    const listRule = (values) =>
        SpreadsheetApp.newDataValidation()
            .requireValueInList([...values], true)
            .setAllowInvalid(false)
            .build();
    const checkboxRule = SpreadsheetApp.newDataValidation()
        .requireCheckbox()
        .setAllowInvalid(false)
        .build();

    quickLog
        .getRange(GARDEN_LOGGER.bulkControlRow, GARDEN_LOGGER.bulkEventColumn)
        .setDataValidation(
            listRule([
                "Water",
                "Weigh",
                "Measure",
                "Check",
                "Rotation",
                "Clean",
                "Prune",
                "Other",
                "Clear events",
                "Inspect",
            ])
        );
    quickLog
        .getRange(GARDEN_LOGGER.bulkControlRow, GARDEN_LOGGER.saveColumn)
        .setDataValidation(checkboxRule);

    // QuickCareLog is a native Google Sheets table. Its typed columns own the
    // row-level checkbox, dropdown, number, and integer constraints. Applying
    // Range data-validation rules over those cells makes installation fail
    // because Sheets rejects a second validation layer on typed table columns.
    // Server-side validation remains authoritative for every archived value.
}

/**
 * @param {GardenSheet} sheet
 * @param {number} row
 * @param {number} column
 * @param {number} rowCount
 * @param {number} columnCount
 * @param {string} description
 */
function ensureWarningOnlyProtection_(
    sheet,
    row,
    column,
    rowCount,
    columnCount,
    description
) {
    const range = sheet.getRange(row, column, rowCount, columnCount);
    const protections = sheet.getProtections(
        SpreadsheetApp.ProtectionType.RANGE
    );
    let protection = protections.find(
        (candidate) => cleanText_(candidate.getDescription()) === description
    );
    if (protection) {
        protection.setRange(range);
    } else {
        protection = range.protect().setDescription(description);
    }
    protection.setWarningOnly(true);
}

function getGardenSpreadsheet_() {
    return SpreadsheetApp.openById(GARDEN_LOGGER.spreadsheetId);
}

/**
 * @param {unknown} value
 * @param {string} timeZone
 * @param {string} pattern
 */
function formatClientDate_(value, timeZone, pattern) {
    if (!(value instanceof Date) || Number.isNaN(value.getTime())) return "";
    return Utilities.formatDate(value, timeZone, pattern);
}

/**
 * @param {string[] | undefined} formulaRow
 */
function fieldGuideUrlForRow_(formulaRow) {
    const formula = cleanText_(
        formulaRow?.[GARDEN_LOGGER.fieldGuideColumn - 1]
    );
    const match = /HYPERLINK\(\s*"([^"]+)"/i.exec(formula);
    return match?.[1] || GARDEN_LOGGER.fieldGuideUrl;
}

/**
 * @param {{id: string}[]} plants
 */
function assertUniquePlantIds_(plants) {
    const seen = new Set();
    plants.forEach((plant) => {
        if (seen.has(plant.id)) {
            throw new Error(
                `Plant ID ${plant.id} appears more than once in Plant tracker.`
            );
        }
        seen.add(plant.id);
    });
}

/**
 * @param {GardenHistoryRow[]} rows
 * @param {string} sheetName
 */
function assertUniqueIdsInRows_(rows, sheetName) {
    const seen = new Set();
    rows.forEach(([value]) => {
        const id = cleanText_(value);
        if (!id) return;
        if (seen.has(id)) {
            throw new Error(
                `Plant ID ${id} appears more than once in ${sheetName}.`
            );
        }
        seen.add(id);
    });
}

/**
 * @param {GardenSheet} quickLog
 * @param {GardenRange} editedRange
 */
function stampEntryStartedAt_(quickLog, editedRange) {
    const firstRow = Math.max(
        editedRange.getRow(),
        GARDEN_LOGGER.firstInputRow
    );
    const lastRow = editedRange.getLastRow();
    const firstColumn = Math.max(
        editedRange.getColumn(),
        GARDEN_LOGGER.firstEntryColumn
    );
    const lastColumn = Math.min(
        editedRange.getLastColumn(),
        GARDEN_LOGGER.lastEntryColumn
    );

    if (firstRow > lastRow || firstColumn > lastColumn) return;

    const rowCount = lastRow - firstRow + 1;
    const dateRange = quickLog.getRange(
        firstRow,
        GARDEN_LOGGER.dateColumn,
        rowCount,
        1
    );
    const dates = dateRange.getValues();
    const entryValues = quickLog
        .getRange(
            firstRow,
            GARDEN_LOGGER.firstEntryColumn,
            rowCount,
            GARDEN_LOGGER.lastEntryColumn - GARDEN_LOGGER.firstEntryColumn + 1
        )
        .getValues();
    const startedAt = new Date();
    let changed = false;

    entryValues.forEach((rowValues, index) => {
        const dateRow = dates[index];
        if (
            dateRow?.[0] === "" &&
            rowValues.some((value) => value !== "" && value !== null)
        ) {
            dateRow[0] = startedAt;
            changed = true;
        }
    });

    if (!changed) return;

    dateRange
        .setValues(dates)
        .setNumberFormat("M/d/yyyy h:mm am/pm")
        .setNote(
            "First unsaved Quick log entry time. Edit this cell if you are recording an earlier observation."
        );
}

/**
 * @param {GardenSheet} quickLog
 */
function applyBulkEvent_(quickLog) {
    const eventCell = quickLog.getRange(
        GARDEN_LOGGER.bulkControlRow,
        GARDEN_LOGGER.bulkEventColumn
    );
    const applyCell = quickLog.getRange(
        GARDEN_LOGGER.bulkControlRow,
        GARDEN_LOGGER.saveColumn
    );
    const selected = cleanText_(eventCell.getValue());

    if (!selected) {
        applyCell.setValue(false);
        applyCell.setBackground("#f4cccc");
        applyCell.setNote("Choose a bulk event first.");
        return;
    }

    const lastRow = quickLog.getLastRow();
    const rowCount = Math.max(0, lastRow - GARDEN_LOGGER.firstInputRow + 1);
    if (rowCount === 0) {
        applyCell.setValue(false);
        return;
    }

    const plantIds = quickLog
        .getRange(GARDEN_LOGGER.firstInputRow, 1, rowCount, 1)
        .getDisplayValues();
    const clearEvents = selected === "Clear events";
    const values = plantIds.map(([plantId]) => {
        if (!plantId || clearEvents) return [""];
        return [selected];
    });

    quickLog
        .getRange(
            GARDEN_LOGGER.firstInputRow,
            GARDEN_LOGGER.eventColumn,
            rowCount,
            1
        )
        .setValues(values);

    applyCell.setValue(false);
    applyCell.setBackground("#dcebdd");
    applyCell.setNote(
        clearEvents
            ? "Cleared every Quick log Event cell."
            : `Set every Quick log Event cell to ${selected}.`
    );
    quickLog
        .getParent()
        .toast(
            clearEvents
                ? "All Quick log events cleared."
                : `All events set to ${selected}.`,
            "Bulk event updated",
            5
        );
}

/**
 * @param {GardenSheet} quickLog
 * @param {number} rowNumber
 * @param {number} columnNumber
 */
function updateInferredEvent_(quickLog, rowNumber, columnNumber) {
    /** @type {readonly number[]} */
    const measurementColumns = [
        GARDEN_LOGGER.weightColumn,
        GARDEN_LOGGER.heightColumn,
        GARDEN_LOGGER.widthColumn,
    ];
    if (!measurementColumns.includes(columnNumber)) {
        return;
    }

    const eventCell = quickLog.getRange(rowNumber, GARDEN_LOGGER.eventColumn);
    const currentEvent = cleanText_(eventCell.getValue());
    const weight = quickLog
        .getRange(rowNumber, GARDEN_LOGGER.weightColumn)
        .getValue();
    const height = quickLog
        .getRange(rowNumber, GARDEN_LOGGER.heightColumn)
        .getValue();
    const width = quickLog
        .getRange(rowNumber, GARDEN_LOGGER.widthColumn)
        .getValue();

    if (!currentEvent && weight !== "") {
        eventCell.setValue("Weigh");
        eventCell.setNote("Auto-selected Weigh because a weight was entered.");
        return;
    }
    if (!currentEvent && (height !== "" || width !== "")) {
        eventCell.setValue("Measure");
        eventCell.setNote(
            "Auto-selected Measure because a dimension was entered."
        );
        return;
    }

    if (
        ["Water", "Weigh", "Measure"].includes(currentEvent) &&
        weight === "" &&
        height === "" &&
        width === ""
    ) {
        eventCell.clearContent();
        eventCell.setNote(
            "Cleared the inferred event because its measurement fields are empty."
        );
    }
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {string} plantId
 */
function currentLabelForPlant_(spreadsheet, plantId) {
    const tracker = requireSheet_(spreadsheet, GARDEN_LOGGER.plantTrackerSheet);
    const rowCount = Math.max(0, tracker.getLastRow() - 1);
    if (rowCount === 0) return "";

    const values = tracker
        .getRange(2, 1, rowCount, GARDEN_LOGGER.currentLabelColumn)
        .getDisplayValues();
    const match = values.find(([candidateId]) => candidateId === plantId);
    return match ? cleanText_(match[GARDEN_LOGGER.currentLabelColumn - 1]) : "";
}

/**
 * @param {string} selectedEvent
 * @param {string} _weightState - Retained for legacy callers; states are inferred.
 * @param {GardenOptionalNumber} weight
 * @param {GardenOptionalNumber} height
 * @param {GardenOptionalNumber} width
 * @param {string} condition
 * @param {string} notes
 */
function buildEventNames_(
    selectedEvent,
    _weightState,
    weight,
    height,
    width,
    condition,
    notes
) {
    /** @type {string[]} */
    const eventNames = [];
    /** @param {string} eventName */
    const addUnique = (eventName) => {
        if (eventName && !eventNames.includes(eventName))
            eventNames.push(eventName);
    };

    addUnique(selectedEvent);
    if (weight !== "") addUnique("Weigh");
    if (height !== "" || width !== "") addUnique("Measure");
    if (condition) addUnique("Inspect");
    if (eventNames.length === 0 && notes) addUnique("Note");

    if (eventNames.length === 0) {
        throw new Error(
            "Enter an event, measurement, condition, or note before saving."
        );
    }
    return eventNames;
}

/**
 * @param {unknown} value
 */
function normalizeDate_(value) {
    if (value === "" || value === null) return new Date();
    if (value instanceof Date && !Number.isNaN(value.getTime())) return value;

    const candidate =
        value instanceof Date || typeof value === "string"
            ? value
            : Number(value);
    const parsed = new Date(candidate);
    if (Number.isNaN(parsed.getTime())) {
        throw new TypeError("Date is not valid.");
    }
    return parsed;
}

/**
 * Preserve empty measurements as blank Sheets cells and valid measurements as
 * numbers, so missing observations are never stored as zero or numeric text.
 * @param {unknown} value - Submitted measurement or blank cell.
 * @param {string} label - Measurement name in validation errors.
 * @returns {number | ""} A positive measurement or a blank cell.
 */
function optionalPositiveNumber_(value, label) {
    if (value === "" || value === null || value === undefined) return "";
    const number = Number(value);
    if (!Number.isFinite(number) || number <= 0) {
        throw new Error(`${label} must be a positive number.`);
    }
    return number;
}

/**
 * Preserve an omitted count as a blank cell while validating entered counts.
 * @param {unknown} value - Submitted count or blank cell.
 * @param {string} label - Count name in validation errors.
 * @returns {number | ""} A positive whole-number count or a blank cell.
 */
function optionalPositiveInteger_(value, label) {
    if (value === "" || value === null || value === undefined) return "";
    const number = Number(value);
    if (!Number.isInteger(number) || number < 1) {
        throw new Error(`${label} must be a whole number of 1 or greater.`);
    }
    return number;
}

/**
 * @param {unknown} value
 */
function normalizeRecentLimit_(value) {
    const limit = Number(value);
    return RECENT_LIMIT_OPTIONS.includes(limit) ? limit : 10;
}

/**
 * @param {unknown[]} values
 */
function uniqueTextValues_(values) {
    const seen = new Set();
    return values.map(cleanText_).filter((value) => {
        if (!value || seen.has(value)) return false;
        seen.add(value);
        return true;
    });
}

/**
 * @param {unknown} value
 * @param {string} label
 */
function positiveInteger_(value, label) {
    const number = Number(value);
    if (!Number.isInteger(number) || number < 1) {
        throw new Error(`${label} must be a whole number of 1 or greater.`);
    }
    return number;
}

/**
 * @param {unknown} value
 */
function cleanText_(value) {
    return value === null || value === undefined ? "" : String(value).trim();
}

/**
 * @param {unknown} value
 */
function safeSheetText_(value) {
    const text = cleanText_(value);
    return text.startsWith("=") ? `'${text}` : text;
}

/**
 * @param {unknown} value
 */
function normalizeWebEntrySource_(value) {
    const source = cleanText_(value) || "Mobile logger";
    if (
        ![
            "Mobile logger",
            "Mobile bulk water",
            "Mobile bulk care",
            "AppSheet",
            "AppSheet bulk",
        ].includes(source)
    ) {
        throw new Error(
            "Entry source must be Mobile logger, Mobile bulk water, Mobile bulk care, AppSheet, or AppSheet bulk."
        );
    }
    return source;
}

/**
 * @param {unknown} value
 */
function normalizeRequestId_(value, required = false) {
    const supplied = cleanText_(value);
    if (required && !supplied) {
        throw new Error(
            "This save is missing its retry key. Refresh the entry page and try again."
        );
    }
    const requestId = supplied || Utilities.getUuid();
    if (!/^[A-Za-z0-9_-]{12,100}$/.test(requestId)) {
        throw new Error(
            "The mobile save request ID is not valid. Refresh the entry page and try again."
        );
    }
    return requestId;
}

/**
 * @param {GardenSpreadsheet} spreadsheet
 * @param {string} name
 */
function requireSheet_(spreadsheet, name) {
    const sheet = spreadsheet.getSheetByName(name);
    if (!sheet) throw new Error(`Missing required sheet: ${name}.`);
    return sheet;
}

/**
 * @param {GardenSheet} sheet
 * @param {readonly string[]} expected
 * @param {number} rowNumber
 */
function assertHeaders_(sheet, expected, rowNumber) {
    const actual = firstDisplayRow_(
        sheet.getRange(rowNumber, 1, 1, expected.length)
    ).map((value) => value.trim());
    expected.forEach((header, index) => {
        if (actual[index] !== header) {
            throw new Error(
                `${sheet.getName()}!${columnName_(index + 1)}${rowNumber} must be "${header}".`
            );
        }
    });
}

/**
 * @param {GardenRange} saveCell
 * @param {string} message
 */
function markSaveError_(saveCell, message) {
    saveCell.setValue(false);
    saveCell.setBackground("#f4cccc");
    saveCell.setNote(`Not saved: ${message}`);
    SpreadsheetApp.getActive().toast(message, "Observation not saved", 8);
}

/**
 * @param {string} name
 * @param {string} cell
 */
function activateSheet_(name, cell) {
    const spreadsheet = SpreadsheetApp.getActive();
    const sheet = requireSheet_(spreadsheet, name);
    spreadsheet.setActiveSheet(sheet);
    sheet.setActiveSelection(cell);
}

/**
 * @param {number} columnNumber
 */
function columnName_(columnNumber) {
    let result = "";
    let value = columnNumber;
    while (value > 0) {
        const remainder = (value - 1) % 26;
        result = String.fromCodePoint(65 + remainder) + result;
        value = Math.floor((value - 1) / 26);
    }
    return result;
}

/**
 * Compare the current and last two completed watering cycles in one pot setup.
 * @param {GardenHistoryRow[]} history Native History A:AP, including dates.
 * @param {GardenCell} plantId Selected plant ID.
 * @param {GardenCell} potSetup Current Baselines pot setup.
 * @returns {GardenCell[][]}
 * @customfunction
 */
function GARDEN_CYCLE_COMPARISON(history, plantId, potSetup) {
    const timeZone =
        SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
    const projected = history.map((row) => [
        row[0] ?? "",
        row[1] ?? "",
        row[2] ?? "",
        row[3] ?? "",
        row[4] ?? "",
        row[10] ?? "",
        row[15] ?? "",
        row[29] ?? "",
        row[35] ?? "",
        row[40] ?? "",
        row[28] ?? "",
        row[34] ?? "",
        row[26] ?? "",
        row[30] ?? "",
    ]);
    return cycleComparisonRows_(projected, plantId, potSetup, new Date(), {
        recordsByPlant: dryDownRecordsByPlant_,
        cycles: dryDownCycles_,
        dateLabel: (days) =>
            Utilities.formatDate(
                new Date(days * 86400000),
                timeZone,
                "yyyy-MM-dd"
            ),
    });
}

/**
 * @param {GardenHistoryRow[]} history
 * @param {GardenCell} plantId
 * @param {GardenCell} potSetup
 * @param {Date} asOf
 * @param {{recordsByPlant: (history: GardenHistoryRow[]) => Map<string, DryDownRecord[]>, cycles: (records: DryDownRecord[]) => GardenDryDownCycle[], dateLabel: (unixDays: number) => string}} helpers
 * @returns {GardenCell[][]}
 */
function cycleComparisonRows_(history, plantId, potSetup, asOf, helpers) {
    const empty = [
        ["Days since watering", "", "", ""],
        ["", "", "", ""],
    ];
    const setup = Number(potSetup);
    if (
        !String(plantId).trim() ||
        !Number.isSafeInteger(setup) ||
        setup < 1 ||
        !Number.isFinite(asOf.getTime())
    )
        return empty;
    const millisecondsPerDay = 24 * 60 * 60 * 1000;
    const now = asOf.getTime() / millisecondsPerDay;
    const normalized = history.map((row) => {
        const copy = [...row];
        copy[0] =
            row[0] instanceof Date ? row[0].getTime() / millisecondsPerDay : 0;
        return copy;
    });
    const records = (
        helpers.recordsByPlant(normalized).get(String(plantId).trim()) ?? []
    ).filter(
        (record) =>
            record.setup === setup &&
            (record.date <= now || !Number.isFinite(record.date))
    );
    if (
        records.some(
            (record) =>
                ["Repot", "Water"].includes(record.event) &&
                (!Number.isFinite(record.date) || record.date <= 0)
        )
    )
        return empty;
    const ordered = records
        .filter((record) => Number.isFinite(record.date) && record.date > 0)
        .sort(
            (left, right) => left.date - right.date || left.index - right.index
        );
    const repot = ordered.findLast((record) => record.event === "Repot");
    const inSetup = ordered.filter(
        (record) =>
            !repot ||
            record.date > repot.date ||
            (record.date === repot.date &&
                (record.index >= repot.index ||
                    (record.save !== "" && record.save === repot.save)))
    );
    const selected = helpers.cycles(inSetup).slice(-3).reverse();
    // Cap by observation time before merging elapsed-day domains. A recent
    // short cycle must not be displaced by larger elapsed days in an old one.
    const visiblePoints = new Set(
        selected
            .flatMap((cycle) => cycle.points)
            .sort(
                (left, right) =>
                    right.date - left.date || right.index - left.index
            )
            .slice(0, 4999)
    );
    const headers = ["Days since watering", "", "", ""];
    /** @type {Map<number, GardenCell[]>} */
    const rows = new Map();
    for (const [index, cycle] of selected.entries()) {
        const role = ["Current", "Previous", "Older"][index] ?? "Older";
        headers[index + 1] = `${role} · ${helpers.dateLabel(cycle.water.date)}`;
        const points = cycle.points.filter((point) => visiblePoints.has(point));
        for (const point of points) {
            const elapsed = point.date - cycle.water.date;
            const values = rows.get(elapsed) ?? [elapsed, "", "", ""];
            values[index + 1] = point.weight;
            rows.set(elapsed, values);
        }
    }
    const entries = [...rows];
    return [
        headers,
        ...(rows.size > 0
            ? entries
                  .sort(([left], [right]) => left - right)
                  .map(([, row]) => row)
            : [["", "", "", ""]]),
    ];
}

/** @param {GardenSheet} history @param {boolean} [configureColumn] */
function ensureHistoryCareColumns_(history, configureColumn = false) {
    ensureHistoryGrid_(history);
    const start = GARDEN_LOGGER.historyCareStartColumn;
    const range = history.getRange(1, start, 1, HISTORY_CARE_HEADERS.length);
    const current = firstDisplayRow_(range).map(cleanText_);
    HISTORY_CARE_HEADERS.forEach((header, index) => {
        if (current[index] === header) return;
        const column = start + index;
        if (!isReplaceableGeneratedHeader_(current[index], column))
            throw new Error(
                `History!${columnName_(column)}1 must be "${header}".`
            );
        const destination = history.getRange(
            2,
            column,
            Math.max(1, history.getLastRow() - 1),
            1
        );
        if (
            destination.getValues().some((row) => row[0] !== "") ||
            destination.getFormulas().some((row) => row[0])
        )
            throw new Error(
                `History!${columnName_(column)} contains existing data; review before adding care events.`
            );
    });
    if (
        HISTORY_CARE_HEADERS.some((header, index) => current[index] !== header)
    ) {
        range.setValues([[...HISTORY_CARE_HEADERS]]);
        clearCareColumnValidations_(history, [
            ...Array.from({ length: 45 }, () => ""),
            ...HISTORY_CARE_HEADERS,
        ]);
    }
    if (!configureColumn) return;
    configureCareColumns_(history, [
        ...Array.from({ length: 45 }, () => ""),
        ...HISTORY_CARE_HEADERS,
    ]);
    const rows = Math.max(1, history.getMaxRows() - 1);
    history
        .getRange(2, 47, rows, 1)
        .setDataValidation(
            SpreadsheetApp.newDataValidation()
                .requireNumberGreaterThan(0)
                .setAllowInvalid(false)
                .build()
        )
        .setNumberFormat("0.##");
    history
        .getRange(2, 51, rows, 1)
        .setDataValidation(
            SpreadsheetApp.newDataValidation()
                .requireNumberGreaterThanOrEqualTo(-273.15)
                .setAllowInvalid(false)
                .build()
        )
        .setNumberFormat("0.##");
}

const HISTORY_CARE_FIELDS = Object.freeze(
    /** @type {const} */ ([
        "mistTargets",
        "mistAmountMl",
        "mistDetails",
        "moveFrom",
        "moveTo",
        "temperatureC",
        "temperatureTarget",
        "temperatureUnit",
        "environmentAspect",
        "environmentFrom",
        "environmentTo",
        "propagationMethod",
        "propagationDetails",
        "supportAction",
        "supportDetails",
        "leafTemperatureC",
        "leafTemperatureUnit",
        "leafAirTemperatureC",
        "leafAirTemperatureUnit",
        "leafHumidity",
        "leafVpd",
        "leafVpdSource",
    ])
);
const HISTORY_CARE_EVENTS = Object.freeze([
    "Mist",
    "Mist",
    "Mist",
    "Move",
    "Move",
    "Temperature",
    "Temperature",
    "Temperature",
    "Environment",
    "Environment",
    "Environment",
    "Propagate",
    "Propagate",
    "Support",
    "Support",
    "Leaf VPD",
    "Leaf VPD",
    "Leaf VPD",
    "Leaf VPD",
    "Leaf VPD",
    "Leaf VPD",
    "Leaf VPD",
]);
/** @param {GardenObservationDetails} details @param {string} event */
function historyCareRow_(details, event) {
    return HISTORY_CARE_FIELDS.map((field, index) => {
        const value = details[field];
        if (HISTORY_CARE_EVENTS[index] !== event) return "";
        return typeof value === "number" ? value : safeSheetText_(value);
    });
}
/** @param {unknown} value @param {readonly string[]} options @param {string} label */
function requiredCareChoice_(value, options, label) {
    const text = cleanText_(value);
    if (!options.includes(text))
        throw new Error(`${label}: choose ${options.join(", ")}.`);
    return text;
}
/** @param {unknown} value @param {string} label */
function requiredCareText_(value, label) {
    const text = cleanText_(value);
    if (!text) throw new Error(`${label} is required.`);
    return text;
}
/** @param {GardenObservationDetails} details @param {GardenEventDetailPayload | null | undefined} payload @param {string[]} events */
function addCareDetails_(details, payload, events) {
    if (events.includes("Leaf VPD")) addLeafVpdDetails_(details, payload);
    if (events.includes("Mist")) addMistDetails_(details, payload);
    if (events.includes("Move")) {
        details.moveFrom = cleanText_(payload?.moveFrom);
        details.moveTo = requiredCareText_(payload?.moveTo, "New location");
    }
    if (events.includes("Temperature"))
        addTemperatureDetails_(details, payload);
    if (events.includes("Environment")) {
        details.environmentAspect = requiredCareChoice_(
            payload?.environmentAspect,
            ENVIRONMENT_ASPECT_OPTIONS,
            "Environment aspect"
        );
        details.environmentFrom = cleanText_(payload?.environmentFrom);
        details.environmentTo = requiredCareText_(
            payload?.environmentTo,
            "New setting"
        );
    }
    if (events.includes("Propagate")) {
        details.propagationMethod = requiredCareChoice_(
            payload?.propagationMethod,
            PROPAGATION_METHOD_OPTIONS,
            "Propagation method"
        );
        details.propagationDetails = requiredCareText_(
            payload?.propagationDetails,
            "Propagation details"
        );
    }
    if (events.includes("Support")) {
        details.supportAction = requiredCareChoice_(
            payload?.supportAction,
            SUPPORT_ACTION_OPTIONS,
            "Support action"
        );
        details.supportDetails = requiredCareText_(
            payload?.supportDetails,
            "Support details"
        );
    }
}
/** @param {GardenObservationDetails} details @param {GardenEventDetailPayload | null | undefined} payload */
function addMistDetails_(details, payload) {
    const selected = appSheetEventList_(payload?.mistTargets);
    if (
        !selected.length ||
        selected.some((target) => !MIST_TARGET_OPTIONS.includes(target))
    )
        throw new Error("Choose at least one listed mist target.");
    details.mistTargets = MIST_TARGET_OPTIONS.filter((target) =>
        selected.includes(target)
    ).join(", ");
    const amount = payload?.mistAmountMl;
    if (
        amount !== undefined &&
        amount !== null &&
        typeof amount !== "string" &&
        typeof amount !== "number"
    )
        throw new Error("Mist amount must be a positive finite number.");
    details.mistAmountMl = optionalPositiveNumber_(amount, "Mist amount");
    details.mistDetails = cleanText_(payload?.mistDetails);
    if (selected.includes("Other") && !details.mistDetails)
        throw new Error("Describe the other mist target.");
}

/** @param {GardenObservationDetails} details @param {GardenEventDetailPayload | null | undefined} payload */
function addTemperatureDetails_(details, payload) {
    const raw = payload?.temperature;
    if (
        (typeof raw !== "string" && typeof raw !== "number") ||
        String(raw).trim() === "" ||
        !Number.isFinite(Number(raw))
    )
        throw new Error("Enter a finite temperature reading.");
    details.temperatureUnit = requiredCareChoice_(
        payload?.temperatureUnit,
        ["C", "F"],
        "Temperature unit"
    );
    details.temperatureTarget = requiredCareChoice_(
        payload?.temperatureTarget,
        TEMPERATURE_TARGET_OPTIONS,
        "Temperature target"
    );
    const converted =
        details.temperatureUnit === "F"
            ? ((Number(raw) - 32) * 5) / 9
            : Number(raw);
    if (converted < -273.15)
        throw new Error("Temperature cannot be below absolute zero.");
    details.temperatureC = converted;
}

/** @param {unknown} value @param {string} label @returns {GardenOptionalNumber} */
function leafOptionalNumber_(value, label) {
    if (value === undefined || value === null || value === "") return "";
    if (
        (typeof value !== "number" && typeof value !== "string") ||
        String(value).trim() === "" ||
        !Number.isFinite(Number(value))
    )
        throw new Error(`${label} must be a finite number.`);
    return Number(value);
}

/** @param {unknown} value @param {unknown} unit @param {string} label @returns {{value: GardenOptionalNumber, unit: string}} */
function leafTemperature_(value, unit, label) {
    const entered = leafOptionalNumber_(value, label);
    if (entered === "") return { value: "", unit: "" };
    const entryUnit = requiredCareChoice_(unit, ["C", "F"], `${label} unit`);
    const celsius = entryUnit === "F" ? ((entered - 32) * 5) / 9 : entered;
    if (celsius < -50 || celsius > 100)
        throw new Error(
            `${label} must be within the supported -50 to 100 °C range.`
        );
    return { value: celsius, unit: entryUnit };
}

/** @param {string | undefined} source */
function leafReadingProvenance_(source) {
    if (source === "Device")
        return { quality: "Measured", method: "VPD meter" };
    if (source === "Calculated")
        return { quality: "Estimated", method: "Leaf temperature + air/RH" };
    return { quality: "Measured", method: "IR thermometer" };
}

/** @param {GardenObservationDetails} details @param {GardenEventDetailPayload | null | undefined} payload */
function addLeafVpdDetails_(details, payload) {
    const source = requiredCareChoice_(
        cleanText_(payload?.leafVpdSource) || "Calculated",
        ["Device", "Calculated"],
        "Leaf VPD source"
    );
    const leaf = leafTemperature_(
        payload?.leafTemperature,
        payload?.leafTemperatureUnit,
        "Leaf temperature"
    );
    const air = leafTemperature_(
        payload?.leafAirTemperature,
        payload?.leafAirTemperatureUnit,
        "Paired air temperature"
    );
    const humidity = leafOptionalNumber_(
        payload?.leafHumidity,
        "Paired relative humidity"
    );
    const direct = leafOptionalNumber_(payload?.leafVpd, "Leaf VPD");
    if (humidity !== "" && (humidity < 0 || humidity > 100))
        throw new Error("Paired relative humidity must be between 0 and 100%.");
    details.leafTemperatureC = leaf.value;
    details.leafTemperatureUnit = leaf.unit;
    details.leafAirTemperatureC = air.value;
    details.leafAirTemperatureUnit = air.unit;
    details.leafHumidity = humidity;
    if (source === "Device") {
        if (direct === "" || direct < 0)
            throw new Error(
                "Device Leaf VPD requires a nonnegative reading in kPa."
            );
        details.leafVpd = direct;
        details.leafVpdSource = "Device";
        return;
    }
    if (direct !== "")
        throw new Error(
            "Calculated Leaf VPD must not include a supplied VPD reading."
        );
    if (leaf.value === "")
        throw new Error("Calculated Leaf VPD requires a leaf temperature.");
    if ((air.value === "") !== (humidity === ""))
        throw new Error(
            "Pair the same observation's air temperature and relative humidity, or leave both blank."
        );
    details.leafVpd = "";
    details.leafVpdSource = "Not calculated";
    if (typeof air.value === "number" && typeof humidity === "number") {
        /** @param {number} temperature */
        const saturation = (temperature) =>
            0.6108 * Math.exp((17.27 * temperature) / (temperature + 237.3));
        details.leafVpd =
            Math.round(
                (saturation(leaf.value) -
                    (humidity / 100) * saturation(air.value)) *
                    10000
            ) / 10000;
        details.leafVpdSource = "Calculated";
    }
}

/**
 * Read-only environmental observations. No volatile custom-function input.
 * @param {GardenHistoryRow[]} history Native History A:BH.
 * @returns {GardenCell[][]}
 * @customfunction
 */
function GARDEN_ENVIRONMENT_READINGS(history) {
    return environmentRows_(history, new Date(), {
        corrections: historyCorrectionContext_,
        active: activeHistoryRow_,
        timestamp: webHistoryTimestamp_,
    });
}

/**
 * @param {GardenHistoryRow[]} history
 * @param {Date} asOf
 * @param {{corrections: (rows: GardenHistoryRow[]) => {order: number[], superseded: Set<number>}, active: (row: GardenHistoryRow) => boolean, timestamp: (value: unknown) => number}} helpers
 * @returns {GardenCell[][]}
 */
function environmentRows_(history, asOf, helpers) {
    const context = helpers.corrections(history);
    return [
        [
            "Observed at",
            "Plant ID",
            "Event",
            "Estimated PPFD (µmol/m²/s)",
            "Illuminance (lux)",
            "Relative humidity (%)",
            "Recorded quality",
            "Recorded method",
            "Original notes / location",
            "Observation ID",
            "Air temperature (°C)",
            "Soil temperature (°C)",
        ],
        ...history
            .map((row, index) => ({
                index,
                // The canonical correction resolver maps every History row to
                // a numeric order, including invalid or missing lineage.
                order: /** @type {number} */ (context.order[index]),
                row,
                time: helpers.timestamp(row[0]),
            }))
            .filter(
                ({ index, row, time }) =>
                    helpers.active(row) &&
                    !context.superseded.has(index) &&
                    time > 0 &&
                    time <= asOf.getTime() &&
                    typeof row[1] === "string" &&
                    row[1].trim() !== "" &&
                    ["Humidity", "Light", "Temperature"].includes(
                        String(row[2])
                    )
            )
            .sort(
                (a, b) =>
                    a.time - b.time || a.order - b.order || a.index - b.index
            )
            .map(({ row }) => [
                // Eligibility above establishes the date, plant ID and event.
                ...row.slice(0, 3),
                row[2] === "Light" ? environmentNumber(row[43]) : "",
                row[2] === "Light" ? environmentNumber(row[44]) : "",
                row[2] === "Humidity" ? environmentNumber(row[42], 100) : "",
                row[28] ?? "",
                row[34] ?? "",
                row[8] ?? "",
                row[26] ?? "",
                row[2] === "Temperature" && row[51] === "Air"
                    ? environmentNumber(row[50], Infinity, -Infinity)
                    : "",
                row[2] === "Temperature" && row[51] === "Soil"
                    ? environmentNumber(row[50], Infinity, -Infinity)
                    : "",
            ])
            .filter((row) =>
                [3, 4, 5, 10, 11].some((column) => row[column] !== "")
            ),
    ];
}

/** @param {GardenCell | undefined} value @param {number} [maximum] @param {number} [minimum] */
function environmentNumber(value, maximum = Infinity, minimum = 0) {
    return typeof value === "number" &&
        Number.isFinite(value) &&
        value >= minimum &&
        value <= maximum
        ? value
        : "";
}

/**
 * Latest-location evidence, independent of pot setup and watering.
 * @param {GardenHistoryRow[]} history Native History A:BH.
 * @returns {GardenCell[][]}
 * @customfunction
 */
function GARDEN_RECORDED_LOCATIONS(history) {
    return recordedLocationRows_(history, new Date(), {
        corrections: historyCorrectionContext_,
        active: activeHistoryRow_,
        timestamp: webHistoryTimestamp_,
    });
}

/**
 * @param {GardenHistoryRow[]} history
 * @param {Date} asOf
 * @param {{corrections: (rows: GardenHistoryRow[]) => {order: number[], superseded: Set<number>}, active: (row: GardenHistoryRow) => boolean, timestamp: (value: unknown) => number}} helpers
 * @returns {GardenCell[][]}
 */
function recordedLocationRows_(history, asOf, helpers) {
    const context = helpers.corrections(history);
    return [
        [
            "Observed at",
            "Plant ID",
            "Previous location",
            "Recorded location",
            "Observation ID",
        ],
        ...history
            .map((row, index) => ({
                index,
                order: context.order[index] ?? index,
                row,
                time: helpers.timestamp(row[0]),
            }))
            .filter(
                ({ index, row, time }) =>
                    helpers.active(row) &&
                    !context.superseded.has(index) &&
                    time > 0 &&
                    time <= asOf.getTime() &&
                    typeof row[1] === "string" &&
                    row[1].trim() !== "" &&
                    row[2] === "Move" &&
                    typeof row[49] === "string" &&
                    row[49].trim() !== ""
            )
            .sort(
                (a, b) =>
                    a.time - b.time || a.order - b.order || a.index - b.index
            )
            .map(({ row }) => [
                row[0],
                row[1],
                row[48] ?? "",
                row[49],
                row[26] ?? "",
            ]),
    ];
}

/** @param {GardenSheet} sheet @param {readonly string[]} headers */
function configureCareColumns_(sheet, headers) {
    clearCareColumnValidations_(sheet, headers);
    const rows = Math.max(1, sheet.getMaxRows() - 1);
    /** @type {[string, readonly string[]][]} */
    const choices = [
        ["Temperature target", TEMPERATURE_TARGET_OPTIONS],
        ["Temperature entry unit", ["C", "F"]],
        ["Leaf temperature entry unit", ["C", "F"]],
        ["Paired air temperature entry unit", ["C", "F"]],
        ["Leaf VPD source", ["Device", "Calculated", "Not calculated"]],
        ["Environment aspect", ENVIRONMENT_ASPECT_OPTIONS],
        ["Propagation method", PROPAGATION_METHOD_OPTIONS],
        ["Support action", SUPPORT_ACTION_OPTIONS],
    ];
    choices.forEach(([header, options]) => {
        const column = headers.indexOf(header) + 1;
        if (column)
            sheet.getRange(2, column, rows, 1).setDataValidation(
                SpreadsheetApp.newDataValidation()
                    .requireValueInList([...options], true)
                    .setAllowInvalid(false)
                    .build()
            );
    });
    const leafTemperatures = [
        "Leaf temperature",
        "Paired air temperature",
        "Leaf temperature (°C)",
        "Paired air temperature (°C)",
    ];
    leafTemperatures.forEach((header) => {
        const column = headers.indexOf(header) + 1;
        if (column)
            sheet
                .getRange(2, column, rows, 1)
                .setDataValidation(
                    SpreadsheetApp.newDataValidation()
                        .requireNumberBetween(
                            header.endsWith("(°C)") ? -50 : -58,
                            header.endsWith("(°C)") ? 100 : 212
                        )
                        .setAllowInvalid(false)
                        .build()
                )
                .setNumberFormat("0.####");
    });
    const leafHumidityColumn =
        headers.indexOf("Paired relative humidity (%)") + 1;
    if (leafHumidityColumn)
        sheet
            .getRange(2, leafHumidityColumn, rows, 1)
            .setDataValidation(
                SpreadsheetApp.newDataValidation()
                    .requireNumberBetween(0, 100)
                    .setAllowInvalid(false)
                    .build()
            )
            .setNumberFormat("0.##");
    const leafVpdColumn = headers.indexOf("Leaf VPD (kPa)") + 1;
    if (leafVpdColumn) {
        const range = sheet
            .getRange(2, leafVpdColumn, rows, 1)
            .setNumberFormat("0.####");
        if (headers.includes("Leaf temperature"))
            range.setDataValidation(
                SpreadsheetApp.newDataValidation()
                    .requireNumberGreaterThanOrEqualTo(0)
                    .setAllowInvalid(false)
                    .build()
            );
    }
    const amountColumn = headers.indexOf("Mist amount (mL)") + 1;
    if (amountColumn)
        sheet
            .getRange(2, amountColumn, rows, 1)
            .setDataValidation(
                SpreadsheetApp.newDataValidation()
                    .requireNumberGreaterThan(0)
                    .setAllowInvalid(false)
                    .build()
            )
            .setNumberFormat("0.##");
    const temperatureColumn = headers.indexOf("Temperature") + 1;
    if (temperatureColumn)
        sheet
            .getRange(2, temperatureColumn, rows, 1)
            .setDataValidation(
                SpreadsheetApp.newDataValidation()
                    .requireNumberGreaterThanOrEqualTo(-459.67)
                    .setAllowInvalid(false)
                    .build()
            )
            .setNumberFormat("0.##");
}

/**
 * Appended Sheets columns inherit the old last-column validation. Only these
 * contract-owned care columns may be cleared; earlier owner rules stay intact.
 * @param {GardenSheet} sheet
 * @param {readonly string[]} headers
 */
function clearCareColumnValidations_(sheet, headers) {
    const first = headers.indexOf("Mist targets") + 1;
    if (!first) return;
    sheet
        .getRange(
            2,
            first,
            Math.max(1, sheet.getMaxRows() - 1),
            headers.length - first + 1
        )
        .clearDataValidations();
}
