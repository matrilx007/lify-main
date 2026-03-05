'use client'
import type { FC } from 'react'
import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import {
  RiDeleteBinLine,
  RiEditLine,
  RiMoreFill,
  RiPushpinLine,
  RiUnpinLine,
} from '@remixicon/react'
import { useTranslation } from 'react-i18next'
import { useBoolean } from 'ahooks'
import { PortalToFollowElem, PortalToFollowElemContent, PortalToFollowElemTrigger } from '@/app/components/base/portal-to-follow-elem'
import ActionButton, { ActionButtonState } from '@/app/components/base/action-button'
import cn from '@/utils/classnames'

type Props = {
  isActive?: boolean
  isItemHovering?: boolean
  isPinned: boolean
  isShowRenameConversation?: boolean
  onRenameConversation?: () => void
  isShowDelete: boolean
  togglePin: () => void
  onDelete: () => void
}

const Operation: FC<Props> = ({
  isActive,
  isItemHovering,
  isPinned,
  togglePin,
  isShowRenameConversation,
  onRenameConversation,
  isShowDelete,
  onDelete,
}) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  // 悬停与聚焦控制，避免触发器与菜单之间“抖动”
  const menuRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const [isHoveringMenu, { setTrue: setHoverMenu, setFalse: unsetHoverMenu }] = useBoolean(false)
  const [isFocusWithin, { setTrue: setFocus, setFalse: unsetFocus }] = useBoolean(false)

  // item 悬停或菜单悬停或聚焦时保持打开
  useEffect(() => {
    if (!isItemHovering && !isHoveringMenu && !isFocusWithin) setOpen(false)
  }, [isItemHovering, isHoveringMenu, isFocusWithin])

  // ESC 关闭
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // 菜单项列表（便于键盘上下键导航）
  const items = useMemo(() => {
    const arr: Array<{
      key: string
      icon: React.ReactNode
      label: string
      onClick: () => void
      role?: 'menuitem' | 'menuitemdanger'
      testId?: string
    }> = []

    arr.push({
      key: isPinned ? 'unpin' : 'pin',
      icon: isPinned ? <RiUnpinLine className='h-4 w-4 shrink-0' /> : <RiPushpinLine className='h-4 w-4 shrink-0' />,
      label: isPinned ? t('explore.sidebar.action.unpin') : t('explore.sidebar.action.pin'),
      onClick: () => { togglePin(); setOpen(false) },
      testId: 'op-pin',
    })

    if (isShowRenameConversation) {
      arr.push({
        key: 'rename',
        icon: <RiEditLine className='h-4 w-4 shrink-0' />,
        label: t('explore.sidebar.action.rename'),
        onClick: () => { onRenameConversation?.(); setOpen(false) },
        testId: 'op-rename',
      })
    }

    if (isShowDelete) {
      arr.push({
        key: 'delete',
        icon: <RiDeleteBinLine className='h-4 w-4 shrink-0' />,
        label: t('explore.sidebar.action.delete'),
        onClick: () => { onDelete(); setOpen(false) },
        role: 'menuitemdanger',
        testId: 'op-delete',
      })
    }

    return arr
  }, [isPinned, isShowRenameConversation, isShowDelete, t, togglePin, onRenameConversation, onDelete])

  // 上下键导航
  const [activeIndex, setActiveIndex] = useState(0)
  useEffect(() => {
    if (!open) return
    setActiveIndex(0)
  }, [open])

  const onMenuKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!open) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex(i => (i + 1) % items.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex(i => (i - 1 + items.length) % items.length)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      items[activeIndex]?.onClick()
    }
  }, [open, items, activeIndex])

  return (
    <PortalToFollowElem
      open={open}
      onOpenChange={setOpen}
      placement='bottom-end'
      offset={6}
    >
      <PortalToFollowElemTrigger
        onClick={() => setOpen(v => !v)}
      >
        <ActionButton
          ref={triggerRef as any}
          aria-haspopup="menu"
          aria-expanded={open}
          className={cn(
            // 显示策略：列表项悬停或菜单打开时完全可见
            (isItemHovering || open) ? 'opacity-100' : 'opacity-0',
            'transition-opacity duration-150',
            // 科技蓝主题的触发按钮
            'rounded-xl hover:bg-purple-100 text-slate-600 hover:text-blue-700 focus-visible:ring-2 focus-visible:ring-blue-500/60'
          )}
        >
          <RiMoreFill className='h-4 w-4' />
        </ActionButton>
      </PortalToFollowElemTrigger>

      <PortalToFollowElemContent className="z-50">
        <div
          ref={menuRef}
          role="menu"
          tabIndex={-1}
          onKeyDown={onMenuKeyDown}
          onFocus={setFocus}
          onBlur={(e) => {
            // 若真正离开菜单且未转移到触发器则关闭
            if (!e.currentTarget.contains(e.relatedTarget as Node) &&
                triggerRef.current !== e.relatedTarget) {
              unsetFocus()
              setOpen(false)
            }
          }}
          className={cn(
            // 容器：纯白/圆角/浅边/阴影/轻微毛玻璃
            'min-w-[160px] rounded-2xl border border-slate-200/70 bg-white p-1.5 shadow-lg backdrop-blur-sm',
            // 入场动效
            'animate-[fadeIn_120ms_ease-out] will-change-transform',
          )}
          onMouseEnter={setHoverMenu}
          onMouseLeave={unsetHoverMenu}
          onClick={(e) => e.stopPropagation()}
        >
          {items.map((m, idx) => {
            const isActiveRow = idx === activeIndex
            const isDanger = m.role === 'menuitemdanger'
            return (
              <button
                key={m.key}
                role="menuitem"
                data-testid={m.testId}
                type="button"
                onClick={m.onClick}
                className={cn(
                  'w-full flex items-center gap-2 rounded-xl px-2.5',
                  'h-9 text-sm',
                  // 默认配色
                  'text-slate-700',
                  // hover/聚焦
                  'hover:bg-purple-50 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60',
                  // 键盘上下选择的高亮
                  // isActiveRow && 'bg-purple-50 text-blue-800',
                  // 危险操作的悬停效果
                  isDanger && 'hover:bg-rose-50 hover:text-rose-700'
                )}
              >
                <span className={cn(
                  'inline-flex items-center justify-center',
                  'h-5 w-5',
                  isDanger ? 'text-rose-600' : 'text-slate-500 group-hover:text-blue-700'
                )}>
                  {m.icon}
                </span>
                <span className="flex-1 text-left truncate">{m.label}</span>
              </button>
            )
          })}
        </div>
      </PortalToFollowElemContent>
    </PortalToFollowElem>
  )
}

export default React.memo(Operation)
