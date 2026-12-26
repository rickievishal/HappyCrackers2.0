import React from 'react'

const ImageAdd = ({onChange, accept = "image/*"}) => {
  return (
    <div>
      <input
          type="file"
          accept={accept}
          onChange={onChange}
        />
    </div>
  )
}

export default ImageAdd