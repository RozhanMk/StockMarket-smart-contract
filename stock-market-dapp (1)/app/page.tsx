"use client"

import dynamic from "next/dynamic"

const App = dynamic(() => import("../src/App"), {
  ssr: false,
  loading: () => <div className="flex items-center justify-center min-h-screen">Loading...</div>,
})

export default function Page() {
  return <App />
}
