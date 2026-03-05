'use client'
import ChatWithHistory from '@/app/components/base/chat/chat-with-history'
import type { AppBasicInfo, InstalledApp } from '@/models/explore'
import { getChatApp } from '@/service/apps'
import { useCallback, useEffect, useState } from 'react'
import { useContext } from 'use-context-selector'
import { ToastContext } from '@/app/components/base/toast'

const Chats = () => {
  const appBasicInfo: AppBasicInfo = {
    id: '',
    mode: 'chat',
    icon_type: null,
    icon: '',
    icon_background: '',
    icon_url: '',
    name: 'base_chat',
    description: '聊天',
    use_icon_as_answer_icon: false,
  }

  const [installedApp, setInstalledApp] = useState<InstalledApp>({
    app: appBasicInfo,
    id: '',
    uninstallable: true,
    is_pinned: true,
  })

  const { notify } = useContext(ToastContext)
  const getInitChatApp = useCallback(async () => {
    try {
      const app = await getChatApp({})
      setInstalledApp(app)
    }
    catch(e) {
      notify({ type: 'error', message: '获取聊天应用错误' })
    }
  }, [notify])

  useEffect(() => {
    getInitChatApp()
  }, [getInitChatApp])

  return (
    <div className='h-full py-2 pl-0 pr-2 sm:p-2'>
      {installedApp.app.mode === 'init' && (
        <ChatWithHistory installedAppInfo={installedApp} className='overflow-hidden' />
      )}
    </div>
  )
}

export default Chats
