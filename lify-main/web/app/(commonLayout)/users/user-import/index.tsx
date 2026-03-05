'use client'

import React, { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { RiCloseLine, RiUploadLine } from '@remixicon/react'
import { ToastContext } from '@/app/components/base/toast'
import Modal from '@/app/components/base/modal'
import Button from '@/app/components/base/button'
import { upload } from '@/service/base'
import { FILE_SIZE_LIMIT } from '@/app/components/base/file-uploader/constants'
import { formatFileSize } from '@/utils/format'
import { ALLOW_FILE_EXTENSIONS } from '@/types/app'
import cn from '@/utils/classnames'
import { useContext } from 'use-context-selector'
import { url } from 'inspector'

type BatchUploadModalProps = {
  isShow: boolean
  onClose: () => void
  onSuccess?: () => void
}

const BatchUploadModal: React.FC<BatchUploadModalProps> = ({
  isShow,
  onClose,
  onSuccess,
}) => {
  const { t } = useTranslation()
  const { notify } = useContext(ToastContext)
  const [file, setFile] = useState<File | null>(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const allowedExtensions = ['csv', 'xlsx']
  const allowedMimeTypes = ['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
  const validateAndSetFile = useCallback((file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase()

    if (!extension || !allowedExtensions.includes(extension)) {
      notify({
        type: 'error',
        message: t('common.fileUploader.fileExtensionNotSupport', {
          extensions: allowedExtensions.join(', '),
        }),
      })
      return
    }

    if (file.size > FILE_SIZE_LIMIT) {
      notify({
        type: 'error',
        message: t('common.fileUploader.uploadFromComputerLimit', {
          size: formatFileSize(FILE_SIZE_LIMIT),
        }),
      })
      return
    }

    setFile(file)
  }, [notify, t])
  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(true)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)

    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile)
      validateAndSetFile(droppedFile)
  }, [])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile)
      validateAndSetFile(selectedFile)
    e.target.value = ''
  }, [])

  const handleUpload = useCallback(async () => {
    if (!file) return

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await upload({
        xhr: new XMLHttpRequest(),
        data: formData,
      }, false, '/account/create/batch')

      if (res.failed > 0) {
        notify({
          type: 'warning',
          message: `导入失败${res.failed}条，共${res.total}条数据`,
        })
      }
      else {
        notify({
          type: 'success',
          message: `导入成功${res.total}条数据`,
        })
      }

      onClose()
      setFile(null)
      onSuccess?.()
    }
    catch (error) {
      notify({
        type: 'error',
        message: '上传失败',
      })
    }
    finally {
      setIsUploading(false)
    }
  }, [file, notify, onClose, onSuccess, t])

  const handleRemoveFile = useCallback(() => {
    setFile(null)
  }, [])

  return (
    <Modal
      isShow={isShow}
      onClose={onClose}
      className="!w-[480px]"
      closable={!isUploading}
    >
      <div className="relative px-6 py-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">
            导入用户
          </h3>
        </div>

        <div
          className={cn(
            'cursor-pointer rounded-lg border-2 border-dashed p-6 text-center',
            isDragActive ? 'border-primary-600 bg-primary-50' : 'border-gray-200 hover:border-gray-300',
          )}
          onClick={() => document.getElementById('file-upload')?.click()}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center justify-center space-y-2">
            <RiUploadLine className="h-8 w-8 text-gray-400" />
            <div className="flex text-sm text-gray-600">
              <span className="relative font-medium text-primary-600 hover:text-primary-500">
                从文件夹选择文件
              </span>
              <p className="pl-1">或将文件拖拽到此处</p>
            </div>
            <p className="text-xs text-gray-500">
              请上传csv,xls,xlsx类型的文件
            </p>
          </div>
          <input
            id="file-upload"
            name="file-upload"
            type="file"
            className="sr-only"
            accept={allowedExtensions.map(ext => `.${ext}`).join(',')}
            onChange={handleFileChange}
          />
        </div>

        {file && (
          <div className="mt-4 rounded-lg bg-gray-50 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 truncate">
                <span className="truncate text-sm font-medium text-gray-900">
                  {file.name}
                </span>
                <span className="text-xs text-gray-500">
                  {formatFileSize(file.size)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleRemoveFile}
                disabled={isUploading}
                className="text-gray-400 hover:text-gray-500"
              >
                <RiCloseLine className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 flex justify-end space-x-3">
          <Button
            onClick={onClose}
            disabled={isUploading}
          >
            取消
          </Button>
          <Button
            variant="primary"
            onClick={handleUpload}
            disabled={!file || isUploading}
            loading={isUploading}
          >
            确认
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default BatchUploadModal
