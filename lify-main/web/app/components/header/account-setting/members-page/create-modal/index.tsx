import { useCallback, useState } from 'react'
import { createAccount } from '@/service/common'
import Modal from '@/app/components/base/modal'
import Input from '@/app/components/base/input'
import RoleSelector from '../invite-modal/role-selector'
import Button from '../../../../base/button'
import { useContext } from 'use-context-selector'
import { ToastContext } from '@/app/components/base/toast'

type CreateAccountModalProps = {
  onCancel: () => void
}

const CreateAccountModal = ({
  onCancel,
}: CreateAccountModalProps) => {
  const { notify } = useContext(ToastContext)
  const [email, setEmail] = useState<string>('')
  const [username, setUsername] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [name, setName] = useState<string>('')
  const [role, setRole] = useState<string>('normal')

  const handleSend = useCallback(async () => {
    try {
      const { result } = await createAccount({
        url: '/account/create',
        body: {
          email,
          username,
          password,
          name,
          role,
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
      }
      else {
        notify({ type: 'error', message: '创建失败' })
        onCancel()
        setEmail('')
        setName('')
        setUsername('')
        setPassword('')
        setRole('normal')
      }
    }
    catch (e) { 
      notify({ type: 'error', message: (e as Error).message })
      onCancel()
      setEmail('')
      setName('')
      setUsername('')
      setPassword('')
      setRole('normal')
    }
  }, [role, email, username, name, password, setEmail, setName, setPassword, setUsername, setRole, onCancel, notify])

  return (
    <Modal isShow onClose={onCancel}>
      <div className='mb-6 title-2xl-semi-bold text-text-primary'>创建用户</div>
      <div className='mt-8 system-sm-semibold text-text-secondary'>邮箱</div>
      <Input className='mt-2'
        value={email}
        onChange={e => setEmail(e.target.value)}
      />
      <div className='mt-8 system-sm-semibold text-text-secondary'>账号</div>
      <Input className='mt-2'
        value={username}
        onChange={e => setUsername(e.target.value)}
      />
      <div className='mt-8 system-sm-semibold text-text-secondary'>用户名</div>
      <Input className='mt-2'
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <div className='mt-8 system-sm-semibold text-text-secondary'>密码</div>
      <Input className='mt-2'
        value={password}
        onChange={e => setPassword(e.target.value)}
      />
      <div className='mt-8 system-sm-semibold text-text-secondary'>角色</div>
      <div className='mb-6'>
        <RoleSelector value={role} onChange={setRole} />
      </div>
      <div className='flex justify-end mt-10'>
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
