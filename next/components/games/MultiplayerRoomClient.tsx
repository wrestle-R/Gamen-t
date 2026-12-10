"use client"

import { useSearchParams } from "next/navigation"

import type { DemoGameId } from "@/lib/multiplayer/client"
import type {
  ReactionSpeedTapState,
  TypingRaceState,
} from "@/lib/multiplayer/store"
import { useRoom } from "@/lib/multiplayer/use-room"

import { GameShell } from "./GameShell"
import {
  MafiaPanel,
  PromptPanel,
  QuizPanel,
  StoryPanel,
} from "./PartyGamePanels"
import { ReactionPanel, TypingRacePanel } from "./TimedGamePanels"

type Props = {
  gameId: DemoGameId
  title: string
  subtitle: string
}

export function MultiplayerRoomClient(props: Props) {
  const params = useSearchParams()
  const roomCode = params.get("room")?.trim().toUpperCase() || ""
  return <RoomGame key={roomCode} {...props} roomCode={roomCode} />
}

function RoomGame({
  gameId,
  title,
  subtitle,
  roomCode,
}: Props & { roomCode: string }) {
  const {
    room,
    user,
    loading,
    error,
    actionError,
    busy,
    retry,
    submitGameAction,
  } = useRoom(gameId, roomCode)
  const timedProps = room && {
    players: room.players,
    myId: room.selfId,
    busy,
    submitGameAction,
  }
  const partyProps = room && { room, busy, submitGameAction }

  return (
    <GameShell
      gameId={gameId}
      title={title}
      subtitle={subtitle}
      roomCode={roomCode}
      userName={user?.name}
      joined={Boolean(room)}
      loading={loading}
      error={error}
      actionError={actionError}
      retry={retry}
    >
      {partyProps &&
        (gameId === "truth-or-dare" || gameId === "never-have-i-ever") && (
          <PromptPanel {...partyProps} />
        )}
      {partyProps && gameId === "one-word-story" && (
        <StoryPanel {...partyProps} />
      )}
      {partyProps && gameId === "simple-mafia" && (
        <MafiaPanel {...partyProps} />
      )}
      {partyProps && gameId === "jeopardy-lite" && (
        <QuizPanel {...partyProps} />
      )}
      {room && timedProps && gameId === "typing-race" && (
        <TypingRacePanel
          key={(room.state as TypingRaceState).liveStartAt ?? 0}
          state={room.state as TypingRaceState}
          {...timedProps}
        />
      )}
      {room && timedProps && gameId === "reaction-speed-tap" && (
        <ReactionPanel
          state={room.state as ReactionSpeedTapState}
          {...timedProps}
        />
      )}
    </GameShell>
  )
}
