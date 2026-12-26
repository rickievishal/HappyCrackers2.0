import React from 'react'
import { CiSearch } from "react-icons/ci";

const SearchBar = ({className, value = "", onChange}) => {
  return (
    <div className='flex justify-between items-center  tracking-tighter  relative'>
      <CiSearch className='absolute left-[10px] text-[20px]' />
      <input value={value} onChange={onChange} className={`${className} w-full px-2 pl-[40px] py-2 border-[1px] border-black placeholder:tracking-tighter outline-none focus:border-[1px]`} placeholder='Search' aria-label='Search products'/>
    </div>
  )
}

export default SearchBar
