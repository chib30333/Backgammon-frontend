"use client"

import { motion } from "framer-motion"

export function DiceLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <motion.div
        animate={{
          rotateX: [0, 360],
          rotateY: [0, 180],
        }}
        transition={{
          duration: 4,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
        className="relative"
      >
        {/* First Die */}
        <div className="w-8 h-8 bg-white rounded-lg shadow-lg border border-gray-200 flex items-center justify-center">
          <div className="grid grid-cols-3 gap-0.5">
            <div className="w-1 h-1 bg-gray-800 rounded-full"></div>
            <div></div>
            <div className="w-1 h-1 bg-gray-800 rounded-full"></div>
            <div></div>
            <div className="w-1 h-1 bg-gray-800 rounded-full"></div>
            <div></div>
            <div className="w-1 h-1 bg-gray-800 rounded-full"></div>
            <div></div>
            <div className="w-1 h-1 bg-gray-800 rounded-full"></div>
          </div>
        </div>
      </motion.div>

      <motion.div
        animate={{
          rotateX: [360, 0],
          rotateY: [180, 0],
        }}
        transition={{
          duration: 4,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
          delay: 0.5,
        }}
        className="relative -ml-2"
      >
        {/* Second Die */}
        <div className="w-8 h-8 bg-white rounded-lg shadow-lg border border-gray-200 flex items-center justify-center">
          <div className="grid grid-cols-3 gap-0.5">
            <div></div>
            <div className="w-1 h-1 bg-gray-800 rounded-full"></div>
            <div></div>
            <div className="w-1 h-1 bg-gray-800 rounded-full"></div>
            <div className="w-1 h-1 bg-gray-800 rounded-full"></div>
            <div className="w-1 h-1 bg-gray-800 rounded-full"></div>
            <div></div>
            <div className="w-1 h-1 bg-gray-800 rounded-full"></div>
            <div></div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
