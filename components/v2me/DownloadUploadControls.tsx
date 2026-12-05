'use client'

import { FaDownload, FaUpload } from 'react-icons/fa'
import { secondaryButtonSmClass } from '@/components/ui/buttonStyles'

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
        className={secondaryButtonSmClass}
        title="Download the plan as JSON"
      >
        <FaDownload className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Download</span>
        <span className="sr-only sm:hidden">Download the plan</span>
      </button>
      <button
        type="button"
        onClick={onUpload}
        className={secondaryButtonSmClass}
        title="Upload a plan (JSON)"
      >
        <FaUpload className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Upload</span>
        <span className="sr-only sm:hidden">Upload a plan</span>
      </button>
    </div>
  )
}
