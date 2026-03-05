import { ToastContext } from '@/app/components/base/toast'
import { useContext } from 'use-context-selector'
import { deleteUser } from '@/service/common'
import Modal from '@/app/components/base/modal'
import Button from '@/app/components/base/button'

type DeleteUserProps = {
  onCancel: () => void
  user_id: string
}
const DeleteUser = ({
  onCancel,
  user_id,
}: DeleteUserProps) => {
  const { notify } = useContext(ToastContext)
  const handleSend = async () => {
    const res = await deleteUser({
      url: '/user/delete',
      body: {
        id: user_id,
      },
    })
    if (!res) {
      notify({ type: 'error', message: '删除失败' })
      onCancel()
    }
    else {
      notify({ type: 'success', message: '删除成功' })
      onCancel()
    }
  }

  return (
    <Modal isShow onClose={onCancel}>
      <div className='title-2xl-semi-bold mb-6 text-text-primary'>确认删除此用户？</div>
      <div className='mt-10 flex justify-end'>
        <Button className='mr-2' onClick={() => {
          onCancel()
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

export default DeleteUser
