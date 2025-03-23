import { CLOUDINARY_UPLOAD_PRESET } from '@/constants'
import { ResponseType } from '@/types'
import axios from 'axios'

const CLOUDINARY_CLOUD_URL = 'https://api.cloudinary.com/v1_1/dcnievv9e/images/upload'

export const uploadFileToCloudinary = async (file: { uri?: string } | string, folderName: string): Promise<ResponseType> => {
  // console.log('🚀🚀🚀 ~ uploadFileToCloudinary ~ file:', file)
  try {
    if (typeof file === 'string') {
      return { success: true, data: file }
    }
    if (file.uri && typeof file === 'object') {
      const formData = new FormData()
      formData.append('file', {
        uri: file?.uri,
        type: 'image/jpeg',
        name: file?.uri.split('/').pop() || 'file.jpg',
      } as any)

      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
      formData.append('folder', folderName)
      const response = await axios.post(CLOUDINARY_CLOUD_URL, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      console.log('Image uploaded successfully', response?.data)

      return { success: true, data: response.data.secure_url }
    }
    return { success: true, msg: 'Image uploaded successfully' }
  } catch (error: any) {
    console.log('Error  while uploading image', error)

    return { success: false, msg: error.message || 'Error could not  upload file' }
  }
}

export const getProfileImage = (file: any) => {
  // this mean is a remote url image
  if (file && typeof file === 'string') return file
  if (file && typeof file === 'object') return file.uri
  return require('@/assets/images/profileFallback.png')
}

export const getFilePath = (file: any): string | null => {
  if (typeof file === 'string') {
    return file // Assume it's a valid URI or file path
  }
  if (file?.uri) {
    return file.uri // Handle file objects with a `uri` property
  }
  return null
}
