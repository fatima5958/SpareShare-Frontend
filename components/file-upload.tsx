"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Upload, FileText, ImageIcon } from "lucide-react"
import { upload } from "@vercel/blob/client"

interface FileUploadProps {
  onUpload: (url: string) => void
  accept?: string
  maxSize?: number
  multiple?: boolean
  className?: string
}

export function FileUpload({
  onUpload,
  accept = "image/*",
  maxSize = 10 * 1024 * 1024, // 10MB
  multiple = false,
  className = "",
}: FileUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  const handleFiles = async (files: FileList) => {
    if (!files.length) return

    setUploading(true)

    try {
      for (const file of Array.from(files)) {
        if (file.size > maxSize) {
          alert(`File ${file.name} is too large. Maximum size is ${maxSize / 1024 / 1024}MB`)
          continue
        }

        const blob = await upload(file.name, file, {
          access: "public",
          handleUploadUrl: "/api/upload",
        })

        onUpload(blob.url)
      }
    } catch (error) {
      console.error("Upload failed:", error)
      alert("Upload failed. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files)
    }
  }

  return (
    <Card className={`${className} ${dragActive ? "border-orange-500 bg-orange-50" : ""}`}>
      <CardContent className="p-6">
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            dragActive ? "border-orange-500 bg-orange-50" : "border-gray-300 hover:border-gray-400"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept={accept}
            multiple={multiple}
            onChange={handleChange}
            className="hidden"
            id="file-upload"
            disabled={uploading}
          />

          <div className="space-y-4">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
              {accept.includes("image") ? (
                <ImageIcon className="h-6 w-6 text-gray-600" />
              ) : (
                <FileText className="h-6 w-6 text-gray-600" />
              )}
            </div>

            <div>
              <p className="text-lg font-medium">{uploading ? "Uploading..." : "Drop files here or click to upload"}</p>
              <p className="text-sm text-muted-foreground">
                {accept.includes("image") ? "PNG, JPG, GIF up to" : "PDF, DOC, DOCX up to"} {maxSize / 1024 / 1024}MB
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              disabled={uploading}
              onClick={() => document.getElementById("file-upload")?.click()}
            >
              <Upload className="h-4 w-4 mr-2" />
              {uploading ? "Uploading..." : "Choose Files"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
