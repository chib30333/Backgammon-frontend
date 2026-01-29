"use client"

import { motion } from "framer-motion"
import { useWizardStore } from "../store/wizard"
import { BackgammonBackground } from "../components/BackgammonBackground"
import { DiceLogo } from "../components/DiceLogo"

export function HeroSection() {
  const setStep = useWizardStore((state) => state.setStep)

  const handleGetStarted = () => {
    setStep(2)
  }

  return (
    <div className="relative min-h-screen grid place-items-center overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-800">
      <BackgammonBackground />

      <div className="absolute inset-0 bg-black/20 z-5"></div>

      <div className="relative z-10 text-center px-4 sm:px-6 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            className="flex justify-center mb-8"
          >
            <DiceLogo className="scale-150" />
          </motion.div>

          <h1
            className="text-white font-light mb-6 leading-tight text-balance drop-shadow-lg"
            style={{
              fontSize: "clamp(32px, 5vw, 64px)",
              letterSpacing: "-0.02em",
              textShadow: "0 2px 4px rgba(0, 0, 0, 0.5), 0 4px 8px rgba(0, 0, 0, 0.3)",
              color: "#ffffff",
            }}
          >
            Backgammon Moves, Captured.
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            className="text-white mb-12 max-w-3xl mx-auto leading-relaxed text-pretty drop-shadow-md"
            style={{
              fontSize: "clamp(18px, 2.5vw, 24px)",
              textShadow: "0 1px 3px rgba(0, 0, 0, 0.5)",
              color: "#ffffff",
              opacity: 0.95,
            }}
          >
            Upload a clip or photo and get a clean, shareable record of the action.
          </motion.p>

          {/* Call-to-action button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
            whileHover={{
              scale: 1.02,
              boxShadow: "0 20px 40px rgba(0, 0, 0, 0.3)",
            }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGetStarted}
            className="border-white border-2 text-gray-50 font-medium px-8 sm:px-12 py-4 rounded-xl shadow-lg hover:shadow-xl hover:bg-white hover:text-[#1f2352] transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-white/30 text-base sm:text-lg cursor-pointer"
          >
            Get Started
          </motion.button>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
          className="w-6 h-10 border-2 border-white/60 rounded-full flex justify-center"
        >
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
            className="w-1 h-3 bg-white/70 rounded-full mt-2"
          />
        </motion.div>
      </motion.div>
    </div>
  )
}
