import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Linking, SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

const sections = ["Home", "Live", "Scores", "Fanverse", "AI", "Fantasy", "Predictions", "Profile"];
type Match = { id?: string; league: string; home: string; away: string; hs: string | number; as: string | number; status: string; live?: boolean; completed?: boolean };
type Article = { id: string; headline: string; description: string; source: string; url: string | null };
type Post = { id: string; body: string; created_at: string };

export default function App() {
  const [active, setActive] = useState("Home");
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [matches, setMatches] = useState<Match[]>([]);
  const [news, setNews] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [dataError, setDataError] = useState("");
  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const base = process.env.EXPO_PUBLIC_API_BASE_URL;
        if (!base) return;
        const [sportsResponse, newsResponse, communityResponse] = await Promise.all([
          fetch(`${base}/api/sports`),
          fetch(`${base}/api/news?limit=8`),
          fetch(`${base}/api/community/posts`)
        ]);
        const [sports, articles, community] = await Promise.all([sportsResponse.json(), newsResponse.json(), communityResponse.json()]);
        if (mounted) {
          setMatches(sports.events || []);
          setNews(articles.articles || []);
          setPosts(community.posts || []);
          setDataError("");
        }
      } catch (error) {
        if (mounted) setDataError(error instanceof Error ? error.message : "Live data unavailable");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    const timer = setInterval(load, 30000);
    return () => { mounted = false; clearInterval(timer); };
  }, []);

  async function ask() {
    if (!prompt.trim()) return;
    setAnswer("Connecting...");
    try {
      const base = process.env.EXPO_PUBLIC_API_BASE_URL;
      if (!base) throw new Error("EXPO_PUBLIC_API_BASE_URL is not configured");
      const response = await fetch(`${base}/api/chat`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: prompt.trim() }] })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");
      setAnswer(data.content);
    } catch (error) {
      setAnswer(error instanceof Error ? error.message : "Request failed");
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#060817" }}>
      <StatusBar style="light" />
      <View style={{ height: 64, borderBottomColor: "#ffffff18", borderBottomWidth: 1, paddingHorizontal: 18, justifyContent: "center" }}>
        <Text style={{ color: "#63e9ff", fontSize: 10, letterSpacing: 3 }}>SPORTVERSE // {active.toUpperCase()}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ color: "white", fontSize: 38, fontWeight: "800", letterSpacing: -2 }}>One world.{`\n`}Every sport.</Text>
        {active === "AI" ? (
          <View style={{ marginTop: 24 }}>
            <TextInput value={prompt} onChangeText={setPrompt} placeholder="Ask SPORTVERSE..." placeholderTextColor="#68718f" style={{ color: "white", backgroundColor: "#11162d", borderRadius: 12, padding: 14 }} />
            <TouchableOpacity onPress={ask} style={{ backgroundColor: "#497cff", borderRadius: 12, padding: 14, marginTop: 8, alignItems: "center" }}><Text style={{ color: "white", fontWeight: "700" }}>Ask</Text></TouchableOpacity>
            {answer ? <Text style={{ color: "#b7bfd8", lineHeight: 22, marginTop: 16 }}>{answer}</Text> : null}
          </View>
        ) : active === "Fanverse" ? (
          <View style={{ marginTop: 24, gap: 10 }}>
            <Text style={{ color: "#63e9ff", fontSize: 11, letterSpacing: 2 }}>COMMUNITY FEED</Text>
            {posts.length ? posts.map(post => (
              <View key={post.id} style={{ borderColor: "#ffffff18", borderWidth: 1, borderRadius: 14, padding: 16 }}>
                <Text style={{ color: "#68718f", fontSize: 9 }}>{new Date(post.created_at).toLocaleString()}</Text>
                <Text style={{ color: "white", lineHeight: 22, marginTop: 8 }}>{post.body}</Text>
              </View>
            )) : <Text style={{ color: "#9ba6bd" }}>No community posts are available yet.</Text>}
          </View>
        ) : active === "Live" || active === "Scores" ? (
          <View style={{ marginTop: 24, gap: 10 }}>
            <Text style={{ color: "#63e9ff", fontSize: 11, letterSpacing: 2 }}>{loading ? "CONNECTING..." : `${matches.length} LIVE / UPCOMING EVENTS`}</Text>
            {matches.slice(0, 12).map(match => (
              <View key={match.id || `${match.home}-${match.away}`} style={{ borderColor: match.live ? "#63e9ff55" : "#ffffff18", borderWidth: 1, borderRadius: 14, padding: 14 }}>
                <Text style={{ color: "#68718f", fontSize: 9 }}>{match.league} · {match.status}</Text>
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 8 }}>
                  <Text style={{ color: "white", flex: 1 }}>{match.home}</Text>
                  <Text style={{ color: "#63e9ff", fontWeight: "800", marginHorizontal: 10 }}>{match.hs} — {match.as}</Text>
                  <Text style={{ color: "white", flex: 1, textAlign: "right" }}>{match.away}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : active === "Home" ? (
          <View style={{ marginTop: 24, gap: 10 }}>
            {dataError ? <Text style={{ color: "#ff8fa3" }}>{dataError}</Text> : null}
            <Text style={{ color: "#63e9ff", fontSize: 11, letterSpacing: 2 }}>TOP LIVE STORIES</Text>
            {news.slice(0, 5).map(article => (
              <View key={article.id} style={{ borderColor: "#ffffff18", borderWidth: 1, borderRadius: 14, padding: 16 }}>
                <Text style={{ color: "#68718f", fontSize: 9 }}>{article.source}</Text>
                <Text style={{ color: "white", fontSize: 16, fontWeight: "700", marginTop: 6 }}>{article.headline}</Text>
                <Text style={{ color: "#9ba6bd", lineHeight: 19, marginTop: 6 }}>{article.description}</Text>
                {article.url ? <TouchableOpacity onPress={() => Linking.openURL(article.url!)} style={{ marginTop: 10 }}><Text style={{ color: "#63e9ff" }}>Read full story ↗</Text></TouchableOpacity> : null}
              </View>
            ))}
          </View>
        ) : (
          <View style={{ marginTop: 24, gap: 10 }}>
            <View style={{ borderColor: "#ffffff18", borderWidth: 1, borderRadius: 14, padding: 18 }}>
              <Text style={{ color: "#63e9ff", fontSize: 9, letterSpacing: 2 }}>PUBLIC SPORTS FEED</Text>
              <Text style={{ color: "white", fontSize: 18, marginTop: 8 }}>Open the web app for live scoreboard detail.</Text>
            </View>
            <Text style={{ color: "#68718f", lineHeight: 20 }}>Mobile MVP navigation is functional. Restricted providers, payments, and account persistence require matching native environment configuration.</Text>
          </View>
        )}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxHeight: 72, borderTopColor: "#ffffff18", borderTopWidth: 1 }}>
        {sections.map(section => (
          <TouchableOpacity key={section} onPress={() => setActive(section)} style={{ width: 92, alignItems: "center", justifyContent: "center" }}>
            <Text style={{ color: active === section ? "#63e9ff" : "#68718f", fontSize: 11 }}>{section}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
