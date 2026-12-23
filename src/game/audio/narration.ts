/**
 * El unico que reproduce las voces grabadas de las cinematicas (T-104, ADR-0032). La cinematica le pide cada frase
 * (`src/ui/story/useNarration.ts`) y lee por donde va; que se prepara y cuando calla lo dicen las reglas de
 * `narrationCues.ts`.
 *
 * - **Mismo contexto que los efectos** (`sfx.whenReady`), como la musica: nace con el primer gesto, se suspende con la
 *   pestana oculta y el aviso de girar, y pasa por el mismo compresor. Tiene su volumen, "Voces".
 * - **Una sola frase a la vez.** Pausada, recuerda por donde iba y sigue desde ahi.
 * - **Sin voz** (volumen 0, archivo que falta o que no se decodifica): `play` dice que no y la cinematica va como si no la
 *   tuviera. Con el volumen a 0 tampoco se descarga nada.
 * - **Sin conexion.** Lo que baja se queda guardado en `NARRATION_CACHE` (`offlineFiles.ts`).
 */
import { NARRATION, type NarrationLanguage } from '../config/narration';
import { NARRATION_CACHE } from '../../pwa/manifest';
import { allNarrationPaths, narrationKey, narrationLine, narrationLinesOf, narrationPath, sampleSeconds, type NarrationId, type NarrationNeed } from './narrationCues';
import { OfflineFiles, decodeBytes } from './offlineFiles';
import { sfx } from './sfx';
import { volumeGain } from './voices';

interface Playing {
  readonly source: AudioBufferSourceNode;
  readonly gain: GainNode;
}

/** La frase en curso. Sigue siendolo al acabar, hasta que se corta o empieza otra. */
interface Clip {
  readonly buffer: AudioBuffer;
  /** Por donde iba, en s, a la hora `since` del contexto; pausada, `since` es null. */
  offset: number;
  since: number | null;
}

class NarrationEngine {
  private ctx: AudioContext | null = null;
  private volumeNode: GainNode | null = null;
  private volume: number = NARRATION.defaultVolume;
  private installed = false;
  private readonly files = new OfflineFiles(NARRATION_CACHE);
  private readonly buffers = new Map<string, Promise<AudioBuffer | null>>();
  /** Las ya decodificadas, para saber sin esperar si una puede sonar. */
  private readonly decoded = new Map<string, AudioBuffer>();
  private readonly sounding = new Set<Playing>();
  private need: NarrationNeed = { ready: [], download: [] };
  private clip: Clip | null = null;
  private pruned = false;

  /** Se llama una vez al arrancar, despues de `sfx.install()`. */
  install(): void {
    if (this.installed || typeof window === 'undefined') return;
    this.installed = true;
    if (sfx.unavailable) return;
    sfx.whenReady((ctx, output) => {
      this.ctx = ctx;
      this.volumeNode = ctx.createGain();
      this.volumeNode.gain.value = this.volumeTarget();
      this.volumeNode.connect(output);
      this.gather();
    });
  }

  /** Lo que hay que tener a mano ahora (sale de `narrationNeed`); lo demas se suelta. */
  request(need: NarrationNeed): void {
    this.need = need;
    const keep = new Set(need.ready.map(narrationKey));
    for (const key of [...this.buffers.keys()]) {
      if (keep.has(key)) continue;
      this.buffers.delete(key);
      this.decoded.delete(key);
    }
    this.gather();
  }

  /** Volumen de "Voces", de 0 a 100. Con 0 se calla la que suene y no se descarga nada. */
  setVolume(volume: number): void {
    const wasSilent = this.volume <= 0;
    this.volume = volume;
    if (this.ctx && this.volumeNode) this.volumeNode.gain.setTargetAtTime(this.volumeTarget(), this.ctx.currentTime, 0.02);
    if (volume <= 0) this.stop();
    else if (wasSilent) this.gather();
  }

  /** Si esta frase puede sonar ya. */
  can(id: NarrationId): boolean {
    return this.volume > 0 && this.ctx !== null && this.decoded.has(narrationKey(id));
  }

  /** Dice una frase desde el principio y corta la que hubiera. Devuelve si puede: si no, la cinematica sigue sin voz. */
  play(id: NarrationId): boolean {
    const ctx = this.ctx;
    const buffer = this.decoded.get(narrationKey(id));
    if (!ctx || !buffer || !this.can(id)) return false;
    this.hush();
    this.clip = { buffer, offset: 0, since: ctx.currentTime };
    this.sound(buffer, 0);
    return true;
  }

