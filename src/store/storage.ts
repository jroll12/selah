import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

/** Local persistence for all stores. AsyncStorage maps to localStorage on web. */
export const storage = createJSONStorage(() => AsyncStorage);
