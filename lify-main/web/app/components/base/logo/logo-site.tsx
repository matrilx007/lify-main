'use client'
import type { FC } from 'react'
import classNames from '@/utils/classnames'
import { API_PREFIX, IS_CE_EDITION, PUBLIC_API_PREFIX } from '@/config'

type LogoSiteProps = {
  className?: string
}

const LogoSite: FC<LogoSiteProps> = ({
  className,
}) => {
  const baseUrl = PUBLIC_API_PREFIX.replace(/\/api$/, '')

  return (
    <img
      src={`${baseUrl}/files/logo/preview`}
      className={classNames('block h-10', className)}
      alt='logo'
    />
  )
}

export default LogoSite
