import { LinearGradient } from "expo-linear-gradient"
import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  ActivityIndicator,
  BackHandler,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import { WebView } from "react-native-webview"

import { findGame, gameCatalog, roomGames, type CatalogGame } from "../next/lib/game-catalog"

const localHost = Platform.OS === "android" ? "10.0.2.2" : "127.0.0.1"
const loopbackHosts = ["localhost", "127.0.0.1", "10.0.2.2", "[::1]"]

function configuredOrigin(value: string) {
  try {
    const url = new URL(value)
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.pathname !== "/") return null
    return url.origin
  } catch {
    return null
  }
}

const gameOrigin = configuredOrigin(process.env.EXPO_PUBLIC_GAMENT_URL || `http://${localHost}:3211`)
const arcadeMessage = "gament:arcade"
const navigationBridge = `
  document.documentElement.dataset.gamentNative = "true";
  document.addEventListener("click", function (event) {
    const anchor = event.target.closest && event.target.closest("a");
    if (anchor && anchor.origin === location.origin && anchor.pathname === "/games" && !anchor.search && !anchor.hash) {
      event.preventDefault();
      event.stopPropagation();
      window.ReactNativeWebView.postMessage("${arcadeMessage}");
    }
  }, true);
  true;
`
const tabs = ["All games", "Rooms", "Solo"] as const

type Tab = (typeof tabs)[number]
type GameScreen = { title: string; path: string }

const marks: Record<string, string> = {
  "truth-or-dare": "?!",
  "never-have-i-ever": "×",
  "one-word-story": "Aa",
  "simple-mafia": "♠",
  "typing-race": "⌨",
  "reaction-speed-tap": "↯",
  "jeopardy-lite": "?",
  "tic-tac-toe": "×○",
  "speed-tap": "»",
  wordle: "W",
}

function parseInvite(value: string): GameScreen | null {
  try {
    const url = new URL(value.trim())
    if (!gameOrigin) return null
    const origin = new URL(gameOrigin)
    const deepLink = url.protocol === "gament:"
    const sameLocalServer = url.port === origin.port && url.protocol === origin.protocol
      && loopbackHosts.includes(url.hostname) && loopbackHosts.includes(origin.hostname)
    if (!deepLink && url.origin !== origin.origin && !sameLocalServer) return null
    const pathname = deepLink && url.hostname === "games" ? `/games${url.pathname}` : url.pathname
    const [, gameId] = /^\/games\/([a-z-]+)\/?$/.exec(pathname) ?? []
    const game = findGame(gameId)
    const room = url.searchParams.get("room")?.trim().toUpperCase()
    if (!["http:", "https:", "gament:"].includes(url.protocol) || game?.mode !== "multiplayer" || !room || !/^[A-Z0-9]{6}$/.test(room)) {
      return null
    }

    return { title: game.name, path: `${game.route}?room=${room}` }
  } catch {
    return null
  }
}

function GlassButton({
  label,
  onPress,
  selected,
  children,
}: {
  label: string
  onPress: () => void
  selected?: boolean
  children?: ReactNode
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        selected && styles.selectedButton,
        pressed && styles.pressed,
      ]}
    >
      {children ?? <Text style={styles.buttonText}>{label}</Text>}
    </Pressable>
  )
}

