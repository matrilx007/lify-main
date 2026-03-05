// context/workspaces.tsx
'use client'

import { createContext, useContext } from 'use-context-selector'
import useSWR from 'swr'
import { fetchWorkspaces } from '@/service/common'
import type { IWorkspace } from '@/models/common'

export type WorkspacesContextValue = {
  workspaces: IWorkspace[]
  refreshWorkspaces: () => Promise<void>
}

const WorkspacesContext = createContext<WorkspacesContextValue>({
  workspaces: [],
  refreshWorkspaces: async () => {}
})

type IWorkspaceProviderProps = {
  children: React.ReactNode
}

export const WorkspaceProvider = ({
  children,
}: IWorkspaceProviderProps) => {
  const { data, mutate } = useSWR({ url: '/workspaces' }, fetchWorkspaces)

  const refreshWorkspaces = async () => {
    await mutate()
  }

  return (
    <WorkspacesContext.Provider
      value={{
        workspaces: data?.workspaces || [],
        refreshWorkspaces,
      }}
    >
      {children}
    </WorkspacesContext.Provider>
  )
}

export const useWorkspacesContext = () => useContext(WorkspacesContext)
