import type { FC } from 'react'
import {
  memo,
  useRef,
  useCallback,
} from 'react'
import { useHover } from 'ahooks'
import type { ConversationItem } from '@/models/share'
import Operation from '@/app/components/base/mchat/chat-with-history/sidebar/operation'
import cn from '@/utils/classnames'

type ItemProps = {
  isPin?: boolean
  item: ConversationItem
  onOperate: (type: string, item: ConversationItem) => void
  onChangeConversation: (conversationId: string) => void
  currentConversationId: string
}

const Item: FC<ItemProps> = ({
  isPin,
  item,
  onOperate,
  onChangeConversation,
  currentConversationId,
}) => {
  const ref = useRef<HTMLDivElement | null>(null)
  const isHovering = useHover(ref)
  const isSelected = currentConversationId === item.id

  const onKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onChangeConversation(item.id)
    }
  }, [item.id, onChangeConversation])

  return (
    <div
      ref={ref}
      key={item.id}
      role="button"
      tabIndex={0}
      aria-selected={isSelected}
      aria-label={item.name}
      title={item.name}
      onKeyDown={onKeyDown}
      className={cn(
        'group relative flex items-center gap-1.5 cursor-pointer select-none',
        'min-h-[36px] px-2.5 py-1.5 rounded-sm',
        'text-[13px] text-slate-700 hover:text-blue-800 active:text-blue-900',
        'bg-white hover:bg-purple-50/70 active:bg-purple-100/70',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60',
        isSelected && 'bg-purple-100/70 text-blue-900 ring-blue-300',
      )}
      onClick={() => onChangeConversation(item.id)}
    >
      {(isSelected || isHovering) && (
        <span
          className={cn(
            'absolute left-0 top-1/2 -translate-y-1/2',
            'h-5 w-1 rounded-r',
            isSelected ? 'bg-purple-600' : 'bg-purple-400',
            'transition-colors duration-200',
          )}
        />
      )}

      <div
        className={cn(
          'grow truncate font-medium leading-5',
          isSelected ? 'text-blue-900' : 'text-slate-700',
        )}
      >
        {item.name}
      </div>

      {item.id !== '' && (
        <div
          className={cn(
            'shrink-0 opacity-0 group-hover:opacity-100',
            isSelected && 'opacity-100',
            'transition-opacity duration-150',
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <Operation
            isActive={isSelected}
            isPinned={!!isPin}
            isItemHovering={isHovering}
            togglePin={() => onOperate(isPin ? 'unpin' : 'pin', item)}
            isShowDelete
            isShowRenameConversation
            onRenameConversation={() => onOperate('rename', item)}
            onDelete={() => onOperate('delete', item)}
          />
        </div>
      )}
    </div>
  )
}

export default memo(Item)
