'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import cn from '@/utils/classnames'
import Button from '@/app/components/base/button'

const NotFoundPage = () => {
  const router = useRouter()
  const [isHovered, setIsHovered] = useState(false)

  const handleGoHome = () => {
    router.push('/index')
  }

  const buttonClassName = useMemo(() => cn(
    'px-4 py-2 rounded-md transition-all duration-200',
    isHovered ? 'bg-primary-hover' : 'bg-primary',
  ), [isHovered])

  return (
    <div className='flex flex-col items-center justify-center h-screen bg-background-body'>
      <h1 className='text-4xl font-bold text-gray-900 mb-4'>
        404 - Not Found
      </h1>
      <p className='text-lg text-gray-600 mb-8'>
        您访问的页面不存在
      </p>
      <Button
        className={buttonClassName}
        onClick={handleGoHome}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        回到首页
      </Button>
    </div>
  )
}

export default NotFoundPage
