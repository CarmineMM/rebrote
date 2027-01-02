/**
 * Lo que la partida cuenta al HUD, escuchado del `EventBus` (`useMatchHud`), con la pausa y la velocidad del juego.
 *
 * T-116, antes en `App.tsx`. El saldo, las vidas, lo elegido, la ronda, el jefe, el aviso de lo desbloqueado, la ficha y como acabo. Al
 * empezar otra partida o salir al menu, `reset` lo deja todo como al principio.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { CardId } from '../game/core/match';
import type { PowerId } from '../game/core/powers';
import { NORMAL_SPEED, nextSpeed, type GameSpeed } from '../game/core/speed';
import {
  EventBus,
  GameEvents,
  type BossInfo,
  type CardPreview,
  type EntityInfo,
  type LossInfo,
  type OverloadInfo,
  type PlantPanel,
  type PowerInfo,
  type RoundInfo,
  type UnlockInfo,
  type WinInfo,
} from '../game/EventBus';
import { SCENES } from '../game/scenes/keys';

export function useMatchHud() {
  const [balance, setBalance] = useState<number | null>(null);
  const [lives, setLives] = useState<number | null>(null);
  const [selected, setSelected] = useState<CardId | null>(null);
  const [preview, setPreview] = useState<CardPreview | null>(null);
  const [plantPanel, setPlantPanel] = useState<PlantPanel | null>(null);
  /** Poderes de la partida (T-021) para el panel izquierdo, y el elegido. */
  const [powers, setPowers] = useState<PowerInfo[]>([]);
  const [selectedPower, setSelectedPower] = useState<PowerId | null>(null);
  const [round, setRound] = useState<RoundInfo | null>(null);
  const [boss, setBoss] = useState<BossInfo | null>(null);
  /** La barra de sobrecarga del brote 4 (T-042); null en los demas. */
  const [overload, setOverload] = useState<OverloadInfo | null>(null);
  const [loss, setLoss] = useState<LossInfo | null>(null);
  /** Lo que dejo la victoria: las semillas cobradas (T-020). */
  const [win, setWin] = useState<WinInfo | null>(null);
  /** Aviso de lo desbloqueado que el jugador aun no acepto (T-009). */
  const [unlock, setUnlock] = useState<UnlockInfo | null>(null);
  /** Ficha abierta con doble clic (T-010), o null. */
  const [info, setInfo] = useState<EntityInfo | null>(null);
  /** Ronda del ultimo aviso aceptado: la escena lo repite al pedirle el estado y no debe volver a salir. */
  const acceptedRound = useRef<number | null>(null);
  const [paused, setPaused] = useState(false);
  /** Velocidad del juego (T-048). No se guarda: toda partida, nueva o continuada, empieza a ×1 (VJ-05). */
  const [speed, setSpeed] = useState<GameSpeed>(NORMAL_SPEED);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const [lost, setLost] = useState(false);
  const [won, setWon] = useState(false);
  /** La derrota obligada (T-124): Boxer mando retirarse. No hay pantalla de derrota. */
  const [retreated, setRetreated] = useState(false);

  useEffect(() => {
    const onLost = (info?: LossInfo) => {
      setLoss(info ?? null);
      setLost(true);
      setPaused(false);
    };
    const onWon = (info?: WinInfo) => {
      setWin(info ?? null);
      setWon(true);
      setPaused(false);
    };
    const onRetreated = () => {
      setRetreated(true);
      setPaused(false);
    };
    const onUnlocked = (info: UnlockInfo) => {
      if (info.round !== acceptedRound.current) setUnlock(info);
    };
    const handlers: ReadonlyArray<readonly [string, (...args: never[]) => void]> = [
      [GameEvents.balanceChanged, setBalance],
      [GameEvents.livesChanged, setLives],
      [GameEvents.selectionChanged, setSelected],
      [GameEvents.cardPreview, setPreview],
      [GameEvents.plantPanel, setPlantPanel],
      [GameEvents.powersChanged, setPowers],
      [GameEvents.powerSelected, setSelectedPower],
      [GameEvents.matchLost, onLost],
      [GameEvents.matchWon, onWon],
      [GameEvents.matchRetreated, onRetreated],
      [GameEvents.roundChanged, setRound],
      [GameEvents.bossChanged, setBoss],
      [GameEvents.overloadChanged, setOverload],
      [GameEvents.unlocked, onUnlocked],
      [GameEvents.entityInfo, setInfo],
    ];
    for (const [event, handler] of handlers) EventBus.on(event, handler);
    return () => {
      for (const [event, handler] of handlers) EventBus.off(event, handler);
    };
  }, []);

  // La escena guarda la velocidad que le manda React (T-048). Al arrancar (partida nueva, cambio de calidad o de idioma)
  // empieza en ×1 y pide la de ahora con `sceneReady`, como `tourHold`.
  useEffect(() => {
    EventBus.emit(GameEvents.speedChanged, speed);
  }, [speed]);
  useEffect(() => {
    const onReady = (key: string) => {
      if (key === SCENES.board) EventBus.emit(GameEvents.speedChanged, speedRef.current);
    };
    EventBus.on(GameEvents.sceneReady, onReady);
    return () => {
      EventBus.off(GameEvents.sceneReady, onReady);
    };
  }, []);

  /** El boton de velocidad o la V (T-048): pasa a la siguiente; despues de ×2, otra vez ×1. */
  const nextGameSpeed = useCallback(() => setSpeed((current) => nextSpeed(current)), []);

  /** El jugador acepta el aviso de lo desbloqueado: el juego sigue. */
  const acceptUnlock = useCallback(() => {
    if (!unlock) return;
    acceptedRound.current = unlock.round;
    EventBus.emit(GameEvents.unlockAccepted, unlock.round);
    setUnlock(null);
  }, [unlock]);

  /** Cierra la ficha: el juego sigue. */
  const closeInfo = useCallback(() => setInfo(null), []);

  /** Todo el HUD vuelve a estar como al empezar: nada de la partida anterior debe asomar en la siguiente. */
  const reset = useCallback(() => {
    acceptedRound.current = null;
    setBalance(null);
    setLives(null);
    setSelected(null);
    setPreview(null);
    setPlantPanel(null);
    setPowers([]);
    setSelectedPower(null);
    setRound(null);
    setBoss(null);
    setOverload(null);
    setLoss(null);
    setWin(null);
    setUnlock(null);
    setInfo(null);
    setLost(false);
    setWon(false);
    setRetreated(false);
    setPaused(false);
    setSpeed(NORMAL_SPEED);
  }, []);

  return {
    balance,
    lives,
    selected,
    preview,
    plantPanel,
    powers,
    selectedPower,
    round,
    boss,
    overload,
    loss,
    win,
    lost,
    won,
    retreated,
    unlock,
    info,
    paused,
    setPaused,
    speed,
    nextGameSpeed,
    acceptUnlock,
    closeInfo,
    reset,
  };
}
