import Modal from '@/app/components/base/modal'
import { useAppContext } from '@/context/app-context'
import AppIcon from '@/app/components/base/app-icon'
import type { FC } from 'react'

type AppsProps = {
  onCancel: () => void
  /** 点击卡片时触发，传递 app.id */
  onSelect?: (id: string) => void
}

const Apps: FC<AppsProps> = ({ onCancel, onSelect }) => {
  const { apps } = useAppContext()

  const visibleApps = (apps || [])
    .filter((a: any) => !a.hide)
    .sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0))

  return (
    <Modal
      isShow
      onClose={onCancel}
      className="max-w-[1600px] w-[78%] bg-white"
    >
      {/* Header：更小字号、极简布局 */}
      <div className="mb-3">
        <div className="flex items-center gap-2">
          <div className="text-sm font-semibold text-slate-900">智能体列表</div>
          <div className="text-[11px] text-slate-500">选择一个开始使用</div>
        </div>
      </div>

      {/* Empty */}
      {visibleApps.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-slate-200/70 bg-white p-8 text-center">
          <div className="text-[13px] text-slate-800 font-medium">暂无智能体</div>
          <div className="mt-1 text-[11px] text-slate-500">请先创建或安装应用</div>
        </div>
      ) : (
        <div
          className="p-0.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 h-[62vh] overflow-y-auto"
          role="list"
          aria-label="Apps"
        >
          {visibleApps.map((app: any) => (
            <button
              key={app.id}
              type="button"
              onClick={() => onSelect?.(app.id)}
              className={[
                // 尺寸更紧凑、紫色主题 hover/focus
                'group relative overflow-hidden rounded-lg bg-white',
                'h-[78px] p-2.5 text-left ring-1 ring-slate-200 shadow-sm',
                'transition-all duration-150',
                'hover:bg-violet-50/40 hover:ring-violet-200',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400',
                'active:translate-y-px'
              ].join(' ')}
              role="listitem"
            >
              <div className="flex items-start gap-2">
                <div className="shrink-0">
                  <AppIcon
                    size="md"
                    iconType={app.icon_type}
                    icon={app.icon}
                    background={app.icon_background}
                    imageUrl={app.icon_url}
                  />
                </div>
                <div className="min-w-0">
                  <div
                    className="truncate text-xs font-semibold text-slate-900"
                    title={app.name}
                  >
                    {app.name}
                  </div>
                  <div
                    className="mt-0.5 line-clamp-2 text-[11px] text-slate-500 group-hover:text-slate-600"
                    title={app.description || ''}
                  >
                    {app.description || '—'}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Footer：更小按钮、紫色 focus */}
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          关闭
        </button>
      </div>
    </Modal>
  )
}

export default Apps
