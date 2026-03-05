import { useCallback, useEffect, useMemo, useState } from 'react'
import Chat from '../chat'
import type {
  ChatConfig,
  ChatItem,
  ChatItemInTree,
  OnSend,
} from '../types'
import { useChat } from '../chat/hooks'
import { getLastAnswer, isValidGeneratedAnswer } from '../utils'
import { useChatWithHistoryContext } from './context'
import { InputVarType } from '@/app/components/workflow/types'
import { TransferMethod } from '@/types/app'
import InputsForm from '@/app/components/base/mchat/chat-with-history/inputs-form'
import {
  fetchSuggestedQuestions,
  getUrl,
  stopChatMessageResponding,
} from '@/service/share'
import AppIcon from '@/app/components/base/app-icon'
import AnswerIcon from '@/app/components/base/answer-icon'
import SuggestedQuestions from '@/app/components/base/mchat/chat/answer/suggested-questions'
import { Markdown } from '@/app/components/base/markdown'
import cn from '@/utils/classnames'

const ChatWrapper = () => {
  const {
    appParams,
    appPrevChatTree,
    currentConversationId,
    currentConversationItem,
    inputsForms,
    newConversationInputs,
    newConversationInputsRef,
    handleNewConversationCompleted,
    isMobile,
    isInstalledApp,
    appId,
    appMeta,
    handleFeedback,
    currentChatInstanceRef,
    appData,
    themeBuilder,
    sidebarCollapseState,
    clearChatList,
    setClearChatList,
    setIsResponding,
  } = useChatWithHistoryContext()
  const appConfig = useMemo(() => {
    const config = appParams || {}
    return {
      ...config,
      file_upload: {
        ...(config as any).file_upload,
        fileUploadConfig: (config as any).system_parameters,
      },
      supportFeedback: true,
      opening_statement: currentConversationId ? currentConversationItem?.introduction : (config as any).opening_statement,
    } as ChatConfig
  }, [appParams, currentConversationItem?.introduction, currentConversationId])
  const {
    chatList,
    setTargetMessageId,
    handleSend,
    handleStop,
    isResponding: respondingState,
    suggestedQuestions,
  } = useChat(
    appConfig,
    {
      inputs: (currentConversationId ? currentConversationItem?.inputs : newConversationInputs) as any,
      inputsForm: inputsForms,
    },
    appPrevChatTree,
    taskId => stopChatMessageResponding('', taskId, isInstalledApp, appId),
    clearChatList,
    setClearChatList,
  )
  const inputsFormValue = currentConversationId ? currentConversationItem?.inputs : newConversationInputsRef?.current
  const inputDisabled = useMemo(() => {
    let hasEmptyInput = ''
    let fileIsUploading = false
    const requiredVars = inputsForms.filter(({ required }) => required)
    if (requiredVars.length) {
      requiredVars.forEach(({ variable, label, type }) => {
        if (hasEmptyInput)
          return

        if (fileIsUploading)
          return

        if (!inputsFormValue?.[variable])
          hasEmptyInput = label as string

        if ((type === InputVarType.singleFile || type === InputVarType.multiFiles) && inputsFormValue?.[variable]) {
          const files = inputsFormValue[variable]
          if (Array.isArray(files))
            fileIsUploading = files.find(item => item.transferMethod === TransferMethod.local_file && !item.uploadedId)
          else
            fileIsUploading = files.transferMethod === TransferMethod.local_file && !files.uploadedId
        }
      })
    }
    if (hasEmptyInput)
      return true

    if (fileIsUploading)
      return true
    return false
  }, [inputsFormValue, inputsForms])

  useEffect(() => {
    if (currentChatInstanceRef.current)
      currentChatInstanceRef.current.handleStop = handleStop
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    setIsResponding(respondingState)
  }, [respondingState, setIsResponding])

  const doSend: OnSend = useCallback((message, files, isRegenerate = false, parentAnswer: ChatItem | null = null) => {
    const data: any = {
      query: message,
      files,
      inputs: currentConversationId ? currentConversationItem?.inputs : newConversationInputs,
      conversation_id: currentConversationId,
      parent_message_id: (isRegenerate ? parentAnswer?.id : getLastAnswer(chatList)?.id) || null,
    }

    handleSend(
      getUrl('chat-messages', isInstalledApp, appId || ''),
      data,
      {
        onGetSuggestedQuestions: responseItemId => fetchSuggestedQuestions(responseItemId, isInstalledApp, appId),
        onConversationComplete: currentConversationId ? undefined : handleNewConversationCompleted,
        isPublicAPI: !isInstalledApp,
      },
    )
  }, [
    chatList,
    handleNewConversationCompleted,
    handleSend,
    currentConversationId,
    currentConversationItem,
    newConversationInputs,
    isInstalledApp,
    appId,
  ])

  const doRegenerate = useCallback((chatItem: ChatItemInTree) => {
    const question = chatList.find(item => item.id === chatItem.parentMessageId)!
    const parentAnswer = chatList.find(item => item.id === question.parentMessageId)
    doSend(question.content, question.message_files, true, isValidGeneratedAnswer(parentAnswer) ? parentAnswer : null)
  }, [chatList, doSend])

  const messageList = useMemo(() => {
    if (currentConversationId)
      return chatList
    return chatList.filter(item => !item.isOpeningStatement)
  }, [chatList, currentConversationId])

  const [collapsed, setCollapsed] = useState(!!currentConversationId)

  const chatNode = useMemo(() => {
    if (!inputsForms.length)
      return null
    if (isMobile) {
      if (!currentConversationId)
        return <InputsForm collapsed={collapsed} setCollapsed={setCollapsed} />
      return null
    }
    else {
      return <InputsForm collapsed={collapsed} setCollapsed={setCollapsed} />
    }
  }, [inputsForms.length, isMobile, currentConversationId, collapsed])

  const welcome = useMemo(() => {
    const welcomeMessage = chatList.find(item => item.isOpeningStatement)
    if (respondingState)
      return null
    if (currentConversationId)
      return null
    if (!collapsed && inputsForms.length > 0)
      return null
    return (
      <div className='flex h-[50vh] items-center justify-center px-4 py-12'>
        <div className='flex max-w-[720px] grow items-center justify-center gap-4'>
          <div className="animate-fade-in flex flex-col items-center justify-center rounded-xl px-4 py-6 text-center">
            <div className="mb-2 flex text-4xl font-bold text-text-secondary">
              <AppIcon
                size='xl'
                iconType={appData?.site.icon_type}
                icon={appData?.site.icon}
                imageUrl={appData?.site.icon_url}
                background={'bg-components-panel-bg'}
              />
              {appData?.site.title}
            </div>
            <div className="mt-2 flex space-x-2">
              <div className="h-3 w-3 animate-bounce rounded-full bg-components-button-primary-bg" style={{ animationDelay: '0.1s' }}></div>
              <div className="h-3 w-3 animate-bounce rounded-full bg-components-button-primary-bg" style={{ animationDelay: '0.2s' }}></div>
              <div className="h-3 w-3 animate-bounce rounded-full bg-components-button-primary-bg" style={{ animationDelay: '0.3s' }}></div>
            </div>
            <p className="mt-4 text-lg text-gray-700">{appData?.site.description}</p>
            <p className="mt-2 text-sm text-gray-500">{(welcomeMessage) && welcomeMessage.content}</p>
            { (welcomeMessage) && (welcomeMessage.suggestedQuestions && welcomeMessage.suggestedQuestions?.length > 0) && <SuggestedQuestions item={welcomeMessage} /> }
          </div>
        </div>
        {/* {appData?.mode === 'init' && (
          <div className='flex max-w-[720px] grow items-center justify-center gap-4'>
            <div className="flex flex-col items-center justify-center text-center px-4 py-6 rounded-xl animate-fade-in">
              <div className="text-4xl font-bold text-text-secondary mb-2">智能聊天助手</div>
              <p className="text-lg text-gray-700 mb-4">很高兴见到你！</p>
              <div className="flex space-x-2 mt-2">
                <div className="w-3 h-3 rounded-full bg-components-button-primary-bg animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-3 h-3 rounded-full bg-components-button-primary-bg animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-3 h-3 rounded-full bg-components-button-primary-bg animate-bounce" style={{ animationDelay: '0.3s' }}></div>
              </div>
              <p className="text-sm text-gray-500 mt-4">我可以帮你写代码、写作各种创意内容，请把你的任务交给我吧~</p>
            </div>
          </div>
        )} */}
        {/* {appData?.mode !== 'init' && (
          <div className='flex max-w-[720px] grow gap-4'>
            <AppIcon
              size='xl'
              iconType={appData?.site.icon_type}
              icon={appData?.site.icon}
              background={appData?.site.icon_background}
              imageUrl={appData?.site.icon_url}
            />
            <div className='body-lg-regular grow rounded-2xl bg-components-panel-bg px-4 py-3 text-text-primary'>
              <Markdown content={welcomeMessage.content} />
              <SuggestedQuestions item={welcomeMessage} />
            </div>
          </div>
        )} */}
      </div>
    )
    // return (
    //   <div className='flex h-[50vh] items-center justify-center px-4 py-12'>
    //     <div className='flex max-w-[720px] grow items-center justify-center gap-4'>
    //       <div className="animate-fade-in flex flex-col items-center justify-center rounded-xl px-4 py-6 text-center">
    //         <div className="mb-2 flex text-4xl font-bold text-text-secondary">
    //           <AppIcon
    //             size='xl'
    //             iconType={appData?.site.icon_type}
    //             icon={appData?.site.icon}
    //             imageUrl={appData?.site.icon_url}
    //           />
    //           {appData?.site.title}
    //         </div>
    //         <div className="mt-2 flex space-x-2">
    //           <div className="h-3 w-3 animate-bounce rounded-full bg-components-button-primary-bg" style={{ animationDelay: '0.1s' }}></div>
    //           <div className="h-3 w-3 animate-bounce rounded-full bg-components-button-primary-bg" style={{ animationDelay: '0.2s' }}></div>
    //           <div className="h-3 w-3 animate-bounce rounded-full bg-components-button-primary-bg" style={{ animationDelay: '0.3s' }}></div>
    //         </div>
    //         <p className="mt-4 text-lg text-gray-700">{appData?.site.description}</p>
    //         <p className="mt-2 text-sm text-gray-500">{welcomeMessage.content}</p>
    //       </div>
    //     </div>
    //     {/* <div className={cn('flex h-[50vh] flex-col items-center justify-center gap-3 py-12')}>
    //       <AppIcon
    //         size='xl'
    //         iconType={appData?.site.icon_type}
    //         icon={appData?.site.icon}
    //         background={appData?.site.icon_background}
    //         imageUrl={appData?.site.icon_url}
    //       />
    //       <div className='max-w-[768px] px-4'>
    //         <Markdown className='!body-2xl-regular !text-text-tertiary' content={welcomeMessage.content} />
    //       </div>
    //     </div> */}
    //   </div>
    // )
  }, [appData?.site.icon, appData?.site.icon_background, appData?.site.icon_type, appData?.site.icon_url, chatList, collapsed, currentConversationId, inputsForms.length, respondingState])

  const answerIcon = (appData?.site)
    ? <AnswerIcon
      iconType={appData.site.icon_type}
      icon={appData.site.icon}
      background={appData.site.icon_background}
      imageUrl={appData.site.icon_url}
    />
    : null

  return (
    <div
      className='h-full overflow-hidden'
    >
      <Chat
        appData={appData}
        config={appConfig}
        chatList={messageList}
        isResponding={respondingState}
        chatContainerInnerClassName={`mx-auto pt-6 w-[800px] max-w-[90%] ${isMobile && 'px-4'}`}
        chatFooterClassName='pb-4'
        chatFooterInnerClassName={`mx-auto w-[800px] max-w-[90%] ${isMobile ? 'px-2' : 'px-4'}`}
        onSend={doSend}
        inputs={currentConversationId ? currentConversationItem?.inputs as any : newConversationInputs}
        inputsForm={inputsForms}
        onRegenerate={doRegenerate}
        onStopResponding={handleStop}
        chatNode={
          <>
            {chatNode}
            {welcome}
          </>
        }
        allToolIcons={appMeta?.tool_icons || {}}
        onFeedback={handleFeedback}
        suggestedQuestions={suggestedQuestions}
        answerIcon={answerIcon}
        hideProcessDetail
        themeBuilder={themeBuilder}
        switchSibling={siblingMessageId => setTargetMessageId(siblingMessageId)}
        inputDisabled={inputDisabled}
        isMobile={isMobile}
        sidebarCollapseState={sidebarCollapseState}
      />
    </div>
  )
}

export default ChatWrapper
