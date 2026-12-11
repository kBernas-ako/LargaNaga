import { LanguageCode } from '../types';

export const TRANSLATIONS: Record<
  LanguageCode,
  {
    tagline: string;
    welcomeTitle: string;
    continueGuest: string;
    login: string;
    createAccount: string;
    whereTo: string;
    savedPlaces: string;
    fromLabel: string;
    toLabel: string;
    chooseDestination: string;
    findRoutes: string;
    passengerType: string;
    transportOptions: string;
    startRide: string;
    arrivedTitle: string;
    rateTrip: string;
    thankYou: string;
    profile: string;
    nagaOnlyBadge: string;
  }
> = {
  en: {
    tagline: 'Making Every Ride Easier and Safe',
    welcomeTitle: 'Welcome to Larga Naga',
    continueGuest: 'Continue as Guest',
    login: 'Log In',
    createAccount: 'Create Account',
    whereTo: 'Where to in Naga?',
    savedPlaces: 'Saved trips',
    fromLabel: 'From',
    toLabel: 'To',
    chooseDestination: 'Choose destination',
    findRoutes: 'Find Routes',
    passengerType: 'Passenger Type',
    transportOptions: 'Transportation Options',
    startRide: 'Start Ride Simulation',
    arrivedTitle: "You've arrived at your destination",
    rateTrip: 'Rate your trip',
    thankYou: 'THANK YOU FOR USING LARGA NAGA!',
    profile: 'Profile & Settings',
    nagaOnlyBadge: 'Naga City Map Only',
  },
  fil: {
    tagline: 'Mas Madali at Ligtas ang Bawat Biyahe',
    welcomeTitle: 'Maligayang Pagdating sa Larga Naga',
    continueGuest: 'Magpatuloy bilang Bisita',
    login: 'Mag-Log In',
    createAccount: 'Gumawa ng Account',
    whereTo: 'Saan sa Naga?',
    savedPlaces: 'Mga Naka-save',
    fromLabel: 'Mula sa',
    toLabel: 'Papunta sa',
    chooseDestination: 'Pumili ng destinasyon',
    findRoutes: 'Hanapin ang Ruta',
    passengerType: 'Uri ng Pasahero',
    transportOptions: 'Mga Opsyon sa Sakayan',
    startRide: 'Simulan ang Biyahe',
    arrivedTitle: 'Nakarating ka na sa iyong destinasyon',
    rateTrip: 'I-rate ang iyong biyahe',
    thankYou: 'SALAMAT SA PAGGAMIT NG LARGA NAGA!',
    profile: 'Profile at Settings',
    nagaOnlyBadge: 'Mapa ng Naga City Lamang',
  },
  bik: {
    tagline: 'Mas Pasilon asin Ligtas an Lambang Byahe',
    welcomeTitle: 'Marhay na Pag-abot sa Larga Naga',
    continueGuest: 'Magpadagos bilang Bisita',
    login: 'Mag-Log In',
    createAccount: 'Magibo nin Account',
    whereTo: 'Sain sa Naga?',
    savedPlaces: 'Mga Naka-save',
    fromLabel: 'Hali sa',
    toLabel: 'Paduman sa',
    chooseDestination: 'Magpili nin destinasyon',
    findRoutes: 'Hanapon an Ruta',
    passengerType: 'Klase nin Pasahero',
    transportOptions: 'Mga Opsyon nin Lunadan',
    startRide: 'Pun-an an Byahe',
    arrivedTitle: 'Nakaabot ka na sa saimong destinasyon',
    rateTrip: 'I-rate an saimong byahe',
    thankYou: 'DIOS MABALOS SA PAGGAMIT KAN LARGA NAGA!',
    profile: 'Profile asin Settings',
    nagaOnlyBadge: 'Mapa kan Naga City Sana',
  },
};
