import { LinearGradient } from "expo-linear-gradient";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ActivityIndicator,
  BackHandler,
  Keyboard,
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
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

import {
  findGame,
  gameCatalog,
  roomGames,
  type CatalogGame,
} from "../next/lib/game-catalog";

import {
  configuredOrigin,
  parseInvite,
  validateInvite,
  type GameScreen,
} from "./invites";

const localHost = Platform.OS === "android" ? "10.0.2.2" : "127.0.0.1";
const gameOrigin = configuredOrigin(
  process.env.EXPO_PUBLIC_GAMENT_URL || `http://${localHost}:3211`,
);
const arcadeMessage = "gament:arcade";
const gameLoadLimitMs = 12_000;
type PageError = "load" | "timeout" | "renderer";
const nativePageLayout = `
  if (document.documentElement) document.documentElement.dataset.gamentNative = "true";
  else document.addEventListener("readystatechange", function () {
    document.documentElement.dataset.gamentNative = "true";
  }, { once: true });
  true;
`;
const navigationBridge = `
  ${nativePageLayout}
  document.addEventListener("click", function (event) {
    const anchor = event.target.closest && event.target.closest("a");
    if (anchor && anchor.origin === location.origin && anchor.pathname === "/games" && !anchor.search && !anchor.hash) {
      event.preventDefault();
      event.stopPropagation();
      window.ReactNativeWebView.postMessage("${arcadeMessage}");
    }
  }, true);
  true;
`;
const soloGames = gameCatalog.filter((game) => game.mode === "single-device");
const tabs = [
  { title: "All games", games: gameCatalog },
  { title: "Rooms", games: roomGames },
  { title: "Solo", games: soloGames },
] as const;

type Tab = (typeof tabs)[number]["title"];

const marks: Record<string, string> = {
  "truth-or-dare": "?!",
  "never-have-i-ever": "×",
  "one-word-story": "Aa",
  "simple-mafia": "M",
  "typing-race": "T",
  "reaction-speed-tap": "R",
  "jeopardy-lite": "?",
  "tic-tac-toe": "XO",
  "speed-tap": "»",
  wordle: "W",
};

