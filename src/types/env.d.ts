/// <reference types="expo/types" />

declare namespace NodeJS {
  interface ProcessEnv {
    /** "1" in preview builds and the web preview: shows the dev menu and frame meter. */
    EXPO_PUBLIC_DEV_MENU?: string;
  }
}
