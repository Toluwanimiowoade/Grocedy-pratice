export const nairaToKobo = (naira: number): number => Math.round(naira * 100);

export const koboToNaira = (kobo: number): number => Math.round(kobo) / 100;
