'use client'
import Modal from '@/app/components/base/modal'
import type { FC } from 'react'
import { useState, useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useContext } from 'use-context-selector'
import DeleteAccount from './delete-account'
import s from './index.module.css'
import AvatarWithEdit from './AvatarWithEdit'
import Button from '@/app/components/base/button'
import { logout, updateUserProfile } from '@/service/common'
import { useAppContext } from '@/context/app-context'
import { ToastContext } from '@/app/components/base/toast'
import Input from '@/app/components/base/input'
import { RiEye2Line, RiEyeOffLine, RiLogoutBoxRLine } from '@remixicon/react'
import { useRouter } from 'next/navigation'

const validPassword = /^(?=.*[a-zA-Z])(?=.*\d).{8,}$/

type UserProps = {
  onCancel: () => void
}

const User: FC<UserProps> = ({ onCancel }) => {
  const { t } = useTranslation()
  const { notify } = useContext(ToastContext)
  const router = useRouter()

  // 合并一次性读取上下文，避免多次 useAppContext()
  const { systemFeatures, mutateUserProfile, userProfile } = useAppContext()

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

  const titleCls = 'system-sm-semibold text-slate-600 mt-1'
  const valueBoxCls
    = 'system-sm-regular flex-1 rounded-lg bg-slate-50 p-2 text-slate-800 ring-1 ring-inset ring-slate-200'
  const sectionCardCls = 'bg-white'
  const ghostIconBtn
    = 'inline-flex items-center justify-center rounded-full h-10 w-10 ring-1 ring-inset ring-white/50 hover:bg-white/10 transition'

  const handleLogout = async () => {
    await logout({ url: '/logout', params: {} })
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
      await updateUserProfile({
        url: 'account/name',
        body: { name: editName, username: editUsername, email: editEmail },
      })
      notify({ type: 'success', message: t('common.actionMsg.modifiedSuccessfully') })
      mutateUserProfile()
      setEditNameModalVisible(false)
    } catch (e) {
      notify({ type: 'error', message: (e as Error).message })
      setEditNameModalVisible(false)
    } finally {
      setEditing(false)
    }
  }

  const showErrorMessage = (message: string) => notify({ type: 'error', message })

  const valid = useCallback(() => {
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
  }, [password, confirmPassword, t])

  const resetPasswordForm = () => {
    setCurrentPassword('')
    setPassword('')
    setConfirmPassword('')
    setShowCurrentPassword(false)
    setShowPassword(false)
    setShowConfirmPassword(false)
  }

  const handleSavePassword = async () => {
    if (!valid()) return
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
    } catch (e) {
      notify({ type: 'error', message: (e as Error).message })
      setEditPasswordModalVisible(false)
    } finally {
      setEditing(false)
    }
  }

  // 密码强度提示（简单版）
  const pwdTip = useMemo(() => {
    if (!password) return ''
    if (!validPassword.test(password)) return t('login.error.passwordInvalid')
    if (password.length >= 12) return t('common.account.passwordStrong') || '密码强度较高'
    return t('common.account.passwordOk') || '密码可用'
  }, [password, t])

  return (
    <Modal isShow onClose={onCancel} className="rounded-2xl bg-white p-0">
      {/* 蓝色渐变头部 */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-blue-500">
        <div className="px-6 py-6 md:px-8 md:py-7">
          <div className="flex items-center gap-4">
            <div className="h-[85px] w-[85px] rounded-full p-1">
              <div className="rounded-full bg-white/30 p-1">
                <AvatarWithEdit
                  avatar={userProfile.avatar_url}
                  name={userProfile.name}
                  onSave={mutateUserProfile}
                  size={72}
                />
              </div>
            </div>

            <div className="min-w-0">
              <p className="truncate text-xl font-semibold text-white">{userProfile.name}</p>
              <p className="truncate text-xs text-blue-100">
                {userProfile.username} / {userProfile.email}
              </p>
            </div>

            <div className="ml-auto">
              <button
                type="button"
                title={t('common.operation.logout') || '退出登录'}
                className={ghostIconBtn}
                onClick={handleLogout}
              >
                <RiLogoutBoxRLine className="text-white" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 内容区 */}
      <div className="mt-4 grid gap-4 md:grid-cols-1">
        {/* 账号信息卡片 */}
        <div className={sectionCardCls}>
          <div className="flex items-center px-5 pt-4">
            <h2 className="title-2xl-semi-bold text-slate-900">账号信息</h2>
            <div className="ml-auto">
              <Button
                variant="secondary"
                className="h-8 px-3 rounded-lg bg-purple-50 text-blue-700 hover:bg-purple-100"
                onClick={handleEditName}
              >
                {t('common.operation.edit')}
              </Button>
            </div>
          </div>

          <div className="px-5 pb-5 pt-2">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <dt className={titleCls}>昵称</dt>
                <dd className="mt-2">
                  <div className={valueBoxCls}>
                    <span className="pl-1">{userProfile.name}</span>
                  </div>
                </dd>
              </div>

              <div>
                <dt className={titleCls}>账号</dt>
                <dd className="mt-2">
                  <div className={valueBoxCls}>
                    <span className="pl-1">{userProfile.username}</span>
                  </div>
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className={titleCls}>{t('common.account.email')}</dt>
                <dd className="mt-2">
                  <div className={valueBoxCls}>
                    <span className="pl-1">{userProfile.email}</span>
                  </div>
                </dd>
              </div>
            </dl>

            {systemFeatures.enable_email_password_login && (
              <div className="mt-6 flex flex-col items-start justify-between gap-3 md:flex-row md:items-center">
                <div>
                  <div className="system-sm-semibold mb-1 text-slate-600">
                    {t('common.account.password')}
                  </div>
                  <div className="body-xs-regular text-slate-500">
                    {t('common.account.passwordTip')}
                  </div>
                </div>
                <Button
                  onClick={() => setEditPasswordModalVisible(true)}
                  className="rounded-lg bg-purple-600 text-white hover:bg-purple-700"
                >
                  {userProfile.is_password_set
                    ? t('common.account.resetPassword')
                    : t('common.account.setPassword')}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 编辑资料弹窗 */}
      {editNameModalVisible && (
        <Modal isShow onClose={() => setEditNameModalVisible(false)} className={s.modal}>
          <div className="title-2xl-semi-bold mb-6 text-slate-900">编辑个人信息</div>

          <div className={titleCls}>昵称</div>
          <Input
            className="mb-5 mt-2"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
          />

          <div className={titleCls}>账号</div>
          <Input
            className="mb-5 mt-2"
            value={editUsername}
            onChange={(e) => setEditUsername(e.target.value)}
          />

          <div className={titleCls}>{t('common.account.email')}</div>
          <Input
            className="mb-5 mt-2"
            value={editEmail}
            onChange={(e) => setEditEmail(e.target.value)}
          />

          <div className="mt-8 flex justify-end gap-2">
            <Button onClick={() => setEditNameModalVisible(false)}>
              {t('common.operation.cancel')}
            </Button>
            <Button
              disabled={editing || !editName}
              variant="primary"
              onClick={handleSaveName}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {t('common.operation.save')}
            </Button>
          </div>
        </Modal>
      )}

      {/* 修改密码弹窗 */}
      {editPasswordModalVisible && (
        <Modal
          isShow
          onClose={() => {
            setEditPasswordModalVisible(false)
            resetPasswordForm()
          }}
          className={s.modal}
        >
          <div className="title-2xl-semi-bold mb-6 text-slate-900">
            {userProfile.is_password_set
              ? t('common.account.resetPassword')
              : t('common.account.setPassword')}
          </div>

          {userProfile.is_password_set && (
            <>
              <div className={titleCls}>{t('common.account.currentPassword')}</div>
              <div className="relative mt-2">
                <Input
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-1">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setShowCurrentPassword((v) => !v)}
                  >
                    {showCurrentPassword ? (
                      <RiEye2Line size={20} className="text-slate-500" />
                    ) : (
                      <RiEyeOffLine size={20} className="text-slate-400" />
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}

          <div className="system-sm-semibold mt-6 text-slate-600">
            {userProfile.is_password_set ? t('common.account.newPassword') : t('common.account.password')}
          </div>
          <div className="relative mt-2">
            <Input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-1">
              <Button type="button" variant="ghost" onClick={() => setShowPassword((v) => !v)}>
                {showPassword ? (
                  <RiEye2Line size={20} className="text-slate-500" />
                ) : (
                  <RiEyeOffLine size={20} className="text-slate-400" />
                )}
              </Button>
            </div>
          </div>
          {pwdTip && <p className="mt-2 text-xs text-slate-500">{pwdTip}</p>}

          <div className="system-sm-semibold mt-6 text-slate-600">
            {t('common.account.confirmPassword')}
          </div>
          <div className="relative mt-2">
            <Input
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-1">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowConfirmPassword((v) => !v)}
              >
                {showConfirmPassword ? (
                  <RiEye2Line size={20} className="text-slate-500" />
                ) : (
                  <RiEyeOffLine size={20} className="text-slate-400" />
                )}
              </Button>
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-2">
            <Button
              onClick={() => {
                setEditPasswordModalVisible(false)
                resetPasswordForm()
              }}
            >
              {t('common.operation.cancel')}
            </Button>
            <Button
              disabled={editing}
              variant="primary"
              onClick={handleSavePassword}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {userProfile.is_password_set ? t('common.operation.reset') : t('common.operation.save')}
            </Button>
          </div>
        </Modal>
      )}

      {/* 删除账号弹窗（保留入口以便后续加到界面） */}
      {showDeleteAccountModal && (
        <DeleteAccount
          onCancel={() => setShowDeleteAccountModal(false)}
          onConfirm={() => setShowDeleteAccountModal(false)}
        />
      )}
    </Modal>
  )
}

export default User
