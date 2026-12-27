/**
 * Pide a la portada las fotos de la mesa de investigacion (`useResearchArt`): las de las pasivas y la del Tirachinas con las mejoras del
 * jugador (T-113). La usan la mesa y, con el Tirachinas hecho, el vivero del Laboratorio de Patty (0.42.0). React solo las ensena (regla 3).
 */
import { useEffect, useState } from 'react';
import { SLINGSHOT_UPGRADE_IDS } from '../game/core/slingshotUpgrades';
import { upgradeStep, type Upgrades } from '../game/core/workshop';
import { EventBus, GameEvents, type ResearchArt } from '../game/EventBus';

/** Las fotos, o null hasta que llegan: se piden al abrir, al arrancar la escena y al mejorar el Tirachinas. */
export function useResearchArt(upgrades: Upgrades): ResearchArt | null {
  const [art, setArt] = useState<ResearchArt | null>(null);
  const look = SLINGSHOT_UPGRADE_IDS.map((id) => upgradeStep(upgrades, id)).join(',');
  useEffect(() => {
    const ask = () => EventBus.emit(GameEvents.researchArtRequested);
    EventBus.on(GameEvents.researchArt, setArt);
    EventBus.on(GameEvents.sceneReady, ask);
    ask();
    return () => {
      EventBus.off(GameEvents.researchArt, setArt);
      EventBus.off(GameEvents.sceneReady, ask);
    };
  }, [look]);
  return art;
}
