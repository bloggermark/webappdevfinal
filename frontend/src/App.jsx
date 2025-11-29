import "./App.css"
import Newsletter from "./Newsletter"
import Contact from "./Contact"

function App() {
  return (
    <>
      <div className="mx-auto p-4 bg-gray-50 min-h-screen">
        <h1 className="text-4xl font-bold text-blue-500 mb-4">
          Contact Forms
        </h1>
        <h2 className="text-lg text-gray-700 leading-relaxed">
          Sign up for our newsletter and/or send us a message using the contact form below.
        </h2>
        <Newsletter />
        <Contact />
      </div>
    </>
  )
}

export default App
