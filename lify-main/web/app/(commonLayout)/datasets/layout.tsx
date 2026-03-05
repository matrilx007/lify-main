'use client'

import { ExternalApiPanelProvider } from '@/context/external-api-panel-context'
import { ExternalKnowledgeApiProvider } from '@/context/external-knowledge-api-context'
import { useAppContext } from '@/context/app-context'
import NotFoundPage from '@/app/components/not-found'

export default function DatasetsLayout({ children }: { children: React.ReactNode }) {
  const { isCurrentWorkspaceOwner, isCurrentWorkspaceEditor, isCurrentWorkspaceDatasetOperator, isCurrentWorkspaceManager } = useAppContext()
  if (isCurrentWorkspaceOwner || isCurrentWorkspaceEditor || isCurrentWorkspaceDatasetOperator || isCurrentWorkspaceManager) {
    return (
      <ExternalKnowledgeApiProvider>
        <ExternalApiPanelProvider>
          {children}
        </ExternalApiPanelProvider>
      </ExternalKnowledgeApiProvider>
    )
  }
  else {
    return <NotFoundPage/>
  }
}
