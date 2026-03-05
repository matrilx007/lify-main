import { memo, forwardRef } from 'react'
import {
  RiArrowUpLine,
  RiMicLine,
} from '@remixicon/react'
import type { EnableType } from '../../types'
import type { Theme } from '../../embedded-chatbot/theme/theme-context'
import Button from '@/app/components/base/button'
import ActionButton from '@/app/components/base/action-button'
import { FileUploaderInChatInput } from '@/app/components/base/file-uploader'
import type { FileUpload } from '@/app/components/base/features/types'
import cn from '@/utils/classnames'

type OperationProps = {
  fileConfig?: FileUpload
  speechToTextConfig?: EnableType
  onShowVoiceInput?: () => void
  onSend: () => void
  theme?: Theme | null
}

const Operation = forwardRef<HTMLDivElement, OperationProps>(
  ({
    fileConfig,
    speechToTextConfig,
    onShowVoiceInput,
    onSend,
  }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex shrink-0 items-center justify-end gap-2',
        )}
      >
        {/* 文件上传 */}
        {fileConfig?.enabled && (
          <FileUploaderInChatInput fileConfig={fileConfig} />
        )}

        {/* 语音输入 */}
        {speechToTextConfig?.enabled && (
          <ActionButton
            size='l'
            title='语音输入'
            onClick={onShowVoiceInput}
            className={cn(
              'rounded-xl text-slate-600 hover:text-blue-700',
              'hover:bg-purple-50 active:bg-purple-100',
              'focus-visible:ring-2 focus-visible:ring-blue-500/60',
            )}
          >
            <RiMicLine className='h-5 w-5' />
          </ActionButton>
        )}

        {/* 发送按钮（向上箭头） */}
        <Button
          variant='primary'
          aria-label='发送'
          onClick={onSend}
          className={cn(
            'ml-3 h-9 w-9 rounded-[50%] px-0',
            'bg-purple-600 hover:bg-purple-700 active:bg-purple-800',
            'flex items-center justify-center text-white',
            'shadow-sm transition-all duration-200 hover:shadow-md active:shadow-lg',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60'
          )}
        >
          <RiArrowUpLine className='h-5 w-5' />
        </Button>
      </div>
    )
  },
)

Operation.displayName = 'Operation'
export default memo(Operation)
