export default function TrendingTopics() {
    const topics = ["#NextJS", "#Tailwind", "#React", "#OpenAI", "#WebDev"]
  
    return (
      <div className="bg-white p-4 rounded-xl shadow-md">
        <h2 className="font-bold mb-3">Trending Topics</h2>
        <ul className="space-y-2">
          {topics.map((topic, i) => (
            <li key={i} className="hover:underline cursor-pointer">{topic}</li>
          ))}
        </ul>
      </div>
    )
  }
  