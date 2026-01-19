import Chatbot from './components/Chatbot'

function App() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-center mt-10">
        My Website
      </h1>
      <p className="text-center mt-4 text-gray-600">
        The chatbot button should appear in the bottom-right corner
      </p>

      <Chatbot />
    </div>
  )
}

export default App