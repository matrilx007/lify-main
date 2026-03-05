import {
  useCallback,
  useRef,
  useState,
} from 'react'
import Textarea from 'rc-textarea'
import { useTranslation } from 'react-i18next'
import Recorder from 'js-audio-recorder'
import type {
  EnableType,
  OnSend,
} from '../../types'
import type { Theme } from '../../embedded-chatbot/theme/theme-context'
import type { InputForm } from '../type'
import { useCheckInputsForms } from '../check-input-forms-hooks'
import { useTextAreaHeight } from './hooks'
import Operation from './operation'
import cn from '@/utils/classnames'
import { FileListInChatInput } from '@/app/components/base/file-uploader'
import { useFile } from '@/app/components/base/file-uploader/hooks'
import {
  FileContextProvider,
  useFileStore,
} from '@/app/components/base/file-uploader/store'
import VoiceInput from '@/app/components/base/voice-input'
import { useToastContext } from '@/app/components/base/toast'
import FeatureBar from '@/app/components/base/features/new-feature-panel/feature-bar'
import type { FileUpload } from '@/app/components/base/features/types'
import { TransferMethod } from '@/types/app'

type ChatInputAreaProps = {
  showFeatureBar?: boolean
  showFileUpload?: boolean
  featureBarDisabled?: boolean
  onFeatureBarClick?: (state: boolean) => void
  visionConfig?: FileUpload
  speechToTextConfig?: EnableType
  onSend?: OnSend
  inputs?: Record<string, any>
  inputsForm?: InputForm[]
  theme?: Theme | null
  isResponding?: boolean
  disabled?: boolean
}

