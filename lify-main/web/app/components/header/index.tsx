'use client'
import { useTranslation } from 'react-i18next'
import { useCallback, useEffect } from 'react'
import Link from 'next/link'
import { useBoolean } from 'ahooks'
import { useSelectedLayoutSegment } from 'next/navigation'
import { Bars3Icon } from '@heroicons/react/20/solid'
import AccountDropdown from './account-dropdown'
import EnvNav from './env-nav'
import { WorkspaceProvider } from '@/context/workspace-context'
import { useAppContext } from '@/context/app-context'
import LogoSite from '@/app/components/base/logo/logo-site'
import WorkplaceSelector from '@/app/components/header/account-dropdown/workplace-selector'
import useBreakpoints, { MediaType } from '@/hooks/use-breakpoints'
import { useProviderContext } from '@/context/provider-context'
import { useModalContext } from '@/context/modal-context'
import { Plan } from '../billing/type'
import Button from '../base/button'
import { useState } from 'react'
import Modal from '../base/modal'
import s from './index.module.css'
import Input from '@/app/components/base/input'
import { createWorkspace } from '@/service/common'
import { useContext } from 'use-context-selector'
import { ToastContext } from '@/app/components/base/toast'

const navClassName = `
  flex items-center relative mr-0 sm:mr-3 px-3 h-8 rounded-xl
  font-medium text-sm
  cursor-pointer
`

const Header = () => {
  const { notify } = useContext(ToastContext)
  const [createWorkspaceModalVisible, setCreateWorkspaceModalVisible] = useState(false)
  const [workspaceName, setWorkspaceName] = useState('')
  const { t } = useTranslation()
  const { isCurrentWorkspaceEditor, isCurrentWorkspaceDatasetOperator, userProfile, isCurrentWorkspaceOwner } = useAppContext()
  const selectedSegment = useSelectedLayoutSegment()
  const media = useBreakpoints()
  const isMobile = media === MediaType.mobile
  const [isShowNavMenu, { toggle, setFalse: hideNavMenu }] = useBoolean(false)
  const { enableBilling, plan } = useProviderContext()
  const { setShowPricingModal, setShowAccountSettingModal } = useModalContext()
  const isFreePlan = plan.type === Plan.sandbox
  const handlePlanClick = useCallback(() => {
    if (isFreePlan)
      setShowPricingModal()
    else
      setShowAccountSettingModal({ payload: 'billing' })
  }, [isFreePlan, setShowAccountSettingModal, setShowPricingModal])

  const handleCreateWorkspace = async () => {
    try {
      await createWorkspace({ url: 'enterprise/workspace', body: { name: workspaceName, owner_email: userProfile.email } })
      notify({ type: 'success', message: t('explore.sidebar.createWorkspaceSuccess') })
      setCreateWorkspaceModalVisible(false)
      setWorkspaceName('')
    }
    catch(e) {
      notify({ type: 'error', message: (e as Error).message })
      setCreateWorkspaceModalVisible(false)
      setWorkspaceName('')
    }
  }

  useEffect(() => {
    hideNavMenu()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSegment])
  return (
    <div className='flex flex-1 items-center justify-between px-4'>
      <div className='flex items-center'>
        {(isMobile && isCurrentWorkspaceOwner) && <div
          className='flex h-8 w-8 cursor-pointer items-center justify-center'
          onClick={toggle}
        >
          <Bars3Icon className="h-4 w-4 text-gray-500" />
        </div>}
        {
          !isMobile
          && <div className='flex w-64 shrink-0 items-center self-stretch pl-3'>
            <Link href="/apps" className='m-2 flex h-10 shrink-0 items-center justify-center'>
              <LogoSite className='object-contain' />
            </Link>
            {/* {
              isCurrentWorkspaceOwner && (
                <>
                  <div className='font-light text-divider-deep'>/</div>
                  <div className='flex items-center gap-0.5'>
                    <WorkspaceProvider>
                      <WorkplaceSelector />
                    </WorkspaceProvider>
                    {
                      isCurrentWorkspaceOwner && <Button variant='ghost' onClick={() => setCreateWorkspaceModalVisible(true)}>
                        {t('explore.sidebar.createWorkspace')}
                      </Button>
                    }
                    {enableBilling ? <PlanBadge allowHover sandboxAsUpgrade plan={plan.type} onClick={handlePlanClick} /> : <LicenseNav />}
                  </div>
                </>
              )
            } */}
          </div>
        }
      </div >
      {/* {(isMobile && isCurrentWorkspaceOwner) && (
        <div className='flex'>
          <Link href="/apps" className='mr-4 flex items-center'>
            <LogoSite />
          </Link>
          <div className='font-light text-divider-deep'>/</div>
          {enableBilling ? <PlanBadge allowHover sandboxAsUpgrade plan={plan.type} onClick={handlePlanClick} /> : <LicenseNav />}
        </div >
      )} */}
      {/* {
        !isMobile && (
          <div className='flex items-center'>
            {isCurrentWorkspaceOwner && <ExploreNav className={navClassName} />}
            {isCurrentWorkspaceOwner && <AppNav />}
            {isCurrentWorkspaceOwner && <DatasetNav />}
            {isCurrentWorkspaceOwner && <ToolsNav className={navClassName} />}
          </div>
        )
      } */}
      {/* <div className='flex shrink-0 items-center'>
        {
          isCurrentWorkspaceOwner && <EnvNav />
        }
        {
          isCurrentWorkspaceOwner && <div className='mr-3'>
            <PluginsNav />
          </div>
        }
        <AccountDropdown isMobile={isMobile} />
      </div> */}
      {/* {
        (isMobile && isShowNavMenu && isCurrentWorkspaceOwner) && (
          <div className='w-full flex flex-col p-2 gap-y-1'>
            {isCurrentWorkspaceOwner && <ExploreNav className={navClassName} />}
            {isCurrentWorkspaceOwner && <AppNav />}
            {isCurrentWorkspaceOwner && <DatasetNav />}
            {isCurrentWorkspaceOwner && <ToolsNav className={navClassName} />}
          </div>
        )
      } */}
      {/* {
        createWorkspaceModalVisible && (
          <Modal
            isShow
            onClose={() => {
              setCreateWorkspaceModalVisible(false)
              setWorkspaceName('')
            }}
            className={s.modal}
          >
            <div className='title-2xl-semi-bold mb-6 text-text-primary'>{t('explore.sidebar.createWorkspace')}</div>
            <div className='system-sm-semibold mt-8 text-text-secondary'>
              {t('explore.sidebar.workspaceName')}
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
      } */}
    </div >
  )
}
export default Header
