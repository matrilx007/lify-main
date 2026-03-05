import { useCallback, useEffect, useState } from 'react'
import { fetchUserTenants, updateAccount } from '@/service/common'
import Modal from '@/app/components/base/modal'
import Input from '@/app/components/base/input'
import Button from '@/app/components/base/button'
import { useContext } from 'use-context-selector'
import { ToastContext } from '@/app/components/base/toast'
import Toast from '@/app/components/base/toast'
import { useTranslation } from 'react-i18next'
import type { Option } from '../select'
import type { IWorkspace, UserModel } from '@/models/common'
import TenantSelector from './tenantSelector'

type CreateAccountModalProps = {
  onCancel: () => void
  user: UserModel,
  all_tenants: IWorkspace[]
}

const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).{8,}$/

const UpdateAccountModal = ({
  onCancel,
  user,
  all_tenants,
}: CreateAccountModalProps) => {
  const { t } = useTranslation()
  const { notify } = useContext(ToastContext)
  const [email, setEmail] = useState<string>(user.email)
  const [username, setUsername] = useState<string>(user.username)
  const [name, setName] = useState<string>(user.name)
  const [tenants, setTenants] = useState<IWorkspace[]>([])

  const handleSend = useCallback(async () => {
    try {
      const { result } = await updateAccount({
        url: '/user/update',
        body: {
          id: user.id,
          email,
          username,
          name,
        },
      })

      if (result === 'success') {
        notify({ type: 'success', message: '更新成功' })
        onCancel()
        setEmail('')
        setName('')
        setUsername('')
      }
      else {
        notify({ type: 'error', message: '更新失败' })
        onCancel()
        setEmail('')
        setName('')
        setUsername('')
      }
    }
    catch (e) {
      // notify({ type: 'error', message: (e as Error).message })
      notify({ type: 'error', message: '更新失败' })
      onCancel()
      setEmail('')
      setName('')
      setUsername('')
    }
  }, [email, username, name, setEmail, setName, setUsername, onCancel, notify])

  const getTenants = async () => {
    try {
      const { workspaces } = await fetchUserTenants({
        url: '/user/tenants',
        body: {
          id: user.id,
        },
      })
      if (workspaces)
        setTenants(workspaces)
    }
    catch (e) {
      notify({ type: 'error', message: '获取工作空间失败' })
    }
  }

  useEffect(() => {
    getTenants()
  }, [user])

  return (
    <Modal isShow onClose={onCancel}>
      <div className='title-2xl-semi-bold mb-4 text-text-primary'>工作空间</div>
      <div className="mb-6 flex flex-col flex-wrap gap-2">
        <TenantSelector
          onsend={getTenants}
          account_id={ user.id }
          all_tenants={ all_tenants }
          tenants={ tenants }/>
      </div>

      <div className='title-2xl-semi-bold mb-4 text-text-primary'>编辑用户</div>
      <div className='system-sm-semibold mt-3 text-text-secondary'>邮箱</div>
      <Input className='mt-2'
        value={email}
        onChange={e => setEmail(e.target.value)}
      />
      <div className='system-sm-semibold mt-3 text-text-secondary'>账号</div>
      <Input className='mt-2'
        value={username}
        onChange={e => setUsername(e.target.value)}
      />
      <div className='system-sm-semibold mt-3 text-text-secondary'>用户名</div>
      <Input className='mt-2'
        value={name}
        onChange={e => setName(e.target.value)}
      />
      <div className='mt-8 flex justify-end'>
        <Button className='mr-2' onClick={() => {
          onCancel()
          setEmail('')
          setName('')
          setUsername('')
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

export default UpdateAccountModal
