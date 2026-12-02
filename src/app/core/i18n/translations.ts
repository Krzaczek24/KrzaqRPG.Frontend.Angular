import pl from './languages/pl.json';
import uk from './languages/uk.json';
import en from './languages/en.json';

export type Language = 'pl' | 'uk' | 'en';

export interface Translations {
    languageLabel: string;
    authNavigationLabel: string;
    brandTagline: string;
    welcome: string;
    heading: string;
    intro: string;
    loginTab: string;
    registerTab: string;
    worldMap: string;
    mapControls: string;
    mapCursorCoordinates: string;
    copyRecentMapCoordinates: string;
    travelPanel: string;
    currentArea: string;
    currentAreaUnavailable: string;
    travelRoute: string;
    travelStartedAt: string;
    travelExpectedEndAt: string;
    cancelTravel: string;
    cancellingTravel: string;
    cancelTravelConfirmationTitle: string;
    cancelTravelConfirmationMessage: string;
    confirmCancelTravel: string;
    continueTravel: string;
    travelCancellationFailed: string;
    travelPlanningRefreshFailed: string;
    currentTravelArea: string;
    travelDestinationArea: string;
    visitedTravelArea: string;
    upcomingTravelArea: string;
    travelRouteLoading: string;
    travelRouteUnavailable: string;
    travelDetailsUnavailable: string;
    selectedPaths: string;
    noSelectedPaths: string;
    removeSelectedPath: string;
    availableTravelAreas: string;
    noAvailableTravelAreas: string;
    totalTravelTime: string;
    travelTimeLoading: string;
    travelTimeUnavailable: string;
    beginTravel: string;
    beginningTravel: string;
    travelStarted: string;
    zoomIn: string;
    zoomOut: string;
    resetMapView: string;
    inventory: string;
    options: string;
    logout: string;
    sessionDuration: string;
    totalPlaytime: string;
    paletteLabel: string;
    timeFormatLabel: string;
    dateFormatLabel: string;
    dateFormatYearToken: string;
    timeFormat12Hour: string;
    timeFormat24Hour: string;
    paletteArcane: string;
    paletteForest: string;
    paletteEmber: string;
    paletteOcean: string;
    paletteRoyal: string;
    paletteTavern: string;
    footerTagline: string;
    loginLabel: string;
    usernamePlaceholder: string;
    passwordLabel: string;
    loginPasswordPlaceholder: string;
    rememberMe: string;
    rememberDescription: string;
    loginSubmit: string;
    registerUsernamePlaceholder: string;
    registerPasswordPlaceholder: string;
    passwordConfirmationLabel: string;
    passwordConfirmationPlaceholder: string;
    registerSubmit: string;
    requiredField: string;
}

export const TRANSLATIONS: Record<Language, Translations> = { pl, uk, en };

export const LANGUAGES: readonly Language[] = ['pl', 'uk', 'en'];

export function isLanguage(value: string): value is Language {
    return LANGUAGES.some((language) => language === value);
}
