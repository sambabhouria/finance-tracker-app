export const getProfileImage = (file: any) => {
  // this mean is a remote url image
  if (file && typeof file === 'string') return file
  if (file && typeof file === 'object') return file.uri
  return require('@/assets/images/defaultAvatar.png')
}
