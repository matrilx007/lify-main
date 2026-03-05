'use client'
import ChatWithHistory from '@/app/components/base/mchat/chat-with-history'
import type { AppBasicInfo, InstalledApp } from '@/models/explore'
import { getChatApp } from '@/service/apps'
import { useCallback, useEffect, useState } from 'react'
import { ToastContext } from '@/app/components/base/toast'
import TextGenerationApp from '@/app/components/mshare/text-generation'
import { useContext } from 'use-context-selector'

import { checkOrSetAccessToken } from '@/app/components/share/utils'
import { fetchAppInfo } from '@/service/share'
import Loading from '@/app/components/base/loading'
import Header from '../components/header'

const Index = () => {
  const { notify } = useContext(ToastContext)

  const initApp = async () => {
    const sharedToken = globalThis.location.pathname.split('/').slice(-1)[0]
    if (sharedToken !== '') {
      await checkOrSetAccessToken()
      const [appData] = await Promise.all([
        fetchAppInfo(),
      ])
      return {
        mode: appData.mode,
        id: appData.app_id,
        title: appData.site.title,
      }
    }
    else {
      return {
        mode: '',
        id: '',
        title: '',
      }
    }
  }

  const [app, setApp] = useState({ mode: '', id: '', title: '' })

  useEffect(() => {
    (async () => {
      const res = await initApp()
      setApp(res)
    })()
  }, [])

  if (app.id === '') {
    return (
      <div className='flex h-full items-center justify-center bg-background-body'>
        <Loading />
      </div>
    )
  }

  return (
    <div className='h-[calc(100%-64px)] bg-white'>
      <Header title={app.title}/>
      {app.mode !== 'completion' && app.mode !== 'workflow' && (
        <ChatWithHistory/>
      )}
      {app.mode === 'completion' && (
        <TextGenerationApp/>
      )}
      {app.mode === 'workflow' && (
        <TextGenerationApp isWorkflow/>
      )}
    </div>
  )
}

export default Index
