'use client'
import { WorkspaceProvider } from '@/context/workspace-context'
import GroupList from './group-list'
import Button from '@/app/components/base/button'
import { useState } from 'react'
import Modal from '@/app/components/base/modal'
import Input from '@/app/components/base/input'
import { createWorkspace } from '@/service/common'
import { useContext } from 'use-context-selector'
import { ToastContext } from '@/app/components/base/toast'
import { useTranslation } from 'react-i18next'
import { useAppContext } from '@/context/app-context'
import { useWorkspacesContext } from '@/context/workspace-context'

const Group = () => {
  const { refreshWorkspaces } = useWorkspacesContext()
  const { notify } = useContext(ToastContext)
  const { userProfile, isCurrentWorkspaceOwner } = useAppContext()
  const [createWorkspaceModalVisible, setCreateWorkspaceModalVisible] = useState(false)
  const [workspaceName, setWorkspaceName] = useState('')
  const { t } = useTranslation()
  const handleCreateWorkspace = async () => {
    try {
      await createWorkspace({ url: 'enterprise/workspace', body: { name: workspaceName, owner_email: userProfile.email } })
      notify({ type: 'success', message: t('explore.sidebar.createWorkspaceSuccess') })
      setCreateWorkspaceModalVisible(false)
      setWorkspaceName('')
      await refreshWorkspaces()
    }
    catch(e) {
      notify({ type: 'error', message: (e as Error).message })
      setCreateWorkspaceModalVisible(false)
      setWorkspaceName('')
    }
  }

  return (
    <div className='m-5'>
      <div className='mb-2 flex p-2'>
        <div className='title-2xl-semi-bold shrink-0 text-text-primary'>分组管理</div>
        <div className='flex-1'></div>
        {
          isCurrentWorkspaceOwner && <Button variant='primary' onClick={() => setCreateWorkspaceModalVisible(true)}>
            创建分组
          </Button>
        }
      </div>
      <GroupList />
      {
        createWorkspaceModalVisible && (
          <Modal
            isShow
            onClose={() => {
              setCreateWorkspaceModalVisible(false)
              setWorkspaceName('')
            }}
            className={'w-[400px] p-6'}
          >
            <div className='title-2xl-semi-bold mb-6 text-text-primary'>创建分组</div>
            <div className='system-sm-semibold mt-8 text-text-secondary'>
              分组名称
            </div>
            <Input className='mt-2'
              value={workspaceName}
              onChange={e => setWorkspaceName(e.target.value)}
            />
            <div className='mt-10 flex justify-end'>
              <Button className='mr-2' onClick={() => {
                setCreateWorkspaceModalVisible(false)
                setWorkspaceName('')
              }}>{t('common.operation.cancel')}</Button>
              <Button
                type='button'
                variant='primary'
                onClick={handleCreateWorkspace}
              >
                {t('explore.sidebar.comfirm')}
              </Button>
            </div>
          </Modal>
        )
      }
    </div>
  )
}

export default function Layout({ children }) {
  return (
    <WorkspaceProvider>
      <Group />
    </WorkspaceProvider>
  )
}
