'use client'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useContext } from 'use-context-selector'
import DeleteAccount from '../delete-account'
import s from './index.module.css'
import AvatarWithEdit from './AvatarWithEdit'
import Collapse from '@/app/components/header/account-setting/collapse'
import type { IItem } from '@/app/components/header/account-setting/collapse'
import Modal from '@/app/components/base/modal'
import Button from '@/app/components/base/button'
import { updateUserProfile } from '@/service/common'
import { useAppContext } from '@/context/app-context'
import { ToastContext } from '@/app/components/base/toast'
import AppIcon from '@/app/components/base/app-icon'
import { IS_CE_EDITION } from '@/config'
import Input from '@/app/components/base/input'
import { RiEye2Line, RiEyeOffLine, RiLogoutBoxRLine } from '@remixicon/react'
import { logout } from '@/service/common'
import { useRouter } from 'next/navigation'

const titleClassName = `
  system-sm-semibold text-text-secondary mt-1
`
const descriptionClassName = `
  mt-1 body-xs-regular text-text-tertiary
`

const validPassword = /^(?=.*[a-zA-Z])(?=.*\d).{8,}$/

export default function AccountPage() {
  const { t } = useTranslation()
  const { systemFeatures } = useAppContext()
  const { mutateUserProfile, userProfile, apps } = useAppContext()
  const { notify } = useContext(ToastContext)
  const [editNameModalVisible, setEditNameModalVisible] = useState(false)
  const [editName, setEditName] = useState('')
  const [editUsername, setEditUsername] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editing, setEditing] = useState(false)
  const [editPasswordModalVisible, setEditPasswordModalVisible] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const router = useRouter()

  const handleLogout = async () => {
    await logout({
      url: '/logout',
      params: {},
    })

    localStorage.removeItem('setup_status')
    localStorage.removeItem('console_token')
    localStorage.removeItem('refresh_token')

    router.push('/signin')
  }

  const handleEditName = () => {
    setEditNameModalVisible(true)
    setEditName(userProfile.name)
    setEditUsername(userProfile.username)
    setEditEmail(userProfile.email)
  }
  const handleSaveName = async () => {
    try {
      setEditing(true)
      await updateUserProfile({ url: 'account/name', body: { name: editName, username: editUsername, email: editEmail } })
      notify({ type: 'success', message: t('common.actionMsg.modifiedSuccessfully') })
      mutateUserProfile()
      setEditNameModalVisible(false)
      setEditing(false)
    }
    catch (e) {
      notify({ type: 'error', message: (e as Error).message })
      setEditNameModalVisible(false)
      setEditing(false)
    }
  }

  const showErrorMessage = (message: string) => {
    notify({
      type: 'error',
      message,
    })
  }
  const valid = () => {
    if (!password.trim()) {
      showErrorMessage(t('login.error.passwordEmpty'))
      return false
    }
    if (!validPassword.test(password)) {
      showErrorMessage(t('login.error.passwordInvalid'))
      return false
    }
    if (password !== confirmPassword) {
      showErrorMessage(t('common.account.notEqual'))
      return false
    }

    return true
  }
  const resetPasswordForm = () => {
    setCurrentPassword('')
    setPassword('')
    setConfirmPassword('')
  }
  const handleSavePassword = async () => {
    if (!valid())
      return
    try {
      setEditing(true)
      await updateUserProfile({
        url: 'account/password',
        body: {
          password: currentPassword,
          new_password: password,
          repeat_new_password: confirmPassword,
        },
      })
      notify({ type: 'success', message: t('common.actionMsg.modifiedSuccessfully') })
      mutateUserProfile()
      setEditPasswordModalVisible(false)
      resetPasswordForm()
      setEditing(false)
    }
    catch (e) {
      notify({ type: 'error', message: (e as Error).message })
      setEditPasswordModalVisible(false)
      setEditing(false)
    }
  }

  const renderAppItem = (item: IItem) => {
    return (
      <div className='flex px-3 py-1'>
        <div className='mr-3'>
          <AppIcon size='tiny' />
        </div>
        <div className='system-sm-medium mt-[3px] text-text-secondary'>{item.name}</div>
      </div>
    )
  }

  return (
    <>
      <div className="mx-auto min-h-[500px] max-w-[900px] overflow-hidden rounded-lg border border-gray-200">
        <div className="bg-components-panel-bg pl-[20px] pr-[20px] pt-[20px]">
          <div className='flex items-center rounded-xl bg-gradient-to-r from-background-gradient-bg-fill-chat-bg-2 to-background-gradient-bg-fill-chat-bg-1 p-2'>
            <div className="h-[80px] w-[80px]">
              <AvatarWithEdit avatar={userProfile.avatar_url} name={userProfile.name} onSave={ mutateUserProfile } size={80} />
            </div>
            <div className='ml-4'>
              <p className='system-xl-semibold text-text-primary'>{userProfile.name}</p>
              <p className='system-xs-regular text-text-tertiary'>{userProfile.username} / {userProfile.email}</p>
            </div>
            <div className='flex-1'></div>
            <div className='flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-[50%] bg-components-input-bg-normal text-text-secondary'
              onClick={() => handleLogout()}
            >
              <RiLogoutBoxRLine />
            </div>
          </div>
        </div>
        <div className="bg-components-panel-bg p-4">
          <div className='mb-4 mt-2 flex align-middle'>
            <div className='title-2xl-semi-bold leading-[2] text-text-primary'>账号信息</div>
            <div className='flex-1'></div>
            <div className='system-sm-medium cursor-pointer rounded-lg bg-components-button-tertiary-bg px-3 py-1 leading-[2] text-components-button-tertiary-text' onClick={handleEditName}>
              {t('common.operation.edit')}
            </div>
          </div>
          <div className='mb-8'>
            <div className={titleClassName}>昵称</div>
            <div className='mt-2 flex w-full items-center justify-between gap-2'>
              <div className='system-sm-regular flex-1 rounded-lg bg-components-input-bg-normal p-2 text-components-input-text-filled '>
                <span className='pl-1'>{userProfile.name}</span>
              </div>
            </div>
          </div>
          <div className='mb-8'>
            <div className={titleClassName}>账号</div>
            <div className='mt-2 flex w-full items-center justify-between gap-2'>
              <div className='system-sm-regular flex-1 rounded-lg bg-components-input-bg-normal p-2 text-components-input-text-filled '>
                <span className='pl-1'>{userProfile.username}</span>
              </div>
            </div>
          </div>
          <div className='mb-8'>
            <div className={titleClassName}>{t('common.account.email')}</div>
            <div className='mt-2 flex w-full items-center justify-between gap-2'>
              <div className='system-sm-regular flex-1 rounded-lg bg-components-input-bg-normal p-2 text-components-input-text-filled '>
                <span className='pl-1'>{userProfile.email}</span>
              </div>
            </div>
          </div>
          {
            systemFeatures.enable_email_password_login && (
              <div className='mb-8 flex justify-between gap-2'>
                <div>
                  <div className='system-sm-semibold mb-1 text-text-secondary'>{t('common.account.password')}</div>
                  <div className='body-xs-regular mb-2 text-text-tertiary'>{t('common.account.passwordTip')}</div>
                </div>
                <Button onClick={() => setEditPasswordModalVisible(true)}>{userProfile.is_password_set ? t('common.account.resetPassword') : t('common.account.setPassword')}</Button>
              </div>
            )
          }
          <div className='mb-6 border-[1px] border-divider-subtle' />
          <div className='mb-8'>
            <div className={titleClassName}>{t('common.account.langGeniusAccount')}</div>
            <div className={descriptionClassName}>{t('common.account.langGeniusAccountTip')}</div>
            {!!apps.length && (
              <Collapse
                title={`${t('common.account.showAppLength', { length: apps.length })}`}
                items={apps.map(app => ({ key: app.id, name: app.name }))}
                renderItem={renderAppItem}
                wrapperClassName='mt-2'
              />
            )}
            {!IS_CE_EDITION && <Button className='mt-2 text-components-button-destructive-secondary-text' onClick={() => setShowDeleteAccountModal(true)}>{t('common.account.delete')}</Button>}
          </div>
        </div>
      </div>

      {
        editNameModalVisible && (
          <Modal
            isShow
            onClose={() => setEditNameModalVisible(false)}
            className={s.modal}
          >
            <div className='title-2xl-semi-bold mb-6 text-text-primary'>编辑个人信息</div>
            <div className={titleClassName}>昵称</div>
            <Input className='mb-5 mt-2'
              value={editName}
              onChange={e => setEditName(e.target.value)}
            />
            <div className={titleClassName}>账号</div>
            <Input className='mb-5 mt-2'
              value={editUsername}
              onChange={e => setEditUsername(e.target.value)}
            />
            <div className={titleClassName}>邮箱</div>
            <Input className='mb-5 mt-2'
              value={editEmail}
              onChange={e => setEditEmail(e.target.value)}
            />
            <div className='mt-10 flex justify-end'>
              <Button className='mr-2' onClick={() => setEditNameModalVisible(false)}>{t('common.operation.cancel')}</Button>
              <Button
                disabled={editing || !editName}
                variant='primary'
                onClick={handleSaveName}
              >
                {t('common.operation.save')}
              </Button>
            </div>
          </Modal>
        )
      }
      {
        editPasswordModalVisible && (
          <Modal
            isShow
            onClose={() => {
              setEditPasswordModalVisible(false)
              resetPasswordForm()
            }}
            className={s.modal}
          >
            <div className='title-2xl-semi-bold mb-6 text-text-primary'>{userProfile.is_password_set ? t('common.account.resetPassword') : t('common.account.setPassword')}</div>
            {userProfile.is_password_set && (
              <>
                <div className={titleClassName}>{t('common.account.currentPassword')}</div>
                <div className='relative mt-2'>
                  <Input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                  />

                  <div className="absolute inset-y-0 right-0 flex items-center">
                    <Button
                      type="button"
                      variant='ghost'
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    >
                      {showCurrentPassword ? <RiEye2Line color='#808080' size={20}/> : <RiEyeOffLine color='#808080' size={20}/>}
                    </Button>
                  </div>
                </div>
              </>
            )}
            <div className='system-sm-semibold mt-8 text-text-secondary'>
              {userProfile.is_password_set ? t('common.account.newPassword') : t('common.account.password')}
            </div>
            <div className='relative mt-2'>
              <Input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
              <div className="absolute inset-y-0 right-0 flex items-center">
                <Button
                  type="button"
                  variant='ghost'
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <RiEye2Line color='#808080' size={20}/> : <RiEyeOffLine color='#808080' size={20}/>}
                </Button>
              </div>
            </div>
            <div className='system-sm-semibold mt-8 text-text-secondary'>{t('common.account.confirmPassword')}</div>
            <div className='relative mt-2'>
              <Input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
              />
              <div className="absolute inset-y-0 right-0 flex items-center">
                <Button
                  type="button"
                  variant='ghost'
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <RiEye2Line color='#808080' size={20}/> : <RiEyeOffLine color='#808080' size={20}/>}
                </Button>
              </div>
            </div>
            <div className='mt-10 flex justify-end'>
              <Button className='mr-2' onClick={() => {
                setEditPasswordModalVisible(false)
                resetPasswordForm()
              }}>{t('common.operation.cancel')}</Button>
              <Button
                disabled={editing}
                variant='primary'
                onClick={handleSavePassword}
              >
                {userProfile.is_password_set ? t('common.operation.reset') : t('common.operation.save')}
              </Button>
            </div>
          </Modal>
        )
      }
      {
        showDeleteAccountModal && (
          <DeleteAccount
            onCancel={() => setShowDeleteAccountModal(false)}
            onConfirm={() => setShowDeleteAccountModal(false)}
          />
        )
      }
    </>
  )
}
