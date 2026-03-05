import AccountPage from './account-page'

export default function Account() {
  return <div className='relative flex flex-col overflow-y-auto bg-components-panel-bg shrink-0 h-0 grow bg-slate-50'>
    <div className='mx-auto w-full max-w-[1000px] px-6 pt-12'>
      <AccountPage />
    </div>
  </div>
}
