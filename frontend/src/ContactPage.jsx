import MainMenu from "./MainMenu"
import Contact from "./Contact"

function ContactPage() {
  return (
    <div className="mx-auto p-4 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-bold text-blue-500 mb-4">Contact Us</h1>
      <MainMenu />
      <Contact />
    </div>
  )
}

export default ContactPage
