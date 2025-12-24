import MainMenu from "./MainMenu"
import Newsletter from "./Newsletter"

function NewsletterPage() {
  return (
    <div className="mx-auto p-4 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-bold text-blue-500 mb-4">
        Newsletter Signup
      </h1>
      <MainMenu />
      <Newsletter />
    </div>
  )
}

export default NewsletterPage
