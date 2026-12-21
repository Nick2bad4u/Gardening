import type { Window } from "happy-dom";

import type { LoggerCorrectionApi } from "./logger-correction-fixtures.js";
import type {
    WebHistoryFilters,
    WebRecentObservation,
    WebWeightSeries,
} from "./logger-workflow-fixtures.js";

export interface ActionContext {
    details: Record<
        string,
        | boolean
        | number
        | string
    >;
    height?: MeasurementContext;
    method: string;
    observationId: string;
    observedAt: string;
    potSetup: number;
    quality: string;
    width?: MeasurementContext;
}

export interface AnalyticsReadOptions {
    dateTimeRenderOption: "FORMATTED_STRING" | "SERIAL_NUMBER";
    majorDimension: "ROWS";
    ranges: string[];
    valueRenderOption: "UNFORMATTED_VALUE";
}

export interface AnalyticsReadResponse {
    spreadsheetId: string;
    valueRanges: {
        majorDimension: string;
        range: string;
        values?: CellValue[][];
    }[];
}

export interface Bootstrap {
    actionContextsAvailable?: boolean;
    dayKey?: string;
    dayStartHour?: number;
    events: string[];
    historyCapacity?: {
        remainingRows: number;
        supportedLastRow: number;
        supportedObservationRows: number;
        usedRows: number;
    };
    links: Record<string, string>;
    plants: PlantSummary[];
    recent: (Record<string, number | string> | WebRecentObservation)[];
    serverTime: string;
    timeZone?: string;
    version: string;
    wateringAgesAvailable?: boolean;
    weighedTodayPlantIds?: string[];
    workbookCalculation?: { calculatedAt?: string; status: string };
}

export type CellValue =
    | boolean
    | Date
    | null
    | number
    | string
    | undefined;

export interface LoggerOptions {
    batchSaveStatus?: ((request: ObservationPayload) => string) | string;
    bootstrapBehavior?: ScriptBehaviors["getWebAppBootstrap"];
    bootstrapData?: Bootstrap;
    configureWindow?: (window: Window) => void;
    matchMediaUnavailable?: boolean;
    nutrientApiAvailable?: boolean;
    nutrientBehaviors?: Pick<
        ScriptBehaviors,
        "saveWebNutrientDose" | "syncWebNutrientPreferences"
    >;
    online?: boolean;
    pendingSave?: object;
    saveStatus?: string;
    storage?: Record<string, string>;
    storageUnavailable?: boolean;
}

export interface MeasurementContext {
    entryUnit: string;
    method: string;
    observedAt: string;
    quality: string;
    valueCm: number;
}

export interface NutrientPreferences {
    doses: Record<string, string>;
    product: string;
}

export interface ObservationPayload {
    condition?: string;
    environmentAspect?: string;
    environmentFrom?: string;
    environmentTo?: string;
    events?: string[];
    expectedCount?: number;
    flowerCount?: string;
    flowerDetails?: string;
    height?: string;
    leafAirTemperature?: number | string;
    leafAirTemperatureC?: number | string;
    leafAirTemperatureUnit?: string;
    leafHumidity?: number | string;
    leafTemperature?: number | string;
    leafTemperatureC?: number | string;
    leafTemperatureUnit?: string;
    leafVpd?: number | string;
    leafVpdSource?: string;
    lux?: number | string;
    measurementMethod?: string;
    measurementQuality?: string;
    measurementUnit?: string;
    mistAmountMl?: number | string;
    mistDetails?: string;
    mistTargets?: string | string[];

    moveFrom?: string;
    moveTo?: string;
    notes?: string;
    nutrientAmount?: string;
    nutrientProduct?: string;
    nutrientsUsed?: string;
    observedAt?: string;
    pestIssue?: string;
    pestTreatment?: string;
    photoUrl?: string;
    plantId?: string;
    plantIds?: string[];
    potSetup?: string;
    potSize?: string;
    ppfd?: number | string;
    propagationDetails?: string;
    propagationMethod?: string;
    relativeHumidity?: number | string;
    requestId: string;
    rotationByPlant?: Record<string, RotationEndpoints>;
    rotationDegrees?: string;
    rotationFromFacing?: string;
    rotationToFacing?: string;
    supportAction?: string;
    supportDetails?: string;
    temperature?: number | string;
    temperatureC?: number | string;
    temperatureTarget?: string;
    temperatureUnit?: string;
    weight?: string;
    weightState?: string;
    width?: string;
}

