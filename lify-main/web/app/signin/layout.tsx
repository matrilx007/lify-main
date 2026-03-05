import Header from './_header'
import style from './page.module.css'

import cn from '@/utils/classnames'

export default async function SignInLayout({ children }: any) {
  return <>
    <div className={cn(
      style.background,
      'flex min-h-screen w-full',
      'sm:p-2 lg:p-2',
      'justify-center lg:justify-start',
    )}>
      <div className={
        cn(
          'flex w-full shrink-0 flex-col bg-none',
          'space-between',
        )
      }>
        {/* <Header /> */}
        <div className={
          cn(
            'flex w-full grow flex-col items-center justify-center',
            'px-6',
            'md:px-[108px]',
          )
        }>
          <div className='flex flex-row w-[90%] h-[80%] rounded-[30px] shadow-md' style={{ backgroundColor: 'rgba(255, 255, 255, 0.6)' }}>
            {children}
          </div>
        </div>
        <div className='system-xs-regular text-text-tertiary text-center'>
          © {new Date().getFullYear()} Matrix InferX, Inc. All rights reserved.
        </div>
      </div>
    </div>
  </>
}
