import React from 'react'

import './style.css'
type ILoadingProps = {
  type?: 'area' | 'app'
}
const Loading = (
  { type = 'area' }: ILoadingProps = { type: 'area' },
) => {
  return (
    <div className={`flex w-full items-center justify-center ${type === 'app' ? 'h-full' : ''}`}>
      <div className="mt-2 flex space-x-2">
        <div className="h-3 w-3 animate-bounce rounded-full bg-components-button-primary-bg" style={{ animationDelay: '0.1s' }}></div>
        <div className="h-3 w-3 animate-bounce rounded-full bg-components-button-primary-bg" style={{ animationDelay: '0.2s' }}></div>
        <div className="h-3 w-3 animate-bounce rounded-full bg-components-button-primary-bg" style={{ animationDelay: '0.3s' }}></div>
      </div>
    </div>
  )
}
export default Loading
