'use client'
import { useContext } from 'use-context-selector'
import { useTranslation } from 'react-i18next'
import cn from '@/utils/classnames'
import { deleteWorkspace, switchWorkspace, updateWorkspace } from '@/service/common'
import { useWorkspacesContext } from '@/context/workspace-context'
import { ToastContext } from '@/app/components/base/toast'
import Button from '@/app/components/base/button'
import { useState } from 'react'
import Modal from '@/app/components/base/modal'
import Input from '@/app/components/base/input'
import { useAppContext } from '@/context/app-context'

const GroupList = () => {
  const { t } = useTranslation()
  const { notify } = useContext(ToastContext)
  const { workspaces, refreshWorkspaces } = useWorkspacesContext()
  const currentWorkspace = workspaces.find(v => v.current)
  const [deleteWorkspaceModalVisible, setDeleteWorkspaceModalVisible] = useState(false)
  const [deleteWorkspaceId, setDeleteWorkspaceId] = useState('')
  const [switchWorkspaceModalVisible, setSwitchWorkspaceModalVisible] = useState(false)
  const [switchWorkspaceId, setSwitchWorkspaceId] = useState('')
  const [updateWorkspaceModalVisible, setUpdateWorkspaceModalVisible] = useState(false)
  const [updateWorkspaceId, setUpdateWorkspaceId] = useState('')
  const [updateWorkspaceName, setUpdateWorkspaceName] = useState('')
  const { isCurrentWorkspaceOwner } = useAppContext()

  const handleSwitchWorkspace = async () => {
    try {
      if (currentWorkspace?.id === switchWorkspaceId)
        return
      await switchWorkspace({ url: '/workspaces/switch', body: { tenant_id: switchWorkspaceId } })
      notify({ type: 'success', message: '切换成功' })
      location.reload()
    }
    catch (e) {
      notify({ type: 'error', message: '切换失败' })
    }
    setSwitchWorkspaceModalVisible(false)
    setSwitchWorkspaceId('')
  }

  const handleDeleteTenant = async () => {
    try {
      if (currentWorkspace?.id === deleteWorkspaceId)
        return
      const response = await deleteWorkspace({ url: '/workspaces', tenant_id: deleteWorkspaceId })
      if (response.result === 'success') {
        notify({
          type: 'success',
          message: '删除成功',
        })
      }
      else {
        notify({
          type: 'error',
          message: '删除失败',
        })
      }
      setDeleteWorkspaceModalVisible(false)
      setDeleteWorkspaceId('')
      await refreshWorkspaces()
    }
    catch (e) {
      notify({
        type: 'error',
        message: '删除失败',
      })
    }
  }

  const handleUpdateWorkspace = async () => {
    try {
      await updateWorkspace({ url: `workspaces/${updateWorkspaceId}`, body: { name: updateWorkspaceName } })
      notify({ type: 'success', message: '更新成功' })
      setUpdateWorkspaceModalVisible(false)
      setUpdateWorkspaceName('')
      setUpdateWorkspaceId('')
      await refreshWorkspaces()
    }
    catch(e) {
      notify({ type: 'error', message: (e as Error).message })
      setUpdateWorkspaceModalVisible(false)
      setUpdateWorkspaceName('')
      setUpdateWorkspaceId('')
    }
  }

  return (
    <div className="space-y-4">
      {workspaces.map(workspace => (
        <div
          key={workspace.id}
          className={cn(
            'cursor-pointer rounded-lg border p-4 transition-all',
            'hover:border-gray-300 hover:shadow-md',
            workspace.current
              ? 'border-gray-200 bg-components-card-bg-alt'
              : 'border-gray-200 bg-components-card-bg',
          )}
        >
          <div className="flex items-start justify-between">
            <div>
              <h3 className="flex items-center font-semibold text-gray-900">
                {workspace.name}
                {workspace.current && (
                  <span className="ml-2 rounded-full bg-components-button-primary-bg px-2 py-0.5 text-xs text-components-button-primary-text">
                    当前分组
                  </span>
                )}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {workspace.users ? `用户数量: ${workspace.users}` : ''}
              </p>
            </div>
            {workspace.role && (
              <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">
                {t(`common.workspace.role.${workspace.role}`)}
              </span>
            )}
          </div>
          <div className="mt-3 text-xs text-gray-400">
            创建时间: {new Date(workspace.created_at * 1000).toLocaleDateString()}
          </div>

          <div className="flex items-center justify-end space-x-2">
            {workspace.current ? (
              <>
                <Button
                  variant="primary"
                  size="small"
                  disabled
                >
                  切换
                </Button>
                {isCurrentWorkspaceOwner && (
                  <>
                    <Button
                      variant="secondary"
                      size="small"
                      onClick={() => {
                        setUpdateWorkspaceModalVisible(true)
                        setUpdateWorkspaceId(workspace.id)
                        setUpdateWorkspaceName(workspace.name)
                      }}
                    >
                      编辑
                    </Button>
                    <Button
                      variant="secondary"
                      size="small"
                      disabled
                    >
                      删除
                    </Button>
                  </>
                )}
              </>
            ) : (
              <>
                <Button
                  variant="primary"
                  size="small"
                  onClick={() => {
                    setSwitchWorkspaceId(workspace.id)
                    setSwitchWorkspaceModalVisible(true)
                  }}
                >
                  切换
                </Button>
                {isCurrentWorkspaceOwner && (
                  <>
                    <Button
                      variant="secondary"
                      size="small"
                      onClick={() => {
                        setUpdateWorkspaceModalVisible(true)
                        setUpdateWorkspaceId(workspace.id)
                        setUpdateWorkspaceName(workspace.name)
                      }}
                    >
                      编辑
                    </Button>
                    <Button
                      variant="secondary"
                      size="small"
                      onClick={() => {
                        setDeleteWorkspaceModalVisible(true)
                        setDeleteWorkspaceId(workspace.id)
                      }}
                    >
                      删除
                    </Button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      ))}
      {
        updateWorkspaceModalVisible && (
          <Modal
            isShow
            onClose={() => {
              setUpdateWorkspaceModalVisible(false)
              setUpdateWorkspaceName('')
              setUpdateWorkspaceId('')
            }}
            className={'w-[400px] p-6'}
          >
            <div className='title-2xl-semi-bold mb-6 text-text-primary'>更新分组</div>
            <div className='system-sm-semibold mt-4 text-text-secondary'>
              分组名称
            </div>
            <Input className='mt-2'
              value={updateWorkspaceName}
              onChange={e => setUpdateWorkspaceName(e.target.value)}
            />
            <div className='mt-4 flex justify-end'>
              <Button className='mr-2' onClick={() => {
                setUpdateWorkspaceModalVisible(false)
                setUpdateWorkspaceName('')
                setUpdateWorkspaceId('')
              }}>{t('common.operation.cancel')}</Button>
              <Button
                type='button'
                variant='primary'
                onClick={handleUpdateWorkspace}
              >
                {t('explore.sidebar.comfirm')}
              </Button>
            </div>
          </Modal>
        )
      }
      {
        switchWorkspaceModalVisible && (
          <Modal
            isShow
            onClose={() => {
              setSwitchWorkspaceModalVisible(false)
              setSwitchWorkspaceId('')
            }}
            className={'w-[400px] p-6'}
          >
            <div className='title-2xl-semi-bold mb-6 text-text-primary'>切换分组</div>
            <div className='system-sm-semibold mt-4 text-text-secondary'>
              你确认要切换到新的分组吗？
            </div>
            <div className='mt-4 flex justify-end'>
              <Button className='mr-2' onClick={() => {
                setSwitchWorkspaceModalVisible(false)
                setSwitchWorkspaceId('')
              }}>{t('common.operation.cancel')}</Button>
              <Button
                type='button'
                variant='primary'
                onClick={() => { handleSwitchWorkspace() }}
              >
                {t('explore.sidebar.comfirm')}
              </Button>
            </div>
          </Modal>
        )
      }
      {
        deleteWorkspaceModalVisible && (
          <Modal
            isShow
            onClose={() => {
              setDeleteWorkspaceModalVisible(false)
              setDeleteWorkspaceId('')
            }}
            className={'w-[400px] p-6'}
          >
            <div className='title-2xl-semi-bold mb-6 text-text-primary'>删除分组</div>
            <div className='system-sm-semibold mt-4 text-text-secondary'>
              你确认要删除该分组吗？
            </div>
            <div className='mt-4 flex justify-end'>
              <Button className='mr-2' onClick={() => {
                setDeleteWorkspaceModalVisible(false)
                setDeleteWorkspaceId('')
              }}>{t('common.operation.cancel')}</Button>
              <Button
                type='button'
                variant='primary'
                onClick={() => { handleDeleteTenant() }}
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

export default GroupList