function GlassButton({
  label,
  onPress,
  selected,
  expanded,
  prominent,
  children,
}: {
  label: string;
  onPress: () => void;
  selected?: boolean;
  expanded?: boolean;
  prominent?: boolean;
  children?: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole={selected === undefined ? "button" : "tab"}
      accessibilityLabel={label}
      accessibilityState={{ selected, expanded }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        (selected || prominent) && styles.selectedButton,
        pressed && styles.pressed,
      ]}
    >
      {children ?? (
        <Text style={styles.buttonText} maxFontSizeMultiplier={1.3}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

function GameCard({ game, open }: { game: CatalogGame; open: () => void }) {
  const mode = game.mode === "multiplayer" ? "Room" : "Solo";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Play ${game.name}`}
      accessibilityHint={`${mode}. ${game.category}. ${game.tagline}`}
      onPress={open}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View importantForAccessibility="no-hide-descendants" style={styles.mark}>
        <Text allowFontScaling={false} style={styles.markText}>
          {marks[game.id] ?? game.name[0]}
        </Text>
      </View>
      <View style={styles.cardCopy}>
        <Text style={styles.category}>
          {mode} · {game.category}
        </Text>
        <Text style={styles.cardTitle}>{game.name}</Text>
        <Text style={styles.cardDetail}>{game.tagline}</Text>
      </View>
      <Text
        allowFontScaling={false}
        importantForAccessibility="no"
        style={styles.chevron}
      >
        ›
      </Text>
    </Pressable>
  );
}

function Arcade() {
  const [tab, setTab] = useState<Tab>("All games");
  const [screen, setScreen] = useState<GameScreen | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invite, setInvite] = useState("");
  const [inviteError, setInviteError] = useState("");
  const [pageError, setPageError] = useState<PageError | null>(null);
  const [pageKey, setPageKey] = useState(0);
  const [pageTitle, setPageTitle] = useState("");
  const [retryUrl, setRetryUrl] = useState<string | null>(null);
  const currentUrl = useRef<string | null>(null);
  const activeAttempt = useRef(0);
  const settledAttempt = useRef(-1);
  const loadWatchdog = useRef<ReturnType<typeof setTimeout> | null>(null);
  const arcadeScroll = useRef<ScrollView>(null);
  const webview = useRef<WebView>(null);
  const webCanGoBack = useRef(false);

  const stopWatchdog = useCallback(() => {
    if (loadWatchdog.current) clearTimeout(loadWatchdog.current);
    loadWatchdog.current = null;
  }, []);

  const beginPage = useCallback(() => {
    stopWatchdog();
    setPageError(null);
    activeAttempt.current += 1;
    setPageKey(activeAttempt.current);
    webCanGoBack.current = false;
  }, [stopWatchdog]);

  const closeGame = useCallback(() => {
    stopWatchdog();
    activeAttempt.current += 1;
    setScreen(null);
  }, [stopWatchdog]);

  const closeInvite = useCallback(() => {
    Keyboard.dismiss();
    setInviteError("");
    setInviteOpen(false);
  }, []);

  const openGame = useCallback(
    (next: GameScreen) => {
      closeInvite();
      beginPage();
      currentUrl.current = null;
      setPageTitle(next.title);
      setRetryUrl(null);
      webCanGoBack.current = false;
      setScreen(next);
    },
    [beginPage, closeInvite],
  );

  useEffect(() => {
    if (
      !screen ||
      !gameOrigin ||
      pageError ||
      settledAttempt.current === pageKey
    )
      return;
    loadWatchdog.current = setTimeout(() => {
      if (pageKey === activeAttempt.current) setPageError("timeout");
    }, gameLoadLimitMs);
    return stopWatchdog;
  }, [screen, pageError, pageKey, stopWatchdog]);

  function finishLoading() {
    if (pageKey !== activeAttempt.current) return false;
    settledAttempt.current = pageKey;
    stopWatchdog();
    return true;
  }

  function failPage(reason: PageError, url?: string) {
    if (!finishLoading()) return;
    if (gameOrigin && url?.startsWith(`${gameOrigin}/`))
      currentUrl.current = url;
    setPageError(reason);
  }

  useEffect(() => {
    let active = true;
    let openedWarmLink = false;
    const links = Linking.addEventListener("url", ({ url }) => {
      const next = parseInvite(url, gameOrigin, __DEV__);
      if (!next) return;
      openedWarmLink = true;
      openGame(next);
    });

    void Linking.getInitialURL()
      .then((url) => {
        if (!active || openedWarmLink || !url) return;
        const next = parseInvite(url, gameOrigin, __DEV__);
        if (next) openGame(next);
      })
      .catch(() => {});

    return () => {
      active = false;
      links.remove();
    };
  }, [openGame]);

  useEffect(() => {
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!screen) {
        if (!inviteOpen) return false;
        if (Keyboard.isVisible()) Keyboard.dismiss();
        else closeInvite();
        return true;
      }
      if (webCanGoBack.current && !pageError) {
        webview.current?.goBack();
      } else {
        closeGame();
      }
      return true;
    });
    return () => back.remove();
  }, [closeGame, closeInvite, inviteOpen, pageError, screen]);

  function submitInvite() {
    const result = validateInvite(invite, gameOrigin, __DEV__);
    if (!result.screen) {
      setInviteError(result.error);
      return;
    }

    setInvite("");
    openGame(result.screen);
  }

  const visible = tabs.find((item) => item.title === tab)?.games ?? gameCatalog;

  return (
    <LinearGradient
      colors={["#192740", "#101423", "#1e1629"]}
      style={styles.fill}
    >
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.fill}>
        {screen ? (
          <>
            <View style={styles.webHeader}>
              <GlassButton label="Back to arcade" onPress={closeGame}>
                <Text
                  style={styles.buttonText}
                  maxFontSizeMultiplier={1.3}
                  numberOfLines={1}
                >
                  ‹ Arcade
                </Text>
              </GlassButton>
              <Text
                accessibilityRole="header"
                maxFontSizeMultiplier={1.3}
                numberOfLines={1}
                style={styles.webTitle}
              >
                {pageTitle}
              </Text>
            </View>
            {!gameOrigin || pageError ? (
              <View style={[styles.hero, styles.empty]}>
                <Text
                  accessibilityRole="header"
                  accessibilityLiveRegion="polite"
                  style={styles.cardTitle}
                >
                  {pageError === "timeout"
                    ? "The game took too long to load"
                    : pageError === "renderer"
                      ? "The game closed unexpectedly"
                      : "Game server unavailable"}
                </Text>
                <Text style={styles.cardDetail}>
                  {gameOrigin
                    ? "Check that the Gamen’t web server is running, then try again."
                    : "Check the server URL in the mobile app’s settings file."}
                </Text>
                {gameOrigin && (
                  <GlassButton
                    label="Retry"
                    prominent
                    onPress={() => {
                      setRetryUrl(currentUrl.current);
                      beginPage();
                    }}
                  />
                )}
              </View>
            ) : (
              <WebView
                ref={webview}
                key={`${screen.path}:${pageKey}`}
                source={{
                  uri: retryUrl ?? new URL(screen.path, gameOrigin).href,
                }}
                originWhitelist={["*"]}
                setSupportMultipleWindows={false}
                injectedJavaScriptBeforeContentLoaded={nativePageLayout}
                injectedJavaScript={navigationBridge}
                onMessage={({ nativeEvent }) => {
                  if (
                    nativeEvent.data === arcadeMessage &&
                    pageKey === activeAttempt.current
                  )
                    closeGame();
                }}
                onShouldStartLoadWithRequest={({ url }) => {
                  try {
                    return new URL(url).origin === gameOrigin;
                  } catch {
                    return false;
                  }
                }}
                onNavigationStateChange={({ canGoBack, url }) => {
                  if (
                    pageKey !== activeAttempt.current ||
                    !url.startsWith(`${gameOrigin}/`)
                  )
                    return;
                  const page = new URL(url);
                  if (page.pathname === "/games") {
                    closeGame();
                    return;
                  }
                  currentUrl.current = url;
                  webCanGoBack.current = canGoBack;
                  const game = findGame(
                    page.pathname.replace(/^\/games\//, ""),
                  );
                  setPageTitle(
                    game?.name ??
                      (page.pathname === "/docs"
                        ? "Game rules"
                        : page.pathname === "/victory"
                          ? "Victory"
                          : screen.title),
                  );
                }}
                onLoadEnd={finishLoading}
                onError={({ nativeEvent }) => failPage("load", nativeEvent.url)}
                onHttpError={({ nativeEvent }) => {
                  if (nativeEvent.url.startsWith(`${gameOrigin}/`))
                    failPage("load", nativeEvent.url);
                }}
                onRenderProcessGone={() => failPage("renderer")}
                startInLoadingState
                renderLoading={() => (
                  <View style={styles.loading}>
                    <View
                      accessibilityState={{ busy: true }}
                      style={[styles.hero, styles.loadingCard]}
                    >
                      <ActivityIndicator color="#ace7f6" size="large" />
                      <Text
                        accessibilityLiveRegion="polite"
                        style={styles.buttonText}
                      >
                        Loading {pageTitle}…
                      </Text>
                    </View>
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
              ref={arcadeScroll}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.content}
            >
              <View style={styles.hero}>
                <View style={styles.brandRow}>
                  <Text style={styles.brand}>Gamen&apos;t</Text>
                  <GlassButton
                    label={inviteOpen ? "Close invite" : "Join invite"}
                    expanded={inviteOpen}
                    onPress={() => {
                      if (inviteOpen) closeInvite();
                      else {
                        arcadeScroll.current?.scrollTo({
                          y: 0,
                          animated: false,
                        });
                        setInviteOpen(true);
                      }
                    }}
                  />
                </View>
                <Text
                  accessibilityRole="header"
                  maxFontSizeMultiplier={1.35}
                  style={styles.heading}
                >
                  Pick a game.
                </Text>
                <Text style={styles.heroText}>
                  Play solo or open a room with friends.
                </Text>
                {inviteOpen && (
                  <View style={styles.invite}>
                    <Text
                      importantForAccessibility="no"
                      style={styles.cardDetail}
                    >
                      Room invite link
                    </Text>
                    <View style={styles.inviteInputRow}>
                      <TextInput
                        accessibilityLabel="Room invite link"
                        autoFocus
                        autoComplete="url"
                        value={invite}
                        onChangeText={(value) => {
                          setInvite(value);
                          setInviteError("");
                        }}
                        autoCapitalize="none"
                        autoCorrect={false}
                        keyboardType="url"
                        returnKeyType="go"
                        onSubmitEditing={submitInvite}
                        placeholder="Paste an invite link"
                        placeholderTextColor="#9eacc5"
                        style={[
                          styles.input,
                          Boolean(inviteError) && styles.inputInvalid,
                        ]}
                      />
                      {invite.length > 0 && (
                        <GlassButton
                          label="Clear invite link"
                          onPress={() => {
                            setInvite("");
                            setInviteError("");
                          }}
                        >
                          <Text
                            style={styles.buttonText}
                            maxFontSizeMultiplier={1.3}
                            numberOfLines={1}
                          >
                            Clear
                          </Text>
                        </GlassButton>
                      )}
                    </View>
                    {inviteError ? (
                      <Text
                        accessibilityLiveRegion="polite"
                        style={styles.error}
                      >
                        {inviteError}
                      </Text>
                    ) : null}
                    <GlassButton
                      label="Open room"
                      prominent={Boolean(invite.trim())}
                      onPress={submitInvite}
                    />
                  </View>
                )}
              </View>
              <View role="tablist" style={styles.tabs}>
                {tabs.map(({ title, games }) => (
                  <GlassButton
                    key={title}
                    label={`${title} (${games.length})`}
                    selected={tab === title}
                    onPress={() => {
                      setTab(title);
                      arcadeScroll.current?.scrollTo({ y: 0, animated: false });
                    }}
                  />
                ))}
              </View>
              {visible.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  open={() => openGame({ title: game.name, path: game.route })}
                />
              ))}
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Arcade />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: {
    padding: 18,
    gap: 12,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },
  hero: {
    padding: 18,
    borderRadius: 27,
    borderWidth: 1,
    borderColor: "#ffffff42",
    backgroundColor: "#ffffff18",
    gap: 10,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  brand: {
    color: "#bceeff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 1,
  },
  heading: {
    color: "#f8f7ff",
    fontFamily: "serif",
    fontSize: 40,
    lineHeight: 46,
    fontWeight: "700",
  },
  heroText: { color: "#e0e2f1", fontSize: 15, lineHeight: 22 },
  invite: { gap: 8, marginTop: 8 },
  inviteInputRow: { flexDirection: "row", alignItems: "stretch", gap: 8 },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#ffffff38",
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: "#faf7ff",
    backgroundColor: "#101423",
    fontSize: 16,
  },
  inputInvalid: { borderColor: "#ff9bad", backgroundColor: "#331c2e" },
  error: {
    color: "#ffe4ee",
    fontSize: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ff9bad80",
    backgroundColor: "#5b2538",
    padding: 10,
  },
  tabs: { flexDirection: "row", gap: 8, flexWrap: "wrap", paddingVertical: 3 },
  button: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ffffff32",
    backgroundColor: "#ffffff14",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    minWidth: 48,
  },
  selectedButton: { borderColor: "#98dbed90", backgroundColor: "#8bd7f22c" },
  buttonText: { color: "#f6f8ff", fontSize: 14, fontWeight: "600" },
  pressed: { backgroundColor: "#c8ebff37", borderColor: "#d9f1ff95" },
  card: {
    alignItems: "flex-start",
    flexDirection: "row",
    padding: 14,
    gap: 13,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#ffffff32",
    backgroundColor: "#ffffff10",
  },
  mark: {
    width: 46,
    height: 46,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#b7f0ff60",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#8ecfe322",
  },
  markText: { color: "#c4f1ff", fontSize: 21, fontWeight: "700" },
  cardCopy: { flex: 1, gap: 4 },
  category: { color: "#bdc9e3", fontSize: 12 },
  cardTitle: {
    color: "#f9f7ff",
    fontFamily: "serif",
    fontSize: 23,
    lineHeight: 28,
    fontWeight: "700",
  },
  cardDetail: { color: "#cbd3e8", fontSize: 14, lineHeight: 19 },
  chevron: { color: "#b8e6f6", fontSize: 26 },
  webHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "#ffffff10",
    borderBottomWidth: 1,
    borderColor: "#ffffff23",
  },
  webTitle: {
    flex: 1,
    color: "#f8f7ff",
    fontFamily: "serif",
    fontSize: 21,
    fontWeight: "700",
  },
  web: { flex: 1, backgroundColor: "#101423" },
  loading: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    backgroundColor: "#101423",
  },
  loadingCard: {
    alignSelf: "center",
    alignItems: "center",
    padding: 24,
    marginHorizontal: 24,
  },
  empty: {
    alignSelf: "center",
    alignItems: "flex-start",
    width: "90%",
    maxWidth: 420,
    marginVertical: "auto",
    padding: 24,
    gap: 12,
  },
});
