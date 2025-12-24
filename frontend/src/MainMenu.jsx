import { useNavigate } from "react-router-dom"

function MainMenu() {
  const navigate = useNavigate()

  return (
    <nav className="mb-6 bg-white rounded-lg shadow-sm p-4">
      <div className="flex space-x-4">
        <button
          onClick={() => navigate("/")}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          Home
        </button>
        <button
          onClick={() => navigate("/newsletter")}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
        >
          Newsletter
        </button>
        <button
          onClick={() => navigate("/contact")}
          className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 transition-colors"
        >
          Contact
        </button>
      </div>
    </nav>
  )
}

export default MainMenu
