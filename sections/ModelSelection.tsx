"use client"

import { motion } from "framer-motion"
import { useWizardStore } from "../store/wizard"
import type { ModelKey } from "../types"

const models = [
  {
    key: "general" as ModelKey,
    name: "General",
    image: "/general-backgammon-board-neutral-colors.jpg",
    description: "Works with most board styles",
  },
  {
    key: "blackRed" as ModelKey,
    name: "Black/Red Board",
    image: "/black-red-backgammon-board-traditional.jpg",
    description: "Optimized for classic black and red boards",
  },
  {
    key: "greenBlue" as ModelKey,
    name: "Green/Blue",
    image: "/green-blue-backgammon-board-modern.jpg",
    description: "Best for green and blue color schemes",
  },
]

export function ModelSelection() {
  const { setModel, setStep } = useWizardStore()

  const handleModelSelect = (modelKey: ModelKey) => {
    setModel(modelKey)
    // Auto-advance to next step after selection
    setTimeout(() => setStep(3), 300)
  }

  return (
    <div className="min-h-screen bg-white pt-20 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl lg:text-6xl text-gray-500 mb-6 text-balance font-medium">
            Models to select
          </h2>
          <p className="text-gray-600 text-xl sm:text-2xl lg:text-3xl max-w-4xl mx-auto text-pretty">
            Choose the model that best matches your board's colors/shade.
          </p>
        </motion.div>

        {/* Yellow note (added) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="max-w-3xl mx-auto mb-10"
        >
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-900 rounded-xl px-5 py-4">
            <span className="font-semibold">Note:</span>{" "}
            <span>
              <em>Black/Red</em> and <em>Green/Blue</em> models are not yet available. Please select{" "}
              <span className="font-semibold">General</span>.
            </span>
          </div>
        </motion.div>

        <div className="flex justify-center items-center gap-8 sm:gap-12 lg:gap-16 flex-wrap">
          {models.map((model, index) => (
            <motion.div
              key={model.key}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: index * 0.1,
                ease: "easeOut",
              }}
              className="flex flex-col items-center cursor-pointer group"
              onClick={() => handleModelSelect(model.key)}
            >
              <motion.div
                whileHover={{
                  scale: 1.05,
                  y: -4,
                  boxShadow: "0 20px 40px rgba(0, 0, 0, 0.15)",
                }}
                whileTap={{ scale: 0.95 }}
                className="w-48 h-48 sm:w-56 sm:h-56 lg:w-64 lg:h-64 overflow-hidden shadow-lg group-hover:shadow-xl rounded-sm transition-all duration-300 ring-4 ring-transparent group-hover:ring-indigo-200 focus:outline-none focus:ring-4 focus:ring-indigo-300"
                tabIndex={0}
                role="button"
                aria-label={`Select ${model.name} model`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    handleModelSelect(model.key)
                  }
                }}
              >
                <img
                  src={model.image || "/placeholder.svg"}
                  alt={`${model.name} board preview`}
                  className="w-full h-full object-cover"
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                className="mt-6 text-center"
              >
                <h3 className="text-lg sm:text-xl lg:text-2xl font-medium text-gray-900 mb-2">{model.name}</h3>
                <p className="text-base sm:text-lg text-gray-500 max-w-[200px] text-pretty">{model.description}</p>
              </motion.div>
            </motion.div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-center text-gray-500 text-lg sm:text-xl mt-16"
        >
          Click any model to continue
        </motion.p>
      </div>
    </div>
  )
}
