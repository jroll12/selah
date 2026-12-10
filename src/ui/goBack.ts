import { router } from 'expo-router';

/** Back, or the Library when there is no history (deep link, web refresh). */
export function goBack(): void {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
