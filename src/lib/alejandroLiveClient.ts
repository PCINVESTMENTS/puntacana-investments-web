"use client";

/**
 * Native Gemini 4 Live (BidiGenerateContentConstrained) Real-Time Full-Duplex Audio Client
 * - Streams 16kHz Int16 PCM mic audio directly over WebSocket using a short-lived ephemeral token
 * - Plays 24kHz Int16 PCM `Umbriel` voice chunks gaplessly via Web Audio API (<750ms time-to-first-audio!)
 * - Supports true native barge-in (`interrupted: true` clears audio queue in <10ms)
 * - Executes live NON_BLOCKING UI/CRM tools (`show_properties_on_screen`, `capture_client_interest`)
 * - 100% compatible with Chrome, Safari macOS, Safari iPhone (iOS), Firefox, and Edge without MediaRecorder codecs!
 */

export interface LivePropertyCard {
  id: number;
  code: string;
  title: string;
  slug: string;
  location: string;
  price_display: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
  area_sqm?: number | null;
  image_url?: string;
  web_url: string;
  brochure_url: string;
}

export interface LiveFilterAction {
  url: string;
  location: string;
  type: string;
  maxPrice: string;
  match_count: number;
  label: string;
}

export interface LiveSessionBundle {
  ok: boolean;
  session_id: string;
  ephemeral_token: string;
  ws_url: string;
  models: string[];
  voice_name: string;
  system_instruction: string;
  tools: any[];
  catalog_map: Record<string, LivePropertyCard>;
}

export interface LiveClientCallbacks {
  onPhaseChange: (phase: "connecting" | "listening" | "speaking" | "idle") => void;
  onMicLevel: (level: number) => void;
  onUserInterimTranscript: (text: string) => void;
  onUserTurnCommitted: (text: string) => void;
  onModelInterimTranscript: (text: string) => void;
  onModelTurnCommitted: (text: string, properties: LivePropertyCard[], filter: LiveFilterAction | null) => void;
  onPropertiesShown: (properties: LivePropertyCard[], filter: LiveFilterAction | null) => void;
  onClientInterestCaptured: (args: Record<string, any>) => void;
  onError: (message: string) => void;
  onClosed: () => void;
}

const NOISE_TAG_RE =
  /[\[(<]\s*(?:noise|silence|silencio|ruido|inaudible|music|m[uú]sica|blank_audio|applause|cough|laughter|sigh|breath|static|background[^\]>)]*)[\])>]/gi;

