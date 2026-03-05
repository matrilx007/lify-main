'use client'
import { useTranslation } from 'react-i18next'
import { useEffect, useRef, useState } from 'react'
import {
  RiBrain2Fill,
} from '@remixicon/react'
import ModelProviderPage from './model-provider-page'
import ApiBasedExtensionPage from './api-based-extension-page'
import DataSourcePage from './data-source-page'

import Input from '@/app/components/base/input'
import cn from '@/utils/classnames'
import Button from '@/app/components/base/button'
import UploadLogo from './logo'

const Settings = () => {
  const { t } = useTranslation()
  const [searchValue, setSearchValue] = useState<string>('')
  const [showUploadModal, setShowUploadModal] = useState(false)

  return (
    <div className='w-full overflow-y-auto bg-components-panel-bg pb-4'>
      <div className='mx-auto max-w-[1300px]'>
        <div className={cn('top-0 z-20 mx-8 mb-[18px] flex items-center bg-components-panel-bg pb-2 pt-[27px]')}>
          <div className='title-2xl-semi-bold shrink-0 text-text-primary'>系统图标
            <div className='system-sm-regular mt-1 text-text-tertiary'>配置系统图标</div>
          </div>
        </div>
        <div className='px-4 pt-2 sm:px-8'>
          <Button
            variant={'primary'}
            onClick={() => setShowUploadModal(true)}
          >
            选择文件
          </Button>
        </div>
        <div className={cn('top-0 z-20 mx-8 mb-[18px] flex items-center bg-components-panel-bg pb-2 pt-[27px]')}>
          <div className='title-2xl-semi-bold shrink-0 text-text-primary'>模型供应商
            <div className='system-sm-regular mt-1 text-text-tertiary'>配置系统模型供应商</div>
          </div>
          <div className='flex grow justify-end'>
            <Input
              showLeftIcon
              wrapperClassName='!w-[200px]'
              className='!h-8 !text-[13px]'
              onChange={e => setSearchValue(e.target.value)}
              value={searchValue}
            />
          </div>
        </div>
        <div className='px-4 pt-2 sm:px-8'>
          <ModelProviderPage searchText={searchValue}/>
        </div>
        <div className={cn('top-0 z-20 mx-8 mb-[18px] flex items-center bg-components-panel-bg pb-2 pt-[27px]')}>
          <div className='title-2xl-semi-bold shrink-0 text-text-primary'>API扩展
            <div className='system-sm-regular mt-1 text-text-tertiary'>配置系统API扩展</div>
          </div>
        </div>
        <div className='px-4 pt-2 sm:px-8'>
          <ApiBasedExtensionPage />
        </div>
        <div className={cn('top-0 z-20 mx-8 mb-[18px] flex items-center bg-components-panel-bg pb-2 pt-[27px]')}>
          <div className='title-2xl-semi-bold shrink-0 text-text-primary'>数据源
            <div className='system-sm-regular mt-1 text-text-tertiary'>配置系统数据源</div>
          </div>
        </div>
        <div className='px-4 pt-2 sm:px-8'>
          <DataSourcePage />
        </div>
      </div>
      <UploadLogo
        isShow={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onSuccess={() => setShowUploadModal(false)}
      />
    </div>
  )
}

export default Settings
