import { useCallback, useState } from 'react'
import { createAccount } from '@/service/common'
import Modal from '@/app/components/base/modal'
import Input from '@/app/components/base/input'
import RoleSelector from './role-selector'
import Button from '@/app/components/base/button'
import { useContext } from 'use-context-selector'
import { ToastContext } from '@/app/components/base/toast'
import Toast from '@/app/components/base/toast'
import { useTranslation } from 'react-i18next'
import Select from '../select'
import type { Option } from '../select'
type CreateAccountModalProps = {
  onCancel: () => void
  tenants: Option[]
}

const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).{8,}$/

const CreateAccountModal = ({
  onCancel,
  tenants,
}: CreateAccountModalProps) => {
  const { t } = useTranslation()
  const { notify } = useContext(ToastContext)
  const [email, setEmail] = useState<string>('')
  const [username, setUsername] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [name, setName] = useState<string>('')
  const [role, setRole] = useState<string>('normal')
  const [tenant, setTenant] = useState<string>('')

  const handleSend = useCallback(async () => {
    if (!password?.trim()) {
      Toast.notify({ type: 'error', message: t('login.error.passwordEmpty') })
      return
    }
    if (!passwordRegex.test(password)) {
      Toast.notify({
        type: 'error',
        message: t('login.error.passwordInvalid'),
      })
      return
    }
    try {
      const { result } = await createAccount({
        url: '/account/create',
        body: {
          email,
          username,
          password,
          name,
          role,
          tenant_id: tenant,
        },
      })

      if (result === 'success') {
        notify({ type: 'success', message: '创建成功' })
        onCancel()
        setEmail('')
        setName('')
        setUsername('')
        setPassword('')
        setRole('normal')
        setTenant('')
      }
      else {
        notify({ type: 'error', message: '创建失败' })
        onCancel()
        setEmail('')
        setName('')
        setUsername('')
        setPassword('')
        setRole('normal')
        setTenant('')
      }
    }
    catch (e) {
      // notify({ type: 'error', message: (e as Error).message })
      notify({ type: 'error', message: '创建失败' })
      onCancel()
      setEmail('')
      setName('')
      setUsername('')
      setPassword('')
      setRole('normal')
      setTenant('')
    }
  }, [role, email, username, name, password, tenant, setEmail, setName, setPassword, setUsername, setRole, onCancel, notify, setTenant])

  return (
    <Modal isShow onClose={onCancel}>
      <div className='title-2xl-semi-bold mb-6 text-text-primary'>创建用户</div>
      <div className='system-sm-semibold mt-8 text-text-secondary'>邮箱</div>
      <Input className='mt-2'
        value={email}
        onChange={e => setEmail(e.target.value)}
      />
      <div className='system-sm-semibold mt-8 text-text-secondary'>账号</div>
      <Input className='mt-2'
        value={username}
        onChange={e => setUsername(e.target.value)}
      />
      <div className='system-sm-semibold mt-8 text-text-secondary'>用户名</div>
      <Input className='mt-2'
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <div className='system-sm-semibold mt-8 text-text-secondary'>密码</div>
      <Input className='mt-2'
        value={password}
        onChange={e => setPassword(e.target.value)}
      />
      <div className='system-sm-semibold mt-8 text-text-secondary'>角色</div>
      <div className='mt-2'>
        <RoleSelector value={role} onChange={setRole} />
      </div>
      <div className='system-sm-semibold mt-8 text-text-secondary'>工作区</div>
      <div className='mt-2'>
        <Select
          className='h-9 min-w-[170px] rounded-lg bg-components-input-bg-normal'
          options={ tenants }
          onChange={(option) => {
            setTenant(option.id)
          }}
        />
      </div>
      <div className='mt-10 flex justify-end'>
        <Button className='mr-2' onClick={() => {
          onCancel()
          setEmail('')
          setName('')
          setUsername('')
          setPassword('')
          setRole('normal')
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

export default CreateAccountModal
