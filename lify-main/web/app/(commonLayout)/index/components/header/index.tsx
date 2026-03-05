'use client'
import Apps from '../apps-modal'
import User from '../user-modal'
import { useCallback, useState } from 'react'
import { Button } from '@/app/components/base/button'
import { fetchAppDetail, fetchAppSSO } from '@/service/apps'
import { useRouter } from 'next/navigation'
import AppContext from '@/context/app-context'
import { useStore as useAppStore } from '@/app/components/app/store'
import { useContextSelector } from 'use-context-selector'
import LogoSite from '@/app/components/base/logo/logo-site'
import { RiUserLine } from '@remixicon/react'
import cn from '@/utils/classnames'

type HeaderProps = {
  title: string,
}

const Header = ({ title }: HeaderProps) => {
  const setAppDetail = useAppStore(state => state.setAppDetail)
  const systemFeatures = useContextSelector(AppContext, state => state.systemFeatures)
  const router = useRouter()

  const updateAppDetail = useCallback(async (appId: string) => {
    try {
      const res = await fetchAppDetail({ url: '/apps', id: appId })
      let result = { ...res }
      if (systemFeatures.enable_web_sso_switch_component) {
        const ssoRes = await fetchAppSSO({ appId })
        result = { ...res, enable_sso: ssoRes.enabled }
      }
      setAppDetail(result)
      return result
    } catch (error) {
      console.error(error)
      return null
    }
  }, [setAppDetail, systemFeatures])

  const [appsModalVisible, setAppsModalVisible] = useState(false)
  const [userModalVisible, setUserModalVisible] = useState(false)
  return (
    <header
      className={cn(
        'h-16 w-full border-b border-slate-200/70 bg-white',
        'flex items-center justify-between px-4',
      )}
    >
      {/* 左侧：Logo */}
      <div className="flex items-center gap-2">
        <LogoSite className="h-[40px] w-auto object-contain" />
      </div>

      {/* 中间：标题 */}
      <h1 className="flex-1 truncate text-center text-base font-semibold text-slate-800">
        {title}
      </h1>

      {/* 右侧：按钮区 */}
      <div className="flex items-center gap-2">
        {/* <Button
          className={cn(
            'h-9 bg-white rounded-xl border-slate-200 px-3 text-slate-700',
            'hover:bg-purple-50 hover:text-blue-700',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60'
          )}
          onClick={() => setAppsModalVisible(true)}
        >
          应用列表
        </Button> */}

        <button
          type="button"
          aria-label="用户信息"
          title="用户信息"
          onClick={() => setUserModalVisible(true)}
          className={cn(
            'inline-flex h-9 w-9 items-center justify-center rounded-full',
            'text-slate-600 hover:bg-purple-50 hover:text-blue-700',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60',
            'transition-colors',
          )}
        >
          <RiUserLine className="h-5 w-5" />
        </button>
      </div>

      {/* 应用选择弹窗 */}
      {appsModalVisible && (
        <Apps
          onCancel={() => setAppsModalVisible(false)}
          onSelect={async (id: string) => {
            const res = await updateAppDetail(id)
            if (res?.site?.access_token)
              router.push(`/index/${res.site.access_token}`)
            setAppsModalVisible(false)
          }}
        />
      )}
      {userModalVisible && (
        <User onCancel={() => setUserModalVisible(false)}/>
      )}
    </header>
  )
}

export default Header
