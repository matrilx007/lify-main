'use client'
import useBreakpoints, { MediaType } from '@/hooks/use-breakpoints'
import { useState } from 'react'
import {
  RiAppsFill,
  RiAppsLine,
  RiBookFill,
  RiBookLine,
  RiChat1Fill,
  RiChat1Line,
  RiCloudFill,
  RiCloudLine,
  RiLayoutRightLine,
  RiLayoutLeftLine,
  RiPlanetFill,
  RiPlanetLine,
  RiPlugFill,
  RiPlugLine,
  RiSettingsFill,
  RiSettingsLine,
  RiTeamFill,
  RiTeamLine,
  RiToolsFill,
  RiToolsLine,
  RiUserFill,
  RiUserLine,
} from '@remixicon/react'
import { useSelectedLayoutSegment } from 'next/navigation'
import NavLink from './nav/navLink'
import { useAppContext } from '@/context/app-context'

const Sidebar = () => {
  const [expand, setExpand] = useState(false)
  const media = useBreakpoints()
  const isMobile = media === MediaType.mobile
  const selectedSegment = useSelectedLayoutSegment()
  const { isCurrentWorkspaceEditor, isCurrentWorkspaceOwner, isCurrentWorkspaceManager, isCurrentWorkspaceDatasetOperator } = useAppContext()

  const handleToggle = () => {
    setExpand(!expand)
  }
  // todo +!
  if (!isCurrentWorkspaceEditor && !isCurrentWorkspaceOwner && !isCurrentWorkspaceManager && !isCurrentWorkspaceDatasetOperator) {
    return (
      <></>
    )
  }

  return (
    <div
      className={`
        flex shrink-0 flex-col duration-100 ease-in-out
        ${expand ? 'w-[216px]' : 'w-[60px]'}
      `}>
      <nav
        className={`
          grow space-y-1
          ${expand ? 'p-4' : 'px-2.5 py-4'}
        `}>
        <NavLink
          name='账户'
          href='/profile'
          iconMap={{ selected: RiUserFill, normal: RiUserLine }}
          expand={expand}
          activated={selectedSegment === 'profile'}
        />
        <NavLink
          name='聊天'
          href='/chats'
          iconMap={{ selected: RiChat1Fill, normal: RiChat1Line }}
          expand={expand}
          activated={selectedSegment === 'chats'}
        />
        {
          (isCurrentWorkspaceOwner || isCurrentWorkspaceManager || isCurrentWorkspaceEditor) && (
            <NavLink
              name='应用商店'
              href='/store/apps'
              iconMap={{ selected: RiPlanetFill, normal: RiPlanetLine }}
              expand={expand}
              activated={selectedSegment === 'store'}
            />
          )
        }
        <NavLink
          name='应用中心'
          href='/apps'
          iconMap={{ selected: RiAppsFill, normal: RiAppsLine }}
          expand={expand}
          activated={selectedSegment === 'apps'}
        />
        {
          (isCurrentWorkspaceOwner || isCurrentWorkspaceManager || isCurrentWorkspaceEditor || isCurrentWorkspaceDatasetOperator) && (
            <NavLink
              name='知识库'
              href='/datasets'
              iconMap={{ selected: RiBookFill, normal: RiBookLine }}
              expand={expand}
              activated={selectedSegment === 'datasets'}
            />
          )
        }
        {
          (isCurrentWorkspaceOwner || isCurrentWorkspaceManager || isCurrentWorkspaceEditor) && (
            <NavLink
              name='工具'
              href='/tools'
              iconMap={{ selected: RiToolsFill, normal: RiToolsLine }}
              expand={expand}
              activated={selectedSegment === 'tools'}
            />
          )
        }
        {
          (isCurrentWorkspaceOwner || isCurrentWorkspaceManager || isCurrentWorkspaceEditor) && (
            <NavLink
              name='插件'
              href='/plugins'
              iconMap={{ selected: RiPlugFill, normal: RiPlugLine }}
              expand={expand}
              activated={selectedSegment === 'plugins'}
            />
          )
        }
        <NavLink
          name='分组'
          href='/group'
          iconMap={{ selected: RiCloudFill, normal: RiCloudLine }}
          expand={expand}
          activated={selectedSegment === 'group'}
        />
        {
          (isCurrentWorkspaceOwner || isCurrentWorkspaceManager) && (
            <NavLink
              name='用户管理'
              href='/users'
              iconMap={{ selected: RiTeamFill, normal: RiTeamLine }}
              expand={expand}
              activated={selectedSegment === 'users'}
            />
          )
        }
        {
          (isCurrentWorkspaceOwner || isCurrentWorkspaceManager || isCurrentWorkspaceEditor) && (
            <NavLink
              name='设置'
              href='/settings'
              iconMap={{ selected: RiSettingsFill, normal: RiSettingsLine }}
              expand={expand}
              activated={selectedSegment === 'settings'}
            />
          )
        }
      </nav>

      {
        !isMobile && (
          <div
            className={`
              shrink-0 py-3
              ${expand ? 'px-6' : 'px-4'}
            `}
          >
            <div
              className='flex h-6 w-6 cursor-pointer items-center justify-center text-gray-500'
              onClick={() => handleToggle()}
            >
              {
                expand
                  ? <RiLayoutLeftLine className='h-5 w-5 text-components-menu-item-text' />
                  : <RiLayoutRightLine className='h-5 w-5 text-components-menu-item-text' />
              }
            </div>
          </div>
        )
      }
    </div>
  )
}

export default Sidebar
