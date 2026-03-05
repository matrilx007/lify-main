import type { FC } from 'react'
import { memo } from 'react'
import type { ChatItem } from '../../types'
import { useChatContext } from '../context'
import Button from '@/app/components/base/button'
import Divider from '@/app/components/base/divider'
import cn from '@/utils/classnames'
import { useTranslation } from 'react-i18next'

type SuggestedQuestionsProps = {
  item: ChatItem
}
const SuggestedQuestions: FC<SuggestedQuestionsProps> = ({
  item,
}) => {
  const { t } = useTranslation()
  const { onSend } = useChatContext()
  const {
    isOpeningStatement,
    suggestedQuestions,
  } = item

  if (!isOpeningStatement || !suggestedQuestions?.length)
    return null

  return (
    <>
      <div className={cn('mb-0.5 mt-2 flex min-w-[200px] items-center justify-between gap-2')}>
        <Divider bgStyle='gradient' className='h-px grow rotate-180' />
        <div className='system-xs-medium-uppercase shrink-0 text-text-tertiary'>{t('appDebug.feature.suggestedQuestionsAfterAnswer.tryToAsk')}</div>
        <Divider bgStyle='gradient' className='h-px grow rotate-180' />
      </div>
      <div className='flex flex-wrap'>
        {suggestedQuestions.filter(q => !!q && q.trim()).map((question, index) => (
          <Button
            key={index}
            size={'small'}
            variant='tertiary'
            className='mr-1 mt-1 max-w-full shrink-0 bg-components-input-bg-normal last:mr-0 hover:bg-[#e8e8e5]'
            onClick={() => onSend?.(question)}
          >
            {question}
          </Button>),
        )}
      </div>
    </>
  )
}

export default memo(SuggestedQuestions)
