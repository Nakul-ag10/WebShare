import { useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { generateKey, importKey, encryptChunk, decryptChunk, hashChunk } from './useEncryption';

const SIGNALING_URL = import.meta.env.VITE_SIGNALING_URL || 'http://localhost:3001';
const CHUNK_SIZE = 64 * 1024;
const BUFFER_THRESHOLD = 5 * 1024 * 1024;
const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export function useWebRTC() {
  const [status, setStatus]         = useState('idle');
  // idle | waiting | peer-ready | transferring | done | error | disconnected
  const [progress, setProgress]     = useState(0);
  const [speedKBs, setSpeedKBs]     = useState(0);
  const [roomId, setRoomId]         = useState(null);
  const [fileName, setFileName]     = useState(null);
  const [errorMsg, setErrorMsg]     = useState(null);
  const [chunksSent, setChunksSent] = useState(0);   // for encryption counter
  const [chunksTotal, setChunksTotal] = useState(0); // total expected chunks

  const socketRef       = useRef(null);
  const pcRef           = useRef(null);
  const dcRef           = useRef(null);
  const cryptoKeyRef    = useRef(null);
  const chunksRef       = useRef([]);
  const metaRef         = useRef(null);
  const bytesRxRef      = useRef(0);
  const startTimeRef    = useRef(null);
  const currentRoomRef  = useRef(null);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function setError(msg) {
    setErrorMsg(msg);
    setStatus('error');
    console.error('[error]', msg);
  }

  // ── SOCKET ─────────────────────────────────────────────────
  function initSocket() {
    if (socketRef.current?.connected) return socketRef.current;

    const socket = io(SIGNALING_URL, { transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('connect', () => console.log('[socket]', socket.id));
    socket.on('room-error', (msg) => setError(`Room error: ${msg}`));
    socket.on('peer-disconnected', () => {
      setStatus('disconnected');
      setErrorMsg('Peer disconnected');
      cleanup();
    });

    socket.on('signal', async (data) => {
      const pc = pcRef.current;
      if (!pc) return;
      try {
        if (data.type === 'offer') {
          await pc.setRemoteDescription(new RTCSessionDescription(data));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('signal', { roomId: currentRoomRef.current, data: answer });
        } else if (data.type === 'answer') {
          await pc.setRemoteDescription(new RTCSessionDescription(data));
        } else if (data.candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(data));
        }
      } catch (err) {
        setError(`Signal error: ${err.message}`);
      }
    });

    return socket;
  }

  // ── PEER CONNECTION ────────────────────────────────────────
  function createPeerConnection() {
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    pcRef.current = pc;

    pc.onicecandidate = ({ candidate }) => {
      if (candidate)
        socketRef.current.emit('signal', {
          roomId: currentRoomRef.current,
          data: candidate,
        });
    };

    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === 'failed')
        setError('ICE connection failed');
    };

    return pc;
  }

  // ── SENDER: data channel ───────────────────────────────────
  function setupSenderChannel(dc) {
    // Channel opens after WebRTC handshake completes
    dc.onopen = () => {
      console.log('[dc] Open — peer is connected and ready');
      setStatus('peer-ready'); // ← NEW: peer connected, waiting for file pick
    };
    dc.onerror = (e) => setError(`DC error: ${e.message}`);
  }

  // ── SENDER: send file ──────────────────────────────────────
  async function sendFile(file) {
    const dc  = dcRef.current;
    const key = cryptoKeyRef.current;
    if (!dc || !key) return;

    setFileName(file.name);
    setStatus('transferring');
    startTimeRef.current = Date.now();

    // Calculate total chunks upfront for the counter
    const total = Math.ceil(file.size / CHUNK_SIZE);
    setChunksTotal(total);
    setChunksSent(0);

    // Send metadata
    dc.send(JSON.stringify({
      type: 'meta',
      meta: { name: file.name, size: file.size, type: file.type },
    }));

    let offset = 0;
    let chunkIndex = 0;

    while (offset < file.size) {
      const slice     = file.slice(offset, offset + CHUNK_SIZE);
      const raw       = await slice.arrayBuffer();
      const hash      = await hashChunk(raw);
      const encrypted = await encryptChunk(key, raw);

      while (dc.bufferedAmount > BUFFER_THRESHOLD) await sleep(50);

      dc.send(JSON.stringify({ type: 'chunk-hash', index: chunkIndex, hash }));
      dc.send(encrypted);

      offset += raw.byteLength;
      chunkIndex++;

      // Update chunk counter + progress
      setChunksSent(chunkIndex);
      const elapsed = (Date.now() - startTimeRef.current) / 1000 || 0.001;
      setProgress(Math.round((offset / file.size) * 100));
      setSpeedKBs(Math.round(offset / elapsed / 1024));
    }

    dc.send(JSON.stringify({ type: 'done', totalChunks: chunkIndex }));
    setStatus('done');
    console.log('[tx] Done:', chunkIndex, 'chunks');
  }

  // ── RECEIVER: data channel ─────────────────────────────────
  function setupReceiverChannel(dc) {
    dc.binaryType = 'arraybuffer';

    let expectedHash  = null;
    let expectedIndex = null;

    dc.onmessage = async ({ data }) => {
      if (typeof data === 'string') {
        const msg = JSON.parse(data);

        if (msg.type === 'meta') {
          metaRef.current    = msg.meta;
          chunksRef.current  = [];
          bytesRxRef.current = 0;
          startTimeRef.current = Date.now();
          const total = Math.ceil(msg.meta.size / CHUNK_SIZE);
          setChunksTotal(total);
          setChunksSent(0);
          setFileName(msg.meta.name);
          setStatus('transferring');

        } else if (msg.type === 'chunk-hash') {
          expectedHash  = msg.hash;
          expectedIndex = msg.index;

        } else if (msg.type === 'done') {
          assembleAndDownload();
        }

      } else {
        const key = cryptoKeyRef.current;
        let decrypted;
        try {
          decrypted = await decryptChunk(key, data);
        } catch (err) {
          setError(`Decryption failed on chunk ${expectedIndex}`);
          return;
        }

        const actualHash = await hashChunk(decrypted);
        if (actualHash !== expectedHash) {
          setError(`Hash mismatch on chunk ${expectedIndex} — data corrupted`);
          return;
        }

        chunksRef.current.push(decrypted);
        bytesRxRef.current += decrypted.byteLength;

        // Update counter for receiver too
        setChunksSent((n) => n + 1);
        const elapsed = (Date.now() - startTimeRef.current) / 1000 || 0.001;
        setProgress(Math.round((bytesRxRef.current / metaRef.current.size) * 100));
        setSpeedKBs(Math.round(bytesRxRef.current / elapsed / 1024));

        expectedHash  = null;
        expectedIndex = null;
      }
    };

    dc.onerror = (e) => setError(`DC error: ${e.message}`);
  }

  // ── ASSEMBLE + DOWNLOAD ────────────────────────────────────
  function assembleAndDownload() {
    const { name, type } = metaRef.current;
    const blob = new Blob(chunksRef.current, { type });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setProgress(100);
    setStatus('done');
  }

  function cleanup() {
    dcRef.current?.close();
    pcRef.current?.close();
    dcRef.current = null;
    pcRef.current = null;
  }

  // ── PUBLIC: Create room (Sender) ───────────────────────────
  // No file argument — file is picked after peer joins
  const createRoom = useCallback(async () => {
    const { key, b64 } = await generateKey();
    cryptoKeyRef.current = key;
    window.location.hash = `key=${b64}`;

    const socket = initSocket();
    socket.emit('create-room');

    socket.once('room-created', async (id) => {
      setRoomId(id);
      currentRoomRef.current = id;
      setStatus('waiting');

      const pc = createPeerConnection();
      const dc = pc.createDataChannel('file-transfer', { ordered: true });
      dcRef.current = dc;
      setupSenderChannel(dc);

      socket.once('peer-joined', async () => {
        console.log('[room] Peer joined — creating offer');
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit('signal', { roomId: id, data: offer });
        } catch (err) {
          setError(`Offer failed: ${err.message}`);
        }
      });
    });
  }, []);

  // ── PUBLIC: Join room (Receiver) ───────────────────────────
  const joinRoom = useCallback(async (id) => {
    currentRoomRef.current = id;
    setRoomId(id);

    const hash   = window.location.hash;
    const keyB64 = hash.match(/key=([^&]+)/)?.[1];
    if (!keyB64) { setError('No encryption key in URL — copy the full link'); return; }

    try {
      cryptoKeyRef.current = await importKey(keyB64);
    } catch (err) {
      setError(`Invalid key: ${err.message}`); return;
    }

    const socket = initSocket();
    const pc     = createPeerConnection();

    pc.ondatachannel = ({ channel }) => {
      channel.binaryType = 'arraybuffer';
      dcRef.current = channel;
      setupReceiverChannel(channel);
      setStatus('peer-ready'); // ← receiver also hits peer-ready when channel opens
    };

    socket.emit('join-room', id);
    socket.once('room-joined', () => {
      setStatus('waiting');
      console.log('[room] Joined:', id);
    });
  }, []);

  // ── PUBLIC: Start transfer (Sender calls after picking file) ──
  const startTransfer = useCallback((file) => {
    sendFile(file);
  }, []);

  return {
    status, progress, speedKBs,
    roomId, fileName, errorMsg,
    chunksSent, chunksTotal,
    createRoom, joinRoom, startTransfer,
  };
}