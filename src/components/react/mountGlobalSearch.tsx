import { createRoot } from 'react-dom/client'
import GlobalSearch from './GlobalSearch'

/** 意图懒加载入口：layout.ts 在用户 hover/focus/点击/⌘K 时动态 import。 */
export function mountGlobalSearch(
  container: HTMLElement,
  searchHref: string,
  triggerId: string,
  autoOpen: boolean,
) {
  createRoot(container).render(
    <GlobalSearch searchHref={searchHref} externalTriggerId={triggerId} autoOpen={autoOpen} />,
  )
}
