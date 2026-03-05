import {
  useCallback,
  useState,
  useEffect,
} from 'react'
import { useTranslation } from 'react-i18next'
import {
  RiAppsLine,
  RiChatNewLine,
  RiLayoutLeftLine,
  RiSideBarFill,
} from '@remixicon/react'
import { useChatWithHistoryContext } from '../context'
import AppIcon from '@/app/components/base/app-icon'
import ActionButton from '@/app/components/base/action-button'
import Button from '@/app/components/base/button'
import List from '@/app/components/base/mchat/chat-with-history/sidebar/list'
import MenuDropdown from '@/app/components/mshare/text-generation/menu-dropdown'
import Confirm from '@/app/components/base/confirm'
import RenameModal from '@/app/components/base/mchat/chat-with-history/sidebar/rename-modal'
import type { ConversationItem } from '@/models/share'
import cn from '@/utils/classnames'
import { useRouter } from 'next/navigation'
import Apps from '../apps-modal'
import { fetchAppDetail, fetchAppSSO } from '@/service/apps'
import { useStore as useAppStore } from '@/app/components/app/store'
import { useContextSelector } from 'use-context-selector'
import AppContext from '@/context/app-context'

type Props = {
  isPanel?: boolean
}

const Sidebar = ({ isPanel }: Props) => {
  const router = useRouter()
  const { t } = useTranslation()
  const {
    appData,
    handleNewConversation,
    pinnedConversationList,
    conversationList,
    currentConversationId,
    handleChangeConversation,
    handlePinConversation,
    handleUnpinConversation,
    conversationRenaming,
    handleRenameConversation,
    handleDeleteConversation,
    sidebarCollapseState,
    handleSidebarCollapse,
    isMobile,
    isResponding,
  } = useChatWithHistoryContext()

  // 面板模式下，强制“折叠”视觉；其余情况维持原有的折叠状态逻辑
  const isSidebarCollapsed = isPanel ? true : sidebarCollapseState
  const setAppDetail = useAppStore(state => state.setAppDetail)
  const systemFeatures = useContextSelector(AppContext, state => state.systemFeatures)
  const updateAppDetail = useCallback(async (appId: string) => {
    try {
      const res = await fetchAppDetail({ url: '/apps', id: appId })
      let result = { ...res }
      if (systemFeatures.enable_web_sso_switch_component) {
        const ssoRes = await fetchAppSSO({ appId })
        result = { ...res, enable_sso: ssoRes.enabled }
      }
      setAppDetail(result)
      return result
    } catch (error) {
      console.error(error)
      return null
    }
  }, [setAppDetail, systemFeatures])

  const [showConfirm, setShowConfirm] = useState<ConversationItem | null>(null)
  const [showRename, setShowRename] = useState<ConversationItem | null>(null)
  const [appsModalVisible, setAppsModalVisible] = useState(false)
  const handleOperate = useCallback((type: string, item: ConversationItem) => {
    if (type === 'pin') handlePinConversation(item.id)
    if (type === 'unpin') handleUnpinConversation(item.id)
    if (type === 'delete') setShowConfirm(item)
    if (type === 'rename') setShowRename(item)
  }, [handlePinConversation, handleUnpinConversation])

  const handleCancelConfirm = useCallback(() => setShowConfirm(null), [])
  const handleDelete = useCallback(() => {
    if (showConfirm) handleDeleteConversation(showConfirm.id, { onSuccess: handleCancelConfirm })
  }, [showConfirm, handleDeleteConversation, handleCancelConfirm])
  const handleCancelRename = useCallback(() => setShowRename(null), [])
  const handleRename = useCallback((newName: string) => {
    if (showRename) handleRenameConversation(showRename.id, newName, { onSuccess: handleCancelRename })
  }, [showRename, handleRenameConversation, handleCancelRename])
  const [isHovering, setIsHovering] = useState(false)
  /** ---------------- 面板模式：仅显示图标列 ---------------- */
  if (isPanel) {
    return (
      <div
        className={cn(
          'relative flex h-full w-14 flex-col items-center',
          'border-r border-r-slate-200/70 bg-white pt-2 transition-all',
        )}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        {/* 顶部：App 图标 */}
        {!isHovering && <button
          type="button"
          title={appData?.site?.title || 'App'}
          className="relative flex h-9 w-9 items-center justify-center rounded-lg ring-inset hover:bg-purple-50"
        >
          <AppIcon
            size='tiny'
            iconType={appData?.site.icon_type}
            icon={appData?.site.icon}
            background='bg-none'
            imageUrl={appData?.site.icon_url}
          />
        </button>
        }

        {isHovering && (
          <ActionButton
            aria-label="展开侧栏"
            title="展开侧栏"
            size='xl'
            onClick={() => handleSidebarCollapse(true)}
            className="h-9 w-9 rounded-lg text-gray-800 hover:bg-purple-50 hover:text-blue-600"
          >
            <RiSideBarFill/>
          </ActionButton>
        )}

        <div className='my-1 w-full border-t border-slate-200/70'></div>

        <ActionButton
          aria-label={t('share.chat.newChat') || '新聊天'}
          title={t('share.chat.newChat') || '新聊天'}
          size='xl'
          disabled={isResponding}
          onClick={handleNewConversation}
          className="h-9 w-9 rounded-lg text-gray-800 hover:bg-purple-50 hover:text-blue-600"
        >
          <RiChatNewLine className="h-9 w-9" />
        </ActionButton>

        <ActionButton
          aria-label='智能体'
          title='智能体'
          size='xl'
          disabled={isResponding}
          onClick={() => setAppsModalVisible(true)}
          className="h-9 w-9 rounded-lg text-gray-800 hover:bg-purple-50 hover:text-blue-600"
        >
          <RiAppsLine className="h-9 w-9" />
        </ActionButton>

        <div className='flex-1'></div>

        <div className="flex h-11 shrink-0 items-center justify-between border-t border-slate-200/70 px-3.5 py-2.5 text-gray-800">
          <MenuDropdown placement='top-start' data={appData?.site}/>
        </div>

        {appsModalVisible && (
          <Apps
            onCancel={() => setAppsModalVisible(false)}
            onSelect={async (id: string) => {
              const res = await updateAppDetail(id)
              if (res?.site?.access_token)
                router.push(`/index/${res.site.access_token}`)
              setAppsModalVisible(false)
            }}
          />
        )}
      </div>
    )
  }

  /** ---------------- 普通模式：保持你原有内容 ---------------- */
  return (
    <div
      className={cn(
        'flex w-full grow flex-col border-r border-r-slate-200/70 bg-white',
      )}
    >
      {/* 顶部品牌区 */}
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r opacity-[0.08]" />
        <div className="relative flex items-center gap-2.5 px-3.5 py-2.5">
          <div className="shrink-0 rounded-lg bg-purple-50 p-1 ring-1 ring-inset ring-blue-100">
            <AppIcon
              size='medium'
              iconType={appData?.site.icon_type}
              icon={appData?.site.icon}
              background={appData?.site.icon_background}
              imageUrl={appData?.site.icon_url}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-slate-800">
              {appData?.site.title}
            </div>
          </div>

          {!isMobile && isSidebarCollapsed && (
            <ActionButton
              size='xl'
              onClick={() => handleSidebarCollapse(false)}
              className="h-9 w-9 rounded-lg hover:bg-purple-50 hover:text-blue-600"
            >
              <RiSideBarFill />
            </ActionButton>
          )}
          {!isMobile && !isSidebarCollapsed && (
            <ActionButton
              size='xl'
              onClick={() => handleSidebarCollapse(true)}
              className="h-9 w-9 rounded-lg hover:bg-purple-50 hover:text-blue-600"
            >
              <RiLayoutLeftLine />
            </ActionButton>
          )}
        </div>
      </div>

      {/* 动作区 */}
      <div className="shrink-0 px-3.5 pt-3">
        <Button
          variant="primary"
          disabled={isResponding}
          className={cn(
            // 常态
            'h-9 w-full justify-start rounded-lg text-left text-sm',
            'bg-purple-600 text-white hover:bg-purple-700',
            'shadow-sm transition-shadow hover:shadow',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60',

            // 禁用时覆盖（把 btn-disabled 的颜色/透明度/阴影统统压掉）
            'disabled:!bg-purple-600/70 disabled:!text-white disabled:!opacity-100',
            'disabled:!cursor-not-allowed disabled:!shadow-none',
            'disabled:hover:!bg-purple-600/70 disabled:focus-visible:!ring-0',
            // 如果 btn-disabled 里还有边框/ring，可一起压掉
            'disabled:!border-transparent disabled:!ring-0',
          )}
          onClick={handleNewConversation}
        >
          <RiChatNewLine className="mr-1.5 h-4 w-4" />
          {t('share.chat.newChat')}
        </Button>
      </div>

      <div className="shrink-0 px-3.5 pt-3">
        <Button
          variant="primary"
          disabled={isResponding}
          className={cn(
            // 常态
            'h-9 w-full justify-start rounded-lg text-left text-sm',
            'bg-white text-slate-700 hover:bg-purple-50',
            'shadow-none',
            // 禁用时覆盖（把 btn-disabled 的颜色/透明度/阴影统统压掉）
            'disabled:!bg-white/70 disabled:!text-slate-700 disabled:!opacity-100',
            'disabled:!cursor-not-allowed disabled:!shadow-none',
            'disabled:hover:!bg-white/70 disabled:focus-visible:!ring-0',
            // 如果 btn-disabled 里还有边框/ring，可一起压掉
            'disabled:!border-transparent disabled:!ring-0',
          )}
          onClick={() => setAppsModalVisible(true)}
        >
          <RiAppsLine className="mr-1.5 h-4 w-4" />
          智能体
        </Button>
      </div>

      {/* 列表滚动区 */}
      <div className="h-0 grow overflow-y-auto px-3.5 pt-2.5 pb-2 space-y-2.5">
        <div className="px-1.5">
          <b className="text-[10px] tracking-wide uppercase text-slate-400">历史记录</b>
        </div>

        {!!pinnedConversationList.length && (
          <List
            isPin
            title={t('share.chat.pinnedTitle') || ''}
            list={pinnedConversationList}
            onChangeConversation={handleChangeConversation}
            onOperate={handleOperate}
            currentConversationId={currentConversationId}
          />
        )}

        {!!conversationList.length && (
          <List
            title={(pinnedConversationList.length && t('share.chat.unpinnedTitle')) || ''}
            list={conversationList}
            onChangeConversation={handleChangeConversation}
            onOperate={handleOperate}
            currentConversationId={currentConversationId}
          />
        )}
      </div>

      {/* 底部 */}
      <div className="flex h-11 shrink-0 items-center justify-between border-t border-slate-200/70 px-3.5 py-2.5 text-gray-800">
        <MenuDropdown placement='top-start' data={appData?.site} />
      </div>
      {!!showConfirm && (
        <Confirm
          title={t('share.chat.deleteConversation.title')}
          content={t('share.chat.deleteConversation.content') || ''}
          isShow
          onCancel={handleCancelConfirm}
          onConfirm={handleDelete}
          className='bg-white'
        />
      )}
      {showRename && (
        <RenameModal
          isShow
          onClose={handleCancelRename}
          saveLoading={conversationRenaming}
          name={showRename?.name || ''}
          onSave={handleRename}
        />
      )}
      {appsModalVisible && (
        <Apps
          onCancel={() => setAppsModalVisible(false)}
          onSelect={async (id: string) => {
            const res = await updateAppDetail(id)
            if (res?.site?.access_token)
              router.push(`/index/${res.site.access_token}`)
            setAppsModalVisible(false)
          }}
        />
      )}
    </div>
  )
}

export default Sidebar
