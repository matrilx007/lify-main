'use client'
import Link from 'next/link'
import classNames from '@/utils/classnames'
import type { RemixiconComponentType } from '@remixicon/react'

export type NavIcon = React.ComponentType<
React.PropsWithoutRef<React.ComponentProps<'svg'>> & {
  title?: string | undefined
  titleId?: string | undefined
}> | RemixiconComponentType

export type NavLinkProps = {
  name: string
  href: string
  iconMap: {
    selected: NavIcon
    normal: NavIcon
  }
  expand: boolean
  activated: boolean
}

export default function NavLink({
  name,
  href,
  iconMap,
  expand,
  activated,
}: NavLinkProps) {
  const NavIcon = activated ? iconMap.selected : iconMap.normal

  return (
    <Link
      key={name}
      href={href}
      className={classNames(
        activated ? 'bg-components-panel-on-panel-item-bg text-[#FFB300] font-semibold' : 'text-components-menu-item-text hover:bg-components-panel-on-panel-item-bg-hover hover:text-components-menu-item-text-hover',
        'group flex items-center h-9 rounded-md py-2 text-sm font-normal transition-all',
        expand ? 'px-3' : 'px-2.5',
      )}
      title={!expand ? name : ''}
    >
      <NavIcon
        className={classNames(
          'h-5 w-5 flex-shrink-0',
          expand ? 'mr-2' : 'mr-0',
        )}
        aria-hidden="true"
      />
      {expand && name}
    </Link>
  )
}
