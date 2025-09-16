export default function Footer() {
    return (
      <footer className="bg-gray-800 text-white text-center py-6 mt-6">
        <div className="space-x-4 mb-2">
          <a href="/about" className="hover:underline">About Us</a>
          <a href="/privacy" className="hover:underline">Privacy Policy</a>
          <a href="/terms" className="hover:underline">Terms of Service</a>
          <a href="/contact" className="hover:underline">Contact Us</a>
        </div>
        <div className="flex justify-center space-x-4">
          <a href="#" className="hover:text-blue-400">Facebook</a>
          <a href="#" className="hover:text-blue-400">Twitter</a>
          <a href="#" className="hover:text-blue-400">Instagram</a>
        </div>
        <p className="mt-4">© {new Date().getFullYear()} SocialWeb</p>
      </footer>
    )
  }
  