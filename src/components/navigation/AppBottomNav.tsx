import { usePathname, useRouter } from 'expo-router';
import { memo } from 'react';

import { BottomTabBar } from './BottomTabBar';
import { TAB_ITEMS, TAB_ROUTES } from './tabItems';

/**
 * Connects the presentational `BottomTabBar` to expo-router: derives the
 * active tab from the current path and navigates on press. Tabs without a
 * built screen yet are inert.
 */
export const AppBottomNav = memo(function AppBottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  const activeKey =
    TAB_ITEMS.find((t) => pathname.startsWith(`/${t.key}`))?.key ?? 'home';

  return (
    <BottomTabBar
      items={TAB_ITEMS}
      activeKey={activeKey}
      onChange={(key) => {
        const route = TAB_ROUTES[key];
        if (!route || key === activeKey) return;
        // The create "+" opens a modal (push); real tabs swap in place (replace).
        if (key === 'create') {
          router.push(route as never);
        } else {
          router.replace(route as never);
        }
      }}
    />
  );
});
