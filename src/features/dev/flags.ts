/**
 * The dev menu is on in development and in preview builds (EXPO_PUBLIC_DEV_MENU=1),
 * and off in production builds. A preview build is a release build, so __DEV__ alone
 * would hide it from the person testing.
 */
export const DEV_MENU_ENABLED = __DEV__ || process.env.EXPO_PUBLIC_DEV_MENU === '1';