const ChatInputArea = ({
  showFeatureBar,
  showFileUpload,
  featureBarDisabled,
  onFeatureBarClick,
  visionConfig,
  speechToTextConfig = { enabled: true },
  onSend,
  inputs = {},
  inputsForm = [],
  theme,
  isResponding,
  disabled,
}: ChatInputAreaProps) => {
  const { t } = useTranslation()
  const { notify } = useToastContext()

  const {
    wrapperRef,
    textareaRef,
    textValueRef,
    holdSpaceRef,
    handleTextareaResize,
    isMultipleLine,
  } = useTextAreaHeight()

  const [query, setQuery] = useState('')
  const [showVoiceInput, setShowVoiceInput] = useState(false)

  const filesStore = useFileStore()
  const {
    handleDragFileEnter,
    handleDragFileLeave,
    handleDragFileOver,
    handleDropFile,
    handleClipboardPasteFile,
    isDragActive,
  } = useFile(visionConfig!)

  const { checkInputsForm } = useCheckInputsForms()
  const historyRef = useRef([''])
  const [currentIndex, setCurrentIndex] = useState(-1)

  const handleSend = () => {
    if (isResponding) {
      notify({ type: 'info', message: t('appDebug.errorMessage.waitForResponse') })
      return
    }
    if (!onSend) return

    const { files, setFiles } = filesStore.getState()
    if (files.find(item => item.transferMethod === TransferMethod.local_file && !item.uploadedId)) {
      notify({ type: 'info', message: t('appDebug.errorMessage.waitForFileUpload') })
      return
    }
    if (!query || !query.trim()) {
      notify({ type: 'info', message: t('appAnnotation.errorMessage.queryRequired') })
      return
    }
    if (checkInputsForm(inputs, inputsForm)) {
      onSend(query, files)
      setQuery('')
      setFiles([])
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter 发送（Shift+Enter 换行；中文输入时不触发）
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      setQuery(prev => prev.replace(/\n$/, ''))
      historyRef.current.push(query)
      setCurrentIndex(historyRef.current.length)
      handleSend()
    }
    // 历史记录导航：Cmd/Ctrl + ↑↓
    else if ((e.metaKey || e.ctrlKey) && e.key === 'ArrowUp' && !e.shiftKey && !e.nativeEvent.isComposing) {
      if (currentIndex > 0) {
        setCurrentIndex(currentIndex - 1)
        setQuery(historyRef.current[currentIndex - 1])
      }
    }
    else if ((e.metaKey || e.ctrlKey) && e.key === 'ArrowDown' && !e.shiftKey && !e.nativeEvent.isComposing) {
      if (currentIndex < historyRef.current.length - 1) {
        setCurrentIndex(currentIndex + 1)
        setQuery(historyRef.current[currentIndex + 1])
      } else if (currentIndex === historyRef.current.length - 1) {
        setCurrentIndex(historyRef.current.length)
        setQuery('')
      }
    }
  }

  const handleShowVoiceInput = useCallback(() => {
    (Recorder as any).getPermission().then(() => {
      setShowVoiceInput(true)
    }, () => {
      notify({ type: 'error', message: t('common.voiceInput.notAllow') })
    })
  }, [t, notify])

  const operation = (
    <Operation
      ref={holdSpaceRef}
      fileConfig={visionConfig}
      speechToTextConfig={speechToTextConfig}
      onShowVoiceInput={handleShowVoiceInput}
      onSend={handleSend}
      theme={theme}
    />
  )

  return (
    <>
      <div
        className={cn(
          // 容器：纯白 + 细边 + 圆角 + 阴影（聚焦时加深）
          'relative z-10 rounded-2xl border border-slate-200/70 bg-white',
          // 阴影：默认浅，hover 略深，focus-within 时更深
          'shadow-md transition-shadow duration-200 focus-within:shadow-lg hover:shadow-lg',
          // 内边距与布局
          'pb-2',
          // 拖拽态：蓝色虚线边框 + 轻微蓝底
          isDragActive && 'border-dashed border-blue-300 bg-purple-50/40',
          // 禁用态
          disabled && 'pointer-events-none opacity-50 shadow-none'
        )}
      >
        <div className='relative max-h-[186px] overflow-y-auto overflow-x-hidden px-2.5 pt-2.5'>
          {/* 已选文件展示 */}
          <FileListInChatInput fileConfig={visionConfig!} />

          <div ref={wrapperRef} className='flex items-end justify-between gap-2'>
            {/* 输入区：更好的行高 / 颜色 / 选择态 */}
            <div className='relative flex w-full grow items-start'>
              {/* 影子元素用于高度计算 */}
              <div
                ref={textValueRef}
                className='pointer-events-none invisible absolute h-auto w-auto whitespace-pre px-2 text-sm leading-7'
              >
                {query}
              </div>

              <Textarea
                ref={textareaRef}
                className={cn(
                  'w-full bg-transparent px-2 py-1.5 leading-7 text-sm outline-none',
                  // 文字与占位
                  'text-slate-800 placeholder:text-slate-400',
                  // 光标与选区：科技蓝
                  'caret-blue-600 selection:bg-purple-100',
                  // 自定义滚动条（可选）
                  '[&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/70 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400/70'
                )}
                placeholder={'给AI应用发送消息'}
                autoFocus
                autoSize={{ minRows: 1 }}
                onResize={handleTextareaResize}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  handleTextareaResize()
                }}
                onKeyDown={handleKeyDown}
                onPaste={handleClipboardPasteFile}
                onDragEnter={handleDragFileEnter}
                onDragLeave={handleDragFileLeave}
                onDragOver={handleDragFileOver}
                onDrop={handleDropFile}
                aria-label={t('appAnnotation.errorMessage.queryRequired') || 'Type your message'}
              />
            </div>

            {/* 单行时把操作按钮放同一行，保持紧凑 */}
            {!isMultipleLine && operation}
          </div>

          {/* 语音输入弹层 */}
          {showVoiceInput && (
            <VoiceInput
              onCancel={() => setShowVoiceInput(false)}
              onConverted={text => setQuery(text)}
            />
          )}
        </div>

        {/* 多行时把操作按钮放到下一行，避免压缩输入区 */}
        {isMultipleLine && (
          <div className='px-2.5 pt-1.5'>{operation}</div>
        )}
      </div>

      {showFeatureBar && (
        <FeatureBar
          showFileUpload={showFileUpload}
          disabled={featureBarDisabled}
          onFeatureBarClick={onFeatureBarClick}
        />
      )}
    </>
  )
}

const ChatInputAreaWrapper = (props: ChatInputAreaProps) => {
  return (
    <FileContextProvider>
      <ChatInputArea {...props} />
    </FileContextProvider>
  )
}

export default ChatInputAreaWrapper
