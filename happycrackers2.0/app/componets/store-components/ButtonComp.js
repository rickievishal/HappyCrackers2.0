import React from 'react'

const ButtonComp = ({buttonName,children,className,onClick,type="button",disabled}) => {
  return (
    <button type={type} disabled={disabled} className={`border-[1px] bg-black text-sm text-white px-6 py-2 tracking-tighter lg:hover:bg-[#151515] disabled:opacity-60 ${className}`} onClick={onClick}>
            {buttonName ?? children}
    </button>
  )
}

export default ButtonComp