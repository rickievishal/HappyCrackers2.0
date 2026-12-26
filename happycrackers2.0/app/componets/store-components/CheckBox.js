"use client"
import React, { use, useState } from 'react'
import { motion } from 'framer-motion'
const CheckBox = ({className,name,setIsChecked,value}) => {

  return (
    <div className='flex flex-row gap-x-2 my-4'>
        <div>
            <h1>
                {name}
            </h1>
        </div>
        <div className={`min-w-[50px] h-[30px] flex justify-center  p-1 border-black border-[1px] relative ${value ? " bg-[#BBFF27]" : " bg-[#f1f1f1]"} ${className}`} onClick={()=>{
            setIsChecked(!value)
        }}>
                <motion.div initial={{y:"50%" , translateY:"-50%"}} animate={{ right: value ? '4px' : 'auto', left: value ? 'auto' : '4px' }}
                transition={{ duration: 0.3 }}  className={`w-[20px] h-[20px] bg-black absolute`} >
                </motion.div>
        </div>
    </div>
  )
}

export default CheckBox