  /** Lo que lleva la frase en curso, en ms (sigue contando cuando ya acabo), o null si no hay ninguna. */
  get position(): number | null {
    if (!this.clip || !this.ctx) return null;
    const { offset, since } = this.clip;
    return (offset + (since === null ? 0 : this.ctx.currentTime - since)) * 1000;
  }

  /** Se calla y recuerda por donde iba. */
  pause(): void {
    if (!this.clip || this.clip.since === null) return;
    this.clip.offset = (this.position ?? 0) / 1000;
    this.clip.since = null;
    this.fadeOut(NARRATION.fadeMs);
  }

  /** Sigue por donde iba. */
  resume(): void {
    const { clip, ctx } = this;
    if (!clip || !ctx || clip.since !== null) return;
    // El fundido de la pausa puede no haber acabado (con la pantalla en vertical el contexto se para): fuera, o se oirian dos.
    this.hush();
    clip.since = ctx.currentTime;
    if (clip.offset < clip.buffer.duration) this.sound(clip.buffer, clip.offset);
  }

  /** Corta la frase con un fundido. */
  stop(fadeMs: number = NARRATION.fadeMs): void {
    this.clip = null;
    this.fadeOut(fadeMs);
  }

  /** Muestra al soltar el control de "Voces": la primera frase de una secuencia, por encima de lo que haya en pausa. */
  async sample(language: NarrationLanguage): Promise<void> {
    const { ctx } = this;
    const id = narrationLinesOf('rebellion', language)[0];
    const line = id && narrationLine(id);
    if (!ctx || !line || this.volume <= 0) return;
    const buffer = this.decoded.get(narrationKey(id)) ?? (await this.load(ctx, id));
    if (!buffer || this.volume <= 0 || (this.clip && this.clip.since !== null)) return;
    this.hush();
    this.sound(buffer, 0, sampleSeconds(line));
  }

  private volumeTarget(): number {
    return volumeGain(this.volume) * NARRATION.gain;
  }

  private sound(buffer: AudioBuffer, from: number, seconds?: number): void {
    const { ctx, volumeNode } = this;
    if (!ctx || !volumeNode) return;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.012);
    source.connect(gain).connect(volumeNode);
    const playing: Playing = { source, gain };
    this.sounding.add(playing);
    source.onended = () => {
      this.sounding.delete(playing);
      source.disconnect();
      gain.disconnect();
    };
    if (seconds === undefined) source.start(ctx.currentTime, from);
    else source.start(ctx.currentTime, from, seconds);
  }

  /** Calla lo que suene con un fundido; con 0, en el acto. */
  private fadeOut(fadeMs: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const end = ctx.currentTime + fadeMs / 1000;
    for (const { source, gain } of this.sounding) {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(fadeMs > 0 ? gain.gain.value : 0, ctx.currentTime);
      if (fadeMs > 0) gain.gain.linearRampToValueAtTime(0, end);
      source.stop(end);
    }
  }

  private hush(): void {
    this.fadeOut(0);
  }

  /** Descarga lo que hace falta y decodifica lo que va a sonar ya. */
  private gather(): void {
    if (this.volume <= 0 || !this.installed || sfx.unavailable) return;
    const { ctx } = this;
    for (const id of this.need.ready) {
      if (!ctx) {
        void this.files.bytes(narrationPath(id, sfx.audioFormat));
        continue;
      }
      const key = narrationKey(id);
      if (this.buffers.has(key)) continue;
      const loading = this.load(ctx, id);
      this.buffers.set(key, loading);
      void loading.then((buffer) => {
        if (this.buffers.get(key) !== loading) return;
        if (buffer) this.decoded.set(key, buffer);
        // Sin red: se vuelve a intentar la proxima vez que toque.
        else this.buffers.delete(key);
      });
    }
    for (const id of this.need.download) void this.files.bytes(narrationPath(id, sfx.audioFormat));
    if (!this.pruned && this.need.ready.length + this.need.download.length > 0) {
      this.pruned = true;
      void this.files.prune(allNarrationPaths());
    }
  }

  /** Si el OGG no se decodifica (Safari antiguo), prueba con el MP3. */
  private async load(ctx: AudioContext, id: NarrationId): Promise<AudioBuffer | null> {
    const buffer = await decodeBytes(ctx, await this.files.bytes(narrationPath(id, sfx.audioFormat)));
    if (buffer || sfx.audioFormat !== 'ogg') return buffer;
    return decodeBytes(ctx, await this.files.bytes(narrationPath(id, 'mp3')));
  }
}

export const narration = new NarrationEngine();
