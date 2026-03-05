import { useCallback, useEffect, useState } from 'react'
import { addAccountTenant, deleteAccountTenant } from '@/service/common'
import Button from '@/app/components/base/button'
import { useContext } from 'use-context-selector'
import { ToastContext } from '@/app/components/base/toast'
import Toast from '@/app/components/base/toast'
import { useTranslation } from 'react-i18next'
import type { Option } from '../select'
import type { IWorkspace, UserModel } from '@/models/common'
import Select from '../select'
import RoleSelector from '../create-modal/role-selector'

type TenantSelectorProps = {
  all_tenants: IWorkspace[]
  tenants: IWorkspace[]
  account_id: string
  onsend: () => void
}

const TenantSelector = ({
  all_tenants,
  tenants,
  account_id,
  onsend,
}: TenantSelectorProps) => {
  const { notify } = useContext(ToastContext)
  const [tenant, setTenant] = useState<string>('')
  const [role, setRole] = useState<string>('normal')
  const options: Option[] = all_tenants
    .filter(item => !tenants.some(t => t.id === item.id))
    .map(item => ({
      id: item.id,
      label: item.name,
      value: item.id,
    }))

  const handleAddTenant = useCallback(async () => {
    try {
      const { result } = await addAccountTenant({
        url: '/user/tenant/add',
        body: {
          tenant_id: tenant,
          role,
          account_id,
        },
      })
      if (result === 'success') {
        notify({ type: 'success', message: '添加成功' })
        setTenant('')
        setRole('normal')
      }
      else {
        notify({ type: 'error', message: '添加失败' })
        setTenant('')
        setRole('normal')
      }
    }
    catch (e) {
      notify({ type: 'error', message: '添加失败' })
      setTenant('')
      setRole('normal')
    }
    onsend()
  }, [tenant, role, setTenant, setRole])

  const handleDeleteTenant = useCallback(async (d_tenant_id: string) => {
    try {
      const { result } = await addAccountTenant({
        url: '/user/tenant/delete',
        body: {
          tenant_id: d_tenant_id,
          account_id,
        },
      })
      if (result === 'success') {
        notify({ type: 'success', message: '删除成功' })
        setTenant('')
        setRole('normal')
      }
      else {
        notify({ type: 'error', message: '删除失败' })
        setTenant('')
        setRole('normal')
      }
    }
    catch (e) {
      notify({ type: 'error', message: '删除失败' })
      setTenant('')
      setRole('normal')
    }
    onsend()
  }, [])

  return (
    <>
      <div className='system-sm-semibold mt-3 text-text-secondary'>添加工作区</div>
      <div className='flex'>
        <div className='flex rounded-lg'>
          <Select
            className='h-9 min-w-[170px] rounded-l-lg bg-components-input-bg-normal text-base'
            options={ options }
            onChange={(option) => {
              setTenant(option.id)
            }}
          />
          <RoleSelector
            className='min-w-[100px] rounded-r-lg bg-components-input-bg-normal'
            value={role}
            onChange={setRole} />
        </div>
        <div className='grow'></div>
        <Button
          type='button'
          variant='primary'
          onClick={ handleAddTenant }
        >
          添加
        </Button>
      </div>
      <div className='system-sm-semibold mt-3 text-text-secondary'>当前工作区</div>
      <div className="mb-6 flex flex-col flex-wrap gap-2">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                工作区
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                角色
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                操作
              </th>
            </tr>
          </thead>
          <tbody>
            {
              tenants.map((tenant, index) => (
                <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-gray-800">
                    {tenant.name || 'N/A'}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-gray-800">
                    {tenant.role === 'normal' && '成员'}
                    {tenant.role === 'owner' && '创建者'}
                    {tenant.role === 'admin' && '管理员'}
                    {tenant.role === 'editor' && '编辑'}
                    {tenant.role === 'dataset_operator' && '知识库管理员'}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-gray-800">
                    <button className="text-red-600 hover:text-red-900" onClick={() => {
                      handleDeleteTenant(tenant.id)
                    }}>删除</button>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
      <div></div>
    </>
  )
}

export default TenantSelector