function GameCard({ game, open }: { game: CatalogGame; open: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Play ${game.name}`}
      accessibilityHint={game.tagline}
      onPress={open}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View importantForAccessibility="no-hide-descendants" style={styles.mark}>
        <Text style={styles.markText}>{marks[game.id]}</Text>
      </View>
      <View style={styles.cardCopy}>
        <Text style={styles.category}>{game.category}</Text>
        <Text style={styles.cardTitle}>{game.name}</Text>
        <Text style={styles.cardDetail}>{game.tagline}</Text>
      </View>
      <Text importantForAccessibility="no" style={styles.chevron}>›</Text>
    </Pressable>
  )
}

function Arcade() {
  const [tab, setTab] = useState<Tab>("All games")
  const [screen, setScreen] = useState<GameScreen | null>(null)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [invite, setInvite] = useState("")
  const [inviteError, setInviteError] = useState("")
  const [pageError, setPageError] = useState(false)
  const [pageKey, setPageKey] = useState(0)
  const webview = useRef<WebView>(null)
  const webCanGoBack = useRef(false)

  function openGame(next: GameScreen) {
    setPageError(false)
    webCanGoBack.current = false
    setScreen(next)
  }

  useEffect(() => {
    function followInvite(url: string) {
      const next = parseInvite(url)
      if (next) openGame(next)
    }

    void Linking.getInitialURL().then((url) => {
      if (url) followInvite(url)
    }).catch(() => {})
    const links = Linking.addEventListener("url", ({ url }) => followInvite(url))
    return () => links.remove()
  }, [])

  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!screen) return false
      if (webCanGoBack.current && !pageError) {
        webview.current?.goBack()
      } else {
        setScreen(null)
      }
      return true
    })
    return () => back.remove()
  }, [pageError, screen])

  function submitInvite() {
    const next = parseInvite(invite)
    if (!next) {
      setInviteError("Paste a Gamen’t invite from this game server.")
      return
    }

    setInvite("")
    setInviteError("")
    setInviteOpen(false)
    openGame(next)
  }

  const visible = tab === "Rooms" ? roomGames : tab === "Solo" ? gameCatalog.filter((game) => game.mode === "single-device") : gameCatalog

  return (
    <LinearGradient colors={["#192740", "#101423", "#1e1629"]} style={styles.fill}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.fill}>
        {screen ? (
          <>
            <View style={styles.webHeader}>
              <GlassButton label="Back to arcade" onPress={() => setScreen(null)}>
                <Text style={styles.buttonText}>‹ Arcade</Text>
              </GlassButton>
              <Text style={styles.webTitle}>{screen.title}</Text>
            </View>
            {!gameOrigin || pageError ? (
              <View style={styles.empty}>
                <Text accessibilityRole="header" style={styles.cardTitle}>Game server unavailable</Text>
                <Text style={styles.cardDetail}>
                  {gameOrigin ? "Check that the Gamen’t web server is running, then try again." : "Check the server URL in the mobile app’s settings file."}
                </Text>
                {gameOrigin && <GlassButton
                  label="Retry"
                  onPress={() => {
                    setPageKey((value) => value + 1)
                    setPageError(false)
                  }}
                />}
              </View>
            ) : (
              <WebView
                ref={webview}
                key={`${screen.path}:${pageKey}`}
                source={{ uri: new URL(screen.path, gameOrigin).href }}
                originWhitelist={["*"]}
                setSupportMultipleWindows={false}
                injectedJavaScript={navigationBridge}
                onMessage={({ nativeEvent }) => {
                  if (nativeEvent.data === arcadeMessage) setScreen(null)
                }}
                onShouldStartLoadWithRequest={({ url }) => {
                  try {
                    return new URL(url).origin === gameOrigin
                  } catch {
                    return false
                  }
                }}
                onNavigationStateChange={({ canGoBack, url }) => {
                  webCanGoBack.current = canGoBack
                  if (url === new URL("/games", gameOrigin).href) setScreen(null)
                }}
                onError={() => setPageError(true)}
                onHttpError={({ nativeEvent }) => {
                  if (nativeEvent.url === new URL(screen.path, gameOrigin).href) setPageError(true)
                }}
                startInLoadingState
                renderLoading={() => (
                  <View accessibilityLabel="Loading game" style={styles.loading}>
                    <ActivityIndicator color="#ace7f6" size="large" />
                  </View>
                )}
                style={styles.web}
              />
            )}
          </>
        ) : (
          <KeyboardAvoidingView
            style={styles.fill}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.content}
            >
              <View style={styles.hero}>
                <View style={styles.brandRow}>
                  <Text style={styles.brand}>Gamen&apos;t</Text>
                  <GlassButton label={inviteOpen ? "Close invite" : "Join invite"} onPress={() => setInviteOpen((open) => !open)} />
                </View>
                <Text accessibilityRole="header" style={styles.heading}>Pick a game.</Text>
                <Text style={styles.heroText}>Play solo or open a room with friends.</Text>
                {inviteOpen && (
                  <View style={styles.invite}>
                    <Text style={styles.cardDetail}>Room invite link</Text>
                    <TextInput
                      accessibilityLabel="Room invite link"
                      value={invite}
                      onChangeText={(value) => {
                        setInvite(value)
                        setInviteError("")
                      }}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                      returnKeyType="go"
                      onSubmitEditing={submitInvite}
                      placeholder="Paste an invite link"
                      placeholderTextColor="#9eacc5"
                      style={styles.input}
                    />
                    {inviteError ? <Text accessibilityLiveRegion="polite" style={styles.error}>{inviteError}</Text> : null}
                    <GlassButton label="Open room" onPress={submitInvite} />
                  </View>
                )}
              </View>
              <View style={styles.tabs}>
                {tabs.map((item) => (
                  <GlassButton key={item} label={item} selected={tab === item} onPress={() => setTab(item)} />
                ))}
              </View>
              {visible.map((game) => (
                <GameCard key={game.id} game={game} open={() => openGame({ title: game.name, path: game.route })} />
              ))}
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </SafeAreaView>
    </LinearGradient>
  )
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Arcade />
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { padding: 18, gap: 12, width: "100%", maxWidth: 720, alignSelf: "center" },
  hero: { padding: 18, borderRadius: 27, borderWidth: 1, borderColor: "#ffffff34", backgroundColor: "#ffffff12", gap: 10 },
  brandRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 },
  brand: { color: "#bceeff", fontSize: 16, fontWeight: "700", letterSpacing: 1 },
  heading: { color: "#f8f7ff", fontFamily: "serif", fontSize: 40, fontWeight: "700" },
  heroText: { color: "#e0e2f1", fontSize: 15, lineHeight: 22 },
  invite: { gap: 8, marginTop: 8 },
  input: { borderRadius: 14, borderWidth: 1, borderColor: "#ffffff38", paddingHorizontal: 12, paddingVertical: 12, color: "#faf7ff", backgroundColor: "#101423", fontSize: 16 },
  error: { color: "#ffd8e3", fontSize: 14 },
  tabs: { flexDirection: "row", gap: 8, flexWrap: "wrap", paddingVertical: 3 },
  button: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: "#ffffff32", backgroundColor: "#ffffff14", alignItems: "center", justifyContent: "center", minHeight: 44 },
  selectedButton: { borderColor: "#98dbed90", backgroundColor: "#8bd7f22c" },
  buttonText: { color: "#f6f8ff", fontSize: 14, fontWeight: "600" },
  pressed: { backgroundColor: "#c8ebff37", borderColor: "#d9f1ff95" },
  card: { alignItems: "center", flexDirection: "row", padding: 14, gap: 13, borderRadius: 21, borderWidth: 1, borderColor: "#ffffff32", backgroundColor: "#ffffff13" },
  mark: { width: 46, height: 46, borderRadius: 15, borderWidth: 1, borderColor: "#b7f0ff60", alignItems: "center", justifyContent: "center", backgroundColor: "#8ecfe322" },
  markText: { color: "#c4f1ff", fontSize: 21, fontWeight: "700" },
  cardCopy: { flex: 1, gap: 4 },
  category: { color: "#bdc9e3", fontSize: 12 },
  cardTitle: { color: "#f9f7ff", fontFamily: "serif", fontSize: 23, fontWeight: "700" },
  cardDetail: { color: "#cbd3e8", fontSize: 14, lineHeight: 19 },
  chevron: { color: "#b8e6f6", fontSize: 26 },
  webHeader: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: "#151d31", borderBottomWidth: 1, borderColor: "#ffffff23" },
  webTitle: { flex: 1, color: "#f8f7ff", fontFamily: "serif", fontSize: 21, fontWeight: "700" },
  web: { flex: 1, backgroundColor: "#101423" },
  loading: { ...StyleSheet.absoluteFillObject, justifyContent: "center", backgroundColor: "#101423" },
  empty: { alignItems: "flex-start", padding: 24, gap: 12 },
})