function sanitizeLiveTranscript(raw: string): string {
  return String(raw || "")
    .replace(NOISE_TAG_RE, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function downsampleToInt16Pcm(input: Float32Array, inputSampleRate: number, targetSampleRate = 16000): Int16Array {
  if (inputSampleRate === targetSampleRate) {
    const out = new Int16Array(input.length);
    for (let i = 0; i < input.length; i++) {
      const s = Math.max(-1, Math.min(1, input[i]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return out;
  }
  // Boxcar anti-aliasing decimation (prevents high-frequency fold-back tones on 48kHz/44.1kHz -> 16kHz!)
  const ratio = inputSampleRate / targetSampleRate;
  const outLen = Math.max(1, Math.floor(input.length / ratio));
  const out = new Int16Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.max(start + 1, Math.floor((i + 1) * ratio)));
    let sum = 0;
    for (let j = start; j < end; j++) {
      sum += input[j] || 0;
    }
    const s = Math.max(-1, Math.min(1, sum / (end - start)));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return out;
}

function int16ToBase64(pcm: Int16Array): string {
  const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunkSize)));
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(b64: string): Float32Array {
  const binary = atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const sampleCount = Math.floor(len / 2);
  const out = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
}

export class AlejandroLiveClient {
  private ws: WebSocket | null = null;
  private audioCtx: AudioContext | null = null;
  private micStream: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private silentGain: GainNode | null = null;
  private outputGain: GainNode | null = null;
  private activeSources: AudioBufferSourceNode[] = [];
  private nextPlayTime = 0;
  private lastOutputSample = 0;
  private muted = false;
  private closed = false;
  private setupDone = false;

  private pendingUserText = "";
  private pendingModelText = "";
  private pendingModelProps: LivePropertyCard[] = [];
  private pendingModelFilter: LiveFilterAction | null = null;
  private isSpeakingNow = false;
  private speakingEndTimer: number | null = null;
  private catalogMap: Record<string, LivePropertyCard> = {};
  private activeLang: "es" | "en" | "fr" = "es";

  private cb: LiveClientCallbacks;

  constructor(callbacks: LiveClientCallbacks) {
    this.cb = callbacks;
  }

  public setMuted(m: boolean) {
    this.muted = m;
    if (m) {
      this.cb.onMicLevel(0);
    }
  }

  public interruptPlayback() {
    this.clearAudioQueue();
    if (!this.closed && this.setupDone) {
      this.cb.onPhaseChange("listening");
    }
  }

  public sendTextTurn(text: string) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.setupDone) return;
    this.clearAudioQueue();
    this.ws.send(JSON.stringify({ realtimeInput: { text } }));
  }

  public async connect(opts: {
    bundle: LiveSessionBundle;
    micStream: MediaStream;
    audioCtx: AudioContext;
    priorMessages: Array<{ role: "user" | "assistant"; content: string }>;
    lang: "es" | "en" | "fr";
    modelOverride?: string;
  }): Promise<void> {
    this.closed = false;
    this.setupDone = false;
    this.micStream = opts.micStream;
    this.audioCtx = opts.audioCtx;
    this.catalogMap = opts.bundle.catalog_map || {};
    this.activeLang = opts.lang;
    this.pendingUserText = "";
    this.pendingModelText = "";
    this.pendingModelProps = [];
    this.pendingModelFilter = null;

    if (this.audioCtx.state === "suspended") {
      await this.audioCtx.resume().catch(() => {});
    }

    const modelId = opts.modelOverride || opts.bundle.models?.[0] || "models/gemini-4-live";

    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const ws = new WebSocket(opts.bundle.ws_url);
      this.ws = ws;

      const connectTimeout = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          try {
            ws.close();
          } catch {
            // ignore
          }
          reject(new Error("Tiempo de espera agotado conectando con Alejandro en vivo."));
        }
      }, 12000);

      ws.onopen = () => {
        if (this.closed) {
          ws.close();
          return;
        }
        const setupPayload: any = {
          setup: {
            model: modelId,
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: opts.bundle.voice_name || "Umbriel" },
                },
              },
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            systemInstruction: {
              parts: [{ text: opts.bundle.system_instruction }],
            },
            tools: opts.bundle.tools || [],
          },
        };
        ws.send(JSON.stringify(setupPayload));
      };

      ws.onmessage = async (ev: MessageEvent) => {
        if (this.closed) return;
        let rawText = "";
        try {
          if (typeof ev.data === "string") {
            rawText = ev.data;
          } else if (ev.data instanceof Blob) {
            rawText = await ev.data.text();
          } else if (ev.data instanceof ArrayBuffer) {
            rawText = new TextDecoder().decode(ev.data);
          }
        } catch {
          return;
        }
        if (!rawText) return;

        let msg: any;
        try {
          msg = JSON.parse(rawText);
        } catch {
          return;
        }

        if (msg.setupComplete && !this.setupDone) {
          this.setupDone = true;
          window.clearTimeout(connectTimeout);

          // Inject prior conversation history cleanly (starting from first user message, alternating roles)
          const prior = (opts.priorMessages || []).filter((m) => m.content && m.content.trim().length > 0);
          const firstUser = prior.findIndex((m) => m.role === "user");
          if (firstUser !== -1) {
            const turns: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }> = [];
            for (const m of prior.slice(firstUser).slice(-16)) {
              const role = m.role === "user" ? "user" : "model";
              if (turns.length > 0 && turns[turns.length - 1].role === role) {
                turns[turns.length - 1].parts[0].text += "\n" + m.content.trim();
              } else {
                turns.push({ role, parts: [{ text: m.content.trim() }] });
              }
            }
            if (turns.length > 0) {
              ws.send(JSON.stringify({ clientContent: { turns, turnComplete: false } }));
            }
          }

          this.startMicStreaming();
          this.cb.onPhaseChange("listening");
          if (!settled) {
            settled = true;
            resolve();
          }
          return;
        }

        this.handleServerMessage(msg);
      };

      ws.onerror = () => {
        window.clearTimeout(connectTimeout);
        if (!settled) {
          settled = true;
          reject(new Error("No se pudo abrir la conexión de voz en tiempo real."));
        } else if (!this.closed) {
          this.cb.onError("Conexión de voz interrumpida. Puedes reconectar o continuar por escrito.");
        }
      };

      ws.onclose = (ev: CloseEvent) => {
        window.clearTimeout(connectTimeout);
        if (!settled) {
          settled = true;
          reject(new Error(ev.reason || `Conexión de voz cerrada (${ev.code}).`));
          return;
        }
        if (!this.closed) {
          this.disconnect(false);
          this.cb.onClosed();
        }
      };
    });
  }

  private startMicStreaming() {
    if (!this.audioCtx || !this.micStream || this.closed) return;
    try {
      const source = this.audioCtx.createMediaStreamSource(this.micStream);
      const processor = this.audioCtx.createScriptProcessor(4096, 1, 1);
      const silentGain = this.audioCtx.createGain();
      silentGain.gain.setValueAtTime(0, this.audioCtx.currentTime);

      processor.onaudioprocess = (ev) => {
        // Explicitly zero output buffer so Safari/WebKit never plays uninitialized memory tones!
        if (ev.outputBuffer && ev.outputBuffer.numberOfChannels > 0) {
          ev.outputBuffer.getChannelData(0).fill(0);
        }
        if (this.closed || this.muted || !this.ws || this.ws.readyState !== WebSocket.OPEN || !this.setupDone) {
          return;
        }
        const input = ev.inputBuffer.getChannelData(0);
        // Compute RMS for reactive visual orb ring
        let sumSq = 0;
        for (let i = 0; i < input.length; i += 4) {
          sumSq += input[i] * input[i];
        }
        const rms = Math.sqrt(sumSq / (input.length / 4));
        this.cb.onMicLevel(Math.min(1, rms * 5.0));

        const pcm16 = downsampleToInt16Pcm(input, this.audioCtx!.sampleRate, 16000);
        const b64 = int16ToBase64(pcm16);
        try {
          this.ws.send(
            JSON.stringify({
              realtimeInput: {
                audio: {
                  data: b64,
                  mimeType: "audio/pcm;rate=16000",
                },
              },
            })
          );
        } catch {
          // non-blocking
        }
      };

      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(this.audioCtx.destination);

      this.micSource = source;
      this.processor = processor;
      this.silentGain = silentGain;
    } catch {
      this.cb.onError("No pudimos iniciar la transmisión de audio del micrófono.");
    }
  }

  private handleServerMessage(msg: any) {
    // 1. Handle live NON_BLOCKING tool calls (property cards + CRM capture!)
    if (msg.toolCall && Array.isArray(msg.toolCall.functionCalls)) {
      const responses: any[] = [];
      for (const fc of msg.toolCall.functionCalls) {
        const fname = String(fc.name || "");
        const args = (fc.args && typeof fc.args === "object") ? fc.args : {};
        if (fname === "show_properties_on_screen") {
          const rawIds = Array.isArray(args.property_ids) ? args.property_ids : [];
          const cards: LivePropertyCard[] = [];
          for (const rid of rawIds.slice(0, 3)) {
            const c = this.catalogMap[String(rid)];
            if (c) cards.push(c);
          }
          let filterAction: LiveFilterAction | null = null;
          const loc = String(args.filter_location || "all").toLowerCase();
          const ptype = String(args.filter_type || "all").toLowerCase();
          const rawMaxP = String(args.filter_max_price || "any").trim().toLowerCase();
          let maxP = "any";
          if (rawMaxP && rawMaxP !== "any" && rawMaxP !== "all") {
            const num = Number(rawMaxP.replace(/[^0-9.]/g, ""));
            if (Number.isFinite(num) && num > 0) {
              if (num <= 200000) maxP = "200000";
              else if (num <= 500000) maxP = "500000";
              else if (num <= 1000000) maxP = "1000000";
              else maxP = "999999999";
            }
          }
          if (loc !== "all" || ptype !== "all" || maxP !== "any") {
            const params = new URLSearchParams();
            params.set("location", loc);
            params.set("type", ptype);
            params.set("maxPrice", maxP);
            filterAction = {
              url: `/${this.activeLang}/properties?${params.toString()}`,
              location: loc,
              type: ptype,
              maxPrice: maxP,
              match_count: cards.length,
              label:
                String(args.filter_label || "").trim() ||
                (this.activeLang === "en"
                  ? "View matching properties on page"
                  : this.activeLang === "fr"
                  ? "Voir ces propriétés sur la page"
                  : "Ver estas propiedades en la página"),
            };
          }
          if (cards.length > 0 || filterAction) {
            this.pendingModelProps = cards;
            this.pendingModelFilter = filterAction;
            this.cb.onPropertiesShown(cards, filterAction);
          }
          responses.push({
            id: fc.id,
            name: fname,
            scheduling: "SILENT",
            response: {
              result: { displayed_on_screen: true, count: cards.length },
            },
          });
        } else if (fname === "capture_client_interest") {
          this.cb.onClientInterestCaptured(args);
          responses.push({
            id: fc.id,
            name: fname,
            scheduling: "SILENT",
            response: {
              result: { saved_to_crm: true },
            },
          });
        } else {
          responses.push({
            id: fc.id,
            name: fname,
            scheduling: "SILENT",
            response: { result: { ok: true } },
          });
        }
      }
      if (responses.length > 0 && this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ toolResponse: { functionResponses: responses } }));
      }
    }

    const sc = msg.serverContent;
    if (!sc) return;

    // 2. Native instant barge-in: user spoke over Alejandro -> silence audio queue in <10ms!
    if (sc.interrupted) {
      this.clearAudioQueue();
      this.commitPendingModelIfAny();
      this.cb.onPhaseChange("listening");
    }

    // 3. Real-time user speech transcription
    if (sc.inputTranscription?.text) {
      this.pendingUserText += String(sc.inputTranscription.text);
      const cleanU = sanitizeLiveTranscript(this.pendingUserText);
      if (cleanU) {
        this.cb.onUserInterimTranscript(cleanU);
      }
    }

    // 4. Real-time 24kHz `Umbriel` voice audio playback!
    if (sc.modelTurn && Array.isArray(sc.modelTurn.parts)) {
      // As soon as Alejandro begins responding, finalize any pending user transcript into history
      this.commitPendingUserIfAny();
      for (const part of sc.modelTurn.parts) {
        const inline = part?.inlineData;
        if (inline?.data && String(inline.mimeType || "").toLowerCase().includes("pcm")) {
          this.enqueuePcm24kAudio(String(inline.data));
        }
      }
    }

    // 5. Real-time synchronized Alejandro output transcription
    if (sc.outputTranscription?.text) {
      this.commitPendingUserIfAny();
      this.pendingModelText += String(sc.outputTranscription.text);
      const cleanM = sanitizeLiveTranscript(this.pendingModelText);
      if (cleanM) {
        this.cb.onModelInterimTranscript(cleanM);
      }
    }

    // 6. Turn complete -> finalize transcript cleanly into chat memory
    if (sc.turnComplete) {
      this.commitPendingUserIfAny();
      this.commitPendingModelIfAny();
    }
  }

  private commitPendingUserIfAny() {
    const clean = sanitizeLiveTranscript(this.pendingUserText);
    this.pendingUserText = "";
    this.cb.onUserInterimTranscript("");
    if (clean.length >= 2) {
      this.cb.onUserTurnCommitted(clean);
    }
  }

  private commitPendingModelIfAny() {
    const clean = sanitizeLiveTranscript(this.pendingModelText);
    const props = this.pendingModelProps;
    const filter = this.pendingModelFilter;
    this.pendingModelText = "";
    this.pendingModelProps = [];
    this.pendingModelFilter = null;
    this.cb.onModelInterimTranscript("");
    if (clean.length >= 2 || props.length > 0) {
      this.cb.onModelTurnCommitted(clean, props, filter);
    }
  }

  private ensureOutputGain(): GainNode | null {
    if (!this.audioCtx || this.closed) return null;
    if (!this.outputGain) {
      const g = this.audioCtx.createGain();
      g.gain.setValueAtTime(1, this.audioCtx.currentTime);
      g.connect(this.audioCtx.destination);
      this.outputGain = g;
    }
    return this.outputGain;
  }

  private enqueuePcm24kAudio(b64: string) {
    if (!this.audioCtx || this.closed) return;
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume().catch(() => {});
    }
    const rawSamples = base64Pcm16ToFloat32(b64);
    // Ignore 1-sample / degenerate empty header chunks (e.g. 2-byte startup frames) that trigger click artifacts
    if (rawSamples.length < 8) return;

    const gainNode = this.ensureOutputGain();
    if (!gainNode) return;

    const now = this.audioCtx.currentTime;
    const isContiguous = this.isSpeakingNow && this.nextPlayTime > now + 0.004;

    // Smooth boundary de-click: eliminate sudden DC/step jumps across chunks & fade in cleanly after silence
    if (!isContiguous) {
      const fadeLen = Math.min(48, rawSamples.length); // 2ms clean fade-in at 24kHz
      for (let i = 0; i < fadeLen; i++) {
        rawSamples[i] *= i / fadeLen;
      }
    } else {
      const jump = Math.abs(rawSamples[0] - this.lastOutputSample);
      if (jump > 0.06) {
        const blendLen = Math.min(24, rawSamples.length); // 1ms seamless cross-blend across rare step jumps
        for (let i = 0; i < blendLen; i++) {
          const t = (i + 1) / (blendLen + 1);
          rawSamples[i] = this.lastOutputSample * (1 - t) + rawSamples[i] * t;
        }
      }
    }

    const prevEndSample = isContiguous ? this.lastOutputSample : 0;
    this.lastOutputSample = rawSamples[rawSamples.length - 1];

    // Upsample continuously to the AudioContext's native hardware sampleRate (e.g. 48kHz on Mac/iPhone)
    // so the browser NEVER restarts a 24kHz->48kHz polyphase resampler at every chunk boundary!
    const targetRate = this.audioCtx.sampleRate || 24000;
    let outSamples: Float32Array;
    if (targetRate === 24000) {
      outSamples = rawSamples;
    } else {
      const ratio = 24000 / targetRate;
      const outLen = Math.max(1, Math.round(rawSamples.length / ratio));
      outSamples = new Float32Array(outLen);
      for (let i = 0; i < outLen; i++) {
        const pos = i * ratio;
        const idx = Math.floor(pos);
        const frac = pos - idx;
        const s0 = idx === 0 && frac < 0.001 ? prevEndSample * 0.25 + rawSamples[0] * 0.75 : rawSamples[Math.min(idx, rawSamples.length - 1)];
        const s1 = rawSamples[Math.min(idx + 1, rawSamples.length - 1)];
        outSamples[i] = Math.max(-0.98, Math.min(0.98, s0 + (s1 - s0) * frac));
      }
    }

    const buffer = this.audioCtx.createBuffer(1, outSamples.length, targetRate);
    buffer.getChannelData(0).set(outSamples);

    const src = this.audioCtx.createBufferSource();
    src.buffer = buffer;
    src.connect(gainNode);

    // 75ms jitter cushion when starting an utterance / recovering from network burst; exact sample-accurate stitch otherwise
    const startAt = isContiguous ? this.nextPlayTime : now + 0.075;
    this.nextPlayTime = startAt + buffer.duration;

    this.activeSources.push(src);
    if (!this.isSpeakingNow) {
      this.isSpeakingNow = true;
      this.cb.onPhaseChange("speaking");
    }

    if (this.speakingEndTimer !== null) {
      window.clearTimeout(this.speakingEndTimer);
      this.speakingEndTimer = null;
    }

    src.onended = () => {
      this.activeSources = this.activeSources.filter((s) => s !== src);
      if (this.activeSources.length === 0 && !this.closed) {
        this.speakingEndTimer = window.setTimeout(() => {
          if (this.activeSources.length === 0 && !this.closed) {
            this.isSpeakingNow = false;
            this.lastOutputSample = 0;
            this.cb.onPhaseChange("listening");
          }
        }, 160);
      }
    };

    try {
      src.start(startAt);
    } catch {
      this.activeSources = this.activeSources.filter((s) => s !== src);
    }
  }

  private clearAudioQueue(immediate = false) {
    if (this.speakingEndTimer !== null) {
      window.clearTimeout(this.speakingEndTimer);
      this.speakingEndTimer = null;
    }
    const oldSources = this.activeSources;
    const oldGain = this.outputGain;
    this.activeSources = [];
    this.outputGain = null;
    this.nextPlayTime = 0;
    this.lastOutputSample = 0;
    this.isSpeakingNow = false;

    if (!immediate && oldGain && this.audioCtx && this.audioCtx.state === "running") {
      try {
        const now = this.audioCtx.currentTime;
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setValueAtTime(oldGain.gain.value, now);
        oldGain.gain.linearRampToValueAtTime(0, now + 0.01);
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        for (const s of oldSources) {
          try {
            s.onended = null;
            s.stop();
          } catch {
            // ignore
          }
        }
        try {
          oldGain.disconnect();
        } catch {
          // ignore
        }
      }, 15);
    } else {
      for (const s of oldSources) {
        try {
          s.onended = null;
          s.stop();
        } catch {
          // ignore
        }
      }
      if (oldGain) {
        try {
          oldGain.disconnect();
        } catch {
          // ignore
        }
      }
    }
  }

  public disconnect(notifyClosed = false) {
    this.closed = true;
    this.setupDone = false;
    this.clearAudioQueue(true);
    this.commitPendingUserIfAny();
    this.commitPendingModelIfAny();

    if (this.processor) {
      try {
        this.processor.onaudioprocess = null;
        this.processor.disconnect();
      } catch {
        // ignore
      }
      this.processor = null;
    }
    if (this.micSource) {
      try {
        this.micSource.disconnect();
      } catch {
        // ignore
      }
      this.micSource = null;
    }
    if (this.silentGain) {
      try {
        this.silentGain.disconnect();
      } catch {
        // ignore
      }
      this.silentGain = null;
    }
    if (this.ws) {
      try {
        this.ws.onopen = null;
        this.ws.onmessage = null;
        this.ws.onerror = null;
        this.ws.onclose = null;
        if (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING) {
          this.ws.close();
        }
      } catch {
        // ignore
      }
      this.ws = null;
    }
    if (this.micStream) {
      try {
        this.micStream.getTracks().forEach((t) => t.stop());
      } catch {
        // ignore
      }
      this.micStream = null;
    }
    if (this.audioCtx) {
      try {
        this.audioCtx.close();
      } catch {
        // ignore
      }
      this.audioCtx = null;
    }
    this.cb.onMicLevel(0);
    this.cb.onPhaseChange("idle");
    if (notifyClosed) {
      this.cb.onClosed();
    }
  }
}
