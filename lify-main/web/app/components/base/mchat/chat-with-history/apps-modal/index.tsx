import Modal from '@/app/components/base/modal'
import { useAppContext } from '@/context/app-context'
import AppIcon from '@/app/components/base/app-icon'
import type { FC } from 'react'

/**
 * Blue–white themed Apps picker modal
 * - Clean card grid (1/2/3/4 columns)
 * - Subtle gradient header bar
 * - Soft, rounded XL cards with interactive hover/press states
 * - Accessible focus rings, larger click targets
 */

type AppsProps = {
  onCancel: () => void
  /** 点击卡片时触发，传递 app.id */
  onSelect?: (id: string) => void
}

const Apps: FC<AppsProps> = ({ onCancel, onSelect }) => {
  const { apps } = useAppContext()

  // 可根据需要过滤/排序
  const visibleApps = (apps || [])
    .filter((a: any) => !a.hide)
    .sort((a: any, b: any) => (a.position ?? 0) - (b.position ?? 0))

  return (
    <Modal
      isShow
      onClose={onCancel}
      // 宽度与留白更协调
      className="max-w-[2000px] w-[80%] bg-white"
    >
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 ring-1 ring-inset ring-blue-100 grid place-items-center">
            {/* simple decorative dot */}
            <div className="h-2 w-2 rounded-full bg-purple-500" />
          </div>
          <div>
            <div className="text-2xl font-semibold text-slate-900">应用列表</div>
            <div className="text-sm text-slate-500">挑选一个应用开始使用</div>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {visibleApps.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-10 text-center">
          <div className="mb-3 h-12 w-12 rounded-2xl bg-purple-50 grid place-items-center ring-1 ring-inset ring-blue-100">
            <div className="h-3 w-3 rounded-full bg-purple-500" />
          </div>
          <div className="text-slate-900 font-medium">暂无应用</div>
          <div className="mt-1 text-sm text-slate-500">请先创建或安装应用后再试</div>
        </div>
      ) : (
        <div
          className="p-1 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 h-[70vh] overflow-y-scroll"
          role="list"
          aria-label="Apps"
        >
          {visibleApps.map((app: any) => (
            <button
              key={app.id}
              type="button"
              onClick={() => onSelect?.(app.id)}
              // 视觉：蓝白主题、柔和圆角、浮起/按下态
              className="h-[100px] group relative overflow-hidden rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-blue-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 active:translate-y-px"
              role="listitem"
            >
              {/* decorative top edge accent */}
              {/* <span className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-200 via-blue-400 to-blue-200 opacity-70" /> */}

              <div className="flex items-start gap-3">
                <div className="shrink-0">
                  <AppIcon
                    size="xl"
                    iconType={app.icon_type}
                    icon={app.icon}
                    background={app.icon_background}
                    imageUrl={app.icon_url}
                  />
                </div>
                <div className="min-w-0">
                  <div
                    className="truncate text-base font-semibold text-slate-900"
                    title={app.name}
                  >
                    {app.name}
                  </div>
                  <div
                    className="mt-1 line-clamp-2 text-sm text-slate-500 group-hover:text-slate-600"
                    title={app.description || ''}
                  >
                    {app.description || '—'}
                  </div>
                </div>
              </div>

              {/* subtle blue glow on hover */}
              <span className="pointer-events-none absolute inset-0 rounded-2xl ring-0 ring-blue-200/0 group-hover:ring-8 group-hover:ring-blue-50 transition" />
            </button>
          ))}
        </div>
      )}

      {/* Footer actions */}
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          关闭
        </button>
      </div>
    </Modal>
  )
}

export default Apps