export interface PlantSummary {
    actionContexts?: Record<string, ActionContext>;
    activitySummary?: {
        averageDryDownGramsPerDay: "" | number;
        averageWaterIntervalDays: "" | number;
        dryDownDays: "" | number;
        dryDownReadingCount: number;
        recentDryDownDays: "" | number;
        recentDryDownGramsPerDay: "" | number;
        totalMeasurements: number;
        totalWaterings: number;
        totalWeights: number;
        waterIntervalCount: number;
    };
    currentImageUrl?: string;
    currentLocation?: string;
    currentPotSize: string;
    daysSinceWater: number | string;
    dryForecastBasis?: string;
    dryForecastWindow?: string;
    dryOrLowestWeight: number | string;
    dryOrLowestWeightBasis: string;
    dryOrLowestWeightDate: string;
    fieldGuideUrl: string;
    historyUrl: string;
    id: string;
    label: string;
    lastWatered: string;
    lastWateredDayKey?: string;
    lastWateredNutrientStreakCount?: number;
    lastWateredNutrientsUsed?:
        | ""
        | "No"
        | "Yes";
    latestAirTemperature?: "" | number;
    latestAirTemperatureAt?: string;
    latestLightAt?: string;
    latestLux?: "" | number;
    latestLuxAt?: string;
    latestPpfd?: "" | number;
    latestPpfdAt?: string;
    latestRelativeHumidity?: "" | number;
    latestRelativeHumidityAt?: string;
    latestSoilTemperature?: "" | number;
    latestSoilTemperatureAt?: string;
    latestWeight: number | string;
    latestWeightAt?: string;
    name: string;
    nextDryCheck?: string;
    nurseryLabelImageUrl?: string;
    potSetup: number;
    recommendedWaterDate?: string;
    rotationFacing?: RotationFacing;
    scientificName: string;
    wateringGuidance?: string;
    weightSeries?: WebWeightSeries;
}

export interface QueuedObservation {
    addedAt: string;
    attemptedAt?: string;
    error?: string;
    payload: Omit<ObservationPayload, "requestId">;
    requestId: string;
}

export interface RotationEndpoints {
    rotationDegrees?: number | string;
    rotationFromFacing?: string;
    rotationToFacing: string;
}

export interface RotationFacing {
    degrees?: number;
    facing: string;
    fromFacing?: string;
    lastTurn?: {
        degrees: number;
        facing: string;
        fromFacing: string;
        observedAt: string;
    };
    observationId: string;
    observedAt: string;
    potSetup: number;
}

export interface ScriptArguments {
    getRecentWebObservations: [limit: number, filters?: WebHistoryFilters];
    getWebAppBootstrap: [];
    getWebBatchSaveStatus: [requests: ObservationPayload[]];
    getWebCorrectionEntry: Parameters<
        LoggerCorrectionApi["getWebCorrectionEntry"]
    >;
    getWebCorrectionStatus: Parameters<
        LoggerCorrectionApi["getWebCorrectionStatus"]
    >;
    getWebSaveStatus: [request: ObservationPayload];
    previewWebObservationCorrection: Parameters<
        LoggerCorrectionApi["previewWebObservationCorrection"]
    >;
    recalculateGardenWorkbook: [];
    saveBulkCareObservation: [payload: ObservationPayload];
    saveWebNutrientDose: [
        payload: { amount: string; expectedAmount: string; product: string },
    ];
    saveWebObservation: [payload: ObservationPayload];
    saveWebObservationBatch: [payloads: ObservationPayload[]];
    saveWebObservationCorrection: Parameters<
        LoggerCorrectionApi["saveWebObservationCorrection"]
    >;
    syncWebNutrientPreferences: [legacy?: null | NutrientPreferences];
}

export type ScriptBehaviors = {
    [M in keyof ScriptArguments]?: (handlers: ScriptHandlers<M>) => void;
};

export type ScriptCall = {
    [M in keyof ScriptArguments]: { args: ScriptArguments[M]; method: M };
}[keyof ScriptArguments];

export interface ScriptHandlers<M extends keyof ScriptArguments> {
    args: ScriptArguments[M];
    failure: (error: unknown) => void;
    // These are runtime response boundaries: malformed responses are intentional
    // test inputs, and the real client is responsible for checking their shape.
    success: (response: unknown) => void;
}
