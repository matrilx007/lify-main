'use client'
import { fetchUsers } from '@/service/common'
import type { UserModel } from '@/models/common'
import { useMount } from 'ahooks'
import { useEffect, useState } from 'react'
import Input from '@/app/components/base/input'
import cn from '@/utils/classnames'
import Select from './select'
import type { Option } from './select'
import useSWR from 'swr'
import { fetchWorkspaces } from '@/service/common'
import { Button } from '@/app/components/base/button'
import CreateAccountModal from './create-modal'
import DeleteUser from './delete-modal'
import UpdateAccountModal from './update-modal'
import ResetPasswordModal from './password-modal'
import { ToastContext } from '@/app/components/base/toast'
import { useContext } from 'use-context-selector'
import Pagination from '@/app/components/base/pagination'
import Checkbox from '@/app/components/base/checkbox'
import { useAppContext } from '@/context/app-context'
import NotFoundPage from '@/app/components/not-found'
import BatchImportModal from './user-import'

const Users = () => {
  const { isCurrentWorkspaceManager, isCurrentWorkspaceOwner } = useAppContext()
  const [users, setUsers] = useState<UserModel[]>([])
  const [keyword, setKeyword] = useState<string>('')
  const [tenant, setTenant] = useState<string>('')
  const [deleteID, setDeleteId] = useState<string>('')
  const { data } = useSWR({ url: '/workspaces' }, fetchWorkspaces)
  const workspaces = data?.workspaces || []
  const [createAccountModalVisible, setCreateAccountModalVisible] = useState(false)
  const [deleteAccountModalVisible, setDeleteAccountModalVisible] = useState(false)
  const [updateAccountModalVisible, setUpdateAccountModalVisible] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [updateUser, setUpdateUser] = useState<UserModel>({
    id: '',
    name: '',
    email: '',
    username: '',
    status: '',
  })
  const [resetPasswordModalVisible, setResetPasswordModalVisible] = useState(false)
  const [resetId, setResetId] = useState<string>('')

  const [page, setPage] = useState<number>(0)
  const [perPage, setPerPage] = useState<number>(10)
  const [total, setTotal] = useState<number>(0)

  const { notify } = useContext(ToastContext)

  const tenants: Option[] = workspaces.map(workspace => ({
    id: workspace.id,
    label: workspace.name,
    value: workspace.id,
  }))

  const getUsers = async () => {
    const res = await fetchUsers({
      url: '/user/list',
      body: {
        page: page + 1,
        per_page: perPage,
        tenant_id: tenant,
        keyword,
      },
    })
    if (!res) {
      console.log(res)
      console.log(res)
    }
    else {
      setUsers(res.items)
      setTotal(res.total)
    }
  }

  useEffect(() => {
    getUsers()
  }, [page, perPage, tenant, keyword])

  useMount(() => {
    getUsers()
  })

  if (isCurrentWorkspaceOwner || isCurrentWorkspaceManager) {
    return (
      <>
        <div className="m-10">
          <div className='mb-3 flex items-center'>
            <div className='relative flex items-center bg-[#f6f6f3]  shadow-xs sm:rounded-lg'>
              <Select
                className='h-9 min-w-[170px]'
                options={ tenants }
                onChange={(option) => {
                  setTenant(option.id)
                }}
              />
              <span className='m-1 select-none text-xs text-gray-500'>|</span>
              <div className='flex min-w-[270px] items-center'>
                <Input
                  className={cn(
                    'body-md-medium block grow appearance-none bg-transparent text-text-secondary outline-none',
                    'hover:bg-none focus:bg-none focus:shadow-none',
                  )}
                  showLeftIcon
                  showClearIcon
                  value={keyword}
                  onChange={e => setKeyword(e.target.value)}
                  onClear={() => setKeyword('')}
                />
              </div>
              <span className='m-1 select-none text-xs text-gray-500'>|</span>
              <Button
                className={'w-15 h-9 text-gray-500'}
                variant='ghost'
                onClick={getUsers}>
                搜索
              </Button>
            </div>
            <div className='grow'></div>
            <div>
              <Button
                className={'w-15 mr-3'}
                variant='primary'
                onClick={() => {
                  setCreateAccountModalVisible(true)
                }}>
                创建
              </Button>
              <Button
                className={'w-15'}
                variant='secondary'
                onClick={() => {
                  setShowImportModal(true)
                }}>
                导入
              </Button>
            </div>
          </div>
          <div className="overflow-hidden bg-components-input-bg-normal shadow sm:rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-components-panel-bg-alt">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    昵称
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    邮箱
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    账号
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    状态
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-components-input-bg-normal">
                {users.map((user, index) => (
                  <tr key={index} className={index % 2 === 0 ? 'bg-[#f6f6f3]' : 'bg-[#f6f6f3]'}>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-800">
                      {user.name || 'N/A'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {user.email || 'N/A'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {user.username || 'N/A'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {user.status || 'N/A'}
                    </td>
                    <td className="w-[230px] whitespace-nowrap py-4 pl-4 text-sm text-gray-500">
                      <button className="mr-4 text-blue-600 hover:text-blue-900" onClick={() => {
                        setUpdateUser(user)
                        setUpdateAccountModalVisible(true)
                      }}>编辑</button>
                      <button className="mr-4 text-blue-600 hover:text-blue-900" onClick={() => {
                        setResetId(user.id)
                        setResetPasswordModalVisible(true)
                      }}>重置密码</button>
                      <button className="text-red-600 hover:text-red-900" onClick={() => {
                        setDeleteId(user.id)
                        setDeleteAccountModalVisible(true)
                      }}>删除</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            className='mt-5 px-0'
            total={ total }
            limit={ perPage }
            onLimitChange={ setPerPage }
            current={ page }
            onChange={ setPage }
          />
        </div>
        {
          createAccountModalVisible && (
            <CreateAccountModal
              onCancel={() => {
                setCreateAccountModalVisible(false)
                getUsers()
              }}
              tenants={ tenants }
            />
          )
        }
        {
          deleteAccountModalVisible && (
            <DeleteUser
              onCancel={() => {
                setDeleteAccountModalVisible(false)
                setDeleteId('')
                getUsers()
              }}
              user_id={ deleteID }
            />
          )
        }
        {
          updateAccountModalVisible && (
            <UpdateAccountModal
              onCancel={() => {
                setUpdateAccountModalVisible(false)
                getUsers()
              }}
              user={ updateUser }
              all_tenants={ workspaces }
            />
          )
        }
        {
          resetPasswordModalVisible && (
            <ResetPasswordModal
              onCancel={() => {
                setResetPasswordModalVisible(false)
                getUsers()
              }}
              id={ resetId }
            />
          )
        }
        <BatchImportModal
          isShow={showImportModal}
          onClose={() => setShowImportModal(false)}
          onSuccess={() => {
            setShowImportModal(false)
            getUsers()
          }}
        />
      </>
    )
  }
  else {
    return <NotFoundPage/>
  }
}

export default Users
