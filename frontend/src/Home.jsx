import MainMenu from "./MainMenu"

function Home() {
  return (
    <div className="mx-auto p-4 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-bold text-blue-500 mb-4">Contact Forms</h1>
      <MainMenu />
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Welcome</h2>
        <p className="text-lg text-gray-700 leading-relaxed">
          Sign up for our newsletter and/or send us a message using the
          navigation above.
        </p>
      </div>
    </div>
  )
}

export default Home
