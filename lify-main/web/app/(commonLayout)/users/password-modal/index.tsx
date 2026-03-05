import { useCallback, useState } from 'react'
import { resetUserPassword } from '@/service/common'
import Modal from '@/app/components/base/modal'
import Input from '@/app/components/base/input'
import Button from '@/app/components/base/button'
import { useContext } from 'use-context-selector'
import { ToastContext } from '@/app/components/base/toast'
import Toast from '@/app/components/base/toast'
import { useTranslation } from 'react-i18next'
import type { Option } from '../select'
import type { UserModel } from '@/models/common'
import { RiEye2Line, RiEyeOffLine } from '@remixicon/react'

type CreateAccountModalProps = {
  onCancel: () => void
  id: string,
}

const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).{8,}$/

const ResetPasswordModal = ({
  onCancel,
  id,
}: CreateAccountModalProps) => {
  const { t } = useTranslation()
  const { notify } = useContext(ToastContext)
  const [newPassword, setNewPassword] = useState<string>('')
  const [repeatNewPassword, setRepeatNewPassword] = useState<string>('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleSend = useCallback(async () => {
    if (!newPassword?.trim()) {
      Toast.notify({ type: 'error', message: t('login.error.passwordEmpty') })
      return
    }
    if (!passwordRegex.test(newPassword)) {
      Toast.notify({
        type: 'error',
        message: t('login.error.passwordInvalid'),
      })
      return
    }
    if (newPassword !== repeatNewPassword) {
      Toast.notify({ type: 'error', message: t('common.account.notEqual') })
      return
    }
    try {
      const { result } = await resetUserPassword({
        url: '/user/password',
        body: {
          id,
          new_password: newPassword,
          repeat_new_password: repeatNewPassword,
        },
      })

      if (result === 'success') {
        notify({ type: 'success', message: '重置密码成功' })
        onCancel()
        setNewPassword('')
        setRepeatNewPassword('')
      }
      else {
        notify({ type: 'error', message: '重置密码失败' })
        onCancel()
        setNewPassword('')
        setRepeatNewPassword('')
      }
    }
    catch (e) {
      // notify({ type: 'error', message: (e as Error).message })
      notify({ type: 'error', message: '重置密码失败' })
      onCancel()
      setNewPassword('')
      setRepeatNewPassword('')
    }
  }, [newPassword, setNewPassword, repeatNewPassword, setRepeatNewPassword, onCancel, notify])

  return (
    <Modal isShow onClose={onCancel}>
      <div className='title-2xl-semi-bold mb-6 text-text-primary'>重置密码</div>

      <div className='system-sm-semibold mt-8 text-text-secondary'>新密码</div>
      <div className='relative mt-2'>
        <Input
          autoComplete='new-password'
          type={showPassword ? 'text' : 'password'}
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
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

      <div className='system-sm-semibold mt-8 text-text-secondary'>确认密码</div>
      <div className='relative mt-2'>
        <Input
          autoComplete='new-password'
          type={showConfirmPassword ? 'text' : 'password'}
          value={repeatNewPassword}
          onChange={e => setRepeatNewPassword(e.target.value)}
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
          onCancel()
          setNewPassword('')
          setRepeatNewPassword('')
        }}>取消</Button>
        <Button
          type='button'
          variant='primary'
          onClick={handleSend}
        >
          确认
        </Button>
      </div>
    </Modal>
  )
}

export default ResetPasswordModal
