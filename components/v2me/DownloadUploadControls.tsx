'use client'

import { FaDownload, FaUpload } from 'react-icons/fa'

interface DownloadUploadControlsProps {
  onDownload: () => void
  onUpload: () => void
}

export function DownloadUploadControls({
  onDownload,
  onUpload,
}: DownloadUploadControlsProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onDownload}
        className="flex h-8 items-center gap-2 px-3 text-sm font-semibold bg-btn-secondary text-btn-secondary-text border border-btn-secondary-border hover:bg-btn-secondary-hover hover:text-btn-secondary-hover-text hover:border-btn-secondary-hover rounded-sm transition-colors"
        title="Download the plan as JSON"
      >
        <FaDownload className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Download</span>
        <span className="sr-only sm:hidden">Download the plan</span>
      </button>
      <button
        type="button"
        onClick={onUpload}
        className="flex h-8 items-center gap-2 px-3 text-sm font-semibold bg-btn-secondary text-btn-secondary-text border border-btn-secondary-border hover:bg-btn-secondary-hover hover:text-btn-secondary-hover-text hover:border-btn-secondary-hover rounded-sm transition-colors"
        title="Upload a plan (JSON)"
      >
        <FaUpload className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Upload</span>
        <span className="sr-only sm:hidden">Upload a plan</span>
      </button>
    </div>
  )
}
