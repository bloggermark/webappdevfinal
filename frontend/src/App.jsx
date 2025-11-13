import "./App.css"
import Newsletter from "./Newsletter"

function App() {
  return (
    <>
      <div className="mx-auto p-4 bg-gray-50 min-h-screen">
        <h1 className="text-4xl font-bold text-blue-500 mb-4">
          Frontend Starter
        </h1>
        <h2 className="text-lg text-gray-700 leading-relaxed">
          A simple frontend application built with Vite, React, and TailwindCSS.
        </h2>
        <Newsletter />
      </div>
    </>
  )
}

export default App
